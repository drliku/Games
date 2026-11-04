import type { Clues } from '../types/puzzle';

/**
 * Knowledge values used by the solver:
 *  -1 = unknown, 0 = empty, 1 = filled.
 */
export type Knowledge = Int8Array;

const normalizeClue = (clue: number[]) => (clue.length === 1 && clue[0] === 0 ? [] : clue);

/**
 * Exact single-line solver. Given the current knowledge of a line and its clue,
 * returns the most specific knowledge consistent with every valid placement,
 * or null if no placement is consistent (contradiction).
 *
 * Uses a suffix-feasibility DP plus a forward reachability pass, O(n·k·n) worst case.
 */
export function solveLine(cells: ArrayLike<number>, clueIn: number[]): Int8Array | null {
  const clue = normalizeClue(clueIn);
  const n = cells.length;
  const k = clue.length;
  const emptyPre = new Int32Array(n + 1);
  const filledPre = new Int32Array(n + 1);
  for (let i = 0; i < n; i++) {
    emptyPre[i + 1] = emptyPre[i] + (cells[i] === 0 ? 1 : 0);
    filledPre[i + 1] = filledPre[i] + (cells[i] === 1 ? 1 : 0);
  }
  const noEmpty = (a: number, b: number) => emptyPre[b] - emptyPre[a] === 0;
  const noFilled = (a: number, b: number) => filledPre[b] - filledPre[a] === 0;

  const K = k + 1;
  // F[i*K + j] = cells[i..n) can host blocks j..k-1
  const F = new Uint8Array((n + 1) * K);
  for (let i = n; i >= 0; i--) {
    for (let j = k; j >= 0; j--) {
      let ok = false;
      if (j === k) {
        ok = noFilled(i, n);
      } else if (i < n) {
        if (cells[i] !== 1 && F[(i + 1) * K + j]) ok = true;
        const e = i + clue[j];
        if (!ok && e <= n && noEmpty(i, e)) {
          if (e === n) ok = j + 1 === k;
          else if (cells[e] !== 1) ok = F[(e + 1) * K + j + 1] === 1;
        }
      }
      F[i * K + j] = ok ? 1 : 0;
    }
  }
  if (!F[0]) return null;

  const reach = new Uint8Array((n + 1) * K);
  const canFill = new Uint8Array(n);
  const canEmpty = new Uint8Array(n);
  reach[0] = 1;
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= k; j++) {
      const idx = i * K + j;
      if (!reach[idx] || !F[idx]) continue;
      if (j === k) {
        for (let t = i; t < n; t++) canEmpty[t] = 1;
        continue;
      }
      if (i >= n) continue;
      if (cells[i] !== 1 && F[(i + 1) * K + j]) {
        canEmpty[i] = 1;
        reach[(i + 1) * K + j] = 1;
      }
      const e = i + clue[j];
      if (e <= n && noEmpty(i, e)) {
        if (e === n) {
          if (j + 1 === k) {
            for (let t = i; t < e; t++) canFill[t] = 1;
          }
        } else if (cells[e] !== 1 && F[(e + 1) * K + j + 1]) {
          for (let t = i; t < e; t++) canFill[t] = 1;
          canEmpty[e] = 1;
          reach[(e + 1) * K + j + 1] = 1;
        }
      }
    }
  }

  const out = new Int8Array(n);
  for (let i = 0; i < n; i++) {
    if (canFill[i] && canEmpty[i]) out[i] = -1;
    else if (canFill[i]) out[i] = 1;
    else if (canEmpty[i]) out[i] = 0;
    else return null;
  }
  return out;
}

export interface LineSolveResult {
  grid: Knowledge;
  solved: boolean;
  contradiction: boolean;
}

/**
 * Repeatedly applies the exact line solver to every row and column until no
 * further progress is possible. This is "solving without guessing".
 */
export function lineSolve(clues: Clues, initial?: Knowledge): LineSolveResult {
  const h = clues.rows.length;
  const w = clues.cols.length;
  const grid: Knowledge = initial ? Int8Array.from(initial) : new Int8Array(w * h).fill(-1);
  const dirty = new Uint8Array(h + w).fill(1);
  const queue: number[] = [];
  for (let i = 0; i < h + w; i++) queue.push(i);
  const buf = new Int8Array(Math.max(w, h));

  while (queue.length) {
    const line = queue.shift()!;
    dirty[line] = 0;
    const isRow = line < h;
    const idx = isRow ? line : line - h;
    const len = isRow ? w : h;
    const cells = buf.subarray(0, len);
    for (let t = 0; t < len; t++) cells[t] = grid[isRow ? idx * w + t : t * w + idx];
    const res = solveLine(cells, isRow ? clues.rows[idx] : clues.cols[idx]);
    if (!res) return { grid, solved: false, contradiction: true };
    for (let t = 0; t < len; t++) {
      if (res[t] !== -1 && cells[t] === -1) {
        const g = isRow ? idx * w + t : t * w + idx;
        grid[g] = res[t];
        const other = isRow ? h + t : t;
        if (!dirty[other]) {
          dirty[other] = 1;
          queue.push(other);
        }
      }
    }
  }
  let solved = true;
  for (let i = 0; i < grid.length; i++) {
    if (grid[i] === -1) {
      solved = false;
      break;
    }
  }
  return { grid, solved, contradiction: false };
}

export interface SearchResult {
  /** Number of solutions found, capped at `limit`. */
  count: number;
  solutions: Knowledge[];
  /** True if the node budget ran out before the search finished. */
  exhausted: boolean;
}

/**
 * Complete solver: line propagation + depth-first search on undetermined cells.
 * Counts solutions up to `limit` (2 is enough to prove uniqueness).
 */
export function countSolutions(clues: Clues, limit = 2, maxNodes = 200000): SearchResult {
  const solutions: Knowledge[] = [];
  let nodes = 0;
  let exhausted = false;

  const rec = (start?: Knowledge) => {
    if (solutions.length >= limit || exhausted) return;
    if (++nodes > maxNodes) {
      exhausted = true;
      return;
    }
    const r = lineSolve(clues, start);
    if (r.contradiction) return;
    if (r.solved) {
      solutions.push(r.grid);
      return;
    }
    const pick = r.grid.indexOf(-1);
    for (const v of [1, 0]) {
      const next = Int8Array.from(r.grid);
      next[pick] = v;
      rec(next);
      if (solutions.length >= limit || exhausted) return;
    }
  };
  rec();
  return { count: solutions.length, solutions, exhausted };
}

/**
 * Single-step deductions: cells that can be determined from one row or column
 * alone given the current knowledge. Used by the hint system.
 */
export function findLineDeductions(clues: Clues, known: Knowledge): { index: number; value: 0 | 1 }[] {
  const h = clues.rows.length;
  const w = clues.cols.length;
  const found = new Map<number, 0 | 1>();
  for (let line = 0; line < h + w; line++) {
    const isRow = line < h;
    const idx = isRow ? line : line - h;
    const len = isRow ? w : h;
    const cells = new Int8Array(len);
    for (let t = 0; t < len; t++) cells[t] = known[isRow ? idx * w + t : t * w + idx];
    const res = solveLine(cells, isRow ? clues.rows[idx] : clues.cols[idx]);
    if (!res) continue;
    for (let t = 0; t < len; t++) {
      if (res[t] !== -1 && cells[t] === -1) {
        found.set(isRow ? idx * w + t : t * w + idx, res[t] as 0 | 1);
      }
    }
  }
  return [...found.entries()].map(([index, value]) => ({ index, value }));
}
