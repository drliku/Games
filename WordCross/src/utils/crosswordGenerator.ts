import type { CrosswordLayout, Direction, WordPlacement } from '../types/puzzle';
import { cellKey } from './letters';

/**
 * Deterministic crossword layout generator.
 *
 * Words are placed longest-first. The first word goes across at the origin;
 * every following word must cross at least one existing letter. Placements that
 * would touch other words side-by-side (creating unintended letter runs) are
 * rejected. A bounded depth-first search with backtracking explores the best
 * candidate placements and keeps the most compact complete layout found.
 */

interface Cell {
  ch: string;
  across: boolean;
  down: boolean;
}

type Grid = Map<string, Cell>;

interface Candidate {
  placement: WordPlacement;
  crossings: number;
  score: number;
}

export interface GeneratorOptions {
  /** Max search nodes before returning the best layout found. */
  maxNodes?: number;
  /** Candidates tried per word at each depth. */
  branching?: number;
  /** Reject layouts whose larger side exceeds this. */
  maxSide?: number;
}

const step = (dir: Direction) => (dir === 'across' ? [0, 1] : [1, 0]);

function at(grid: Grid, r: number, c: number) {
  return grid.get(cellKey(r, c));
}

/** Returns the number of crossings if the placement is legal, else -1. */
export function checkPlacement(grid: Grid, p: WordPlacement): number {
  const [dr, dc] = step(p.dir);
  const len = p.word.length;
  // The cells immediately before and after the word must be empty.
  if (at(grid, p.row - dr, p.col - dc)) return -1;
  if (at(grid, p.row + dr * len, p.col + dc * len)) return -1;

  let crossings = 0;
  for (let i = 0; i < len; i++) {
    const r = p.row + dr * i;
    const c = p.col + dc * i;
    const cell = at(grid, r, c);
    if (cell) {
      if (cell.ch !== p.word[i]) return -1;
      if (p.dir === 'across' ? cell.across : cell.down) return -1;
      crossings++;
    } else {
      // A fresh letter may not have neighbours on its perpendicular sides.
      if (at(grid, r + dc, c + dr) || at(grid, r - dc, c - dr)) return -1;
    }
  }
  return crossings;
}

function apply(grid: Grid, p: WordPlacement): string[] {
  const [dr, dc] = step(p.dir);
  const added: string[] = [];
  for (let i = 0; i < p.word.length; i++) {
    const key = cellKey(p.row + dr * i, p.col + dc * i);
    let cell = grid.get(key);
    if (!cell) {
      cell = { ch: p.word[i], across: false, down: false };
      grid.set(key, cell);
      added.push(key);
    }
    if (p.dir === 'across') cell.across = true;
    else cell.down = true;
  }
  return added;
}

function undo(grid: Grid, p: WordPlacement, added: string[]) {
  const [dr, dc] = step(p.dir);
  for (let i = 0; i < p.word.length; i++) {
    const cell = grid.get(cellKey(p.row + dr * i, p.col + dc * i));
    if (!cell) continue;
    if (p.dir === 'across') cell.across = false;
    else cell.down = false;
  }
  for (const key of added) grid.delete(key);
}

interface Bounds {
  minR: number;
  maxR: number;
  minC: number;
  maxC: number;
}

function boundsOf(placements: WordPlacement[]): Bounds {
  const b = { minR: Infinity, maxR: -Infinity, minC: Infinity, maxC: -Infinity };
  for (const p of placements) {
    const [dr, dc] = step(p.dir);
    const endR = p.row + dr * (p.word.length - 1);
    const endC = p.col + dc * (p.word.length - 1);
    b.minR = Math.min(b.minR, p.row);
    b.minC = Math.min(b.minC, p.col);
    b.maxR = Math.max(b.maxR, endR);
    b.maxC = Math.max(b.maxC, endC);
  }
  return b;
}

function layoutScore(placements: WordPlacement[], totalCrossings: number) {
  const b = boundsOf(placements);
  const h = b.maxR - b.minR + 1;
  const w = b.maxC - b.minC + 1;
  // Lower is better: compact, square-ish, many crossings.
  return h * w + Math.abs(h - w) * 3 + Math.max(h, w) * 2 - totalCrossings * 4;
}

function candidatesFor(grid: Grid, word: string, placed: WordPlacement[]): Candidate[] {
  const out: Candidate[] = [];
  const seen = new Set<string>();
  for (const [key, cell] of grid) {
    // Cross in the direction the cell is not already used in.
    const dirs: Direction[] = [];
    if (!cell.across) dirs.push('across');
    if (!cell.down) dirs.push('down');
    if (dirs.length === 0) continue;
    const [r, c] = key.split(',').map(Number);
    for (let i = 0; i < word.length; i++) {
      if (word[i] !== cell.ch) continue;
      for (const dir of dirs) {
        const [dr, dc] = step(dir);
        const p: WordPlacement = { word, row: r - dr * i, col: c - dc * i, dir };
        const id = `${p.row},${p.col},${dir}`;
        if (seen.has(id)) continue;
        seen.add(id);
        const crossings = checkPlacement(grid, p);
        if (crossings < 1) continue;
        const b = boundsOf([...placed, p]);
        const h = b.maxR - b.minR + 1;
        const w = b.maxC - b.minC + 1;
        out.push({ placement: p, crossings, score: h * w + Math.abs(h - w) * 2 - crossings * 6 });
      }
    }
  }
  out.sort(
    (a, b) =>
      a.score - b.score ||
      a.placement.row - b.placement.row ||
      a.placement.col - b.placement.col ||
      a.placement.dir.localeCompare(b.placement.dir),
  );
  return out;
}

/** Shift placements so the top-left occupied cell is (0,0). */
export function normalizeLayout(placements: WordPlacement[]): CrosswordLayout {
  const b = boundsOf(placements);
  return {
    rows: b.maxR - b.minR + 1,
    cols: b.maxC - b.minC + 1,
    placements: placements.map((p) => ({ ...p, row: p.row - b.minR, col: p.col - b.minC })),
  };
}

/** Sort longest first; ties keep their original (preference) order. */
export function sortWordsForPlacement(words: string[]): string[] {
  return words
    .map((w, i) => ({ w, i }))
    .sort((a, b) => b.w.length - a.w.length || a.i - b.i)
    .map((x) => x.w);
}

/**
 * Lay out all `words` in a connected crossword, or return null if no valid
 * layout is found within the search budget.
 */
export function generateCrossword(
  inputWords: string[],
  { maxNodes = 20000, branching = 6, maxSide = 12 }: GeneratorOptions = {},
): CrosswordLayout | null {
  const words = sortWordsForPlacement(inputWords.map((w) => w.toUpperCase()));
  if (words.length === 0 || new Set(words).size !== words.length) return null;

  const grid: Grid = new Map();
  const placed: WordPlacement[] = [];
  let best: { placements: WordPlacement[]; score: number } | null = null;
  let nodes = 0;

  const first: WordPlacement = { word: words[0], row: 0, col: 0, dir: 'across' };
  apply(grid, first);
  placed.push(first);

  const search = (index: number, crossings: number) => {
    if (nodes++ > maxNodes) return;
    if (index === words.length) {
      const score = layoutScore(placed, crossings);
      const b = boundsOf(placed);
      const side = Math.max(b.maxR - b.minR, b.maxC - b.minC) + 1;
      if (side <= maxSide && (!best || score < best.score)) {
        best = { placements: placed.map((p) => ({ ...p })), score };
      }
      return;
    }
    const cands = candidatesFor(grid, words[index], placed).slice(0, branching);
    for (const cand of cands) {
      const added = apply(grid, cand.placement);
      placed.push(cand.placement);
      search(index + 1, crossings + cand.crossings);
      placed.pop();
      undo(grid, cand.placement, added);
      if (nodes > maxNodes) return;
    }
  };

  search(1, 0);
  // `best` is assigned inside the closure, which TS's narrowing can't see.
  const result = best as { placements: WordPlacement[] } | null;
  return result ? normalizeLayout(result.placements) : null;
}
