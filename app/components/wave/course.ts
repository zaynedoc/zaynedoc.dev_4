export const HEIGHT = 88;
export const LEAD_IN = 56;

type Column = {
  top: number;
  bottom: number;
  gate?: "mini" | "normal";
  trail?: number;
};

const middle = HEIGHT / 2;

// Tune horizontal pixels per second with speed. Easy scores one point per pixel.
// The normal passage width (gap) is in vertical game pixels.
export const stages = [
  { score: 0, speed: 24, gap: 52 },
  { score: 60, speed: 48, gap: 52 },
  { score: 400, speed: 70, gap: 42 },
  { score: 1000, speed: 78, gap: 34 },
  { score: 3000, speed: 84, gap: 30 },
  { score: 7000, speed: 100, gap: 26 },
];

// Normal can link short diagonals. Mini keeps its single reversal per sweep.
const switchbacks = {
  normal: { start: 3000, full: 7000, initial: 0.1, maximum: 0.9 },
  mini: { start: 3000, full: 9000, initial: 0.1, maximum: 0.7 },
  followUp: { start: 3000, full: 8000, initial: 0, maximum: 0.96 },
};

export function difficultyAt(score: number) {
  let from = stages[0];
  for (let index = 1; index < stages.length; index++) {
    const to = stages[index];
    if (score <= to.score) {
      const t = (score - from.score) / (to.score - from.score);
      const speed = from.speed + (to.speed - from.speed) * t;
      const gap = from.gap + (to.gap - from.gap) * t;
      return { speed, gap: 2 * Math.ceil(gap / 2) };
    }
    from = to;
  }

  // Keep increasing past 7,000 without eventually making the game unplayable.
  const extra = score - from.score;
  return { speed: from.speed + 24 * extra / (6000 + extra), gap: from.gap };
}

export type GameMode = "easy" | "hard";

export const hardMode = {
  startAt: 25000,
  rampSeconds: 1,
  multiplier: 5,
};

// At constant acceleration, distance is average speed times elapsed time.
// Converting speed to a function of distance keeps the launch frame-rate independent.
const startSpeed = stages[0].speed;
const targetSpeed = difficultyAt(hardMode.startAt).speed;
const rampDistance = Math.round((startSpeed + targetSpeed) * hardMode.rampSeconds / 2);

function rampSpeed(x: number) {
  return Math.sqrt(startSpeed ** 2 + (targetSpeed ** 2 - startSpeed ** 2) * x / rampDistance);
}

export function switchbackChance(score: number, kind: keyof typeof switchbacks) {
  const { start, full, initial, maximum } = switchbacks[kind];
  if (score < start) return 0;
  if (score >= full) return maximum;
  return initial + (maximum - initial) * ((score - start) / (full - start));
}

function rise(mini: boolean) {
  return mini ? 2 : 1;
}

// One column is one pixel of travel. Drawing and collision use the same walls.
export class WaveRun {
  readonly mode: GameMode;
  x = 0;
  y = middle;
  mini = false;
  rising = false;

  private columns: Column[] = [{ top: 28, bottom: 82 }];
  private origin = -LEAD_IN;
  private nextGate = 130;
  private upcomingMini = false;
  private direction = 1;
  private quickTurns = 0;
  private elapsed = 0;
  private sample = Math.random;

  constructor(mode: GameMode = "easy", seed?: number) {
    this.mode = mode;
    // Ranked runs must generate the same walls on the server, regardless of
    // screen width or frame rate. Practice can still use Math.random.
    if (seed !== undefined) {
      let state = seed;
      this.sample = () => {
        state = (Math.imul(1664525, state) + 1013904223) >>> 0;
        return state / 2 ** 32;
      };
    }
    this.slope(6, 58, 2);
    this.slope(13, 75, 17);
  }

  private random(limit: number) {
    return Math.floor(this.sample() * limit);
  }

  get score() {
    return this.mode === "hard" ? Math.floor(this.x * hardMode.multiplier) : this.x;
  }

  // Difficulty follows distance, independent of the points awarded to the player.
  private levelAt(x: number) {
    return this.mode === "hard" ? hardMode.startAt + Math.max(0, x - rampDistance) : x;
  }

  get speed() {
    if (this.mode === "hard" && this.x < rampDistance) return rampSpeed(this.x);
    return difficultyAt(this.levelAt(this.x)).speed;
  }

  private get end() {
    return this.origin + this.columns.length - 1;
  }

  at(x: number) {
    return this.columns[x - this.origin];
  }

  // Mini slopes start and end on even rows, including on the way into a gate.
  private slope(ceiling: number, floor: number, rest: number) {
    let { top, bottom } = this.at(this.end);
    const pitch = rise(this.upcomingMini);
    const length = Math.max(Math.abs(top - ceiling), Math.abs(bottom - floor)) / pitch + rest;
    for (let step = 0; step < length; step++) {
      top += Math.sign(ceiling - top) * pitch;
      bottom += Math.sign(floor - bottom) * pitch;
      this.columns.push({ top, bottom });
    }
  }

  private normalTarget(target: number, width: number, level: number) {
    const { top, bottom } = this.at(this.end);
    const chance = switchbackChance(level, this.quickTurns ? "followUp" : "normal");
    if (!chance || bottom - top !== width) {
      this.quickTurns = 0;
      return target;
    }

    // At 45°, a glider going the wrong way closes two pixels per column.
    // Safe centers run from top + 2 to bottom - 2. Go one step beyond the
    // longest distance a player can coast across that span without turning.
    const minimum = (width - 4) / 2 + 1;
    let distance = Math.min(Math.abs(target - top), this.nextGate - this.end);
    if (this.sample() < chance) {
      // After 2–4 quick turns, take a longer sweep as soon as there is room.
      // At full difficulty this mixes 12–13px legs with 18–23px sweeps.
      const sweep = this.quickTurns >= 4 || (this.quickTurns >= 2 && this.random(3) === 0);
      const extra = sweep ? 6 + this.random(6) : this.random(2);
      distance = Math.min(distance, minimum + extra);
    }
    this.quickTurns = distance < minimum + 6 ? this.quickTurns + 1 : 0;
    return top + this.direction * Math.max(minimum, distance);
  }

  private maybeMiniSwitchback(target: number, width: number, level: number) {
    const { top, bottom } = this.at(this.end);
    const chance = switchbackChance(level, "mini");
    // Keep gate approaches and changes in passage width uninterrupted.
    if (!chance || bottom - top !== width) return;

    const pitch = rise(this.upcomingMini);
    const span = Math.abs(target - top) / pitch;
    // A reversal moves the wall and a straight-flying player toward one another
    // at twice the pitch. Make it deep enough to require a change of input.
    const shortest = Math.ceil(width / (2 * pitch)) + 1;
    const room = Math.floor((this.nextGate - this.end - span) / 2);
    const longest = Math.min(shortest + 8 / pitch, span - 2, room);
    if (longest < shortest || this.sample() >= chance) return;

    // Split a long climb or dive into three legs. Leave both inner corners
    // inside the original sweep and on the same pixel grid as the player.
    const back = shortest + this.random(longest - shortest + 1);
    const lead = back + 1 + this.random(span - back - 1);
    const turn = top + this.direction * lead * pitch;
    const returnTurn = turn - this.direction * back * pitch;
    this.slope(turn, turn + width, 0);
    this.slope(returnTurn, returnTurn + width, 0);
  }

  ensureAhead(until: number) {
    while (this.end < until) {
      const level = this.levelAt(this.end);
      const { gap } = difficultyAt(level);
      if (this.end >= this.nextGate - 14) {
        // Both modes meet on a level shelf with extra turning room.
        const opening = 2 * Math.ceil((gap + 16) / 4);
        this.slope(middle - opening, middle + opening, 12);
        this.upcomingMini = !this.upcomingMini;
        this.quickTurns = 0;
        this.at(this.end - 6).gate = this.upcomingMini ? "mini" : "normal";
        this.nextGate = this.end + (this.upcomingMini ? 105 : 205) + this.random(45);
      } else {
        // Alternate sides. As the passage narrows, the turns move farther from center.
        const inset = this.upcomingMini ? 4 + 2 * this.random(4) : 4 + this.random(11);
        const width = this.upcomingMini ? gap + 8 : gap;
        let top = this.direction > 0 ? HEIGHT - inset - width : inset;
        const maxRest = Math.floor((gap - 26) / 4);
        if (this.upcomingMini) this.maybeMiniSwitchback(top, width, level);
        else top = this.normalTarget(top, width, level);
        this.slope(top, top + width, this.random(maxRest + 1));
        this.direction *= -1;
      }
    }

    // Discard old terrain in chunks, retaining the visible tail on all screens.
    if (this.x - this.origin > LEAD_IN + 256) {
      this.columns.splice(0, 256);
      this.origin += 256;
    }
  }

  advance(seconds: number, held: boolean, invincible = false) {
    this.elapsed += seconds;
    this.rising = held;

    // Charge each crossed column at its own speed, independent of frame rate.
    while (true) {
      const duration = this.mode === "hard" && this.x < rampDistance
        ? 2 / (this.speed + rampSpeed(this.x + 1))
        : 1 / this.speed;
      // A column boundary can land exactly at a frame edge (e.g. the end of the ramp).
      if (this.elapsed + Number.EPSILON < duration) return true;
      this.elapsed -= duration;
      if (!this.step(held, invincible)) return false;
    }
  }

  private step(held: boolean, invincible = false) {
    this.at(this.x).trail = this.y;
    this.x++;
    if (this.x > this.end) this.ensureAhead(this.x);
    const wall = this.at(this.x);
    this.y += (held ? -1 : 1) * rise(this.mini);
    if (wall.gate) this.mini = wall.gate === "mini";
    if (invincible) {
      // Let a protected practice run skim the walls so it can't expire inside one.
      this.y = Math.max(wall.top + 4, Math.min(wall.bottom - 4, this.y));
    }
    return this.y > wall.top + 1 && this.y < wall.bottom - 1;
  }

  // One input per crossed column, including impact. Reject truncated runs
  // and any extra movement after a collision.
  static replay(mode: GameMode, seed: number, inputs: string) {
    const run = new WaveRun(mode, seed);
    for (let i = 0; i < inputs.length; i++) {
      if (!run.step(inputs[i] === "1")) {
        return i === inputs.length - 1 ? run.score : null;
      }
    }
    return null;
  }
}
