import React from 'react';
import { Arrow, ListeningData, Step, Workflow, steps, useCue, wrap } from './Workflow';

const x = (i) => 160 + i * 320;
const y = 126;

export function WithWrap() {
  const cue = useCue();
  // Start and finish on the first diagram's expanded pose.
  const empty = 1 - cue(0.42, 0.78) + cue(5.97, 6.38);
  const installed = cue(0.61, 1.09) - cue(5.76, 6.14);
  const connected = cue(0.96, 2.07) - cue(5.47, 6.04);

  // Pause at each tool, then cross the whole row to get back to the player.
  const focus = cue(2.18, 2.48) - cue(4.81, 5.12);
  const active = 1 + cue(2.65, 3.01) + cue(3.18, 3.51) + cue(3.68, 4) - 3 * cue(4.25, 4.76);
  const lift = (i) => 13 * focus * Math.max(0, 1 - Math.abs(i - active));

  return (
    <Workflow connectors={
      <>
        {[0, 1, 2, 3].map((i) => (
          <Arrow key={i} x={x(i) + 104} end={x(i + 1) - 104} y={y} progress={1} opacity={0.5} />
        ))}
        <ListeningData solid={connected} />
        <path d={`M${x(active) - 48} 274 h96`} strokeWidth="7" opacity={focus} />
      </>
    }>
      {steps.slice(0, 4).map((step, i) => (
        <Step key={step.label} step={step} x={x(i)} y={y} lift={lift(i)} />
      ))}
      <Step step={steps[4]} x={x(4)} y={y} opacity={empty} />
      <Step step={wrap} x={x(4)} y={y} opacity={installed} lift={36 * (1 - installed) + lift(4)} />
    </Workflow>
  );
}
