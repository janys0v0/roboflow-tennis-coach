import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  Series,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import edit from './edit.json';
import {Hook} from './scenes/Hook';
import {Labeler} from './scenes/Labeler';
import {ModelChoice} from './scenes/ModelChoice';
import {Pilot} from './scenes/Pilot';
import {Problem} from './scenes/Problem';
import {RoboflowPipeline} from './scenes/RoboflowPipeline';
import {Solution} from './scenes/Solution';
import {C, FONT} from './theme';
import {hookCues, pilotCues, sec} from './timing';

// The full video: every scene's animation with the narration takes laid
// under it (edit.json, built from the Whisper transcripts by build_edit.py).
// Your face sits in a corner bubble; it is hidden during the cold-open reel.

type Seg = {scene: string; take: number; from: number; to: number};
const SEGS = edit.segments as Seg[];
const SCENE_SEC = edit.scenes as Record<string, number>;

// Scene 4: the real coach-view screen recording (takes/demo.mp4, from 34 s).
// Before "This is the coach view" your face is full-screen; then the demo plays,
// slowed to fill the narration (footage ~27 s, narration longer).
const DEMO_FROM = 34;
const DEMO_TO = 61.5;
const demoStart = () => sec(edit.cues.S4.coachView);
const demoRate = () => {
  const remain = sceneFrames('S4') - demoStart();
  return Math.max(0.5, Math.min(1, sec(DEMO_TO - DEMO_FROM) / remain));
};
const Demo: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
    <Sequence from={demoStart()}>
      <OffthreadVideo
        src={staticFile('demo.mp4')}
        muted
        startFrom={sec(DEMO_FROM)}
        endAt={sec(DEMO_TO)}
        playbackRate={demoRate()}
        style={{width: '100%', height: '100%', objectFit: 'cover'}}
      />
      {/* cover the video-call name tile in the recording's top-right corner */}
      <div style={{position: 'absolute', right: 0, top: 0, width: 345, height: 195, background: '#1f2937'}} />
    </Sequence>
  </AbsoluteFill>
);

const COMPONENTS: Record<string, React.FC> = {
  S1: Hook,
  S2: Problem,
  S3: Solution,
  S4: Demo,
  S5: RoboflowPipeline,
  S6: ModelChoice,
  S6b: Labeler,
  S7: Pilot,
};
const ORDER = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S6b', 'S7'];

const segFrames = (s: Seg) => sec(s.to) - sec(s.from);
const sceneSegs = (id: string) => SEGS.filter((s) => s.scene === id);
export const sceneFrames = (id: string) => {
  const segs = sceneSegs(id);
  const spoken = segs.reduce((n, s) => n + (s.to - s.from), 0);
  const tail = SCENE_SEC[id] - spoken;
  return segs.reduce((n, s) => n + segFrames(s), 0) + sec(tail);
};
export const totalFrames = ORDER.reduce((n, id) => n + sceneFrames(id), 0);

const BUBBLE = 240;

// Narration for one scene: the take segments back to back, shown in a bubble.
const Narration: React.FC<{id: string; hiddenUntil?: number; hiddenFrom?: number}> = ({
  id,
  hiddenUntil = 0,
  hiddenFrom = Infinity,
}) => {
  const frame = useCurrentFrame();
  const visible = frame >= hiddenUntil && frame < hiddenFrom;
  // Scene 4: full-screen face before the demo, then a bubble top-right.
  const full = id === 'S4' && frame < demoStart();
  const top = id === 'S4' && !full;
  const box: React.CSSProperties = full
    ? {right: 0, bottom: 0, width: 1920, height: 1080, borderRadius: 0, border: 'none'}
    : top
      ? {right: 30, top: 10, width: 300, height: 300, borderRadius: 150}
      : {right: 40, bottom: 40, width: BUBBLE, height: BUBBLE, borderRadius: BUBBLE / 2};
  const vid: React.CSSProperties = full
    ? {width: 1920, height: 1280, left: 0, top: -100}
    : (() => {
        // Zoomed out so the whole head sits centred in the circle.
        const b = box.width as number;
        const w = b * 1.7;
        const h = w / 1.5;
        return {width: w, height: h, left: b / 2 - 0.46 * w, top: b / 2 - 0.45 * h};
      })();
  let at = 0;
  return (
    <AbsoluteFill>
      {sceneSegs(id).map((s, k) => {
        const from = at;
        at += segFrames(s);
        return (
          <Sequence key={k} from={from} durationInFrames={segFrames(s)}>
            <div
              style={{
                position: 'absolute',
                overflow: 'hidden',
                border: '6px solid white',
                ...box,
                boxShadow: '0 10px 30px rgba(15,23,42,0.35)',
                opacity: visible ? 1 : 0,
                background: C.ink,
              }}
            >
              <OffthreadVideo
                src={staticFile(`takes/t${String(s.take).padStart(2, '0')}.mov`)}
                startFrom={sec(s.from)}
                endAt={sec(s.to)}
                style={{position: 'absolute', ...vid}}
              />
            </div>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

// Subtitles: white sans text on a black box, bottom centre (clear of the bubble).
type Cap = {t: string; s: number; e: number};
const CAPS = edit.captions as Record<string, Cap[]>;
const Captions: React.FC<{id: string}> = ({id}) => {
  const t = useCurrentFrame() / 30;
  const cap = CAPS[id]?.find((c) => t >= c.s && t < c.e);
  if (!cap) return null;
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 48,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          background: 'black',
          color: 'white',
          fontFamily: FONT,
          fontSize: 40,
          fontWeight: 500,
          lineHeight: 1.25,
          padding: '10px 22px',
          borderRadius: 8,
          maxWidth: 1240,
          textAlign: 'center',
        }}
      >
        {cap.t}
      </div>
    </div>
  );
};

// Scene 1 opens on the real fault reel (8 s), stretched to the spoken lines.
const ColdOpen: React.FC = () => {
  const reelFrames = sec(hookCues.reelEnd);
  return (
    <Sequence durationInFrames={reelFrames}>
      <AbsoluteFill style={{backgroundColor: 'black'}}>
        <OffthreadVideo
          src={staticFile('cold_open.mp4')}
          muted
          playbackRate={8 / (hookCues.reelEnd)}
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AbsoluteFill>
    </Sequence>
  );
};

export const Final: React.FC = () => (
  <Series>
    {ORDER.map((id) => {
      const Scene = COMPONENTS[id];
      return (
        <Series.Sequence key={id} durationInFrames={sceneFrames(id)}>
          <Scene />
          {id === 'S1' ? <ColdOpen /> : null}
          <Narration
            id={id}
            hiddenUntil={id === 'S1' ? sec(hookCues.reelEnd) : 0}
            hiddenFrom={id === 'S7' ? sec(pilotCues.thanks) : Infinity}
          />
          <Captions id={id} />
        </Series.Sequence>
      );
    })}
  </Series>
);
