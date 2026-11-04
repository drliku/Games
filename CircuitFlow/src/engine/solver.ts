// Independent brute-force solver. It knows nothing about how a puzzle was
// generated: it tries every distinct orientation of every rotatable tile and
// every switch state, and asks the electrical model which ones work.
// Only practical for small boards; used in tests and as a safety net.

import { evaluate } from './circuit';
import { layoutOf, type Puzzle } from './generator';
import { rotateMask } from './grid';

export interface SolveResult {
  solutions: number;
  /** First solution found, as rotation and switch arrays. */
  first: { rot: number[]; closed: boolean[] } | null;
  /** True if the search was cut short by `maxStates`. */
  truncated: boolean;
}

export function bruteForce(p: Puzzle, maxStates = 2_000_000, stopAfter = Infinity): SolveResult {
  const layout = layoutOf(p);
  const n = p.w * p.h;
  const rot = new Array<number>(n).fill(0);
  const closed = p.initialClosed.slice();
  const vars: { cell: number; options: number[] }[] = [];
  for (let c = 0; c < n; c++) {
    const t = p.tiles[c];
    if (t.kind === 'switch') {
      vars.push({ cell: c, options: [0, 1] });
    } else if (t.kind !== 'empty' && !t.locked) {
      const seen = new Set<number>();
      const options: number[] = [];
      for (let r = 0; r < 4; r++) {
        const m = rotateMask(t.base, r);
        if (!seen.has(m)) {
          seen.add(m);
          options.push(r);
        }
      }
      vars.push({ cell: c, options });
    }
  }
  const total = vars.reduce((acc, v) => acc * v.options.length, 1);
  const result: SolveResult = { solutions: 0, first: null, truncated: total > maxStates };
  if (result.truncated) return result;

  const rec = (i: number): boolean => {
    if (i === vars.length) {
      if (evaluate(layout, rot, closed).ok) {
        result.solutions++;
        if (!result.first) result.first = { rot: rot.slice(), closed: closed.slice() };
        if (result.solutions >= stopAfter) return true;
      }
      return false;
    }
    const v = vars[i];
    const isSwitch = p.tiles[v.cell].kind === 'switch';
    for (const o of v.options) {
      if (isSwitch) closed[v.cell] = o === 1;
      else rot[v.cell] = o;
      if (rec(i + 1)) return true;
    }
    return false;
  };
  rec(0);
  return result;
}
