import { HEIGHT, LEAD_IN, type WaveRun } from "./course";

type Brush = CanvasRenderingContext2D;

export const CRASH_MS = 680;

// Two headings on the same 7×7 grid. Each row is [first pixel, width].
const diagonal = [[3, 1], [3, 2], [2, 3], [0, 6], [1, 5], [3, 4], [5, 2]];
const steep = [[4, 1], [4, 2], [1, 5], [0, 7], [1, 5], [3, 3], [4, 2]];

// Fixed directions keep the burst stable as the particles separate.
const fragments = [
  [-21, -6], [-13, -17], [-5, -12], [2, -23], [10, -14], [21, -17],
  [15, -3], [25, 4], [11, 9], [6, 17], [-4, 10], [-12, 16], [-17, 6], [-10, 1],
];

export function createPainter(ctx: Brush) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const colors = getComputedStyle(ctx.canvas);
  const ink = colors.getPropertyValue("--ink").trim();
  const plum = colors.getPropertyValue("--accent").trim();

  // Both banks dissolve into the page's own gradient.
  const rock = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  rock.addColorStop(0, "transparent");
  rock.addColorStop(0.26, plum);
  rock.addColorStop(0.74, plum);
  rock.addColorStop(1, "transparent");

  function pixel(x: number, y: number, strength = 1, w = 1, h = 1) {
    ctx.globalAlpha = strength;
    ctx.fillRect(x, y, w, h);
  }

  function gate(x: number, y: number, height: number, mini: boolean) {
    ctx.fillStyle = plum;
    for (let dy = -height; dy <= height; dy++) {
      const dx = Math.round(5 * Math.sqrt(1 - (dy / height) ** 2));
      pixel(x - dx, y + dy, 0.42, 2);
      pixel(x + dx, y + dy, 0.95, 2);
    }
    // Inward chevrons switch to steep flight, outward ones restore 45°.
    for (const sign of [-1, 1]) {
      for (let d = -3; d <= 3; d++) {
        const tip = (mini ? 4 : 7) + Math.abs(d) * (mini ? 1 : -1);
        pixel(x + d, y + sign * tip, 1, 2);
      }
    }
  }

  function glider(x: number, y: number, run: WaveRun, progress: number) {
    const opacity = Math.max(0, 1 - progress * 1.5);
    ctx.fillStyle = ink;
    ctx.save();
    ctx.translate(x, y + (run.rising ? 1 : 0));
    if (run.rising) ctx.scale(1, -1);
    const sprite = run.mini ? steep : diagonal;
    sprite.forEach(([start, length], row) => pixel(start - 3, row - 3, opacity, length));
    if (opacity > 0) ctx.clearRect(0, 0, 1, 1);
    ctx.restore();

    if (progress <= 0 || progress >= 1 || reducedMotion.matches) return;
    const spread = 1 - (1 - progress) ** 3;
    const fall = 9 * progress ** 2;
    fragments.forEach(([dx, dy], index) => {
      const size = index % 3 === 0 && progress < 0.6 ? 2 : 1;
      ctx.fillStyle = index % 2 ? plum : ink;
      pixel(x + Math.round(dx * spread), y + Math.round(dy * spread + fall), 1 - progress, size, size);
    });
  }

  return (run: WaveRun, showPlayer: boolean, crashProgress = 0) => {
    const width = ctx.canvas.width;
    const player = Math.min(LEAD_IN - 1, Math.round(width * 0.2));
    const left = run.x - player;
    run.ensureAhead(left + width);
    ctx.clearRect(0, 0, width, HEIGHT);
    ctx.fillStyle = rock;
    ctx.globalAlpha = 0.22;
    for (let x = 0; x < width; x++) {
      const { top, bottom } = run.at(left + x);
      ctx.fillRect(x, 0, 1, top);
      ctx.fillRect(x, bottom, 1, HEIGHT - bottom);
    }

    ctx.fillStyle = plum;
    for (let x = 0; x < width; x++) {
      const world = left + x;
      const { top, bottom, gate: mode, trail } = run.at(world);
      // Fill the extra pixel on the rock side of every 2:1 step.
      const previous = run.at(world - 1);
      const ceilingHeight = Math.max(1, Math.abs(previous.top - top));
      const floorHeight = Math.max(1, Math.abs(previous.bottom - bottom));
      pixel(x, top + 1 - ceilingHeight, 0.86, 1, ceilingHeight);
      pixel(x, top - 2, 0.25, 1, 2);
      pixel(x, bottom, 0.86, 1, floorHeight);
      pixel(x, bottom + 1, 0.25, 1, 2);
      if (world % 2 === 0) {
        pixel(x, top - 4, 0.2);
        pixel(x, bottom + 4, 0.2);
      }
      if (mode) gate(x, HEIGHT / 2, HEIGHT / 2 - top - 3, mode === "mini");
      if (showPlayer && trail !== undefined && x < player) {
        const next = run.at(world + 1).trail ?? run.y;
        pixel(x, Math.min(trail, next), (x / player) * (1 - crashProgress), 1, Math.abs(next - trail) + 1);
      }
    }

    // Sparse, slower-moving pinpoints behind the path.
    for (let x = 0; x < width; x++) {
      const key = x + Math.floor(run.x / 3);
      if (key % 19 !== 7) continue;
      const y = HEIGHT / 2 + (key * 13) % 23 - 11;
      if (key % 4 === 0) {
        pixel(x - 1, y, 0.46, 3);
        pixel(x, y - 1, 0.46, 1, 3);
      } else {
        pixel(x, y, 0.3);
      }
    }
    if (showPlayer) glider(player, run.y, run, crashProgress);
  };
}
