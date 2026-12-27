import React from 'react';
import { AbsoluteFill, Easing, useCurrentFrame } from 'remotion';
import {
  Art,
  Button,
  Check,
  Disc,
  Modal,
  Pointer,
  at,
  blue,
  card,
  glide,
  icon,
  ink,
  line,
  pressAt,
  row,
  sub,
  total,
  tracks,
  tween,
} from './parts';

const head = (title) => <span style={{ fontSize: 42, fontWeight: 700, letterSpacing: -1.2 }}>{title}</span>;
const muted = { color: sub, fontSize: 19, fontWeight: 400 };
const folder = 'Music  /  Eve  /  文化';

function Header() {
  const f = useCurrentFrame(),
    rip = tween(f, 209, 220),
    album = tween(f, 296, 307);
  return (
    <div style={{ ...at(72, 48, 1296, 64), ...row(26) }}>
      {head(f >= 297 ? 'Album' : f >= 255 ? 'Rip complete' : f >= 212 ? 'Ripping CD' : 'Rip CD')}
      {f < 255 && <span style={{ ...row(8), ...muted }}>{icon(16, 26)} Audio CD (D:)</span>}
      {f < 220 && (
        <div style={{ ...at(778, 6, 518, 52), ...row(22), justifyContent: 'flex-end', opacity: 1 - rip }}>
          <span style={{ ...muted, fontWeight: 500 }}>MusicBrainz</span>
          <Button w={159} lit={tween(f, 39, 49) - tween(f, 61, 70)} press={pressAt(f, 53)}>
            Auto search
          </Button>
          <span style={{ width: 165, textAlign: 'center' }}>Search manually</span>
        </div>
      )}
      {album > 0 && (
        <Button w={180} style={{ marginLeft: 'auto', opacity: album }}>
          Edit metadata
        </Button>
      )}
    </div>
  );
}

function Record() {
  const f = useCurrentFrame();
  const enter = tween(f, 0, 36),
    match = tween(f, 141, 168, 0, 1, glide),
    rip = tween(f, 210, 225),
    album = tween(f, 296, 316);
  const progress =
    tween(f, 218, 233, 0, 0.086, Easing.linear) +
    tween(f, 233, 234, 0, 0.78) +
    tween(f, 234, 254, 0, 0.134);
  const size = 421 - 42 * rip + 54 * album;
  return (
    <div style={at(72, 141, 465, 629)}>
      {f < 218 && (
        <div
          style={{
            ...at(-5 + match * 70, 25 - 29 * match, 455, 455),
            opacity: 1 - tween(f, 186, 215),
            transform:
              'scale(' + (0.92 + 0.08 * enter - 0.16 * match) + ') rotate(' + -18 * (1 - enter) + 'deg)',
          }}
        >
          <Disc />
        </div>
      )}
      {f >= 141 && (
        <Art
          size={size}
          style={{
            ...at(0, 14 * (1 - rip), size, size),
            boxShadow: '0 18px 38px #0007',
            opacity: tween(f, 141, 156),
            transform: 'translateX(' + -125 * (1 - match) + 'px) rotate(' + -5 * (1 - match) + 'deg)',
          }}
        />
      )}
      <div
        style={{
          ...at(0, 500 - 48 * match - 54 * rip + 55 * album, 462),
          textAlign: match < 0.5 ? 'center' : 'left',
          opacity: match < 0.5 ? 1 - tween(f, 138, 148) : tween(f, 152, 168),
        }}
      >
        {match < 0.5 ? (
          <>
            <div style={{ fontSize: 34, fontWeight: 600 }}>Audio CD</div>
            <div style={{ ...muted, marginTop: 7 }}>10 tracks · {total}</div>
          </>
        ) : (
          <>
            <div style={{ fontSize: 38, fontWeight: 700, lineHeight: 1.2 }}>文化</div>
            <div style={{ ...muted, fontSize: 21, marginTop: 7 }}>Eve　·　10 tracks　·　{total}</div>
          </>
        )}
      </div>
      {rip > 0 && album < 1 && (
        <div style={{ ...at(0, 511, 379), opacity: rip - album }}>
          <div style={{ ...row(), justifyContent: 'space-between', fontSize: 21 }}>
            <span>
              {progress > 0.999
                ? 'Rip complete'
                : 'Track ' + (1 + Math.min(9, Math.floor(progress * 10))) + ' of 10'}
            </span>
            <span style={{ color: blue }}>{Math.round(progress * 100)}%</span>
          </div>
          <div style={{ marginTop: 12, background: line, borderRadius: 3, height: 6 }}>
            <div style={{ background: blue, borderRadius: 3, height: 6, width: 100 * progress + '%' }} />
          </div>
          <div style={{ ...muted, marginTop: 14 }}>FLAC　·　{folder}</div>
        </div>
      )}
      {album > 0 && (
        <div
          style={{
            ...at(0, 558, 470),
            ...row(10),
            opacity: album,
            transform: 'translateY(' + (1 - album) * 20 + 'px)',
          }}
        >
          <Button w={135} primary>
            Play album
          </Button>
          <Button w={123}>{icon(1, 19)}Shuffle</Button>
          <Button w={157}>Add to playlist</Button>
        </div>
      )}
    </div>
  );
}
function TrackPanel() {
  const f = useCurrentFrame();
  const matched = tween(f, 144, 175),
    rip = tween(f, 209, 222);
  const count =
    tween(f, 218, 233, 0, 0.92, Easing.linear) + tween(f, 233, 234, 0, 7.55) + tween(f, 234, 254, 0, 1.53);
  const height = 552 + 74 * rip,
    top = 141;
  const status = f >= 212 && f < 298,
    library = f >= 298;
  return (
    <div
      style={{
        ...at(584, top, 784, height),
        borderRadius: 18,
        background: card,
        overflow: 'hidden',
        padding: '0 30px',
      }}
    >
      <div style={{ ...row(18), height: 78 }}>
        <strong style={{ fontSize: 31, letterSpacing: -0.5 }}>{'Tracks'}</strong>
        <span style={{ ...muted }}>
          {library ? '10 tracks' : status ? Math.floor(count) + ' complete' : '10 selected'}
        </span>
        {matched > 0.4 && !status && !library && (
          <span style={{ marginLeft: 'auto', color: sub, fontSize: 17, opacity: matched }}>
            Display titles are local only.
          </span>
        )}
      </div>
      {!status && (
        <div
          style={{
            ...row(),
            height: 40,
            position: 'relative',
            ...muted,
            fontSize: 17,
            borderBottom: '1px solid ' + line,
          }}
        >
          {!library && <Check />}
          <span style={{ ...at(library ? 4 : 44, 6) }}>{library ? '#' : 'No.'}</span>
          <span style={at(library ? 57 : 92, 6)}>{library ? 'Display title' : 'Title'}</span>
          {!library && <span style={{ ...at(324, 6), opacity: matched }}>Display title</span>}
          <span style={at(library ? 360 : 536, 6)}>
            {library ? 'Title' : matched > 0.4 ? 'Artist' : ''}
          </span>
          <span style={at(621, 6)}>Length</span>
        </div>
      )}
      {tracks.map(([jp, en, len], i) => {
        const show = tween(f, 145 + i * 2, 156 + i * 2);
        const reveal = tween(f, 0 + i * 1.1, 13 + i * 1.1);
        const active = status && i === Math.floor(count);
        const saved = i < Math.floor(count);
        const h = library ? 49 : status ? 42 + 12 * rip : 42;
        const start = library ? 57 : status ? 64 : 92;
        return (
          <div
            key={jp}
            style={{
              ...row(),
              fontSize: 19,
              height: h,
              position: 'relative',
              opacity: 0.28 + 0.72 * reveal,
              transform: 'translateY(' + 12 * (1 - reveal) + 'px)',
            }}
          >
            {active && (
              <div style={{ ...at(-10, 1, 744, h - 2), borderRadius: 6, background: '#29364D' }} />
            )}
            {!library && !status && <Check />}
            <span style={{ position: 'absolute', left: library ? 4 : status ? 8 : 44, ...muted }}>
              {i + 1}
            </span>
            {show < 1 && (
              <span
                style={{
                  position: 'absolute',
                  left: start,
                  opacity: 1 - show,
                  transform: 'translateY(' + -8 * show + 'px)',
                }}
              >
                Track {String(i + 1).padStart(2, '0')}
              </span>
            )}
            {show > 0 && (
              <span
                style={{
                  position: 'absolute',
                  left: start,
                  opacity: show,
                  color: active ? blue : ink,
                  transform: 'translateY(' + 8 * (1 - show) + 'px)',
                }}
              >
                {library ? en : jp}
              </span>
            )}
            {!library && !status && (
              <span style={{ position: 'absolute', left: 324, opacity: show, fontSize: 18 }}>{en}</span>
            )}
            {!status && (
              <span
                style={{
                  position: 'absolute',
                  left: library ? 360 : 536,
                  color: library ? sub : ink,
                  opacity: show,
                }}
              >
                {library ? jp : 'Eve'}
              </span>
            )}
            <span
              style={{
                position: 'absolute',
                left: status ? 485 : 622,
                color: sub,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {len}
            </span>
            {library && <span style={{ position: 'absolute', right: 2, ...row() }}>{icon(37, 24)}</span>}
            {status && (
              <span style={{ position: 'absolute', right: 7, ...muted, ...row() }}>
                {saved ? (
                  icon(52, 22)
                ) : active ? (
                  <div style={{ width: 107, height: 6, borderRadius: 4, background: line }}>
                    <div
                      style={{
                        height: 6,
                        borderRadius: 4,
                        width: 100 * (count - i) + '%',
                        background: blue,
                      }}
                    />
                  </div>
                ) : (
                  'Waiting'
                )}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Footer() {
  const f = useCurrentFrame();
  if (f > 220) return null;
  const m = tween(f, 150, 172);
  return (
    <div style={{ ...at(72, 711, 1296, 56), ...row(20), opacity: 1 - tween(f, 209, 219) }}>
      <span style={muted}>Save to</span>
      <span>{m > 0.3 ? folder : 'Music'}</span>
      <span style={{ color: blue, textDecoration: 'underline', textUnderlineOffset: 5, fontSize: 19 }}>
        Change folder
      </span>
      <Button w={125} style={{ marginLeft: 'auto' }}>
        FLAC {icon(51, 20)}
      </Button>
      <Button w={168} primary press={pressAt(f, 208)}>
        Start ripping
      </Button>
    </div>
  );
}
export function Collector() {
  const f = useCurrentFrame();
  const bg = tween(f, 0, 40),
    match = tween(f, 141, 173);
  const dolly =
    1 + 0.026 * (1 - bg) + 0.035 * (tween(f, 48, 72) - tween(f, 140, 167)) + 0.012 * tween(f, 300, 359);
  return (
    <AbsoluteFill style={{ background: '#111215', overflow: 'hidden' }}>
      <div
        style={{
          ...at(0, 0, 1440, 810),
          transformOrigin: '0 0',
          transform: 'scale(' + 1920 / 1440 + ')',
          color: ink,
          fontFamily: 'Opal, "Yu Gothic", "Meiryo", sans-serif',
          fontWeight: 500,
          fontSize: 20,
          whiteSpace: 'nowrap',
        }}
      >
        <div
          style={{
            ...at(0, 0, 1440, 810),
            transform: 'scale(' + dolly + ')',
            background:
              'radial-gradient(ellipse 64% 88% at 16% 47%,rgba(69,91,128,' +
              (0.31 - 0.18 * match) +
              '),transparent 75%)',
          }}
        >
          <Header />
          <Record />
          <TrackPanel />
          <Footer />
        </div>
        <Modal />
        <Modal done />
        <Pointer />
      </div>
    </AbsoluteFill>
  );
}
