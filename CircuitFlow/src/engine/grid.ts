// Grid geometry and connection masks.
//
// Directions are indexed clockwise: 0 = north, 1 = east, 2 = south, 3 = west.
// A tile's connections are a 4-bit mask where bit `d` means "open toward d".
// Rotating a tile clockwise by one quarter turn shifts every bit one direction.

export const DX = [0, 1, 0, -1];
export const DY = [-1, 0, 1, 0];
export const DIR_NAMES = ['north', 'east', 'south', 'west'];

export const bit = (d: number): number => 1 << d;
export const opposite = (d: number): number => (d + 2) & 3;
export const mod4 = (n: number): number => ((n % 4) + 4) % 4;
export const has = (mask: number, d: number): boolean => ((mask >> d) & 1) === 1;

export function rotateMask(mask: number, r: number): number {
  const k = mod4(r);
  return ((mask << k) | (mask >> (4 - k))) & 15;
}

export const rotateDir = (d: number, r: number): number => mod4(d + r);

export function popcount(m: number): number {
  let c = 0;
  while (m) {
    c += m & 1;
    m >>= 1;
  }
  return c;
}

export const isStraight = (m: number): boolean => m === 5 || m === 10;
export const isCorner = (m: number): boolean => popcount(m) === 2 && !isStraight(m);

export function dirsOf(mask: number): number[] {
  const out: number[] = [];
  for (let d = 0; d < 4; d++) if (has(mask, d)) out.push(d);
  return out;
}

export function neighbor(w: number, h: number, cell: number, d: number): number {
  const x = (cell % w) + DX[d];
  const y = Math.floor(cell / w) + DY[d];
  if (x < 0 || y < 0 || x >= w || y >= h) return -1;
  return y * w + x;
}

export function dirBetween(w: number, a: number, b: number): number {
  const dx = (b % w) - (a % w);
  const dy = Math.floor(b / w) - Math.floor(a / w);
  for (let d = 0; d < 4; d++) if (DX[d] === dx && DY[d] === dy) return d;
  throw new Error(`cells ${a} and ${b} are not adjacent`);
}

/**
 * Smallest signed number of quarter turns (0, +1, -1 or +2) that brings a tile
 * with shape `base` at rotation `rot` to the `target` mask, or null if the
 * shape can never match.
 */
export function turnsTo(base: number, rot: number, target: number): number | null {
  for (const k of [0, 1, -1, 2]) if (rotateMask(base, rot + k) === target) return k;
  return null;
}
