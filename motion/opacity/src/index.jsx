import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { Collector } from './Collector';
import { Overview } from './Overview';
import { BeforeWrap } from './BeforeWrap';
import { WithWrap } from './WithWrap';
import { WithOpacity } from './WithOpacity';
import { ProjectDemo } from './ProjectDemo';
const Root = () => (
  <>
    <Composition
      id="ProjectDemo"
      component={ProjectDemo}
      durationInFrames={900}
      fps={60}
      width={1280}
      height={720}
    />
    <Composition
      id="BeforeWrap"
      component={BeforeWrap}
      durationInFrames={360}
      fps={60}
      width={1600}
      height={520}
    />
    <Composition
      id="WithWrap"
      component={WithWrap}
      durationInFrames={390}
      fps={60}
      width={1600}
      height={520}
    />
    <Composition
      id="WithOpacity"
      component={WithOpacity}
      durationInFrames={390}
      fps={60}
      width={1600}
      height={520}
    />
    <Composition
      id="Opacity"
      component={Overview}
      durationInFrames={900}
      fps={60}
      width={1920}
      height={1080}
    />
    <Composition
      id="Collector"
      component={Collector}
      durationInFrames={360}
      fps={30}
      width={1920}
      height={1080}
    />
  </>
);
registerRoot(Root);
