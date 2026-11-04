/**
 * Validates the hand-drawn artwork in scripts/art.ts and writes the shipped
 * puzzle collection to src/data/puzzles.generated.ts.
 *
 * For every picture:
 *  1. Clues are generated from the picture.
 *  2. The line solver tries to solve the puzzle from the clues alone.
 *  3. If any cells stay undetermined (the puzzle would need guessing or has
 *     several solutions), the picture is retouched one cell at a time, picking
 *     the flip that lets the solver determine the most cells. Pictures needing
 *     more than a small number of edits are rejected.
 *  4. The final grid is re-validated (line-solvable + full uniqueness search).
 *
 * Deterministic: no randomness anywhere, so the output is stable.
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { BEGINNER, EASY, MEDIUM, HARD, type ArtSource } from './art';
import { generateClues } from '../src/utils/generateClues';
import { lineSolve } from '../src/utils/puzzleSolver';
import { validatePuzzle } from '../src/utils/validatePuzzle';
import type { Difficulty } from '../src/types/puzzle';

const MAX_EDITS: Record<number, number> = { 5: 3, 10: 6, 15: 10, 20: 14 };

const toMatrix = (art: string[]) => art.map((row) => [...row].map((ch) => (ch === '.' ? 0 : 1)));

function undeterminedCells(art: string[]): number[] {
  const res = lineSolve(generateClues(toMatrix(art)));
  const out: number[] = [];
  res.grid.forEach((v, i) => v === -1 && out.push(i));
  return out;
}

function neighbors(art: string[], r: number, c: number): string[] {
  const out: string[] = [];
  for (const [dr, dc] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ]) {
    const ch = art[r + dr]?.[c + dc];
    if (ch !== undefined) out.push(ch);
  }
  return out;
}

function flip(art: string[], idx: number): string[] {
  const n = art.length;
  const r = Math.floor(idx / n);
  const c = idx % n;
  const cur = art[r][c];
  let next = '.';
  if (cur === '.') {
    // Use the most common neighbouring colour so retouches blend in.
    const counts = new Map<string, number>();
    for (const ch of neighbors(art, r, c)) if (ch !== '.') counts.set(ch, (counts.get(ch) ?? 0) + 1);
    next = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? '#';
  }
  const copy = art.slice();
  copy[r] = art[r].slice(0, c) + next + art[r].slice(c + 1);
  return copy;
}

function repair(art: string[]): { art: string[]; edits: number } | null {
  const size = art.length;
  let current = art;
  let edits = 0;
  for (;;) {
    const unknown = undeterminedCells(current);
    if (unknown.length === 0) return { art: current, edits };
    if (edits >= MAX_EDITS[size]) return null;
    let best: { art: string[]; score: number } | null = null;
    for (const idx of unknown) {
      const cand = flip(current, idx);
      const remaining = undeterminedCells(cand).length;
      const r = Math.floor(idx / size);
      const c = idx % size;
      const nowFilled = cand[r][c] !== '.';
      // Smoothness: prefer flips that agree with their neighbours.
      const agree = neighbors(cand, r, c).filter((ch) => (ch !== '.') === nowFilled).length;
      const score = -remaining * 10 + agree;
      if (!best || score > best.score) best = { art: cand, score };
    }
    current = best!.art;
    edits++;
  }
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

interface Out {
  id: string;
  name: string;
  size: number;
  difficulty: Difficulty;
  description?: string;
  art: string[];
}

const out: Out[] = [];
const report: string[] = [];
let rejected = 0;

const groups: [Difficulty, number, ArtSource[]][] = [
  ['beginner', 5, BEGINNER],
  ['easy', 10, EASY],
  ['medium', 15, MEDIUM],
  ['hard', 20, HARD],
];

for (const [difficulty, size, list] of groups) {
  const ids = new Set<string>();
  for (const src of list) {
    const bad = src.art.length !== size || src.art.some((r) => r.length !== size);
    if (bad) {
      report.push(`✗ ${src.name} (${size}): wrong dimensions ${src.art.map((r) => r.length).join(',')} x${src.art.length}`);
      rejected++;
      continue;
    }
    const fixed = repair(src.art);
    if (!fixed) {
      report.push(`✗ ${src.name} (${size}): rejected, needs more than ${MAX_EDITS[size]} edits`);
      rejected++;
      continue;
    }
    const v = validatePuzzle(toMatrix(fixed.art), { checkUniqueness: true });
    if (!v.valid) {
      report.push(`✗ ${src.name} (${size}): failed validation: ${v.errors.join('; ')}`);
      rejected++;
      continue;
    }
    const id = `${slug(src.name)}-${size}`;
    if (ids.has(id)) throw new Error(`Duplicate id ${id}`);
    ids.add(id);
    if (fixed.edits) report.push(`~ ${src.name} (${size}): retouched ${fixed.edits} cell(s)`);
    out.push({ id, name: src.name, size, difficulty, description: src.description, art: fixed.art });
  }
}

const body = out
  .map(
    (p) =>
      `  {\n    id: ${JSON.stringify(p.id)},\n    name: ${JSON.stringify(p.name)},\n    size: ${p.size},\n    difficulty: ${JSON.stringify(p.difficulty)},\n` +
      (p.description ? `    description: ${JSON.stringify(p.description)},\n` : '') +
      `    art: [\n${p.art.map((r) => `      ${JSON.stringify(r)},`).join('\n')}\n    ],\n  },`,
  )
  .join('\n');

const file = `// AUTO-GENERATED by scripts/build-puzzles.ts — do not edit by hand.
// Every puzzle below was verified to be uniquely solvable by row/column logic alone.
import type { Difficulty } from '../types/puzzle';

export interface PuzzleSource {
  id: string;
  name: string;
  size: number;
  difficulty: Difficulty;
  description?: string;
  art: string[];
}

export const PUZZLE_SOURCES: PuzzleSource[] = [
${body}
];
`;

writeFileSync(resolve(import.meta.dirname, '../src/data/puzzles.generated.ts'), file);
console.log(report.join('\n'));
const counts = groups.map(([d]) => `${d}: ${out.filter((p) => p.difficulty === d).length}`).join(', ');
console.log(`\n${out.length} puzzles written (${counts}); ${rejected} rejected.`);
