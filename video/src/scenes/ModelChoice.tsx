import React from 'react';
import {AbsoluteFill} from 'remotion';
import {swings, threshold} from '../data';
import {C, FONT} from '../theme';
import {modelCues as q} from '../timing';
import {Icon} from '../icons';
import {Arrow, Card, Headline, useFade, useProgress} from '../ui';

// Scene 6: day 1 = pretrained pose + rules (threshold from best swings),
// measured limits, next = coach labels in Roboflow Annotate -> trained model.

const PX = 120; // plot origin
const PY = 820;
const PW = 820;
const PH = 480;

export const ModelChoice: React.FC = () => {
  const dots = useProgress(q.pretrained, q.rules);
  const line = useProgress(q.threshold, q.threshold + 0.8);
  const limit = useFade(q.arms);
  const only2d = useFade(q.only2d);
  const trainIn = useFade(q.train);
  const ty = PY - threshold * PH;

  return (
    <AbsoluteFill style={{backgroundColor: C.bg, fontFamily: FONT}}>
      <Headline text="Pretrained today, trained on coach labels next" />

      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <path
          d={`M ${PX} ${PY - PH} L ${PX} ${PY} L ${PX + PW} ${PY}`}
          stroke={C.ink}
          strokeWidth={4}
          fill="none"
        />
        {swings.map((s, i) => {
          const visible = i / swings.length < dots;
          const bad = s.y < threshold;
          return (
            <circle
              key={i}
              cx={PX + 20 + (s.x / 50) * (PW - 40)}
              cy={PY - s.y * PH}
              r={11}
              fill={line > 0.9 ? (bad ? C.fault : C.good) : '#94a3b8'}
              opacity={visible ? 1 : 0}
            />
          );
        })}
        <line
          x1={PX}
          y1={ty}
          x2={PX + PW * line}
          y2={ty}
          stroke={C.accent}
          strokeWidth={5}
          strokeDasharray="16 10"
        />
        <g opacity={line}>
          <line x1={PX} y1={PY - PH - 30} x2={PX + 60} y2={PY - PH - 30} stroke={C.accent} strokeWidth={5} strokeDasharray="16 10" />
          <text x={PX + 76} y={PY - PH - 20} fontSize={28} fill={C.accent} fontFamily={FONT}>
            fault threshold: coaching norms + player's own range
          </text>
        </g>
        <text x={PX + PW / 2} y={PY + 50} textAnchor="middle" fontSize={28} fill={C.muted} fontFamily={FONT}>
          Contact point, 45 measurable swings, 10/28 session
        </text>
      </svg>

      <Card at={q.pretrained} x={1040} y={250} w={760} h={150}>
        <div style={{display: 'flex', alignItems: 'center', gap: 28}}>
          <Icon name="pose" size={96} />
          <div style={{textAlign: 'left'}}>
            <div style={{fontSize: 30, color: C.muted}}>Day 1, no labeled data</div>
            <div style={{fontSize: 40, fontWeight: 700}}>Pretrained pose + rules</div>
          </div>
        </div>
      </Card>

      <div
        style={{
          position: 'absolute',
          left: 1040,
          top: 440,
          width: 760,
          fontSize: 34,
          lineHeight: 1.35,
          opacity: limit,
        }}
      >
        <b>Measured limit:</b> trunk is accurate, arms are{' '}
        <span style={{color: C.fault, fontWeight: 800}}>17–27 px off</span> mid-swing
        <div style={{color: C.muted, opacity: only2d}}>→ only checks that hold up in 2D</div>
      </div>

      <Arrow at={q.labels - 0.5} x1={1420} y1={620} x2={1420} y2={680} />
      <Card at={q.labels} x={1040} y={690} w={760} h={190} fill={C.roboflow} border={C.roboflow}>
        <div style={{display: 'flex', alignItems: 'center', gap: 28}}>
          <Icon name="tag" size={96} color="white" />
          <div style={{textAlign: 'left'}}>
            <div style={{fontSize: 30, color: '#ede9fe'}}>Next</div>
            <div style={{fontSize: 38, fontWeight: 700, color: 'white'}}>
              Coach labels 30–50 swings
            </div>
            <div style={{fontSize: 32, color: 'white', opacity: trainIn}}>
              → train a fault classifier
            </div>
          </div>
        </div>
      </Card>
    </AbsoluteFill>
  );
};
