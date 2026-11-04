import { describe, expect, it } from 'vitest';
import { DIFFICULTIES } from '../types/puzzle';
import { validatePuzzle } from '../utils/validatePuzzle';
import { PUZZLES, puzzlesFor } from './puzzles';

describe('shipped puzzle collection', () => {
  it('has at least 100 puzzles across all four sizes', () => {
    expect(PUZZLES.length).toBeGreaterThanOrEqual(100);
    for (const d of DIFFICULTIES) expect(puzzlesFor(d.id).length).toBeGreaterThanOrEqual(15);
  });

  it('has unique, deterministic ids', () => {
    const ids = PUZZLES.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of PUZZLES) expect(p.id).toBe(`${p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${p.size}`);
  });

  it('every puzzle has the right shape for its difficulty', () => {
    for (const p of PUZZLES) {
      const d = DIFFICULTIES.find((x) => x.id === p.difficulty)!;
      expect(p.size).toBe(d.size);
      expect(p.solution).toHaveLength(p.size);
      for (const row of p.solution) expect(row).toHaveLength(p.size);
      expect(p.solution.flat().some((v) => v === 1)).toBe(true);
    }
  });

  // The real check: solve every puzzle from its clues alone, with a complete
  // uniqueness search, and compare against the stored picture.
  it.each(PUZZLES.map((p) => [p.id, p] as const))('%s is uniquely solvable without guessing', (_id, p) => {
    const v = validatePuzzle(p.solution, { checkUniqueness: true });
    expect(v.errors).toEqual([]);
    expect(v).toMatchObject({ valid: true, cluesValid: true, lineSolvable: true, unique: true, matchesSolution: true });
  });
});
