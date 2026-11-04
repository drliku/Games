import { describe, expect, it } from 'vitest';
import { generateCrossword } from './crosswordGenerator';
import { buildSolutionGrid, validateLayout } from './validatePuzzle';
import type { CrosswordLayout } from '../types/puzzle';

const SETS = [
  ['PLANET', 'PLANE', 'PLANT', 'LANE', 'LATE', 'ANT'],
  ['HEART', 'EARTH', 'HATE', 'HEAT', 'RATE', 'ART'],
  ['STONE', 'NOTES', 'TONE', 'NOSE', 'SET', 'TEN'],
  ['GARDEN', 'DANGER', 'RANGE', 'GRADE', 'DEAR', 'READ', 'AGED', 'END'],
  ['CAST', 'CAT', 'SAT', 'ACT'],
];

describe('generateCrossword', () => {
  it.each(SETS)('produces a valid connected layout for %s', (...words) => {
    const layout = generateCrossword(words);
    expect(layout).not.toBeNull();
    expect(validateLayout(layout!)).toEqual([]);
    expect(layout!.placements.map((p) => p.word).sort()).toEqual([...words].sort());
  });

  it('places the longest word first and is deterministic', () => {
    const a = generateCrossword(SETS[0]);
    const b = generateCrossword([...SETS[0]].reverse());
    expect(a!.placements[0].word).toBe('PLANET');
    expect(JSON.stringify(generateCrossword(SETS[0]))).toBe(JSON.stringify(a));
    expect(b!.placements[0].word).toBe('PLANET');
  });

  it('has real across/down intersections with matching letters', () => {
    const layout = generateCrossword(SETS[1])!;
    const grid = buildSolutionGrid(layout)!;
    const counts = new Map<string, number>();
    for (const p of layout.placements) {
      for (let i = 0; i < p.word.length; i++) {
        const r = p.dir === 'down' ? p.row + i : p.row;
        const c = p.dir === 'across' ? p.col + i : p.col;
        expect(grid[r][c]).toBe(p.word[i]);
        counts.set(`${r},${c}`, (counts.get(`${r},${c}`) ?? 0) + 1);
      }
    }
    expect([...counts.values()].filter((n) => n > 1).length).toBeGreaterThanOrEqual(layout.placements.length - 1);
  });

  it('returns null when words share no letters', () => {
    expect(generateCrossword(['CAT', 'DOG'])).toBeNull();
  });

  it('rejects duplicate input words', () => {
    expect(generateCrossword(['CAT', 'CAT'])).toBeNull();
  });
});

describe('validateLayout', () => {
  it('detects conflicting intersections', () => {
    const bad: CrosswordLayout = {
      rows: 3,
      cols: 3,
      placements: [
        { word: 'CAT', row: 0, col: 0, dir: 'across' },
        { word: 'BOX', row: 0, col: 0, dir: 'down' },
      ],
    };
    expect(validateLayout(bad).length).toBeGreaterThan(0);
  });

  it('detects unintended adjacent letters', () => {
    const bad: CrosswordLayout = {
      rows: 2,
      cols: 3,
      placements: [
        { word: 'CAT', row: 0, col: 0, dir: 'across' },
        { word: 'TAN', row: 1, col: 0, dir: 'across' },
      ],
    };
    expect(validateLayout(bad).join()).toMatch(/unintended|connected/);
  });

  it('detects disconnected grids', () => {
    const bad: CrosswordLayout = {
      rows: 3,
      cols: 3,
      placements: [
        { word: 'CAT', row: 0, col: 0, dir: 'across' },
        { word: 'DOG', row: 2, col: 0, dir: 'across' },
      ],
    };
    expect(validateLayout(bad)).toContain('grid is not connected');
  });
});
