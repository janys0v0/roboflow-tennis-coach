import React from 'react';
import {Composition, Series} from 'remotion';
import {Final, totalFrames} from './Final';
import {Hook} from './scenes/Hook';
import {Labeler} from './scenes/Labeler';
import {ModelChoice} from './scenes/ModelChoice';
import {Pilot} from './scenes/Pilot';
import {Problem} from './scenes/Problem';
import {RoboflowPipeline} from './scenes/RoboflowPipeline';
import {Solution} from './scenes/Solution';
import {FPS, H, W} from './theme';
import {
  hookCues,
  labelerCues,
  modelCues,
  pilotCues,
  problemCues,
  roboflowCues,
  sec,
  solutionCues,
} from './timing';

// One composition per animated scene. Scene 4 (live demo) is a real screen
// recording, so it has no composition here.
const scenes = [
  {id: 'S1-Hook', component: Hook, end: hookCues.end},
  {id: 'S2-Problem', component: Problem, end: problemCues.end},
  {id: 'S3-Solution', component: Solution, end: solutionCues.end},
  {id: 'S5-Roboflow', component: RoboflowPipeline, end: roboflowCues.end},
  {id: 'S6-ModelChoice', component: ModelChoice, end: modelCues.end},
  {id: 'S6b-Labeler', component: Labeler, end: labelerCues.end},
  {id: 'S7-Pilot', component: Pilot, end: pilotCues.end},
];

// All animated scenes back to back, for previewing the flow (no audio yet).
const AllScenes: React.FC = () => (
  <Series>
    {scenes.map((s) => (
      <Series.Sequence key={s.id} durationInFrames={sec(s.end, FPS)}>
        <s.component />
      </Series.Sequence>
    ))}
  </Series>
);

export const Root: React.FC = () => (
  <>
    <Composition
      id="Final"
      component={Final}
      durationInFrames={totalFrames}
      fps={FPS}
      width={W}
      height={H}
    />
    <Composition
      id="Preview-All"
      component={AllScenes}
      durationInFrames={scenes.reduce((n, s) => n + sec(s.end, FPS), 0)}
      fps={FPS}
      width={W}
      height={H}
    />
    {scenes.map((s) => (
      <Composition
        key={s.id}
        id={s.id}
        component={s.component}
        durationInFrames={sec(s.end, FPS)}
        fps={FPS}
        width={W}
        height={H}
      />
    ))}
  </>
);
