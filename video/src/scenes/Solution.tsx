import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT} from '../theme';
import {solutionCues as q} from '../timing';
import {Icon, IconName} from '../icons';
import {Arrow, Card, Headline, useFade} from '../ui';

// Scene 3: what the product does (pipeline) and how it differs
// from SwingVision (ball outcome) and Hudl (footage a coach must watch).

const BOX_W = 300;
const BOX_H = 230;
const ROW_Y = 230;
const xs = [130, 570, 1010, 1450];

const Step: React.FC<{
  i: number;
  at: number;
  title: string;
  sub: string;
  icon: IconName;
  fill?: string;
  dark?: boolean;
}> = ({i, at, title, sub, icon, fill, dark}) => (
  <Card at={at} x={xs[i]} y={ROW_Y} w={BOX_W} h={BOX_H} fill={fill} border={fill}>
    <Icon name={icon} size={84} color={dark ? 'white' : C.ink} />
    <div style={{fontSize: 40, fontWeight: 700, color: dark ? 'white' : C.ink}}>
      {title}
    </div>
    <div style={{fontSize: 26, color: dark ? '#ede9fe' : C.muted, marginTop: 6}}>
      {sub}
    </div>
  </Card>
);

const Compare: React.FC<{
  at: number;
  x: number;
  name: string;
  what: React.ReactNode;
  icon: IconName;
  highlight?: boolean;
}> = ({at, x, name, what, icon, highlight}) => (
  <Card
    at={at}
    x={x}
    y={570}
    w={500}
    h={270}
    fill={highlight ? C.ink : 'white'}
    border={highlight ? C.accent : '#e2e8f0'}
  >
    <Icon name={icon} size={76} color={highlight ? C.accent : C.ink} />
    <div
      style={{
        fontSize: 40,
        fontWeight: 800,
        color: highlight ? C.accent : C.ink,
      }}
    >
      {name}
    </div>
    <div
      style={{
        fontSize: 34,
        marginTop: 14,
        lineHeight: 1.25,
        color: highlight ? 'white' : C.muted,
      }}
    >
      {what}
    </div>
  </Card>
);

export const Solution: React.FC = () => {
  const noFeed = useFade(q.notFeed);
  const forYou = useFade(q.watchesForThem);
  return (
    <AbsoluteFill style={{backgroundColor: C.bg, fontFamily: FONT}}>
      <Headline text="An assistant coach on every court" at={q.assistant} />

      <Step i={0} at={q.watch - 1} title="Video" sub="phone on a tripod" icon="tripod" />
      <Arrow at={q.watch - 0.6} x1={xs[0] + BOX_W + 14} y1={ROW_Y + BOX_H / 2} x2={xs[1] - 14} y2={ROW_Y + BOX_H / 2} />
      <Step i={1} at={q.watch} title="Watch" sub="pose on every swing" icon="pose" fill={C.roboflow} dark />
      <Arrow at={q.faults - 0.6} x1={xs[1] + BOX_W + 14} y1={ROW_Y + BOX_H / 2} x2={xs[2] - 14} y2={ROW_Y + BOX_H / 2} />
      <Step i={2} at={q.faults} title="Find faults" sub="top 1–2 per player" icon="search" />
      <Arrow at={q.drill - 0.6} x1={xs[2] + BOX_W + 14} y1={ROW_Y + BOX_H / 2} x2={xs[3] - 14} y2={ROW_Y + BOX_H / 2} />
      <Step i={3} at={q.drill} title="Teach" sub="cue + drill" icon="drill" fill="#ffedd5" />

      <div
        style={{
          position: 'absolute',
          top: ROW_Y + BOX_H + 30,
          width: '100%',
          textAlign: 'center',
          fontSize: 30,
          color: C.muted,
          opacity: noFeed,
        }}
      >
        It also remembers last session's drill and checks whether it worked.
      </div>

      <Compare at={q.swingvision} x={130} name="SwingVision" what="Where the ball went" icon="ball" />
      <Compare at={q.hudl} x={710} name="Hudl" what="Footage a coach still has to watch" icon="film" />
      <Compare
        at={q.why}
        x={1290}
        name="This"
        icon="eye"
        what={
          <>
            Why it happened
            <span style={{opacity: forYou}}>, watched for you</span>
          </>
        }
        highlight
      />
    </AbsoluteFill>
  );
};
