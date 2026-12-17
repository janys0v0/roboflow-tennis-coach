import React from 'react';
import {C} from './theme';

// Simple line icons on a 48x48 grid, drawn in one stroke colour.
// Usage: <Icon name="watch" size={80} color={C.ink} />

const paths: Record<string, React.ReactNode> = {
  watch: (
    <>
      <path d="M18 10 L19 3 H29 L30 10 M18 38 L19 45 H29 L30 38" />
      <rect x={13} y={10} width={22} height={28} rx={6} />
      <path d="M35 21 h2 v6 h-2" />
      <path d="M17 24 h4 l2 -5 l3 10 l2 -5 h3" />
    </>
  ),
  phone: (
    <>
      <rect x={14} y={4} width={20} height={40} rx={4} />
      <path d="M21 9 h6" />
      <circle cx={24} cy={39} r={1.5} />
    </>
  ),
  tripod: (
    <>
      <rect x={14} y={2} width={20} height={22} rx={3} />
      <circle cx={24} cy={13} r={4} />
      <path d="M24 24 V30 M24 30 L13 46 M24 30 L35 46 M24 30 V46" />
    </>
  ),
  eye: (
    <>
      <path d="M3 24 C12 11 36 11 45 24 C36 37 12 37 3 24 Z" />
      <circle cx={24} cy={24} r={6} />
    </>
  ),
  pose: (
    <>
      <circle cx={22} cy={7} r={4} />
      <path d="M22 11 L22 27 M22 16 L12 22 M22 16 L33 12 M22 27 L15 44 M22 27 L31 36 L31 44" />
      <path d="M33 12 L40 4" />
      <circle cx={42} cy={3} r={2.5} />
    </>
  ),
  search: (
    <>
      <circle cx={20} cy={20} r={13} />
      <path d="M30 30 L43 43" />
      <path d="M15 20 h10" />
    </>
  ),
  drill: (
    <>
      <rect x={9} y={8} width={30} height={36} rx={3} />
      <rect x={17} y={4} width={14} height={8} rx={2} />
      <path d="M15 22 l3 3 l5 -6 M26 23 h8 M15 33 l3 3 l5 -6 M26 34 h8" />
    </>
  ),
  clock: (
    <>
      <circle cx={24} cy={24} r={19} />
      <path d="M24 13 V24 L32 29" />
    </>
  ),
  target: (
    <>
      <circle cx={24} cy={24} r={19} />
      <circle cx={24} cy={24} r={11} />
      <circle cx={24} cy={24} r={3} />
    </>
  ),
  trendDown: (
    <>
      <path d="M4 10 L18 24 L26 17 L42 34" />
      <path d="M32 34 H42 V24" />
    </>
  ),
  ball: (
    <>
      <circle cx={24} cy={24} r={19} />
      <path d="M8 13 C18 19 18 29 8 35 M40 13 C30 19 30 29 40 35" />
    </>
  ),
  film: (
    <>
      <rect x={5} y={10} width={38} height={28} rx={3} />
      <path d="M20 18 L30 24 L20 30 Z" />
      <path d="M5 16 h4 M5 24 h4 M5 32 h4 M39 16 h4 M39 24 h4 M39 32 h4" />
    </>
  ),
  cloud: <path d="M14 37 H36 a8 8 0 0 0 0 -16 a12 12 0 0 0 -23 -2 a9 9 0 0 0 1 18 Z" />,
  chip: (
    <>
      <rect x={12} y={12} width={24} height={24} rx={3} />
      <rect x={19} y={19} width={10} height={10} rx={1} />
      <path d="M18 12 V6 M24 12 V6 M30 12 V6 M18 36 V42 M24 36 V42 M30 36 V42 M12 18 H6 M12 24 H6 M12 30 H6 M36 18 H42 M36 24 H42 M36 30 H42" />
    </>
  ),
  person: (
    <>
      <circle cx={24} cy={14} r={8} />
      <path d="M8 44 C8 30 40 30 40 44" />
    </>
  ),
  school: (
    <>
      <path d="M6 42 V20 L24 9 L42 20 V42 Z" />
      <rect x={20} y={30} width={8} height={12} />
      <path d="M13 24 h5 M30 24 h5" />
    </>
  ),
  college: (
    <>
      <path d="M3 18 L24 8 L45 18 L24 28 Z" />
      <path d="M12 23 V34 C17 40 31 40 36 34 V23 M45 18 V30" />
    </>
  ),
  dollar: (
    <>
      <circle cx={24} cy={24} r={19} />
      <path d="M30 17 C28 13 18 13 18 19 C18 25 30 23 30 29 C30 35 19 35 17 31 M24 10 V38" />
    </>
  ),
  chat: (
    <>
      <path d="M6 9 H42 V32 H22 L12 41 V32 H6 Z" />
      <path d="M15 20 h18 M15 26 h11" />
    </>
  ),
  tag: (
    <>
      <path d="M6 6 H24 L42 24 L24 42 L6 24 Z" />
      <circle cx={15} cy={15} r={3} />
    </>
  ),
  calendar: (
    <>
      <rect x={6} y={10} width={36} height={32} rx={3} />
      <path d="M6 19 H42 M16 5 V14 M32 5 V14" />
    </>
  ),
  bolt: <path d="M27 3 L10 27 H22 L20 45 L38 19 H26 Z" />,
  height: (
    <>
      <path d="M24 5 V43 M17 12 L24 5 L31 12 M17 36 L24 43 L31 36" />
      <path d="M8 24 H16 M32 24 H40" />
    </>
  ),
  knee: (
    <>
      <circle cx={20} cy={6} r={4} />
      <path d="M20 10 L22 24 L32 30 L26 44 M22 24 L13 31 L18 44 M20 14 L30 18" />
    </>
  ),
  front: (
    <>
      <path d="M8 6 V42" />
      <circle cx={33} cy={24} r={7} />
      <path d="M12 24 H22 M18 19 L23 24 L18 29" />
    </>
  ),
  scissors: (
    <>
      <circle cx={12} cy={36} r={5} />
      <circle cx={12} cy={12} r={5} />
      <path d="M16 15 L42 36 M16 33 L42 12" />
    </>
  ),
};

export type IconName = keyof typeof paths;

export const Icon: React.FC<{
  name: IconName;
  size?: number;
  color?: string;
  sw?: number;
  style?: React.CSSProperties;
}> = ({name, size = 64, color = C.ink, sw = 3, style}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    stroke={color}
    strokeWidth={sw}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{flexShrink: 0, ...style}}
  >
    {paths[name]}
  </svg>
);
