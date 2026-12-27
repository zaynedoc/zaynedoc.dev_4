import React from 'react';
import { AbsoluteFill, Easing, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { at, tween } from './parts';

// Seconds on the edit timeline, with click targets in the 1280 × 720 WPF viewport.
// A cut with no target skips a wait or a menu, without inventing a click.
const shots = [
  [0, 'home'],
  [1.10, 'scan', 173, 23],
  [2.02, 'release', 1061, 83],
  [2.98, 'cover', 923, 574],
  [4.32, 'tagged', 763, 496],
  [4.70, 'field', 754, 293],
  [6.02, 'progress', 1185, 684],
  [7.03, 'saved'],
  [7.98, 'album', 869, 435],
  [8.80, 'selected', 520, 377],
  [9.44, 'now', 115, 101],
  [10.34, 'now2'],
  [11.20, 'stats', 98, 23],
  [12.08, 'albums-stats', 152, 423],
  [12.74, 'return', 23, 23],
];
const editSeconds = 13.5;
const ease = Easing.bezier(0.45, 0, 0.18, 1);
const ramp = (t, start, end) => tween(t, start, end, 0, 1, ease);
const mix = (a, b, p) => a + (b - a) * p;
const shotAt = (t) => shots.findLast(([start]) => t >= start);

// Each zoom is anchored to a point on the original screen. Keep navigation and
// typography at their native proportions while drawing attention to small fields.
function camera(t) {
  const focus = (zoom, x, y) => ({ zoom, left: x * (1 - zoom), top: y * (1 - zoom) });
  if (t < 1.1) return focus(1 + 0.22 * ramp(t, 0.36, 1.12), 0, 0);
  if (t < 2.02) return focus(1 + 0.34 * ramp(t, 1.44, 2), 1280, 0);
  if (t < 2.98) return focus(1.24 + 0.09 * ramp(t, 2.02, 2.9), 640, 360);
  if (t < 4.32) return focus(1.55, 640, 360);
  if (t < 6.02) {
    const inField = ramp(t, 4.36, 4.87) - ramp(t, 5.42, 5.96);
    return focus(1 + 0.87 * inField, 796, 240);
  }
  if (t >= 7.03 && t < 7.98) return focus(1.42 + 0.13 * ramp(t, 7.03, 7.79), 640, 360);
  if (t >= 7.98 && t < 9.44) return focus(1 + 0.32 * (ramp(t, 8.01, 8.71) - ramp(t, 8.8, 9.38)), 0, 590);
  if (t >= 9.44 && t < 11.20) return focus(1 + 0.09 * (ramp(t, 9.44, 10.44) - ramp(t, 10.64, 11.19)), 640, 385);
  return focus(1, 0, 0);
}

const screen = at(0, 0, 1280, 720);
function Screen({ name, style }) {
  return <Img src={staticFile('demo/' + name + '.png')} style={{ ...screen, ...style }} />;
}

function DisplayTitle({ t }) {
  // Reveal the captured WPF glyphs a character at a time, preserving the Japanese title.
  const edges = [722, 731, 736, 744, 755, 762, 767, 775, 780, 788, 796];
  const count = Math.min(10, Math.max(0, Math.floor((t - 4.77) * 17)));
  const right = edges[count];
  return (
    <>
      <Screen name="field" />
      <Screen name="typed" style={{ clipPath: `inset(281px ${1280 - right}px 416px 720px)` }} />
      <div style={{ ...at(720, 284, 2, 17), background: '#181a1e' }} />
      <div style={{ ...at(right, 284, 1, 17), background: '#f4f5f8' }} />
    </>
  );
}

const clicks = shots.filter((shot) => shot.length === 4).map(([time, , x, y]) => {
  const { zoom, left, top } = camera(time - 0.001);
  return { time, x: left + zoom * x, y: top + zoom * y };
});

function Cursor({ t }) {
  const previous = clicks.findLast((click) => click.time <= t);
  const next = clicks.find((click) => click.time > t);
  const since = t - (previous?.time ?? -10);
  const until = (next?.time ?? 20) - t;
  const start = Math.max((previous?.time ?? 0) + 0.08, (next?.time ?? 20) - 0.56);
  const p = next ? ramp(t, start, next.time - 0.05) : 0;
  const x = mix(previous?.x ?? 520, next?.x ?? 0, p);
  const y = mix(previous?.y ?? 254, next?.y ?? 0, p);
  const opacity = since + until < 1.1 || shotAt(t)[1] === 'cover' ? 1 :
    Math.max(1 - ramp(since, 0.09, 0.23), 1 - ramp(until, 0.43, 0.57));
  const wave = ramp(since, 0, 0.24);
  const press = 1 - 0.18 * (1 - ramp(Math.min(since, until), 0, 0.09));
  return (
    <div style={{ ...at(x, y, 0, 0), opacity }}>
      {wave < 1 && <div style={{ ...at(-31, -31, 62, 62), borderRadius: '50%',
        border: '2px solid #c4d6ff', transform: `scale(${0.23 + wave})`, opacity: 1 - wave }} />}
      <svg width="24" height="29" viewBox="0 0 38 45"
        style={{ transform: `scale(${press})`, transformOrigin: '0 0', filter: 'drop-shadow(0 2px 2px #0009)' }}>
        <path d="M2 2 L2 34 L10.8 25.7 L17.7 41 L24.4 37.7 L17.1 23.1 L29.2 22.9 Z"
          stroke="#101319" strokeWidth="2.6" fill="white" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

// The last screen has one new album at the front. Slide just that strip by
// one album pitch, keeping the rest of the home layout in registration.
function ReturnHome({ t }) {
  const p = ramp(t, 13.01, 13.46);
  const pitch = 188.5;
  return (
    <>
      <Screen name="return" />
      <Screen name="home" style={{ opacity: p }} />
      {p > 0 && p < 1 && (
        <AbsoluteFill style={{ clipPath: 'inset(219px 84px 272px 72px)' }}>
          <Screen name="return" style={{ left: -pitch * p, clipPath: 'inset(0 1022px 0 0)' }} />
          <Screen name="home" style={{ left: pitch * (1 - p), clipPath: 'inset(0 0 0 68px)' }} />
        </AbsoluteFill>
      )}
    </>
  );
}

function Scene({ t }) {
  const [start, name] = shotAt(t);
  if (name === 'field') return <DisplayTitle t={t} />;
  if (name === 'return') return <ReturnHome t={t} />;
  if (name === 'progress') {
    const index = Math.min(21, Math.floor(22 * (t - start) / (7.03 - start)));
    return <Screen name={'progress-' + String(index).padStart(2, '0')} />;
  }
  return <Screen name={name} />;
}

export function ProjectDemo() {
  // Stretch all cues together, including cursor motion and the return to Home.
  const t = (useCurrentFrame() / useVideoConfig().durationInFrames) * editSeconds;
  const { left, top, zoom } = camera(t);
  return (
    <AbsoluteFill style={{ background: '#111215', overflow: 'hidden' }}>
      <div style={{ ...screen, transformOrigin: '0 0', transform: `translate(${left}px,${top}px) scale(${zoom})` }}>
        <Scene t={t} />
      </div>
      <Cursor t={t} />
    </AbsoluteFill>
  );
}
