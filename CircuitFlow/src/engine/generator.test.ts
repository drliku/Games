import { describe, expect, it } from 'vitest';
import { evaluate } from './circuit';
import { dailyPuzzle, recordDaily, liveStreak } from './daily';
import { generatePuzzle, layoutOf, verifySolution, zenPuzzle, type Puzzle } from './generator';
import { getLevel, LEVEL_COUNT, LEVELS } from './levels';
import { bruteForce } from './solver';

const zeros = (p: Puzzle) => new Array(p.w * p.h).fill(0);

function checkPuzzle(p: Puzzle) {
  const layout = layoutOf(p);
  // The reference solution (rotation 0 for every circuit tile) works…
  const solved = evaluate(layout, zeros(p), p.solutionClosed);
  expect(solved.ok).toBe(true);
  expect(solved.short).toBe(false);
  expect(solved.litCount).toBe(solved.bulbCount);
  expect(verifySolution(layout, p.solutionClosed)).toBe(true);
  // …the starting position is not already solved…
  expect(evaluate(layout, p.initialRot, p.initialClosed).ok).toBe(false);
  // …there is exactly one battery and at least one bulb.
  expect(p.tiles.filter((t) => t.kind === 'battery')).toHaveLength(1);
  expect(p.tiles.some((t) => t.kind === 'bulb')).toBe(true);
  expect(p.par).toBeGreaterThan(0);
}

describe('journey levels', () => {
  it('has at least 30 levels', () => {
    expect(LEVEL_COUNT).toBeGreaterThanOrEqual(30);
  });

  for (let n = 1; n <= LEVEL_COUNT; n++) {
    it(`level ${n} is valid and generated exactly as configured`, () => {
      const p = getLevel(n);
      checkPuzzle(p);
      expect(p.relaxed).toBe(false);
      const cfg = LEVELS[n - 1].config;
      expect(p.w).toBe(cfg.w);
      const bulbs = p.tiles.filter((t) => t.kind === 'bulb').length;
      expect(bulbs).toBe(cfg.series + cfg.parallel);
      expect(p.tiles.filter((t) => t.kind === 'switch').length).toBe(cfg.switches + cfg.traps);
    });
  }

  it('follows the difficulty curve', () => {
    for (let n = 1; n <= 5; n++) {
      expect(getLevel(n).w).toBe(3);
      expect(getLevel(n).tiles.filter((t) => t.kind === 'bulb')).toHaveLength(1);
    }
    for (let n = 6; n <= 12; n++) expect([4, 5]).toContain(getLevel(n).w);
    for (let n = 13; n <= 20; n++) expect([5, 6]).toContain(getLevel(n).w);
    for (let n = 13; n <= 20; n++) expect(getLevel(n).tiles.some((t) => t.kind === 'switch')).toBe(true);
    for (let n = 21; n <= 30; n++) expect(getLevel(n).w).toBeGreaterThanOrEqual(7);
  });

  it('is deterministic', () => {
    const a = generatePuzzle(LEVELS[9].config, 1234, 'x');
    const b = generatePuzzle(LEVELS[9].config, 1234, 'x');
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it('beginner levels are solvable according to an independent brute-force solver', () => {
    for (let n = 1; n <= 5; n++) {
      const p = getLevel(n);
      const r = bruteForce(p);
      expect(r.truncated).toBe(false);
      expect(r.solutions).toBeGreaterThan(0);
    }
  });

  it('beginner levels without decoys have a unique solution', () => {
    for (let n = 1; n <= 4; n++) {
      // Count distinct connection patterns, not equivalent rotations.
      expect(bruteForce(getLevel(n)).solutions).toBe(1);
    }
  });
});

describe('zen generation', () => {
  for (const size of [4, 5, 6, 7, 8]) {
    it(`produces valid ${size}×${size} puzzles`, () => {
      for (let seed = 1; seed <= 12; seed++) {
        const p = zenPuzzle(size, seed * 7919 + size);
        expect(p.w).toBe(size);
        checkPuzzle(p);
      }
    });
  }
});

describe('daily challenge', () => {
  it('is the same puzzle for everyone on a given date', () => {
    const a = dailyPuzzle('2026-10-14');
    const b = dailyPuzzle('2026-10-14');
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    checkPuzzle(a);
  });

  it('differs between dates', () => {
    expect(JSON.stringify(dailyPuzzle('2026-10-14').initialRot)).not.toBe(
      JSON.stringify(dailyPuzzle('2026-10-15').initialRot),
    );
  });

  it('is valid over a whole year', () => {
    const d = new Date(2026, 0, 1);
    for (let i = 0; i < 365; i += 3) {
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      checkPuzzle(dailyPuzzle(key));
      d.setDate(d.getDate() + 3);
    }
  });

  it('tracks streaks', () => {
    let r = { lastDate: null as string | null, streak: 0, best: 0, completed: [] as string[] };
    r = recordDaily(r, '2026-02-27');
    r = recordDaily(r, '2026-02-28');
    r = recordDaily(r, '2026-03-01');
    expect(r.streak).toBe(3);
    r = recordDaily(r, '2026-03-01');
    expect(r.streak).toBe(3);
    expect(liveStreak(r, '2026-03-02')).toBe(3);
    expect(liveStreak(r, '2026-03-04')).toBe(0);
    r = recordDaily(r, '2026-03-05');
    expect(r.streak).toBe(1);
    expect(r.best).toBe(3);
  });
});
