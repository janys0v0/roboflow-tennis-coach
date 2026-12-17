import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from './theme';
import {sec} from './timing';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Opacity 0 -> 1 over `dur` frames, starting at `at` seconds.
export const useFade = (at: number, dur = 12) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [sec(at), sec(at) + dur], [0, 1], clamp);
};

// Springy 0 -> 1 starting at `at` seconds.
export const usePop = (at: number, damping = 14) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - sec(at), fps, config: {damping}});
};

// 0 -> 1 linear progress between two times (for bars and lines).
export const useProgress = (from: number, to: number) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [sec(from), sec(to)], [0, 1], clamp);
};

export const Headline: React.FC<{text: string; at?: number; top?: number}> = ({
  text,
  at = 0,
  top = 80,
}) => {
  const o = useFade(at);
  return (
    <div
      style={{
        position: 'absolute',
        top,
        width: '100%',
        textAlign: 'center',
        fontFamily: FONT,
        fontSize: 68,
        fontWeight: 700,
        color: C.ink,
        opacity: o,
        transform: `translateY(${(1 - o) * 20}px)`,
      }}
    >
      {text}
    </div>
  );
};

// Small grey source line at the top edge of a scene (bottom is for subtitles).
export const Sources: React.FC<{text: string; at?: number}> = ({
  text,
  at = 0,
}) => {
  const o = useFade(at);
  return (
    <div
      style={{
        position: 'absolute',
        top: 22,
        left: 80,
        fontFamily: FONT,
        fontSize: 22,
        color: C.muted,
        opacity: o,
      }}
    >
      {text}
    </div>
  );
};

// A rounded card that pops in.
export const Card: React.FC<{
  at: number;
  x: number;
  y: number;
  w: number;
  h: number;
  fill?: string;
  border?: string;
  dashed?: boolean;
  children: React.ReactNode;
}> = ({at, x, y, w, h, fill = 'white', border = '#e2e8f0', dashed, children}) => {
  const p = usePop(at);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        background: fill,
        border: `3px ${dashed ? 'dashed' : 'solid'} ${border}`,
        borderRadius: 18,
        boxShadow: '0 6px 20px rgba(15,23,42,0.08)',
        opacity: p,
        transform: `scale(${0.9 + 0.1 * p})`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: FONT,
        color: C.ink,
        textAlign: 'center',
        padding: 20,
        boxSizing: 'border-box',
      }}
    >
      {children}
    </div>
  );
};

// Arrow between two points that draws itself.
export const Arrow: React.FC<{
  at: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
}> = ({at, x1, y1, x2, y2, color = C.muted}) => {
  const p = useProgress(at, at + 0.4);
  // Before it starts, draw nothing: a zero-length line with round caps
  // still paints a dot.
  if (p <= 0) return null;
  const xe = x1 + (x2 - x1) * p;
  const ye = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hs = 18;
  return (
    <svg
      width={1920}
      height={1080}
      style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}
    >
      <line
        x1={x1}
        y1={y1}
        x2={xe}
        y2={ye}
        stroke={color}
        strokeWidth={6}
        strokeLinecap="round"
      />
      {p > 0.95 ? (
        <polygon
          points={`${x2},${y2} ${x2 - hs * Math.cos(ang - 0.45)},${
            y2 - hs * Math.sin(ang - 0.45)
          } ${x2 - hs * Math.cos(ang + 0.45)},${y2 - hs * Math.sin(ang + 0.45)}`}
          fill={color}
        />
      ) : null}
    </svg>
  );
};
