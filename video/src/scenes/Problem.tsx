import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT} from '../theme';
import {problemCues as q} from '../timing';
import {Icon, IconName} from '../icons';
import {Headline, Sources, useFade, usePop, useProgress} from '../ui';

// Scene 2: coach shortage bar chart (left) + market math (right).
// Every figure is from the Delivery Plan (USTA, NFHS, NCAA, Hudl).

const Bar: React.FC<{
  x: number;
  grow: number;
  color: string;
  label: string;
  value: string;
  count: number;
}> = ({x, grow, color, label, value, count}) => {
  const base = 820;
  const h = Math.ceil(count / 3) * 62 + 16;
  const hh = h * grow;
  return (
    <g>
      <rect x={x} y={base - hh} width={180} height={hh} rx={10} fill={color} opacity={0.18} />
      {/* one person per 5,000 coaches, 3 across, rows from the baseline */}
      {Array.from({length: count}, (_, k) => {
        const row = Math.floor(k / 3);
        const col = k % 3;
        const rows = Math.ceil(count / 3);
        if ((row + 0.5) / rows > grow) return null;
        return (
          <g key={k} transform={`translate(${x + 10 + col * 56}, ${base - 8 - (row + 1) * 62})`}>
            <circle cx={24} cy={14} r={9} fill={color} />
            <path d="M6 46 C6 28 42 28 42 46 Z" fill={color} />
          </g>
        );
      })}
      <text
        x={x + 90}
        y={base - hh - 22}
        textAnchor="middle"
        fontSize={48}
        fontWeight={800}
        fill={C.ink}
        fontFamily={FONT}
        opacity={grow > 0.6 ? 1 : 0}
      >
        {value}
      </text>
      <text
        x={x + 90}
        y={base + 50}
        textAnchor="middle"
        fontSize={32}
        fill={C.muted}
        fontFamily={FONT}
      >
        {label}
      </text>
    </g>
  );
};

const Line: React.FC<{
  at: number;
  top: number;
  big?: boolean;
  color?: string;
  icon?: IconName;
  children: React.ReactNode;
}> = ({at, top, big, color = C.ink, icon, children}) => {
  const p = usePop(at);
  return (
    <div
      style={{
        position: 'absolute',
        left: 980,
        top,
        fontFamily: FONT,
        fontSize: big ? 84 : 44,
        fontWeight: big ? 800 : 600,
        color,
        opacity: p,
        transform: `translateX(${(1 - p) * 40}px)`,
        display: 'flex',
        alignItems: 'center',
        gap: 20,
      }}
    >
      {icon ? <Icon name={icon} size={big ? 84 : 54} color={color} /> : null}
      {children}
    </div>
  );
};

export const Problem: React.FC = () => {
  const today = useProgress(q.coachesToday, q.coachesToday + 0.8);
  const needed = useProgress(q.coachesNeeded, q.coachesNeeded + 1);
  const gapLabel = useFade(q.faster);

  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <Headline text="Players are growing faster than coaches" />

      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <line x1={140} y1={820} x2={860} y2={820} stroke={C.ink} strokeWidth={4} />
        <Bar
          x={220}
          count={6}
          grow={today}
          color="#94a3b8"
          label="US coaches today"
          value="25–30k"
        />
        <Bar
          x={560}
          count={18}
          grow={needed}
          color={C.accent}
          label="Coaches needed"
          value="75–100k"
        />
        <text
          x={310}
          y={560}
          textAnchor="middle"
          fontSize={44}
          fontWeight={800}
          fill={C.accent}
          fontFamily={FONT}
          opacity={gapLabel}
        >
          ~3× gap
        </text>
        <g opacity={gapLabel} transform="translate(140, 900)">
          <circle cx={24} cy={14} r={8} fill={C.muted} />
          <path d="M8 44 C8 30 40 30 40 44 Z" fill={C.muted} />
          <text x={56} y={36} fontSize={30} fill={C.muted} fontFamily={FONT}>= 5,000 coaches</text>
        </g>
      </svg>

      <Line at={q.firstTimers} top={280} icon="ball">
        4.9M first-time players (2025)
      </Line>
      <Line at={q.hs} top={380} icon="school">
        ~22,500 high school programs
      </Line>
      <Line at={q.college} top={460} icon="college">
        + ~1,500 college programs
      </Line>
      <Line at={q.price} top={550} color={C.muted} icon="dollar">
        × $900/yr (Hudl Silver price)
      </Line>
      <Line at={q.market} top={650} big color={C.accent}>
        ≈ $22M / year
      </Line>
      <Line at={q.market + 1} top={760} color={C.muted}>
        before clubs and academies
      </Line>

      <Sources
        at={q.coachesToday}
        text="Sources: USTA (coaches, 2026 participation report) · NFHS · NCAA via AP · Hudl high school pricing"
      />
    </AbsoluteFill>
  );
};
