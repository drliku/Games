import { memo, useMemo } from 'react';
import { mulberry32 } from '../../logic/rng';

/** Board geometry, in SVG user units. */
export const CELL = 100;
export const PAD = 72;
export const R = 46;

/** Smooth, slightly irregular closed blob (Catmull-Rom through jittered points). */
export function blobPath(cx: number, cy: number, rx: number, ry: number, seed: number, jitter = 0.07, n = 9): string {
  const rnd = mulberry32(seed);
  const pts: [number, number][] = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + (rnd() - 0.5) * 0.35;
    const f = 1 + (rnd() - 0.5) * 2 * jitter;
    pts.push([cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f]);
  }
  const p = (i: number) => pts[(i + n) % n];
  let d = `M${p(0)[0].toFixed(1)},${p(0)[1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = p(i - 1);
    const p1 = p(i);
    const p2 = p(i + 1);
    const p3 = p(i + 2);
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + 'Z';
}

/** Shared SVG definitions: plank patterns and soft filters. */
export function BoardDefs() {
  return (
    <defs>
      <pattern id="planks-h" width="8" height="20" patternUnits="userSpaceOnUse">
        <rect width="8" height="20" className="wood" />
        <rect x="6.6" width="1.4" height="20" className="wood-gap" />
      </pattern>
      <pattern id="planks-v" width="20" height="8" patternUnits="userSpaceOnUse">
        <rect width="20" height="8" className="wood" />
        <rect y="6.6" width="20" height="1.4" className="wood-gap" />
      </pattern>
      <radialGradient id="isl-hl" cx="35%" cy="30%" r="60%">
        <stop offset="0%" stopColor="#fff" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <filter id="soft-blur" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
    </defs>
  );
}

type DecoKind = 'tree' | 'pine' | 'house' | 'rock' | 'flowers' | 'palm';

interface Deco {
  kind: DecoKind;
  x: number;
  y: number;
  s: number;
  hue: number;
}

const SLOTS = [
  { a: -155, r: 0.72 },
  { a: -118, r: 0.74 },
  { a: -62, r: 0.74 },
  { a: -25, r: 0.72 },
  { a: 18, r: 0.8 },
  { a: 162, r: 0.8 },
];

function makeDecos(seed: number): Deco[] {
  const rnd = mulberry32(seed * 7 + 13);
  const count = 2 + Math.floor(rnd() * 3);
  const slots = SLOTS.map((s, i) => ({ ...s, i, k: rnd() })).sort((a, b) => a.k - b.k).slice(0, count);
  let hasHouse = false;
  const out: Deco[] = [];
  const grassR = R - 8;
  for (const s of slots) {
    const front = s.a > 0;
    const roll = rnd();
    let kind: DecoKind;
    if (front) kind = roll < 0.6 ? 'flowers' : 'rock';
    else if (!hasHouse && roll < 0.16) kind = 'house';
    else if (roll < 0.5) kind = 'tree';
    else if (roll < 0.68) kind = 'pine';
    else if (roll < 0.8) kind = 'palm';
    else if (roll < 0.9) kind = 'rock';
    else kind = 'flowers';
    if (kind === 'house') hasHouse = true;
    const a = (s.a * Math.PI) / 180;
    out.push({
      kind,
      x: Math.cos(a) * grassR * s.r,
      y: -3 + Math.sin(a) * grassR * 0.8 * s.r,
      s: 1.1 + rnd() * 0.3,
      hue: Math.floor(rnd() * 3),
    });
  }
  return out.sort((a, b) => a.y - b.y);
}

const FLOWER_COLORS = ['#ff9eb5', '#ffd66e', '#ffffff'];

function Decoration({ d }: { d: Deco }) {
  const t = `translate(${d.x.toFixed(1)},${d.y.toFixed(1)}) scale(${d.s.toFixed(2)})`;
  switch (d.kind) {
    case 'tree':
      return (
        <g transform={t} className="deco sway">
          <ellipse cx="0" cy="1" rx="6" ry="2" className="deco-shadow" />
          <rect x="-1.4" y="-6" width="2.8" height="7" rx="1" className="trunk" />
          <circle cx="0" cy="-10" r="7.5" className={`leaf-dark leaf-${d.hue}`} />
          <circle cx="-2.2" cy="-12" r="4.6" className="leaf-light" />
        </g>
      );
    case 'pine':
      return (
        <g transform={t} className="deco sway">
          <ellipse cx="0" cy="1" rx="5" ry="1.8" className="deco-shadow" />
          <rect x="-1.2" y="-4" width="2.4" height="5" className="trunk" />
          <path d="M0,-21 L7,-6 L-7,-6 Z" className="pine-dark" />
          <path d="M0,-21 L3,-12 L-5,-9 Z" className="pine-light" />
          <path d="M0,-15 L8,-2.5 L-8,-2.5 Z" className="pine-dark" />
        </g>
      );
    case 'palm':
      return (
        <g transform={t} className="deco sway">
          <ellipse cx="0" cy="1" rx="5" ry="1.8" className="deco-shadow" />
          <path d="M0,0 Q2,-9 1,-17" className="palm-trunk" />
          <path d="M1,-17 Q-6,-20 -10,-14 Q-5,-17 1,-16 Z" className="leaf-dark" />
          <path d="M1,-17 Q8,-21 11,-14 Q6,-17 1,-16 Z" className="leaf-dark" />
          <path d="M1,-17 Q-2,-24 -7,-23 Q-2,-21 1,-17 Z" className="leaf-light" />
          <path d="M1,-17 Q5,-24 9,-22 Q5,-21 1,-17 Z" className="leaf-light" />
        </g>
      );
    case 'house':
      return (
        <g transform={t} className="deco">
          <ellipse cx="0" cy="1.5" rx="8" ry="2.2" className="deco-shadow" />
          <rect x="-6" y="-8" width="12" height="9" rx="1" className="house-wall" />
          <path d="M-8,-7.5 L0,-15 L8,-7.5 Z" className="house-roof" />
          <rect x="-1.6" y="-4" width="3.2" height="5" rx="0.8" className="house-door" />
          <rect x="2.6" y="-6" width="2.4" height="2.4" rx="0.5" className="house-window" />
        </g>
      );
    case 'rock':
      return (
        <g transform={t} className="deco">
          <ellipse cx="0.5" cy="-1.5" rx="5" ry="3.6" className="rock" />
          <ellipse cx="-1" cy="-2.8" rx="2.4" ry="1.4" className="rock-hl" />
        </g>
      );
    case 'flowers':
      return (
        <g transform={t} className="deco">
          {[
            [-3, -1],
            [2, -3],
            [3.5, 0.5],
          ].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="1.9" fill={FLOWER_COLORS[(d.hue + i) % 3]} />
              <circle cx={x} cy={y} r="0.7" fill="#f6b73c" />
            </g>
          ))}
        </g>
      );
  }
}

export type IslandState = 'idle' | 'selected' | 'satisfied' | 'over' | 'target' | 'invalid';

interface IslandProps {
  id: number;
  cx: number;
  cy: number;
  n: number;
  seed: number;
  state: IslandState;
  hinted: boolean;
  celebrateDelay: number | null;
}

/** Water-level layer: shadow, foam ring and satisfaction halo. Drawn under bridges. */
export const IslandBase = memo(function IslandBase({ cx, cy, seed, state }: Pick<IslandProps, 'cx' | 'cy' | 'seed' | 'state'>) {
  const foam = useMemo(() => blobPath(0, 12, R + 9, (R + 9) * 0.82, seed), [seed]);
  return (
    <g transform={`translate(${cx},${cy})`} className={`island-base ${state}`}>
      <ellipse cx="0" cy="22" rx={R + 10} ry={R * 0.62} className="isl-water-shadow" />
      <ellipse cx="0" cy="10" rx={R + 22} ry={(R + 22) * 0.8} className="isl-halo" />
      <path d={foam} className="isl-foam" style={{ animationDelay: `${-(seed % 7) * 0.5}s` }} />
    </g>
  );
});

/** Island body, decorations and number badge. */
export const IslandTop = memo(function IslandTop({ cx, cy, n, seed, state, hinted, celebrateDelay }: IslandProps) {
  const shapes = useMemo(
    () => ({
      cliff: blobPath(0, 9, R, R * 0.84, seed),
      sand: blobPath(0, 0, R, R * 0.84, seed),
      grass: blobPath(0, -3, R - 7, (R - 7) * 0.8, seed + 1, 0.09),
      decos: makeDecos(seed),
    }),
    [seed],
  );
  const cls = ['island', state, hinted ? 'hinted' : '', celebrateDelay !== null ? 'celebrate' : ''].join(' ');
  return (
    <g transform={`translate(${cx},${cy})`} className={cls}>
      <g className="island-body" style={celebrateDelay !== null ? { animationDelay: `${celebrateDelay}ms` } : undefined}>
        <path d={shapes.cliff} className="isl-cliff" />
        <path d={shapes.sand} className="isl-sand" />
        <path d={shapes.grass} className="isl-grass" />
        <path d={shapes.grass} fill="url(#isl-hl)" />
        {shapes.decos.map((d, i) => (
          <Decoration key={i} d={d} />
        ))}
        <g className="badge" key={state === 'satisfied' ? 's' : 'u'}>
          <ellipse cx="0" cy="6" rx="18" ry="5.5" className="badge-shadow" />
          <circle cx="0" cy="0" r="18.5" className="badge-ring" />
          <circle cx="0" cy="0" r="15.5" className="badge-face" />
          <text x="0" y="0.5" className="badge-num" dominantBaseline="central" textAnchor="middle">
            {n}
          </text>
        </g>
      </g>
    </g>
  );
});

interface BridgeProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  horizontal: boolean;
  count: number;
  className?: string;
}

/** Wooden bridge (single or double) spanning two island centres. */
export function BridgeShape({ x1, y1, x2, y2, horizontal, count, className = '' }: BridgeProps) {
  const inset = R * 0.62;
  const width = count === 2 ? 11 : 15;
  const gap = count === 2 ? 8 : 0;
  const lanes = count === 2 ? [-(width / 2 + gap / 2), width / 2 + gap / 2] : [0];
  const fill = horizontal ? 'url(#planks-h)' : 'url(#planks-v)';
  return (
    <g className={`bridge ${horizontal ? 'h' : 'v'} ${className}`}>
      {lanes.map((off, i) => {
        if (horizontal) {
          const x = Math.min(x1, x2) + inset;
          const w = Math.abs(x2 - x1) - inset * 2;
          const y = y1 - 2 + off - width / 2;
          return (
            <g key={i}>
              <rect x={x} y={y + 7} width={w} height={width} rx="3" className="bridge-shadow" />
              <rect x={x} y={y} width={w} height={width} rx="2.5" fill={fill} className="bridge-deck" />
              <line x1={x} y1={y + 0.8} x2={x + w} y2={y + 0.8} className="bridge-rail" />
              <line x1={x} y1={y + width - 0.8} x2={x + w} y2={y + width - 0.8} className="bridge-rail" />
            </g>
          );
        }
        const y = Math.min(y1, y2) + inset * 0.6;
        const h = Math.abs(y2 - y1) - inset * 1.2;
        const x = x1 + off - width / 2;
        return (
          <g key={i}>
            <rect x={x + 3} y={y + 6} width={width} height={h} rx="3" className="bridge-shadow" />
            <rect x={x} y={y} width={width} height={h} rx="2.5" fill={fill} className="bridge-deck" />
            <line x1={x + 0.8} y1={y} x2={x + 0.8} y2={y + h} className="bridge-rail" />
            <line x1={x + width - 0.8} y1={y} x2={x + width - 0.8} y2={y + h} className="bridge-rail" />
          </g>
        );
      })}
    </g>
  );
}
