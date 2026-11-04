import { describe, expect, it } from 'vitest';
import type { Puzzle } from '../types/puzzle';
import { canFormFromLetters } from './letters';
import { applyResult, classifyWord, submitWord } from './validateWord';
import { emptyProgress } from './gameLogic';
import { generateCrossword } from './crosswordGenerator';

function makePuzzle(letters: string, words: string[], bonus: string[] = []): Puzzle {
  const layout = generateCrossword(words)!;
  return {
    id: 'test',
    number: 1,
    letters: [...letters],
    words: layout.placements.map((p) => p.word),
    rows: layout.rows,
    cols: layout.cols,
    placements: layout.placements,
    bonus,
    difficulty: 'easy',
  };
}

const planet = makePuzzle('PLANET', ['PLANET', 'PLANE', 'PLANT', 'LANE', 'LATE', 'ANT'], ['PANEL', 'PEAT', 'TAPE']);

describe('canFormFromLetters', () => {
  it('accepts words using available letters', () => {
    expect(canFormFromLetters('PLANET', [...'TENALP'])).toBe(true);
    expect(canFormFromLetters('late', [...'PLANET'])).toBe(true);
  });
  it('rejects letters used more often than available', () => {
    expect(canFormFromLetters('APPLE', [...'PLANET'])).toBe(false);
    expect(canFormFromLetters('TEETH', [...'TEHT'])).toBe(false);
  });
  it('allows repeated letters when separate copies exist', () => {
    expect(canFormFromLetters('ADD', [...'DADE'])).toBe(true);
    expect(canFormFromLetters('ADDED', [...'DADE'])).toBe(false);
  });
  it('rejects letters not on the wheel and empty input', () => {
    expect(canFormFromLetters('PLANETS', [...'PLANET'])).toBe(false);
    expect(canFormFromLetters('', [...'PLANET'])).toBe(false);
  });
});

describe('classifyWord', () => {
  it('finds target words (case-insensitive)', () => {
    const r = classifyWord(planet, emptyProgress(), 'plant');
    expect(r.kind).toBe('correct');
    if (r.kind === 'correct') expect(planet.placements[r.slot].word).toBe('PLANT');
  });

  it('reports repeats for already-found targets', () => {
    const first = submitWord(planet, emptyProgress(), 'LANE');
    expect(first.result.kind).toBe('correct');
    const second = submitWord(planet, first.progress, 'LANE');
    expect(second.result.kind).toBe('repeat');
    expect(second.progress).toBe(first.progress);
  });

  it('awards bonus words once', () => {
    const first = submitWord(planet, emptyProgress(), 'PANEL');
    expect(first.result.kind).toBe('bonus');
    expect(first.progress.bonus).toEqual(['PANEL']);
    expect(first.progress.foundSlots).toEqual([]);
    const again = submitWord(planet, first.progress, 'PANEL');
    expect(again.result.kind).toBe('repeat');
    expect(again.progress.bonus).toEqual(['PANEL']);
  });

  it('rejects invalid, unformable and short words without changing progress', () => {
    const p = emptyProgress();
    expect(classifyWord(planet, p, 'PLATE').kind).toBe('invalid'); // formable, but not in dictionary list
    expect(classifyWord(planet, p, 'PLANETS').kind).toBe('invalid');
    expect(classifyWord(planet, p, 'AN').kind).toBe('tooShort');
    expect(applyResult(p, classifyWord(planet, p, 'XYZ'))).toBe(p);
  });

  it('fills duplicate slots deterministically, lowest index first', () => {
    const dup: Puzzle = {
      ...planet,
      words: ['CAT', 'ACT', 'CAT'],
      placements: [
        { word: 'CAT', row: 0, col: 0, dir: 'across' },
        { word: 'ACT', row: 0, col: 1, dir: 'down' },
        { word: 'CAT', row: 1, col: 0, dir: 'across' },
      ],
      letters: [...'CAT'],
    };
    const a = submitWord(dup, emptyProgress(), 'CAT');
    expect(a.result).toEqual({ kind: 'correct', word: 'CAT', slot: 0 });
    const b = submitWord(dup, a.progress, 'CAT');
    expect(b.result).toEqual({ kind: 'correct', word: 'CAT', slot: 2 });
    expect(submitWord(dup, b.progress, 'CAT').result.kind).toBe('repeat');
  });
});
