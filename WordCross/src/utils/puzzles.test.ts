import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import raw from '../data/puzzles.generated.json';
import definitions from '../data/definitions.generated.json';
import type { Puzzle } from '../types/puzzle';
import { validatePuzzle } from './validatePuzzle';
import { applyHint, emptyProgress, isPuzzleComplete, nextHintCell, foundCells } from './gameLogic';
import { submitWord } from './validateWord';
import { shuffleOrder } from './shuffleLetters';
import { parseState } from './storage';

const puzzles = raw as Puzzle[];

// The SCOWL lists the puzzles were compiled from, used as the English reference.
const require = createRequire(import.meta.url);
const listDir = join(require.resolve('wordlist-english/package.json'), '..');
const english = new Set<string>();
for (const size of [10, 20, 35, 40, 50]) {
  for (const variant of ['english', 'american']) {
    for (const w of JSON.parse(readFileSync(join(listDir, `${variant}-words-${size}.json`), 'utf8')) as string[]) {
      english.add(w.toUpperCase());
    }
  }
}

describe('puzzle collection', () => {
  it('has at least 100 puzzles with unique ids, covering 4–7 letter wheels', () => {
    expect(puzzles.length).toBeGreaterThanOrEqual(100);
    expect(new Set(puzzles.map((p) => p.id)).size).toBe(puzzles.length);
    for (const n of [4, 5, 6, 7]) expect(puzzles.some((p) => p.letters.length === n)).toBe(true);
  });

  it.each(puzzles.map((p) => [p.id, p] as const))('%s is a valid crossword', (_id, p) => {
    expect(validatePuzzle(p)).toEqual([]);
  });

  it('uses only real English words, each with a definition', () => {
    for (const p of puzzles) {
      for (const w of p.words) {
        expect(english.has(w), `${p.id}: ${w}`).toBe(true);
        expect((definitions as Record<string, string>)[w], `${p.id}: ${w} definition`).toBeTruthy();
      }
      for (const w of p.bonus) expect(english.has(w), `${p.id}: bonus ${w}`).toBe(true);
    }
  });
});

describe('puzzle completion', () => {
  it.each(puzzles.map((p) => [p.id, p] as const))('%s completes after finding every word', (_id, p) => {
    let progress = emptyProgress();
    // Wrong guesses never affect progress.
    progress = submitWord(p, progress, 'QQQ').progress;
    expect(progress).toEqual(emptyProgress());
    p.words.forEach((w, i) => {
      expect(isPuzzleComplete(p, progress)).toBe(false);
      const { result, progress: next } = submitWord(p, progress, w);
      expect(result.kind, `${w}`).toBe('correct');
      progress = next;
      expect(progress.foundSlots.length).toBe(i + 1);
    });
    expect(isPuzzleComplete(p, progress)).toBe(true);
    // Words cannot be completed twice.
    expect(submitWord(p, progress, p.words[0]).result.kind).toBe('repeat');
  });
});

describe('hints', () => {
  const p = puzzles[30];

  it('reveals only correct letters and eventually exhausts', () => {
    let progress = emptyProgress();
    const solution = new Map<string, string>();
    for (const pl of p.placements) {
      [...pl.word].forEach((ch, i) =>
        solution.set(pl.dir === 'across' ? `${pl.row},${pl.col + i}` : `${pl.row + i},${pl.col}`, ch),
      );
    }
    let count = 0;
    while (nextHintCell(p, progress)) {
      const { cell, progress: next } = applyHint(p, progress);
      expect(cell).not.toBeNull();
      expect(solution.has(`${cell!.row},${cell!.col}`)).toBe(true);
      expect(progress.revealed).not.toContain(`${cell!.row},${cell!.col}`);
      progress = next;
      if (++count > 200) throw new Error('hint loop');
    }
    expect(progress.revealed.length).toBe(solution.size);
    // Hints alone never complete the puzzle; words still have to be found.
    expect(isPuzzleComplete(p, progress)).toBe(false);
    for (const w of p.words) progress = submitWord(p, progress, w).progress;
    expect(isPuzzleComplete(p, progress)).toBe(true);
  });

  it('skips cells already shown by found words', () => {
    let progress = submitWord(p, emptyProgress(), p.words[0]).progress;
    const shown = foundCells(p, progress);
    const { cell } = applyHint(p, progress);
    expect(shown.has(`${cell!.row},${cell!.col}`)).toBe(false);
    progress = applyHint(p, progress).progress;
    expect(progress.foundSlots).toEqual([0]);
  });
});

describe('shuffle', () => {
  it('keeps the same letters and changes the order', () => {
    const order = [0, 1, 2, 3, 4, 5];
    for (let i = 0; i < 20; i++) {
      const next = shuffleOrder(order);
      expect([...next].sort()).toEqual(order);
      expect(next).not.toEqual(order);
    }
  });
});

describe('saved state', () => {
  it('restores progress and falls back safely on bad data', () => {
    const s = parseState(
      JSON.stringify({
        version: 1,
        completed: ['puzzle-001'],
        progress: { 'puzzle-002': { foundSlots: [0, 2], revealed: ['0,1'], bonus: ['ABC'] } },
        lastPuzzle: 'puzzle-002',
        settings: { sound: true, definitions: false, theme: 'ocean', themeChosen: true },
      }),
    );
    expect(s.progress['puzzle-002'].foundSlots).toEqual([0, 2]);
    expect(s.settings).toEqual({ sound: true, definitions: false, theme: 'ocean', themeChosen: true });
    // Older saves that never picked a theme get the brand theme.
    expect(parseState(JSON.stringify({ version: 1, settings: { theme: 'indigo' } })).settings.theme).toBe('brain');
    expect(parseState('not json').settings.sound).toBe(false);
    expect(parseState(null).completed).toEqual([]);
  });
});
