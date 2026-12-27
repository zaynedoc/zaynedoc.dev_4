import React from 'react';
import {
  Img,
  staticFile,
  interpolate,
  Easing,
  useCurrentFrame,
  delayRender,
  continueRender,
  cancelRender,
} from 'remotion';

export const tracks = [
  ['fanfare (instrumental)', 'Fanfare', '2:17'],
  ['ナンセンス文学', 'Nonsense Literature', '3:27'],
  ['ドラマツルギー', 'Dramaturgy', '3:59'],
  ['ホームシック', 'Homesick', '4:51'],
  ['あの娘シークレット', 'That Girl Secret', '3:55'],
  ['会心劇', 'Kaishin Geki', '4:39'],
  ['ふりをした。', 'Pretending', '3:55'],
  ['羊を数えて', 'Counting Sheep', '4:31'],
  ['お気に召すまま', 'As You Like It', '4:10'],
  ['paradigm (instrumental)', 'Paradigm', '1:58'],
];
export const duration = tracks.reduce((n, [, , s]) => n + Number(s[0]) * 60 + Number(s.slice(-2)), 0);
export const total = Math.floor(duration / 60) + ':' + String(duration % 60).padStart(2, '0');
const handle = delayRender('Load Opacity type');
Promise.all(
  [400, 500, 600, 700].map(async (weight) => {
    const face = new FontFace('Opal', 'url("' + staticFile('Zalando' + weight + '.ttf') + '")', {
      weight: String(weight),
    });
    document.fonts.add(await face.load());
  }),
)
  .then(() => continueRender(handle))
  .catch(cancelRender);
export const ink = '#F4F5F8',
  sub = '#B8BDC7',
  blue = '#B7CCFF',
  line = '#353946',
  card = 'linear-gradient(105deg,#27282B,#212225)';
export const at = (left, top, width, height) => ({ position: 'absolute', left, top, width, height });
export const row = (gap = 0) => ({ display: 'flex', alignItems: 'center', gap });
export const smooth = Easing.bezier(0.22, 0.82, 0.22, 1);
export const glide = Easing.bezier(0.55, 0.04, 0.2, 1);
export const tween = (f, a, b, x = 0, y = 1, easing = smooth) =>
  interpolate(f, [a, b], [x, y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });
export const icon = (n, size) => (
  <Img src={staticFile('i' + n + '.svg')} style={{ width: size, height: size, objectFit: 'contain' }} />
);
export function Button({ children, w, primary = false, style = {}, press = 0, lit = 0 }) {
  return (
    <div
      style={{
        ...row(10),
        justifyContent: 'center',
        height: 50,
        width: w,
        borderRadius: 10,
        fontSize: 20,
        fontWeight: 500,
        whiteSpace: 'nowrap',
        border: '1.3px solid ' + (primary ? ink : lit > 0.6 ? blue : line),
        background: primary ? ink : 'rgba(141,167,214,' + lit * 0.15 + ')',
        color: primary ? '#101826' : ink,
        transform: 'scale(' + (1 - press * 0.05) + ')',
        ...style,
      }}
    >
      {children}
    </div>
  );
}
export const Check = () => (
  <span
    style={{ ...row(), justifyContent: 'center', width: 21, height: 21, borderRadius: 5, background: blue }}
  >
    {icon(48, 17)}
  </span>
);
export const Art = ({ size, style = {} }) => (
  <Img
    src={staticFile('bunka.jpg')}
    style={{ width: size, height: size, borderRadius: 10, objectFit: 'cover', ...style }}
  />
);

// A transparent hub, reflective recording surface and an iridescent diffraction band.
export function Disc() {
  const f = useCurrentFrame();
  const angle = tween(f, 0, 83, -44, 38, glide) + tween(f, 135, 190, 0, 110, glide);
  const circle = { position: 'absolute', inset: 0, borderRadius: '50%' };
  const silver =
    'conic-gradient(from 4deg,#aab4c3 0deg,#e8eef2 17deg,#949eac 36deg,#576375 52deg,#a1b4cf 62deg,#fbfcff 80deg,#d8e0ed 92deg,#74849c 123deg,#bbc1cb 144deg,#fff 159deg,#aab4c3 180deg,#eef3f8 197deg,#9aa7bc 213deg,#556577 232deg,#98a6c4 245deg,#fbfcff 266deg,#aab5c2 284deg,#6a7d94 301deg,#bbc1cb 324deg,#fff 339deg,#aab4c3)';
  const rainbow =
    'conic-gradient(from 0deg, transparent 0deg,transparent 26deg,#5b80ff88 37deg,#66efffaa 42deg,#83ffce77 45deg,#f4ff9688 48deg,#ffb573aa 51deg,#f893a588 54deg,transparent 63deg,transparent 96deg,#d2a9ff88 114deg,#6b97ff77 118deg,#52f9ff99 122deg,transparent 145deg,transparent 201deg,#578bff99 215deg,#54f8ff99 219deg,#92ffc077 223deg,#fff896aa 227deg,#ffbf88aa 230deg,#ff879e77 233deg,transparent 244deg,transparent 274deg,#d2a9ff99 293deg,#6ba6ffbb 299deg,#64efff99 303deg,transparent 321deg)';
  return (
    <div style={{ ...at(0, 0, 455, 455), filter: 'drop-shadow(0 18px 20px #0008)' }}>
      <div
        style={{
          ...circle,
          background:
            'radial-gradient(circle,transparent 8.6%,#111924 8.8%,#d4dce5 9.3%,#708198 9.9%,#4c546055 10.3%,#8593a088 15%,#d1dcf2 15.5%,#768191 16%,#404958 17%,#b7c1cd 17.6%,#4b5769 22%,#ddedff 23%,#778899 68.5%,#f8fbff 69.2%,#757e8e 69.6%,#c6cddb 70%,#2c3341 70.6%)',
        }}
      />
      <div
        style={{
          ...circle,
          transform: 'rotate(' + angle + 'deg)',
          background: silver,
          maskImage: 'radial-gradient(circle,transparent 17.6%,black 17.8%, black 68.5%,transparent 68.8%)',
        }}
      />
      <div
        style={{
          ...circle,
          transform: 'rotate(' + angle * 0.78 + 'deg)',
          background: rainbow,
          maskImage: 'radial-gradient(circle,transparent 23%,black 41%,black 68%,transparent 68.6%)',
        }}
      />
      <div
        style={{
          ...circle,
          background:
            'repeating-radial-gradient(circle,#fff2 0px,transparent 0.7px,#20294516 1px,transparent 1.8px)',
          maskImage: 'radial-gradient(circle, transparent 26%,black 26.3%,black 68%,transparent 68.4%)',
        }}
      />
      <div
        style={{
          ...circle,
          inset: 147,
          border: '1px solid #ffffffc9',
          boxShadow: '0 0 0 2px #36425550, inset 0 0 0 4px #2739574d',
        }}
      />
    </div>
  );
}
export const clicks = [53, 141, 208, 294];
export const pressAt = (f, c) => tween(f, c - 3, c) - tween(f, c, c + 5);
export function Pointer() {
  const f = useCurrentFrame();
  const paths = [
    [0, 966, 365],
    [21, 938, 346],
    [50, 1091, 85],
    [59, 1091, 85],
    [92, 702, 351],
    [103, 702, 351],
    [137, 1093, 681],
    [151, 1093, 681],
    [166, 1125, 658],
    [177, 1125, 658],
    [204, 1289, 735],
    [213, 1289, 735],
    [232, 1330, 755],
    [262, 1268, 621],
    [290, 1076, 524],
    [300, 1076, 524],
    [324, 1163, 599],
  ];
  const move = (i) =>
    interpolate(
      f,
      paths.map((k) => k[0]),
      paths.map((k) => k[i]),
      { easing: glide, extrapolateRight: 'clamp' },
    );
  const click = clicks.reduce((a, c) => (f >= c - 3 ? c : a), -100);
  const visible = tween(f, 15, 23) - tween(f, 213, 224) + tween(f, 262, 270) - tween(f, 299, 311);
  const ripple = tween(f, click, click + 15);
  return (
    <div style={{ ...at(move(1), move(2), 42, 48), opacity: visible, pointerEvents: 'none' }}>
      {f >= click && ripple < 1 && (
        <div
          style={{
            ...at(-43, -43, 86, 86),
            border: '2px solid #a4c6ff',
            background: '#9cbfff4a',
            borderRadius: '50%',
            opacity: 1 - ripple,
            transform: 'scale(' + (ripple + 0.2) + ')',
          }}
        />
      )}
      <svg
        width="38"
        height="45"
        viewBox="0 0 38 45"
        style={{
          filter: 'drop-shadow(0 2px 2px #0009)',
          transformOrigin: '0 0',
          transform: 'scale(' + (1 - 0.18 * pressAt(f, click)) + ')',
        }}
      >
        <path
          d="M2 2 L2 34 L10.8 25.7 L17.7 41 L24.4 37.7 L17.1 23.1 L29.2 22.9 Z"
          stroke="#101319"
          strokeWidth="2.6"
          fill="white"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
export function Modal({ done = false }) {
  const f = useCurrentFrame(),
    start = done ? 255 : 64,
    end = done ? 296 : 143;
  const enter = tween(f, start, start + 12),
    leave = tween(f, end, end + 10);
  if (f < start || f > end + 10) return null;
  const scale = (done ? 1.25 : 1) * (0.94 + 0.06 * enter + 0.025 * leave);
  const rect = done ? [677, 259, 130] : [820, 637, 131];
  return (
    <div style={{ ...at(0, 0, 1440, 810), opacity: enter - leave, background: '#05070ab8' }}>
      <div
        style={{
          ...at('50%', '50%', done ? 872 : 1016, done ? 382 : 760),
          transform:
            'translate(-50%,-50%) translateY(' +
            ((1 - enter) * 22 - leave * 15) +
            'px) scale(' +
            scale +
            ')',
        }}
      >
        <Img src={staticFile(done ? 'complete.png' : 'releases.png')} style={{ width: '100%' }} />
        <div
          style={{
            ...at(...rect, 46),
            borderRadius: 9,
            background: '#405e94',
            opacity: 0.08 * tween(f, end - 13, end - 6) + 0.2 * pressAt(f, end - 2),
          }}
        />
      </div>
    </div>
  );
}
