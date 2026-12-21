import assert from "node:assert/strict";
import test from "node:test";
import { difficultyAt, hardMode, HEIGHT, LEAD_IN, switchbackChance, WaveRun } from "../app/components/wave/course.ts";
import { isResult, maxColumns, validInitials } from "../app/components/wave/scores.ts";
import { createScoreCache } from "../app/components/wave/score-cache.ts";

test("repeated leaderboard opens share one request and cache even an empty board for 15 seconds", async (t) => {
  const cache = createScoreCache();
  const load = t.mock.fn(async () => []);
  const now = t.mock.method(Date, "now", () => 1000);
  await Promise.all(Array.from({ length: 50 }, () => cache.read(load)));
  now.mock.mockImplementation(() => 15999);
  assert.deepEqual(await cache.read(load), []);
  assert.equal(load.mock.callCount(), 1);
  now.mock.mockImplementation(() => 16000);
  await cache.read(load);
  assert.equal(load.mock.callCount(), 2);
});

test("logging a score supersedes an older in-flight leaderboard read", async () => {
  const cache = createScoreCache();
  const latest = [{ initials: "ZED", score: 124, mode: "hard" }];
  const pending = cache.read(async () => []);
  cache.replace(latest);
  assert.deepEqual(await pending, latest);
  assert.deepEqual(cache.peek(), latest);
});

test("a failed leaderboard request can be retried", async () => {
  const cache = createScoreCache();
  await assert.rejects(cache.read(async () => { throw new Error("offline"); }), /offline/);
  assert.deepEqual(await cache.read(async () => []), []);
});

test("leaderboard names are three allowed uppercase letters", () => {
  assert.equal(validInitials("ZED"), true);
  for (const name of ["", "AB", "ABCD", "A1B", "A C", "A_C", "FAG", "NGR", "KKK", null]) {
    assert.equal(validInitials(name), false);
  }
});

test("leaderboard rejects malformed or oversized results", () => {
  const valid = { seed: 0, mode: "easy", score: 42, inputs: "101".repeat(14) };
  assert.equal(isResult(valid), true);
  for (const invalid of [
    { seed: -1 }, { seed: 2 ** 32 }, { seed: 2.5 }, { mode: "mini" },
    { score: 0 }, { score: "42" }, { inputs: "" }, { inputs: "0012" },
    { inputs: "0".repeat(maxColumns + 1) }, { loggedAs: "NGR" },
  ]) {
    assert.equal(isResult({ ...valid, ...invalid }), false);
  }
});

test("replays reproduce both modes across portals and reject unfinished or padded runs", () => {
  for (const mode of ["easy", "hard"]) {
    for (const width of [180, 320]) {
      const seed = 873;
      const live = new WaveRun(mode, seed);
      let inputs = "";
      for (;;) {
        const { x, y } = live;
        live.ensureAhead(x + width);
        const next = live.at(x + 1);
        const held = x < 1600 && y >= (next.top + next.bottom) / 2;
        const alive = live.advance(1 / 60, held);
        inputs += (held ? "1" : "0").repeat(live.x - x);
        if (!alive) break;
      }
      assert.ok(live.x >= 1600);
      assert.equal(WaveRun.replay(mode, seed, inputs), live.score);
      assert.equal(WaveRun.replay(mode, seed, inputs.slice(0, -1)), null);
      assert.equal(WaveRun.replay(mode, seed, inputs + "0"), null);
    }
  }
});

test("difficulty ramps early and speed continues climbing past 7,000", () => {
  for (const [score, speed, gap] of [
    [0, 24, 52], [60, 48, 52], [230, 59, 48], [400, 70, 42],
    [1000, 78, 34], [3000, 84, 30], [7000, 100, 26],
    [13000, 112, 26], [25000, 118, 26],
  ]) {
    assert.deepEqual(difficultyAt(score), { speed, gap });
  }
});

test("Hard launches from zero and reaches the 25k speed after one second", () => {
  for (const hz of [30, 60, 120, 144, 240]) {
    const easy = new WaveRun();
    const hard = new WaveRun("hard");
    assert.equal(hard.score, 0);
    assert.equal(hard.speed, easy.speed);
    assert.equal(hard.y, easy.y);
    assert.deepEqual(hard.at(0), easy.at(0));
    for (let frame = 1; frame <= hz; frame++) {
      const oldSpeed = hard.speed;
      assert.ok(hard.advance(1 / hz, true, true));
      assert.ok(hard.speed >= oldSpeed);
      assert.equal(hard.score, Math.floor(hard.x * hardMode.multiplier));
      if (frame === hz / 2) assert.ok(Math.abs(hard.speed - 71) < 2);
    }
    assert.equal(hard.x, 71);
    assert.equal(hard.score, Math.floor(71 * hardMode.multiplier));
    assert.equal(hard.speed, 118);
    assert.ok(hard.advance(1, false, true));
    assert.equal(hard.x, 189);
    assert.equal(hard.speed, difficultyAt(25000 + 118).speed);
    assert.equal(hard.score, Math.floor(189 * hardMode.multiplier));
  }
});

test("Hard has late-game gaps and reversals from its first normal and mini sections", (t) => {
  t.mock.method(Math, "random", () => 0);
  const hard = new WaveRun("hard");
  hard.ensureAhead(600);
  let mini = false;
  const minimumGaps = [HEIGHT, HEIGHT];
  const innerCorners = [0, 0];
  for (let x = 1; x < 600; x++) {
    const { top, bottom, gate } = hard.at(x);
    if (gate) mini = gate === "mini";
    const index = Number(mini);
    minimumGaps[index] = Math.min(minimumGaps[index], bottom - top);
    const previous = hard.at(x - 1).top;
    if (top !== 4 && bottom !== HEIGHT - 4 && top !== previous && previous === hard.at(x + 1).top) {
      innerCorners[index]++;
    }
  }
  assert.deepEqual(minimumGaps, [26, 34]);
  assert.ok(innerCorners[0] >= 4 && innerCorners[1] >= 2);
  assert.equal(hard.advance(1, true), false);
  assert.ok(hard.x < 71);
});

test("normal gets extra reversals and mini retains its original curve", () => {
  for (const [score, normal, mini, followUp] of [
    [2999, 0, 0, 0], [3000, 10, 10, 0], [5000, 50, 30, 38],
    [7000, 90, 50, 77], [8000, 90, 60, 96], [9000, 90, 70, 96], [25000, 90, 70, 96],
  ]) {
    for (const [kind, percent] of Object.entries({ normal, mini, followUp })) {
      assert.equal(Math.round(100 * switchbackChance(score, kind)), percent);
    }
  }
});

test("mini still inserts at most one reversal between outer corners", (t) => {
  t.mock.method(Math, "random", () => 0);
  const run = new WaveRun();
  run.ensureAhead(10000);
  let mini = false;
  let corner;
  let found = false;
  for (let x = 1; x < 10000; x++) {
    const wall = run.at(x);
    if (wall.gate) {
      mini = wall.gate === "mini";
      corner = undefined;
    }
    if (!mini) continue;
    const before = run.at(x - 1).top;
    const after = run.at(x + 1).top;
    if (before !== after || wall.top === before) continue;
    // With this inset, every outer turn touches row 4 or HEIGHT - 4.
    if (wall.top === 4 || wall.bottom === HEIGHT - 4) {
      corner = undefined;
      continue;
    }
    assert.ok(x > 3000);
    if (corner) {
      const depth = Math.abs(wall.top - corner.top);
      assert.ok(2 * depth > wall.bottom - wall.top);
      assert.equal(corner.second, false);
      found = true;
    }
    corner = { top: wall.top, second: !!corner };
  }
  assert.ok(found);
});

test("late normal turns require input and approach the mini turn rate", (t) => {
  let seed = 41;
  t.mock.method(Math, "random", () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  });
  const run = new WaveRun("hard");
  const length = 25000;
  run.ensureAhead(length);
  const distances = [0, 0];
  const turns = [0, 0];
  let mini = false;
  let previous = 0;
  let quick = 0;
  let long = 0;
  for (let x = 1; x < length; x++) {
    const wall = run.at(x);
    if (wall.gate) {
      mini = wall.gate === "mini";
      previous = 0;
    }
    distances[Number(mini)]++;
    const before = run.at(x - 1).top;
    if (before === wall.top || before !== run.at(x + 1).top) continue;
    turns[Number(mini)]++;
    if (mini) continue;
    if (previous) {
      const travel = x - previous;
      // Moving opposite the slope for a full leg would cross the safe band.
      assert.ok(2 * travel > wall.bottom - wall.top - 4);
      if (travel <= 13) quick++;
      if (travel >= 21) long++;
    }
    previous = x;
  }
  assert.ok(quick > long && long > 0);
  const [normalRate, miniRate] = turns.map((count, i) => count / distances[i]);
  assert.ok(Math.abs(normalRate / miniRate - 1) < 0.1);
});

test("both walls match the flight slope between portals without changing the preview", () => {
  const run = new WaveRun();
  run.ensureAhead(320);
  const preview = Array.from({ length: 320 }, (_, x) => ({ ...run.at(x) }));
  run.ensureAhead(10000);
  let pitch = 1;
  const minimum = [0, HEIGHT, HEIGHT];
  for (let x = 0; x < 10000; x++) {
    const wall = run.at(x);
    if (x < preview.length) assert.deepEqual(wall, preview[x]);
    for (const edge of ["top", "bottom"]) {
      const delta = Math.abs(wall[edge] - run.at(x - 1)[edge]);
      assert.ok(delta === 0 || delta === pitch, `wrong ${edge} pitch at ${x}`);
      if (wall.gate) assert.equal(delta, 0);
    }
    assert.ok(wall.top > 0 && wall.bottom < HEIGHT);
    minimum[pitch] = Math.min(minimum[pitch], wall.bottom - wall.top);
    if (x < 100) assert.ok(minimum[1] >= 52);
    if (wall.gate) pitch = wall.gate === "mini" ? 2 : 1;
  }
  assert.equal(minimum[1], 26);
  assert.equal(minimum[2], 34);
});

for (const mode of ["easy", "hard"]) {
  test(`both kinds of portal stay traversable in ${mode} mode`, () => checkPortals(mode));
}

function checkPortals(mode) {
  const run = new WaveRun(mode);
  let gates = 0;
  // At 144 Hz each update crosses at most one column, even at the fastest speed.
  for (let frame = 0; frame < 30000 && run.x < 13000; frame++) {
    run.ensureAhead(run.x + 320);
    const { x, y, mini } = run;
    const next = run.at(x + 1);
    const held = y >= (next.top + next.bottom) / 2;
    assert.ok(run.advance(1 / 144, held));
    if (run.x === x) continue;
    assert.equal(run.y - y, (held ? -1 : 1) * (mini ? 2 : 1));
    if (next.gate) {
      assert.equal(next.gate, mini ? "normal" : "mini");
      gates++;
    }
    assert.equal(run.mini, next.gate ? !mini : mini);
    assert.ok(run.at(run.x - LEAD_IN));
  }
  assert.equal(run.x, 13000);
  assert.equal(run.score, mode === "hard" ? Math.floor(13000 * hardMode.multiplier) : 13000);
  assert.ok(gates >= 2);
}

test("a long frame still collides with either wall", () => {
  for (const held of [true, false]) {
    const run = new WaveRun();
    assert.equal(run.advance(5, held), false);
    const { top, bottom } = run.at(run.x);
    assert.ok(held ? run.y <= top + 1 : run.y >= bottom - 1);
    const previous = run.at(run.x - 1);
    assert.ok(previous.trail > previous.top + 1 && previous.trail < previous.bottom - 1);
  }
});

test("practice protection keeps the glider in bounds and collisions resume immediately", () => {
  for (const held of [true, false]) {
    const run = new WaveRun();
    for (let frame = 0; frame < 60; frame++) {
      assert.ok(run.advance(1 / 60, held, true));
      const wall = run.at(run.x);
      assert.ok(run.y >= wall.top + 4 && run.y <= wall.bottom - 4);
    }
    assert.ok(run.x > 24);
    assert.equal(run.advance(1, held), false);
  }
});
