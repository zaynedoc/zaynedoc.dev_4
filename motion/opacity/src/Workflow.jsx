import React from 'react';
import { AbsoluteFill, Easing, Freeze, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Disc, at, tween } from './parts';

const accent = '#6b318c';
const ease = Easing.bezier(0.65, 0, 0.35, 1);
export const steps = [
  { label: 'CD', size: 134 },
  { label: 'WMPL', icon: 'wmpl.png', size: 166 },
  { label: 'Picard', icon: 'picard.png', size: 138 },
  { label: 'Discord', icon: 'discord.png', size: 130 },
  { label: 'History', size: 130 },
];
export const wrap = { label: 'Wrap', icon: 'wrap.png', size: 146 };

export function useCue() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (a, b) => tween(frame, a * fps, b * fps, 0, 1, ease);
}

export function Workflow({ connectors, children }) {
  return (
    <AbsoluteFill style={{ background: 'white', fontFamily: 'Portfolio, sans-serif',
      fontWeight: 500, fontSize: 48, lineHeight: 1.1, textAlign: 'center' }}>
      <svg width="1600" height="520" style={at(0, 0, 1600, 520)}
        stroke={accent} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
        {connectors}
      </svg>
      {children}
    </AbsoluteFill>
  );
}

export function Step({ step, x, y, opacity = 1, lift = 0, scale = 1, labelOpacity = 1 }) {
  const { label, icon, size } = step;
  return (
    <div style={{ ...at(x - 150, y - 90, 300, 200), opacity }}>
      <div style={{ height: 180, display: 'grid', placeItems: 'center',
        transform: lift || scale !== 1 ? `translateY(${-lift}px) scale(${scale})` : undefined }}>
        {icon ? (
          <Img src={staticFile('intro/' + icon)}
            style={{ width: size, height: size, objectFit: 'contain', marginTop: icon === 'wmpl.png' ? -14 : 0 }} />
        ) : label === 'CD' ? (
          <div style={{ ...at(150, 90, 0, 0), transform: 'scale(' + size / 455 + ')' }}>
            <div style={at(-227.5, -227.5, 455, 455)}>
              <Freeze frame={30}><Disc /></Freeze>
            </div>
          </div>
        ) : (
          <svg width={size} height={size} viewBox="0 0 130 130">
            <rect x="2" y="2" width="126" height="126" rx="28" fill="none" stroke={accent}
              strokeWidth="4" strokeDasharray="11 12" strokeLinecap="round" />
            <text x="65" y="91" fontSize="78" fill={accent} textAnchor="middle">?</text>
          </svg>
        )}
      </div>
      <div style={{ color: label === 'History' ? accent : '#190625', opacity: labelOpacity }}>{label}</div>
    </div>
  );
}

export function Arrow({ x, end, y, progress, opacity }) {
  const tip = x + (end - x) * progress;
  return (
    <g opacity={opacity}>
      <path d={`M ${x} ${y} H ${tip}`} />
      <path d={`M ${tip - 18} ${y - 16} l 18 16 -18 16`} opacity={progress} />
    </g>
  );
}

// The solid mask reveals the dashes in place. The line never crawls during the reading hold.
export function ListeningData({ progress = 1, label = 1, opacity = 1, solid = 0 }) {
  const curve = 'M480 292 C480 436 1440 436 1440 292';
  return (
    <g opacity={opacity}>
      <defs>
        <mask id="trace">
          <path d={curve} stroke="white" strokeWidth="12" pathLength="1"
            strokeDasharray="1" strokeDashoffset={1 - progress} />
        </mask>
      </defs>
      <path d={curve} mask="url(#trace)" pathLength={37 * 27 + 12} strokeDasharray="12 15" />
      {solid > 0 && (
        <path d={curve} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - solid} />
      )}
      <path d="M1418 312 L1440 292 L1454 319"
        opacity={tween(progress, 0.97, 1)} />
      <text x="960" y="464" fill={accent} stroke="none" fontSize="42" textAnchor="middle"
        opacity={label}>user data</text>
    </g>
  );
}
