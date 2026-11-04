import type { CrosswordLayout, Puzzle, WordPlacement } from '../types/puzzle';
import { canFormFromLetters, cellKey } from './letters';

/** Every grid cell covered by a placement, in order. */
export function placementCells(p: WordPlacement): [number, number][] {
  const cells: [number, number][] = [];
  for (let i = 0; i < p.word.length; i++) {
    cells.push(p.dir === 'across' ? [p.row, p.col + i] : [p.row + i, p.col]);
  }
  return cells;
}

/** Build the solution grid. Returns null on conflicting letters. */
export function buildSolutionGrid(layout: CrosswordLayout): (string | null)[][] | null {
  const grid: (string | null)[][] = Array.from({ length: layout.rows }, () =>
    Array<string | null>(layout.cols).fill(null),
  );
  for (const p of layout.placements) {
    for (const [i, [r, c]] of placementCells(p).entries()) {
      if (r < 0 || c < 0 || r >= layout.rows || c >= layout.cols) return null;
      const existing = grid[r][c];
      if (existing && existing !== p.word[i]) return null;
      grid[r][c] = p.word[i];
    }
  }
  return grid;
}

/**
 * Validate a crossword layout. Returns a list of problems (empty when valid):
 * - letters at intersections agree
 * - every horizontal/vertical run of 2+ letters is exactly one placed word
 *   (no accidental words formed by adjacent letters)
 * - all words are connected through shared cells, with real crossings
 * - the bounding box is tight
 */
export function validateLayout(layout: CrosswordLayout): string[] {
  const errors: string[] = [];
  const { placements } = layout;
  if (placements.length === 0) return ['no words'];

  const grid = buildSolutionGrid(layout);
  if (!grid) return ['conflicting letters or out-of-bounds placement'];

  const slotSet = new Set(placements.map((p) => `${p.dir}:${p.row},${p.col}:${p.word}`));
  if (slotSet.size !== placements.length) errors.push('duplicate slot');

  // Collect runs in both directions and compare with placements.
  const runs = new Set<string>();
  for (let r = 0; r < layout.rows; r++) {
    let c = 0;
    while (c < layout.cols) {
      if (!grid[r][c]) { c++; continue; }
      const start = c;
      let word = '';
      while (c < layout.cols && grid[r][c]) word += grid[r][c++];
      if (word.length >= 2) runs.add(`across:${r},${start}:${word}`);
    }
  }
  for (let c = 0; c < layout.cols; c++) {
    let r = 0;
    while (r < layout.rows) {
      if (!grid[r][c]) { r++; continue; }
      const start = r;
      let word = '';
      while (r < layout.rows && grid[r][c]) word += grid[r++][c];
      if (word.length >= 2) runs.add(`down:${start},${c}:${word}`);
    }
  }
  for (const run of runs) if (!slotSet.has(run)) errors.push(`unintended word ${run}`);
  for (const slot of slotSet) if (!runs.has(slot)) errors.push(`slot is not a full run ${slot}`);

  // Connectivity through shared cells.
  const owners = new Map<string, number[]>();
  placements.forEach((p, i) => {
    for (const [r, c] of placementCells(p)) {
      const k = cellKey(r, c);
      owners.set(k, [...(owners.get(k) ?? []), i]);
    }
  });
  const seen = new Set<number>([0]);
  const queue = [0];
  while (queue.length) {
    const i = queue.shift()!;
    for (const [r, c] of placementCells(placements[i])) {
      for (const j of owners.get(cellKey(r, c)) ?? []) {
        if (!seen.has(j)) { seen.add(j); queue.push(j); }
      }
    }
  }
  if (seen.size !== placements.length) errors.push('grid is not connected');
  if (placements.length > 1) {
    const hasAcross = placements.some((p) => p.dir === 'across');
    const hasDown = placements.some((p) => p.dir === 'down');
    if (!hasAcross || !hasDown) errors.push('needs both across and down words');
  }

  // Tight bounds: first/last row and column must contain letters.
  const rowUsed = grid.map((row) => row.some(Boolean));
  const colUsed = Array.from({ length: layout.cols }, (_, c) => grid.some((row) => row[c]));
  if (!rowUsed[0] || !rowUsed[layout.rows - 1] || !colUsed[0] || !colUsed[layout.cols - 1]) {
    errors.push('grid has empty border rows/columns');
  }
  return errors;
}

/** Full puzzle validation: layout plus word/letter consistency. */
export function validatePuzzle(puzzle: Puzzle): string[] {
  const errors = validateLayout(puzzle);
  if (puzzle.letters.length < 3 || puzzle.letters.length > 8) errors.push('bad wheel size');
  if (puzzle.words.length !== puzzle.placements.length) errors.push('words/placements mismatch');
  puzzle.placements.forEach((p, i) => {
    if (p.word !== puzzle.words[i]) errors.push(`slot ${i} word mismatch`);
  });
  if (new Set(puzzle.words).size !== puzzle.words.length) errors.push('duplicate target words');
  for (const w of puzzle.words) {
    if (!/^[A-Z]{3,}$/.test(w)) errors.push(`bad word ${w}`);
    if (!canFormFromLetters(w, puzzle.letters)) errors.push(`${w} not formable from wheel`);
  }
  for (const w of puzzle.bonus) {
    if (puzzle.words.includes(w)) errors.push(`bonus word ${w} is also a target`);
    if (!canFormFromLetters(w, puzzle.letters)) errors.push(`bonus ${w} not formable`);
  }
  return errors.map((e) => `${puzzle.id}: ${e}`);
}
