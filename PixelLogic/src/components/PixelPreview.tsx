import { memo } from 'react';

interface Props {
  colors: (string | null)[][];
  /** Rendered width/height in px. */
  px: number;
  paper?: string;
  className?: string;
  rounded?: boolean;
}

/** Crisp mini pixel-art renderer (SVG, one rect per filled cell). */
export const PixelPreview = memo(function PixelPreview({ colors, px, paper, className, rounded = true }: Props) {
  const n = colors.length;
  return (
    <svg
      viewBox={`0 0 ${n} ${n}`}
      width={px}
      height={px}
      shapeRendering="crispEdges"
      className={`${rounded ? 'rounded-md' : ''} ${className ?? ''}`}
      aria-hidden
    >
      {paper && <rect width={n} height={n} fill={paper} />}
      {colors.flatMap((row, r) =>
        row.map((c, k) => (c ? <rect key={`${r}-${k}`} x={k} y={r} width={1.02} height={1.02} fill={c} /> : null)),
      )}
    </svg>
  );
});

/** Decorative pattern for difficulty tiles — never a real puzzle picture. */
export function decorativePattern(size: number): (string | null)[][] {
  const out: (string | null)[][] = [];
  const mid = (size - 1) / 2;
  for (let r = 0; r < size; r++) {
    const row: (string | null)[] = [];
    for (let c = 0; c < size; c++) {
      const d = Math.max(Math.abs(r - mid), Math.abs(c - mid));
      const ring = Math.floor(d) % 2 === 0 || Math.abs(r - c) < 0.5 || Math.abs(r + c - size + 1) < 0.5;
      const t = (r + c) / (2 * (size - 1));
      row.push(ring ? mix('#3b82f6', '#a855f7', t) : null);
    }
    out.push(row);
  }
  return out;
}

function mix(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
}
