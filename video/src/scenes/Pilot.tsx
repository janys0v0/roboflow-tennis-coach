import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT} from '../theme';
import {pilotCues as q} from '../timing';
import {Icon, IconName} from '../icons';
import {Card, Headline, useFade, usePop, useProgress} from '../ui';

// Scene 7: 4-week pilot, three success measures, the discovery question,
// then the end card.

const Week: React.FC<{i: number}> = ({i}) => {
  const p = usePop(q.pilot + i * 0.25);
  return (
    <div
      style={{
        position: 'absolute',
        left: 200 + i * 390,
        top: 230,
        width: 360,
        height: 110,
        borderRadius: 16,
        background: '#ede9fe',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 40,
        fontWeight: 700,
        color: C.roboflow,
        opacity: p,
        transform: `translateY(${(1 - p) * 20}px)`,
      }}
    >
      <Icon name="calendar" size={54} color={C.roboflow} />
      <span style={{marginLeft: 16}}>Week {i + 1}</span>
    </div>
  );
};

const Measure: React.FC<{at: number; x: number; title: string; sub: string; icon: IconName}> = ({
  at,
  x,
  title,
  sub,
  icon,
}) => (
  <Card at={at} x={x} y={450} w={480} h={260}>
    <Icon name={icon} size={90} color={C.accent} />
    <div style={{fontSize: 38, fontWeight: 700}}>{title}</div>
    <div style={{fontSize: 28, color: C.muted, marginTop: 8}}>{sub}</div>
  </Card>
);

export const Pilot: React.FC = () => {
  const camera = useFade(q.cameraOnly);
  const question = useFade(q.question);
  const courts = useFade(q.courts);
  const endCard = useProgress(q.thanks, q.thanks + 0.5);

  return (
    <AbsoluteFill style={{backgroundColor: C.bg, fontFamily: FONT}}>
      <Headline text="4-week pilot with one high school team" at={q.pilot - 0.5} />
      {[0, 1, 2, 3].map((i) => (
        <Week key={i} i={i} />
      ))}
      <div
        style={{
          position: 'absolute',
          top: 370,
          width: '100%',
          textAlign: 'center',
          fontSize: 32,
          color: C.muted,
          opacity: camera,
        }}
      >
        <span style={{display: 'inline-flex', alignItems: 'center', gap: 14}}>
          <Icon name="phone" size={44} color={C.muted} /> Phone camera + Apple Watch
        </span>
      </div>

      <Measure at={q.matchCoach} x={180} title="Matches the coach" sub="top fault = coach's call" icon="target" />
      <Measure at={q.minutes} x={720} title="Minutes saved" sub="per coach, per week" icon="clock" />
      <Measure at={q.repeatDrop} x={1260} title="Repeat faults drop" sub="goal: week 1 → week 4" icon="trendDown" />

      <div
        style={{
          position: 'absolute',
          top: 780,
          width: '100%',
          textAlign: 'center',
          fontSize: 44,
          color: C.ink,
          opacity: question,
        }}
      >
        “When you're on court 1,{' '}
        <span style={{color: C.accent, fontWeight: 800, opacity: courts}}>
          what's happening on courts 2–5?
        </span>
        ”
      </div>

      {/* End card */}
      <AbsoluteFill
        style={{
          backgroundColor: C.ink,
          opacity: endCard,
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        <div style={{color: 'white', fontSize: 84, fontWeight: 800}}>
          An assistant coach on every court
        </div>
        <div style={{color: '#cbd5e1', fontSize: 40}}>
          Built on Roboflow · Janys Li · janysli.jy@gmail.com
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
