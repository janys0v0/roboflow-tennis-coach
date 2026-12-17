import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {C, FONT} from '../theme';
import {hookCues as q, sec} from '../timing';

// Scene 1 (after the real-footage cold open): title card, then
// "One coach. Five courts." with courts 2-5 left unwatched.

// Player positions (fraction of court width, height). Court 1 leaves room
// for the coach; courts 2-5 keep the top-centre free for the "?" badge.
const DOUBLES: [number, number][] = [
  [0.3, 0.12],
  [0.7, 0.12],
  [0.3, 0.88],
  [0.7, 0.88],
];
const SINGLES: [number, number][] = [
  [0.5, 0.12],
  [0.5, 0.88],
];
// 2v2, 1v1, 2v2, 1v1, 2v2 = 16 players (a typical HS roster is 14-16).
const PLAYER_SPOTS = [DOUBLES, SINGLES, DOUBLES, SINGLES, DOUBLES];

const COURT_W = 250;
const COURT_H = 520;
const GAP = 60;

const Court: React.FC<{x: number; appear: number; dim: number}> = ({
  x,
  appear,
  dim,
}) => {
  // Top-down singles/doubles court, net across the middle.
  const lw = 4;
  const inset = 28; // doubles alley
  const service = COURT_H * 0.27;
  return (
    <g
      transform={`translate(${x}, ${(1 - appear) * 60}) `}
      opacity={appear * (1 - 0.35 * dim)}
    >
      <rect width={COURT_W} height={COURT_H} rx={6} fill={C.court} />
      <g stroke={C.line} strokeWidth={lw} fill="none">
        <rect x={8} y={8} width={COURT_W - 16} height={COURT_H - 16} />
        <line x1={8 + inset} y1={8} x2={8 + inset} y2={COURT_H - 8} />
        <line
          x1={COURT_W - 8 - inset}
          y1={8}
          x2={COURT_W - 8 - inset}
          y2={COURT_H - 8}
        />
        <line
          x1={8 + inset}
          y1={COURT_H / 2 - service}
          x2={COURT_W - 8 - inset}
          y2={COURT_H / 2 - service}
        />
        <line
          x1={8 + inset}
          y1={COURT_H / 2 + service}
          x2={COURT_W - 8 - inset}
          y2={COURT_H / 2 + service}
        />
        <line
          x1={COURT_W / 2}
          y1={COURT_H / 2 - service}
          x2={COURT_W / 2}
          y2={COURT_H / 2 + service}
        />
      </g>
      <line
        x1={-6}
        y1={COURT_H / 2}
        x2={COURT_W + 6}
        y2={COURT_H / 2}
        stroke={C.ink}
        strokeWidth={6}
      />
    </g>
  );
};

export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // --- Title card -------------------------------------------------------
  const titleOut = interpolate(
    frame,
    [sec(q.titleCardEnd) - 6, sec(q.titleCardEnd)],
    [1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  // --- Courts -----------------------------------------------------------
  const totalW = 5 * COURT_W + 4 * GAP;
  const left = (1920 - totalW) / 2;
  const top = 310;

  const courtAppear = (i: number) =>
    spring({
      frame: frame - sec(q.fiveCourts) - i * 4,
      fps,
      config: {damping: 16},
    });

  const coachIn = spring({frame: frame - sec(q.fiveCourts) - 20, fps});
  const coachPulse = 1 + 0.08 * Math.sin(frame / 6);

  const unseen = (i: number) =>
    spring({
      frame: frame - sec(q.courtsTwoToFive) - i * 5,
      fps,
      config: {damping: 10},
    });
  const dimOthers = interpolate(
    frame,
    [sec(q.nobodySees), sec(q.nobodySees) + 12],
    [0, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  const headlineIn = interpolate(
    frame,
    [sec(q.fiveCourts), sec(q.fiveCourts) + 12],
    [0, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  const legendIn = interpolate(
    frame,
    [sec(q.fiveCourts) + 45, sec(q.fiveCourts) + 57],
    [0, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  const builtIn = interpolate(
    frame,
    [sec(q.iBuilt), sec(q.iBuilt) + 10],
    [0, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  return (
    <AbsoluteFill style={{backgroundColor: C.bg, fontFamily: FONT}}>
      {/* Title card */}
      <AbsoluteFill
        style={{
          backgroundColor: C.ink,
          justifyContent: 'center',
          alignItems: 'center',
          opacity: titleOut,
        }}
      >
        <div style={{color: 'white', fontSize: 88, fontWeight: 700}}>
          An assistant coach on every court
        </div>
      </AbsoluteFill>

      {/* Headline */}
      <div
        style={{
          position: 'absolute',
          top: 110,
          width: '100%',
          textAlign: 'center',
          fontSize: 76,
          fontWeight: 700,
          color: C.ink,
          opacity: headlineIn,
        }}
      >
        One coach. Five courts.
      </div>
      <div
        style={{
          position: 'absolute',
          top: 205,
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          gap: 48,
          fontSize: 38,
          color: C.ink,
          opacity: legendIn,
        }}
      >
        <span style={{display: 'flex', alignItems: 'center', gap: 12}}>
          <span style={{width: 28, height: 28, borderRadius: 14, background: 'white', border: `4px solid ${C.ink}`, boxSizing: 'border-box'}} />
          <b>16 players</b>
        </span>
        <span style={{display: 'flex', alignItems: 'center', gap: 12}}>
          <span style={{width: 28, height: 28, borderRadius: 14, background: C.accent}} />
          <b>1 coach</b>
        </span>
      </div>

      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <g transform={`translate(${left}, ${top})`}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Court
              key={i}
              x={i * (COURT_W + GAP)}
              appear={courtAppear(i)}
              dim={i === 0 ? 0 : dimOthers * (1 - builtIn)}
            />
          ))}

          {/* Coach's line of sight: covers court 1 only */}
          <path
            d={`M -50 ${COURT_H * 0.66} L ${COURT_W} 0 L ${COURT_W} ${COURT_H} Z`}
            fill={C.accent}
            opacity={0.16 * Math.min(1, coachIn)}
          />
          {/* Players: doubles or singles on each court */}
          {[0, 1, 2, 3, 4].map((c) =>
            PLAYER_SPOTS[c].map(([px, py], j) => {
              const pIn = spring({
                frame: frame - sec(q.fiveCourts) - c * 4 - 8 - j * 3,
                fps,
                config: {damping: 14},
              });
              return (
                <circle
                  key={`${c}-${j}`}
                  cx={c * (COURT_W + GAP) + px * COURT_W}
                  cy={py * COURT_H}
                  r={16 * pIn}
                  fill="white"
                  stroke={C.ink}
                  strokeWidth={4}
                  opacity={pIn > 0.01 ? 1 : 0}
                />
              );
            }),
          )}

          {/* Coach courtside, watching court 1 */}
          <g
            transform={`translate(-50, ${COURT_H * 0.66}) scale(${
              coachIn * coachPulse
            })`}
          >
            <circle r={30} fill={C.accent} stroke="white" strokeWidth={5} />
          </g>

          {/* Courts 2-5: nobody watching */}
          {[1, 2, 3, 4].map((i) => {
            const s = unseen(i) * (1 - builtIn);
            const check = spring({
              frame: frame - sec(q.iBuilt) - i * 4,
              fps,
              config: {damping: 12},
            });
            const pos = `translate(${i * (COURT_W + GAP) + COURT_W / 2}, ${
              COURT_H * 0.25
            })`;
            return (
              <g key={i} transform={pos}>
                <g transform={`scale(${s})`}>
                  <circle r={38} fill="white" />
                  <text
                    y={18}
                    textAnchor="middle"
                    fontSize={54}
                    fontWeight={800}
                    fill={C.fault}
                    fontFamily={FONT}
                  >
                    ?
                  </text>
                </g>
                <g transform={`scale(${check})`}>
                  <circle r={38} fill={C.good} />
                  <path
                    d="M -16 0 L -4 13 L 18 -13"
                    stroke="white"
                    strokeWidth={8}
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Caption under courts */}
      <div
        style={{
          position: 'absolute',
          top: top + COURT_H + 40,
          width: '100%',
          textAlign: 'center',
          fontSize: 40,
          color: C.muted,
          opacity:
            interpolate(
              frame,
              [sec(q.courtsTwoToFive) + 10, sec(q.courtsTwoToFive) + 22],
              [0, 1],
              {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
            ) *
            (1 - builtIn),
        }}
      >
        Courts 2–5: no feedback
      </div>
      <div
        style={{
          position: 'absolute',
          top: top + COURT_H + 40,
          width: '100%',
          textAlign: 'center',
          fontSize: 40,
          fontWeight: 600,
          color: C.courtDark,
          opacity: builtIn,
        }}
      >
        Every court: feedback on every swing
      </div>

    </AbsoluteFill>
  );
};
