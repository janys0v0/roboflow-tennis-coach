import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, FONT} from '../theme';
import {roboflowCues as q, sec} from '../timing';
import {Icon, IconName} from '../icons';
import {Arrow, Card, Headline, useFade, usePop, useProgress} from '../ui';

// Scene 5: 0-10 s is a slot for the real Roboflow Workflow editor recording
// (cut in at edit time). From 10 s: the pipeline, then measured latency.

const Check: React.FC<{at: number; y: number; text: string; icon: IconName}> = ({at, y, text, icon}) => {
  const p = usePop(at);
  return (
    <div
      style={{
        position: 'absolute',
        left: 1110,
        top: y,
        fontSize: 32,
        color: C.ink,
        opacity: p,
        transform: `translateX(${(1 - p) * 30}px)`,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
      }}
    >
      <span
        style={{
          width: 64,
          height: 64,
          borderRadius: 14,
          background: '#dcfce7',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={icon} size={46} color={C.courtDark} />
      </span>
      {text}
    </div>
  );
};

export const RoboflowPipeline: React.FC = () => {
  const frame = useCurrentFrame();
  const inRecording = frame < sec(q.recordingEnd);
  const pipelineOut = 1 - useFade(q.latency - 0.5, 15);
  const latencyIn = useFade(q.latency);
  const cloud = useProgress(q.cloud, q.cloud + 1.2);
  const edge = usePop(q.edge);
  const checksTitle = useFade(q.checks);

  if (inRecording) {
    // Placeholder shown only in previews; replaced by the screen recording.
    return (
      <AbsoluteFill
        style={{
          backgroundColor: '#1e293b',
          justifyContent: 'center',
          alignItems: 'center',
          fontFamily: FONT,
          color: '#cbd5e1',
          fontSize: 44,
        }}
      >
        [Screen recording: Roboflow Workflow editor, 10 s]
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{backgroundColor: C.bg, fontFamily: FONT}}>
      <div style={{opacity: pipelineOut}}>
        <Headline text="Roboflow does the seeing" at={q.recordingEnd} />

        <Card at={q.recordingEnd} x={80} y={270} w={300} h={210}>
          <Icon name="phone" size={70} />
          <div style={{fontSize: 34, fontWeight: 700}}>Phone video</div>
          <div style={{fontSize: 26, color: C.muted}}>1080p, 60 fps</div>
        </Card>
        <Card at={q.watch} x={80} y={520} w={300} h={210} fill="#ffedd5" border="#ffedd5">
          <Icon name="watch" size={70} />
          <div style={{fontSize: 34, fontWeight: 700}}>Apple Watch</div>
          <div style={{fontSize: 26, color: C.muted}}>detects contact</div>
        </Card>

        <Arrow at={q.watch + 0.5} x1={395} y1={500} x2={465} y2={500} />
        <Card at={q.window} x={480} y={400} w={260} h={200}>
          <Icon name="scissors" size={64} />
          <div style={{fontSize: 34, fontWeight: 700}}>±0.5 s clip</div>
          <div style={{fontSize: 26, color: C.muted, marginTop: 6}}>
            ~30 frames per swing
          </div>
        </Card>

        <Arrow at={q.window + 0.8} x1={755} y1={500} x2={815} y2={500} />
        <Card at={q.recordingEnd + 0.5} x={830} y={330} w={240} h={340} fill={C.roboflow} border={C.roboflow}>
          <Icon name="pose" size={90} color="white" />
          <div style={{fontSize: 34, fontWeight: 800, color: 'white'}}>
            Roboflow Workflow
          </div>
          <div style={{fontSize: 26, color: '#ede9fe', marginTop: 10}}>
            pose model + racket detector
          </div>
        </Card>

        <div
          style={{
            position: 'absolute',
            left: 1110,
            top: 300,
            fontSize: 36,
            fontWeight: 700,
            opacity: checksTitle,
          }}
        >
          4 checks at contact
        </div>
        <Check at={q.inFront} y={360} text="Contact in front" icon="front" />
        <Check at={q.knees} y={440} text="Knees bent" icon="knee" />
        <Check at={q.height} y={520} text="Contact height" icon="height" />
        <Check at={q.arm} y={600} text="Arm speed (Watch gyro)" icon="watch" />

        <Card at={q.llm} x={1110} y={710} w={720} h={170} fill={C.ink} border={C.ink}>
          <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
            <Icon name="chat" size={80} color={C.accent} />
            <div style={{fontSize: 32, color: 'white', fontWeight: 700, textAlign: 'left'}}>
              Features first. Template summaries now, LLM write-ups next.
            </div>
          </div>
        </Card>
      </div>

      {/* Latency: measured cloud vs on-device target */}
      <div style={{position: 'absolute', inset: 0, opacity: latencyIn}}>
        <Headline text="Cloud now, edge for real time" at={q.latency} />
        <div style={{position: 'absolute', left: 200, top: 310, fontSize: 36, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 18}}>
          <Icon name="cloud" size={64} /> Hosted Workflow (measured)
        </div>
        <div
          style={{
            position: 'absolute',
            left: 200,
            top: 390,
            height: 90,
            width: 1400 * cloud,
            background: '#94a3b8',
            borderRadius: 12,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 200,
            top: 495,
            fontSize: 32,
            color: C.muted,
            opacity: cloud,
          }}
        >
          median 2.7–6.8 s per frame across runs · fine for review after practice
        </div>

        <div style={{position: 'absolute', left: 200, top: 600, fontSize: 36, fontWeight: 700, opacity: edge, display: 'flex', alignItems: 'center', gap: 18}}>
          <Icon name="chip" size={64} /> On device (target, not yet measured)
        </div>
        <div
          style={{
            position: 'absolute',
            left: 200,
            top: 680,
            height: 90,
            width: 30 * edge,
            border: `4px dashed ${C.good}`,
            borderRadius: 12,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 260,
            top: 700,
            fontSize: 32,
            color: C.courtDark,
            opacity: edge,
          }}
        >
          <span style={{display: 'inline-flex', alignItems: 'center', gap: 10}}>
            30–60 ms per frame <Icon name="bolt" size={40} color={C.courtDark} /> real-time cues
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
