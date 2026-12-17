import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {DEMO_DRILLS, DEMO_LABELS, FAULTS} from '../data';
import {C, FONT} from '../theme';
import {labelerCues as q, sec} from '../timing';
import {Icon} from '../icons';
import {useFade, usePop, useProgress} from '../ui';

// Scene 6b: a hardcoded mockup of the coach labeling view.
// The system has already found every swing; the coach taps a fault type
// (or "Good swing") per clip, then links each fault to a drill once.
// Every label becomes training data for a fault classifier.

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const TOTAL = 51;

// Fault buttons (right column)
const BTN_X = 1180;
const BTN_W = 600;
const BTN_Y0 = 190;
const BTN_H = 96;
const BTN_GAP = 18;
const btnY = (i: number) => BTN_Y0 + i * (BTN_H + BTN_GAP);

// Mapping rows (phase B)
const ROW_Y0 = 300;
const ROW_H = 120;
const DROP_X = 900;
const DROP_W = 820;

// Deterministic labels for the fast-forwarded swings (index into FAULTS).
const ffLabel = (j: number) => [0, 4, 4, 1, 0, 2, 4, 3, 0, 4][j % 10];
const labelOf = (j: number) => (j < DEMO_LABELS.length ? DEMO_LABELS[j] : ffLabel(j));

const Cursor: React.FC<{x: number; y: number; pressed: boolean}> = ({x, y, pressed}) => (
  <svg
    width={60}
    height={60}
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `scale(${pressed ? 0.85 : 1})`,
      transformOrigin: 'top left',
      filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.35))',
    }}
  >
    <path d="M 4 4 L 4 44 L 15 33 L 23 52 L 31 48 L 23 30 L 39 30 Z" fill="white" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
  </svg>
);

export const Labeler: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;

  const ui = usePop(q.uiIn);
  const phaseB = useProgress(q.mapping, q.mapping + 0.5);
  const footer = useFade(q.footer);
  const ffBadge = useFade(q.fastForward, 6) * (1 - useFade(q.mapping - 0.3, 6));

  // How many swings are labeled so far.
  const clicked = q.clicks.filter((c) => t >= c).length;
  const ff = interpolate(t, [q.fastForward, q.fastForward + 1.2], [0, 1], clamp);
  const labeled = Math.round(clicked + ff * (TOTAL - DEMO_LABELS.length));

  // Filmstrip scroll: current swing sits in slot 2.
  const shift =
    q.clicks.reduce((n, c) => n + interpolate(t, [c, c + 0.3], [0, 1], clamp), 0) +
    ff * (TOTAL - DEMO_LABELS.length - 6);
  const current = Math.min(labeled, TOTAL - 1);

  // Cursor path: phase A goes to the fault button of each click,
  // phase B to each drill dropdown.
  const targetsA = q.clicks.map((c, k) => ({
    t: c,
    x: BTN_X + 380,
    y: btnY(DEMO_LABELS[k]) + BTN_H / 2 - 6,
  }));
  const targetsB = q.mapClicks.map((c, k) => ({
    t: c,
    x: DROP_X + 600,
    y: ROW_Y0 + k * ROW_H + 40,
  }));
  const targets = [{t: q.uiIn, x: 1700, y: 900}, ...targetsA, ...targetsB];
  let cx = targets[0].x;
  let cy = targets[0].y;
  for (let k = 1; k < targets.length; k++) {
    const a = targets[k - 1];
    const b = targets[k];
    const p = interpolate(t, [b.t - 0.55, b.t - 0.05], [0, 1], {
      ...clamp,
      easing: (x) => 1 - Math.pow(1 - x, 3),
    });
    if (t >= b.t - 0.55) {
      cx = a.x + (b.x - a.x) * p;
      cy = a.y + (b.y - a.y) * p;
    }
  }
  const allClicks = [...q.clicks, ...q.mapClicks];
  const pressed = allClicks.some((c) => t >= c && t < c + 0.15);
  const cursorOn = t < q.fastForward || t >= q.mapping + 0.4;

  // Which fault button is flashing right now.
  const flashing = q.clicks.findIndex((c) => t >= c && t < c + 0.45);
  const flashFault = flashing >= 0 ? DEMO_LABELS[flashing] : -1;

  return (
    <AbsoluteFill style={{backgroundColor: '#e2e8f0', fontFamily: FONT}}>
      {/* App window */}
      <div
        style={{
          position: 'absolute',
          left: 80,
          top: 50,
          width: 1760,
          height: 980,
          background: 'white',
          borderRadius: 24,
          boxShadow: '0 20px 60px rgba(15,23,42,0.18)',
          opacity: ui,
          transform: `translateY(${(1 - ui) * 30}px)`,
          overflow: 'hidden',
        }}
      >
        {/* Top bar */}
        <div
          style={{
            height: 90,
            background: C.ink,
            display: 'flex',
            alignItems: 'center',
            padding: '0 40px',
            color: 'white',
            justifyContent: 'space-between',
          }}
        >
          <div style={{fontSize: 34, fontWeight: 700}}>
            Coach labeling view <span style={{color: '#94a3b8', fontWeight: 400}}>· mockup</span>
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <div style={{fontSize: 30}}>
              Labeled <b>{labeled}</b> / {TOTAL}
            </div>
            <div style={{width: 260, height: 16, borderRadius: 8, background: '#334155'}}>
              <div
                style={{
                  width: `${(labeled / TOTAL) * 100}%`,
                  height: '100%',
                  borderRadius: 8,
                  background: C.good,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Phase A: label swings */}
      <div style={{position: 'absolute', inset: 0, opacity: ui * (1 - phaseB)}}>
        {/* Current clip */}
        <div
          style={{
            position: 'absolute',
            left: 130,
            top: 190,
            width: 1000,
            height: 540,
            background: C.ink,
            borderRadius: 16,
          }}
        >
          <div style={{position: 'absolute', left: 28, top: 22, color: 'white', fontSize: 30, fontWeight: 700}}>
            Swing #{current + 1}
          </div>
          <div style={{position: 'absolute', left: 28, top: 64, color: '#94a3b8', fontSize: 24}}>
            found automatically · Watch contact + Roboflow pose
          </div>
          <svg width={1000} height={540} style={{position: 'absolute', left: 0, top: 0}}>
            <g transform="translate(330, 110) scale(7)" opacity={0.9}>
              <circle cx={22} cy={7} r={4} fill="none" stroke="#a78bfa" strokeWidth={0.6} />
              <path d="M22 11 L22 27 M22 16 L12 22 M22 16 L33 12 M22 27 L15 44 M22 27 L31 36 L31 44 M33 12 L40 4" fill="none" stroke="#a78bfa" strokeWidth={0.6} strokeLinecap="round" />
              {[[22,11],[22,16],[12,22],[33,12],[22,27],[15,44],[31,36],[31,44]].map(([x, y], k) => (
                <circle key={k} cx={x} cy={y} r={0.9} fill="#c4b5fd" />
              ))}
            </g>
            {/* scrub bar with contact marker */}
            <line x1={40} y1={490} x2={960} y2={490} stroke="#475569" strokeWidth={8} strokeLinecap="round" />
            <circle cx={500} cy={490} r={12} fill={C.accent} />
            <text x={500} y={470} textAnchor="middle" fontSize={22} fill={C.accent} fontFamily={FONT}>
              contact
            </text>
          </svg>
          {/* "Fast-forward" badge */}
          <div
            style={{
              position: 'absolute',
              right: 28,
              top: 22,
              background: C.accent,
              color: 'white',
              fontSize: 28,
              fontWeight: 800,
              padding: '8px 18px',
              borderRadius: 10,
              opacity: ffBadge,
            }}
          >
            ▶▶ 1 tap per swing
          </div>
        </div>

        {/* Fault buttons */}
        <div style={{position: 'absolute', left: BTN_X, top: 150, fontSize: 28, color: C.muted}}>
          What's the fault? (tap or press 1–5)
        </div>
        {FAULTS.map((f, i) => {
          const on = flashFault === i;
          return (
            <div
              key={f.key}
              style={{
                position: 'absolute',
                left: BTN_X,
                top: btnY(i),
                width: BTN_W,
                height: BTN_H,
                borderRadius: 14,
                border: `3px solid ${f.color}`,
                background: on ? f.color : 'white',
                color: on ? 'white' : C.ink,
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                padding: '0 24px',
                boxSizing: 'border-box',
                fontSize: 34,
                fontWeight: 700,
                transform: `scale(${on ? 1.03 : 1})`,
              }}
            >
              <span
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 10,
                  background: on ? 'rgba(255,255,255,0.25)' : '#f1f5f9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 26,
                }}
              >
                {f.key}
              </span>
              {f.name}
            </div>
          );
        })}

        {/* Filmstrip of detected swings */}
        <div style={{position: 'absolute', left: 130, top: 770, width: 1660, height: 220, overflow: 'hidden'}}>
          {Array.from({length: TOTAL}, (_, j) => {
            const x = (j - shift + 2) * 170;
            if (x < -170 || x > 1700) return null;
            const done = j < labeled;
            const isCur = j === current;
            const fault = FAULTS[labelOf(j)];
            return (
              <div key={j} style={{position: 'absolute', left: x, top: 10}}>
                <div
                  style={{
                    width: 150,
                    height: 110,
                    borderRadius: 10,
                    background: '#1e293b',
                    border: `4px solid ${isCur ? C.accent : 'transparent'}`,
                    boxSizing: 'border-box',
                    color: '#cbd5e1',
                    fontSize: 22,
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'space-between',
                    padding: 8,
                  }}
                >
                  #{j + 1}
                  <Icon name="pose" size={64} color="#a78bfa" sw={2.5} />
                </div>
                <div
                  style={{
                    marginTop: 10,
                    height: 34,
                    width: 150,
                    borderRadius: 8,
                    background: done ? fault.color : '#f1f5f9',
                    color: done ? 'white' : C.muted,
                    fontSize: 18,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {done ? fault.name.split(' ')[0] + (fault.name.includes('Good') ? '' : '…') : 'unlabeled'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Phase B: link each fault to a drill, once */}
      <div style={{position: 'absolute', inset: 0, opacity: phaseB}}>
        <div style={{position: 'absolute', left: 140, top: 180, fontSize: 44, fontWeight: 700, color: C.ink}}>
          Link each fault to a drill, once
        </div>
        {FAULTS.slice(0, 4).map((f, i) => {
          const set = t >= q.mapClicks[i];
          const pop = interpolate(t, [q.mapClicks[i], q.mapClicks[i] + 0.25], [0, 1], clamp);
          return (
            <div key={f.key} style={{position: 'absolute', left: 140, top: ROW_Y0 + i * ROW_H}}>
              <div
                style={{
                  position: 'absolute',
                  width: 560,
                  height: 84,
                  borderRadius: 14,
                  background: f.color,
                  color: 'white',
                  fontSize: 34,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  paddingLeft: 26,
                  boxSizing: 'border-box',
                }}
              >
                {f.name}
              </div>
              <div style={{position: 'absolute', left: 590, top: 14, fontSize: 44, color: C.muted}}>→</div>
              <div
                style={{
                  position: 'absolute',
                  left: DROP_X - 140,
                  width: DROP_W,
                  height: 84,
                  borderRadius: 14,
                  border: `3px solid ${set ? C.good : '#cbd5e1'}`,
                  background: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 26px',
                  boxSizing: 'border-box',
                  fontSize: 32,
                  color: set ? C.ink : C.muted,
                }}
              >
                <span style={{opacity: set ? pop : 1}}>{set ? DEMO_DRILLS[i] : 'Choose a drill…'}</span>
                <span style={{color: C.muted}}>▾</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer banner */}
      <div
        style={{
          position: 'absolute',
          left: 80,
          bottom: 50,
          width: 1760,
          height: 120,
          borderRadius: '0 0 24px 24px',
          background: C.roboflow,
          color: 'white',
          fontSize: 38,
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: footer,
        }}
      >
        Every tap = a labeled example → train a fault classifier in Roboflow
      </div>

      {cursorOn ? <Cursor x={cx} y={cy} pressed={pressed} /> : null}
    </AbsoluteFill>
  );
};
