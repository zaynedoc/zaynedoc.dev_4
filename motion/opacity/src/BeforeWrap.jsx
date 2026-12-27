import React from 'react';
import { Arrow, ListeningData, Step, Workflow, steps, useCue } from './Workflow';

export function BeforeWrap() {
  const cue = useCue();
  const open = cue(1.22, 2.22) - cue(5.04, 5.92);
  const slot = cue(1.78, 2.32) - cue(4.96, 5.34);
  const gap = 360 - 40 * open;
  const y = 201 - 75 * open;
  const x = (i) => 260 - open * 100 + i * gap;
  return (
    <Workflow connectors={
      <>
        {[0, 1, 2].map((i) => (
          <Arrow key={i} x={x(i) + 104} end={x(i + 1) - 104} y={y} progress={1}
            opacity={0.5 + 0.5 * (cue(0.1 + i * 0.32, 0.42 + i * 0.32) - cue(1.6, 2.32))} />
        ))}
        <Arrow x={x(3) + 104} end={x(4) - 104} y={y} opacity={slot * 0.5} progress={slot} />
        <ListeningData progress={cue(2.24, 3.64)} label={cue(2.78, 3.28)}
          opacity={cue(2.24, 2.42) - cue(4.66, 5.04)} />
      </>
    }>
      {steps.map((step, i) => (
        <Step key={step.label} step={step} x={x(i)} y={y} opacity={i === 4 ? slot : 1} />
      ))}
    </Workflow>
  );
}
