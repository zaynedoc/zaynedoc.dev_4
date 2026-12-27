import React from 'react';
import {
  AbsoluteFill,
  Freeze,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
  delayRender,
  continueRender,
  cancelRender,
} from 'remotion';
import { Disc, tween, at, glide, row, ink, blue, sub, card, line } from './parts';

const fontHandle = delayRender('Portfolio display face');
new FontFace('Portfolio', 'url("' + staticFile('intro/Portfolio.ttf') + '")', { weight: '500' })
  .load()
  .then((face) => {
    document.fonts.add(face);
    continueRender(fontHandle);
  })
  .catch(cancelRender);

// Cues use a 30-unit clock so the motion can be rendered at 30 or 60 fps.
const useClock = () => (useCurrentFrame() * 30) / useVideoConfig().fps;
const move = (t, a, b, x = 0, y = 1) => tween(t, a, b, x, y, glide);
const mix = (x, y, p) => x + (y - x) * p;
const pop = (t, a, d = 14) => tween(t, a, a + d, 0, 1, Easing.bezier(0.22, 0.88, 0.3, 1.13));
const center = (x, y, w, h = w, s = 1, r = 0) => ({
  ...at(x - w / 2, y - h / 2, w, h),
  transform: 'scale(' + s + ') rotate(' + r + 'deg)',
});
const stage = { ...at(0, 0, 1600, 900) };
const middle = { display: 'flex', alignItems: 'center', justifyContent: 'center' };
const face = 'Portfolio, Opal, sans-serif';
const ty = (size, weight = 500) => ({
  fontSize: size,
  lineHeight: 1.15,
  letterSpacing: -0.025 * size,
  fontWeight: weight,
});
const img = (src, w, h = w, style = {}) => (
  <Img
    src={staticFile('intro/' + src)}
    style={{ width: w, height: h, display: 'block', objectFit: 'contain', ...style }}
  />
);
const icon = (i, size) => img('i' + i + '.svg', size);
const art = (name, w, rad = 9) => img(name + '.jpg', w, w, { borderRadius: rad, objectFit: 'cover' });
const soft = '0 25px 46px -15px #20073531,0 4px 12px -3px #29074415,inset 0 1px 2px white';
const purple = '#6b318c';
const applications = [
  ['wmpl', 'WMPL', 'Rip & play', 162],
  ['picard', 'Picard', 'Tag files', 133],
  ['wrap', 'WMPL Wrap', 'Track listens', 146],
  ['discord', 'Discord', 'Share status', 126],
];
function CD({ x, y, size, spin = 0, opacity = 1 }) {
  return (
    <div style={{ ...center(x, y, 455, 455, size / 455, spin), opacity }}>
      <Disc />
    </div>
  );
}
function Wire({ x1, x2, y, p, alpha = 1, dashed = false, dark = false }) {
  const color = dark ? blue : purple;
  const len = Math.max(0, x2 - x1),
    end = x1 + len * Math.min(p, 1);
  if (len < 5 || p <= 0 || alpha <= 0) return null;
  return (
    <svg width={1600} height={900} style={{ ...stage, opacity: alpha, overflow: 'visible' }}>
      <line
        x1={x1}
        y1={y}
        x2={end}
        y2={y}
        stroke={color}
        strokeWidth={3}
        opacity={0.52}
        strokeDasharray={dashed ? '8 12' : undefined}
        strokeLinecap="round"
      />
      {p < 1 && <circle cx={end} cy={y} r={6} fill={color} />}
      {!dashed && p > 0.98 && (
        <path
          d={'M' + (end - 11) + ' ' + (y - 10) + 'l11 10 -11 10'}
          stroke={color}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={3}
        />
      )}
    </svg>
  );
}
function Paper() {
  const t = useClock();
  if (t > 198) return null;
  const issue = move(t, 31, 51),
    combine = move(t, 115, 141),
    expand = move(t, 172, 192);
  const opening = tween(t, 0, 25),
    out = move(t, 28, 49);
  const y = 420;
  const xs = [260, 620, 980, 1340],
    oc = 582,
    dc = 1054;
  const copy = tween(t, 113, 124);
  // Drive the expanding tile and the traveling mark with one curve.
  // The left edge moves farther than the mark, so it always stays ahead.
  const tileLeft = mix(oc - 109.5, -282, expand);
  const tileTop = mix(y - 109.5, -54, expand);
  const tileWidth = mix(oc + 109.5, 1774, expand) - tileLeft;
  const tileHeight = mix(y + 109.5, 954, expand) - tileTop;
  const markLeft = mix(oc - 109.5, -248, expand) - tileLeft;
  const markTop = y - 109.5 - tileTop;
  return (
    <div
      style={{
        ...stage,
        background: 'radial-gradient(ellipse 68% 86% at 52% 25%,white,#fbf7fd 61%,#f2e6fb 120%)',
        fontFamily: face,
        color: '#190625',
      }}
    >
      <svg width="1600" height="900" style={{ ...stage }}>
        {[0, 1].map((i) => (
          <g key={i} fill="none" stroke="#6b318c" strokeWidth="1.4" opacity=".075">
            {Array.from({ length: 10 }, (_, j) => (
              <circle
                key={j}
                cx={i ? 1690 : -110}
                cy={i ? 940 : 0}
                r={303 + j * 16 + 22 * Math.sin(t / 40)}
              />
            ))}
          </g>
        ))}
      </svg>
      {t < 54 && (
        <>
          <CD
            x={mix(813 + 116 * opening, xs[0], out)}
            y={mix(385, y, out) - 68 * Math.sin(Math.PI * out)}
            size={mix(375 + 12 * opening, 128, out)}
            spin={85 * opening + 255 * out}
            opacity={1 - tween(t, 42, 49)}
          />
          <div
            style={{
              ...center(
                778 - 90 * opening - 40 * out,
                385 + 90 * out,
                406,
                406,
                (0.94 + 0.06 * opening) * (1 - 0.36 * out),
                -6 + 6 * opening - 8 * out,
              ),
              opacity: 1 - tween(t, 30, 42),
              boxShadow: '0 26px 45px -12px #1c112a66',
              borderRadius: 11,
              overflow: 'hidden',
            }}
          >
            {art('ao', 406, 11)}
            <div
              style={{
                ...stage,
                width: 27,
                height: 406,
                background:
                  'linear-gradient(90deg,#14162599,#fff4 25%,#fff1 35%,#0a102755 88%,#ffffff60 94%,#fff1)',
              }}
            />
            <div
              style={{
                ...at(-360 + opening * 820, 0, 250, 410),
                transform: 'skewX(-20deg)',
                background: 'linear-gradient(90deg,transparent,#fff3,transparent)',
              }}
            />
          </div>
        </>
      )}
      <div
        style={{
          ...center(800 - 225 * issue, 699 - 514 * issue, 430, 105, 0.93 + 0.07 * opening),
          ...middle,
          ...ty(82),
          opacity: 1 - copy,
        }}
      >
        One CD.
      </div>
      <div
        style={{
          ...center(978, 185 + (1 - tween(t, 53, 65)) * 40, 460, 105),
          ...middle,
          ...ty(82),
          color: purple,
          opacity: tween(t, 53, 65) - copy,
        }}
      >
        Four apps.
      </div>
      <div
        style={{
          ...center(800, 185 + 32 * (1 - combine), 900, 105),
          ...middle,
          ...ty(82),
          opacity: tween(t, 125, 140) - tween(t, 172, 182),
        }}
      >
        One player.
      </div>
      {xs.slice(0, 3).map((x, i) => (
        <Wire
          key={i}
          x1={x + 119}
          x2={xs[i + 1] - 119}
          y={y}
          p={move(t, 48 + i * 9, 57 + i * 9)}
          alpha={1 - tween(t, 111, 121)}
          dashed={i === 2}
        />
      ))}
      <Wire x1={oc + 130} x2={dc - 105} y={y} p={move(t, 135, 149)} alpha={1 - tween(t, 171, 181)} dashed />
      {applications.map(([pic, name, action, w], i) => {
        const a = 42 + 9 * i,
          reveal = pop(t, a),
          visible = tween(t, a, a + 8);
        const end = i === 3,
          collapse = move(t, 114 + i * 2, 134 + i * 2);
        const px = mix(xs[i], end ? dc : oc, collapse),
          py = y + (end ? 0 : [-1, 0, 1][i] * 68 * Math.sin(Math.PI * collapse));
        const s = (0.58 + 0.42 * reveal) * (end ? 1 - 0.23 * collapse : 1 - 0.61 * collapse);
        return (
          <div
            key={pic}
            style={{
              opacity: visible * (end ? 1 - tween(t, 172, 183) : 1 - tween(t, 129 + i * 2, 135 + i * 2)),
            }}
          >
            <div
              style={{
                ...center(px, py, 202, 202, s),
                ...middle,
                background: 'linear-gradient(140deg,#fff,#fbf9fd)',
                borderRadius: 46,
                border: '1.4px solid #2e0b4214',
                boxShadow: soft,
              }}
            >
              {img(pic + '.png', w, w, { transform: i === 0 ? 'translateY(-8px)' : undefined })}
            </div>
            <div
              style={{
                ...center(px, 594 + (1 - reveal) * 45, 360, 91),
                textAlign: 'center',
                opacity: tween(t, a + 3, a + 11) * (end ? 1 : 1 - copy),
              }}
            >
              <div style={ty(38)}>{name}</div>
              <div
                style={{
                  ...ty(32),
                  marginTop: 10,
                  color: purple,
                  opacity: end ? 1 - Math.sin(Math.PI * collapse) : 1,
                }}
              >
                {end && collapse > 0.5 ? 'Optional' : action}
              </div>
            </div>
          </div>
        );
      })}
      {t >= 127 && (
        <>
          <div
            style={{
              ...at(tileLeft, tileTop, tileWidth, tileHeight),
              transform: 'scale(' + (0.42 + 0.58 * pop(t, 127, 17)) + ')',
              background: '#1e1e1e',
              borderRadius: 43,
              overflow: 'hidden',
              boxShadow: soft,
              opacity: tween(t, 127, 134),
            }}
          >
            {img('container.svg', 219, 219, at(markLeft, markTop, 219, 219))}
          </div>
          <div
            style={{
              ...center(oc, 594 + 24 * (1 - combine), 480, 91),
              textAlign: 'center',
              opacity: tween(t, 131, 144) - tween(t, 170, 180),
            }}
          >
            <div style={ty(38)}>Opacity</div>
            <div style={{ ...ty(32), marginTop: 10, color: purple }}>Rip, tag, play & track</div>
          </div>
        </>
      )}
    </div>
  );
}
const albumNames = ['beta', 'will', 'ao', 'xy', 'ray'];
const albumTitles = [
  'Minecraft – Volume Beta',
  'The World EP.Fin: Will',
  '蒼',
  'Pokémon X & Y',
  'Quietus Ray',
];
const artists = ['C418', 'ATEEZ', 'Eve × Sou', 'Game Freak', 'xi'];
const queue = [
  ['will', 'Crazy Form', 'ATEEZ', '3:18'],
  ['beta', 'Aria Math', 'C418', '5:10'],
  ['xy', 'Vaniville Town', 'Game Freak', '1:26'],
  ['ray', 'Quietus Ray', 'xi', '2:03'],
  ['will', 'Silver Light', 'ATEEZ', '3:50'],
];
function TagCard({ t }) {
  return (
    <div
      style={{
        ...center(800, 399, 305, 224, 0.72 + 0.28 * pop(t, 200)),
        background: card,
        borderRadius: 23,
        padding: '29px 27px',
        boxShadow: '0 20px 55px #0004',
        opacity: tween(t, 200, 209),
      }}
    >
      {['Chocolate Town', 'Eve × Sou', '蒼'].map((label, i) => (
        <div key={i} style={{ ...row(14), height: 55 }}>
          <div
            style={{
              ...middle,
              background: '#ffffff13',
              width: 39,
              height: 39,
              borderRadius: 8,
              color: blue,
              ...ty(23),
            }}
          >
            {['♪', '♬', '◉'][i]}
          </div>
          <div style={{ ...ty(25), overflow: 'hidden', width: 190 * tween(t, 201 + i * 4, 211 + i * 4) }}>
            {label}
          </div>
        </div>
      ))}
    </div>
  );
}
// A single horizontal handoff keeps the sleeve and the lockup in sync.
const handoff = (t) => tween(t, 380, 402, 0, 1, Easing.bezier(0.65, 0, 0.24, 1));
function Player() {
  const t = useClock();
  if (t < 181) return null;
  const appear = tween(t, 185, 198),
    shelf = move(t, 240, 262),
    playing = move(t, 292, 317),
    close = move(t, 365, 380);
  const albumX = mix(mix(1260, 800, shelf), 417, playing),
    albumY = mix(mix(399, 408, shelf), 320, playing);
  const size = mix(mix(265, 237, shelf), 458, playing);
  const play = tween(t, 269, 285);
  const active = tween(t, 302, 320);
  const elapsed = Math.max(0, (t - 275) / 30);
  const pct = (64 + elapsed) / 216;
  return (
    <div style={stage}>
      {/* Keep the light behind the player full bleed, even when the cover shrinks. */}
      <div
        style={{
          ...stage,
          opacity: appear,
          background:
            'radial-gradient(ellipse 58% 75% at ' + (76 - 50 * shelf) + '% 50%,#1e2c41,transparent 85%)',
        }}
      />
      {t < 265 && (
        <div
          style={{
            ...stage,
            opacity: 1 - tween(t, 241, 252),
            transform: 'translateX(' + -280 * shelf + 'px)',
          }}
        >
          <CD
            x={mix(800, 340, move(t, 183, 201))}
            y={399}
            size={271 * (0.74 + 0.26 * pop(t, 183))}
            spin={tween(t, 183, 250, 20, 170)}
            opacity={tween(t, 188, 198)}
          />
          <Wire x1={519} x2={610} y={399} p={move(t, 196, 205)} dark />
          <TagCard t={t} />
          <Wire x1={990} x2={1081} y={399} p={move(t, 209, 218)} dark />
          {['Rip CDs', 'Match tags', 'Play music'].map((label, i) => (
            <div
              key={label}
              style={{
                ...center(340 + i * 460, 610 + 24 * (1 - tween(t, 189 + i * 12, 202 + i * 12)), 410, 65),
                ...middle,
                ...ty(45, 600),
                opacity: tween(t, 191 + i * 12, 202 + i * 12),
              }}
            >
              {label}
            </div>
          ))}
        </div>
      )}
      {t >= 240 && t < 319 && (
        <div style={{ ...stage, opacity: tween(t, 245, 259) - tween(t, 292, 306) }}>
          <div
            style={{
              ...center(800, 437, 1400, 492, 0.95 + 0.05 * shelf),
              background: card,
              borderRadius: 24,
              boxShadow: '0 22px 65px #0003',
            }}
          />
          <div style={{ ...at(144, 218), ...ty(41, 700) }}>Recents</div>
          {albumNames.map((name, i) => {
            const dx = i - 2,
              p = move(t, 243 + Math.abs(dx) * 3, 262 + Math.abs(dx) * 3);
            return (
              <div
                key={name}
                style={{
                  ...center(
                    800 + dx * (270 * p + 105 * playing),
                    408 + 25 * (1 - p),
                    237,
                    237,
                    0.88 + 0.12 * p,
                  ),
                  opacity: p,
                }}
              >
                {dx !== 0 && art(name, 237)}
                <div
                  style={{
                    ...at(0, 254, 237),
                    opacity: tween(t, 266, 274),
                    ...ty(22, 600),
                    textOverflow: 'ellipsis',
                    overflow: 'hidden',
                  }}
                >
                  {albumTitles[i]}
                </div>
                <div style={{ ...at(0, 287, 237), opacity: tween(t, 266, 274), ...ty(21), color: sub }}>
                  {artists[i]}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {t >= 252 && t < 317 && (
        <div
          style={{
            ...center(800, 113 + 44 * (1 - play) - playing * 110, 1400, 107),
            ...row(19),
            background: card,
            padding: '13px 17px',
            opacity: play * (1 - playing),
          }}
        >
          {art('ao', 76, 6)}
          <div>
            <div style={ty(26, 600)}>Chocolate Town</div>
            <div style={{ ...ty(22), color: sub, marginTop: 5 }}>Eve × Sou</div>
          </div>
          <div style={{ ...center(700, 53, 350, 52), ...row(27), justifyContent: 'center' }}>
            {icon(28, 24)}
            {icon(2, 46)}
            {icon(3, 48)}
            {icon(4, 46)}
            {icon(5, 24)}
          </div>
          <div style={{ ...row(22), marginLeft: 'auto' }}>
            {icon(23, 29)}
            <div style={{ width: 118, height: 4, background: line }}>
              <div style={{ width: 45, height: 4, background: ink }} />
            </div>
            {icon(24, 28)}
          </div>
          <div style={{ ...at(0, 103, 1400, 4), background: line }}>
            <div style={{ width: 1400 * pct * play, height: 4, background: ink }} />
          </div>
        </div>
      )}
      <div
        style={{
          ...center(
            mix(albumX, 800, close) - 1080 * handoff(t),
            mix(albumY, 450, close),
            size,
            size,
            (0.74 + 0.26 * pop(t, 214, 17)) * (1 - 0.45 * close),
            -7 * (1 - tween(t, 214, 230)),
          ),
          boxShadow: '0 28px 56px #0006',
          borderRadius: 12,
          opacity: tween(t, 214, 225),
        }}
      >
        {art('ao', size, 11)}
      </div>
      {t >= 295 && (
        <div style={{ ...stage, opacity: active * (1 - tween(t, 365, 378)) }}>
          <div style={{ ...at(177, 586 + (1 - active) * 45, 480), textAlign: 'center' }}>
            <div style={ty(46, 700)}>Chocolate Town</div>
            <div style={{ ...ty(26), marginTop: 11, color: '#d1d2d8' }}>Eve × Sou　·　蒼</div>
            <div
              style={{
                width: 474,
                height: 5,
                background: line,
                borderRadius: 4,
                marginTop: 29,
                position: 'relative',
              }}
            >
              <div style={{ width: pct * 474, height: 5, background: ink }} />
              <div style={{ ...center(pct * 474, 2, 14), background: ink, borderRadius: 12 }} />
            </div>
            <div
              style={{ ...row(), justifyContent: 'space-between', marginTop: 11, ...ty(21), color: sub }}
            >
              <span>1:{String(4 + Math.floor(elapsed)).padStart(2, '0')}</span>
              <span>3:36</span>
            </div>
            <div style={{ ...row(36), justifyContent: 'center', marginTop: 5 }}>
              {icon(28, 29)}
              {icon(29, 54)}
              {icon(30, 84)}
              {icon(31, 54)}
              {icon(32, 26)}
            </div>
          </div>
          <div
            style={{
              ...at(750 + 115 * (1 - playing), 94, 715, 710),
              background: 'linear-gradient(132deg,#ffffff13,#ffffff0a)',
              borderRadius: 21,
              padding: 42,
            }}
          >
            <div style={{ ...row(), justifyContent: 'space-between', marginBottom: 25 }}>
              <span style={ty(41, 700)}>Up next</span>
              <span style={{ ...ty(22), color: sub, textDecoration: 'underline', textUnderlineOffset: 5 }}>
                Clear queue
              </span>
            </div>
            {queue.map(([pic, title, artist, len], i) => {
              const enter = tween(t, 306 + 3 * i, 322 + 3 * i);
              return (
                <div
                  key={title}
                  style={{
                    ...row(20),
                    height: 110,
                    opacity: enter,
                    transform: 'translateY(' + (1 - enter) * 36 + 'px)',
                  }}
                >
                  {icon(36, 24)}
                  {art(pic, 78, 7)}
                  <div>
                    <div style={ty(26, 600)}>{title}</div>
                    <div style={{ ...ty(22), color: sub, marginTop: 6 }}>{artist}</div>
                  </div>
                  <div style={{ marginLeft: 'auto', ...ty(22), color: sub }}>{len}</div>
                  {img('i37.svg', 28)}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
function Outro() {
  const t = useClock();
  if (t < 380) return null;
  const slide = handoff(t);
  const text = tween(t, 397, 412);
  const exit = move(t, 433, 440);
  return (
    <div
      style={{
        ...stage,
        opacity: 1 - exit,
        transform: 'scale(' + (1 + 0.035 * tween(t, 402, 435) - 0.055 * exit) + ')',
      }}
    >
      <div style={center(800 + 1080 * (1 - slide), 416, 448, 405)}>
        {img('combination-mark.svg', 448, 405)}
      </div>
      <div
        style={{
          ...center(800, 695 + 21 * (1 - text), 1120, 70),
          ...middle,
          ...ty(40, 400),
          color: '#cad3e5',
          opacity: text,
        }}
      >
        Rip CDs. Listen locally.
      </div>
    </div>
  );
}

// Use the real first frame, including the disc reflections, for the loop point.
function ReturnToCover() {
  const t = useClock();
  const { durationInFrames, fps } = useVideoConfig();
  const last = ((durationInFrames - 1) * 30) / fps;
  if (t < 435) return null;
  const dissolve = tween(t, 438, last, 0, 1, Easing.inOut(Easing.sin));
  const settle = tween(t, 436, last, 0, 1, Easing.out(Easing.cubic));
  return (
    <div style={{ ...stage, opacity: dissolve, transform: 'scale(' + (1 + 0.035 * (1 - settle)) + ')' }}>
      <Freeze frame={0}>
        <Paper />
      </Freeze>
    </div>
  );
}
export function Overview() {
  const { width } = useVideoConfig(),
    t = useClock();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#111215',
        color: ink,
        overflow: 'hidden',
        fontFamily: 'Opal,"Yu Gothic",sans-serif',
        whiteSpace: 'nowrap',
        fontWeight: 500,
      }}
    >
      <div style={{ ...stage, transformOrigin: '0 0', transform: 'scale(' + width / 1600 + ')' }}>
        <Paper />
        <div style={{ ...stage, background: '#111215', opacity: tween(t, 188, 198) }} />
        <Player />
        <Outro />
        <ReturnToCover />
      </div>
    </AbsoluteFill>
  );
}
