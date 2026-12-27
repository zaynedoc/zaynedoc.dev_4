import React from 'react';
import { Arrow, ListeningData, Step, Workflow, steps, useCue, wrap } from './Workflow';
import { tween } from './parts';

const player = { label: 'Opacity', icon: 'container.svg', size: 142 };
const [disc, wmpl, picard, discord] = steps;
const x = (i) => 160 + i * 320;

export function WithOpacity() {
  const cue = useCue();
  // Pick up the switching gesture from WithWrap, then clear the old connections.
  const focus = cue(0.08, 0.32) - cue(1.2, 1.45);
  const active = 1 + cue(0.33, 0.59) + cue(0.64, 0.9) + cue(0.95, 1.21);
  const lift = (i) => 13 * focus * Math.max(0, 1 - Math.abs(i - active));
  const old = 1 - cue(1.31, 1.65) + cue(5.96, 6.26);
  const trace = 1 - cue(1.31, 1.65) + cue(5.93, 6.46);

  // Bring three small icons together before replacing them with the full player.
  // Wrap passes below Discord. Delay Discord's vertical move until the path is clear.
  const gather = cue(1.5, 2.54) - cue(5.23, 6.1);
  const merge = cue(2.56, 3.04) - cue(4.98, 5.37);
  const reveal = cue(2.74, 3.15) - cue(4.93, 5.23);
  const row = 126 + 75 * gather;
  const discordX = x(3) + 120 * (cue(2, 2.47) - cue(5.26, 5.68));
  const discordY = 126 + 75 * (cue(2.14, 2.54) - cue(5.23, 5.56));
  const tools = {
    labelOpacity: old,
    scale: 1 - 0.39 * gather - 0.35 * merge,
    // Keep the three sources visible until the player covers their centers.
    opacity: 1 - tween(merge, 0.79, 0.98),
  };
  const rip = cue(2.88, 3.31) - cue(4.78, 5.05);
  const share = cue(3.09, 3.52) - cue(4.67, 4.94);

  return (
    <Workflow connectors={
      <>
        {[0, 1, 2, 3].map((i) => (
          <Arrow key={i} x={x(i) + 104} end={x(i + 1) - 104} y={126} progress={1} opacity={0.5 * old} />
        ))}
        <ListeningData solid={trace} progress={trace} opacity={old} />
        <path d={`M${x(active) - 48} 274 h96`} strokeWidth="7" opacity={focus} />
        <Arrow x={464} end={696} y={201} progress={rip} opacity={rip * 0.5} />
        <Arrow x={904} end={1136} y={201} progress={share} opacity={share * 0.5} />
      </>
    }>
      <Step step={disc} x={160 + 200 * gather} y={row} />
      <Step step={discord} x={discordX} y={discordY} lift={lift(3)} />
      <Step step={wmpl} x={480 + 208 * gather + 112 * merge} y={row} lift={lift(1)} {...tools} />
      <Step step={picard} x={800} y={row} lift={lift(2)} {...tools} />
      <Step step={wrap} x={1440 - 528 * gather - 112 * merge}
        y={row + 244 * Math.sin(Math.PI * gather)} lift={lift(4)} {...tools} />
      <Step step={player} x={800} y={201} opacity={tween(merge, 0.43, 0.88)}
        scale={0.32 + 0.68 * reveal} labelOpacity={reveal} />
    </Workflow>
  );
}
