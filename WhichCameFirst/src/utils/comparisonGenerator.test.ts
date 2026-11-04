import { describe, expect, it } from 'vitest';
import { inventions, inventionsById } from '../data/inventions';
import { sanitizeStoredGame } from '../hooks/useGame';
import type { Invention } from '../types/invention';
import {
  difficultyOf,
  generatePair,
  pairKey,
  recordPair,
  RECENT_PAIR_LIMIT,
  type PairHistory,
} from './comparisonGenerator';
import { buildExplanation } from './explanation';
import { canCompare, dateInterval, earlierOf, validateDatabase } from './historyValidation';
import { seededRng } from './shuffle';

const inv = (id: string, year: number, range?: [number, number], category = 'Science'): Invention => ({
  id,
  name: id,
  comparisonYear: year,
  displayDate: String(year),
  milestoneKind: 'practical',
  milestone: 'm',
  category: category as Invention['category'],
  description: `d ${year}`,
  interestingFact: 'f',
  wikiTitle: id,
  sources: ['https://en.wikipedia.org/wiki/X'],
  uncertaintyStartYear: range?.[0],
  uncertaintyEndYear: range?.[1],
});

function play(rounds: number, seed: number) {
  const rng = seededRng(seed);
  let history: PairHistory = { recentPairs: [], recentIds: [] };
  const pairs = [];
  for (let i = 0; i < rounds; i++) {
    const p = generatePair(inventions, history, rng);
    history = recordPair(history, p);
    pairs.push(p);
  }
  return pairs;
}

describe('invention database', () => {
  it('has at least 150 entries', () => {
    expect(inventions.length).toBeGreaterThanOrEqual(150);
  });
  it('passes all structural and historical-consistency checks', () => {
    expect(validateDatabase(inventions)).toEqual([]);
  });
  it('covers every category', () => {
    const cats = new Set(inventions.map((i) => i.category));
    expect(cats.size).toBe(8);
  });
  it('defines the light bulb as Edison’s practical lamp (1879) and the telephone as Bell’s 1876 patent', () => {
    expect(inventionsById['telephone'].comparisonYear).toBe(1876);
    expect(inventionsById['telephone'].milestoneKind).toBe('patent');
    expect(inventionsById['incandescent-lamp'].comparisonYear).toBe(1879);
    expect(inventionsById['airplane'].comparisonYear).toBe(1903);
    expect(inventionsById['world-wide-web'].uncertaintyStartYear).toBe(1989);
    expect(inventionsById['world-wide-web'].uncertaintyEndYear).toBe(1991);
  });
  it('stores BCE dates as negative years and displays them as BCE', () => {
    const wheel = inventionsById['wheel'];
    expect(wheel.comparisonYear).toBeLessThan(0);
    expect(wheel.displayDate).toContain('BCE');
    expect(inventionsById['aqueduct'].displayDate).toBe('312 BCE');
  });
  it('every invention can be compared with many others (no dead entries)', () => {
    for (const a of inventions) {
      const partners = inventions.filter((b) => canCompare(a, b)).length;
      expect(partners, a.id).toBeGreaterThan(50);
    }
  });
});

describe('canCompare / earlierOf', () => {
  it('never compares an invention with itself', () => {
    const a = inv('a', 1900);
    expect(canCompare(a, a)).toBe(false);
  });
  it('rejects equal exact years', () => {
    expect(canCompare(inv('a', 1895), inv('b', 1895))).toBe(false);
  });
  it('accepts exact years one apart', () => {
    expect(canCompare(inv('a', 1895), inv('b', 1896))).toBe(true);
  });
  it('rejects overlapping uncertainty ranges', () => {
    expect(canCompare(inv('a', -3500, [-3700, -3100]), inv('b', -3300, [-3500, -3000]))).toBe(false);
    expect(canCompare(inv('a', 1600, [1590, 1620]), inv('b', 1608))).toBe(false);
  });
  it('requires a margin between ranges for pre-modern dates', () => {
    expect(canCompare(inv('a', -300, [-350, -250]), inv('b', -245))).toBe(false); // 5-year gap
    expect(canCompare(inv('a', -300, [-350, -250]), inv('b', -200))).toBe(true); // 50-year gap
  });
  it('identifies the earlier invention', () => {
    const a = inventionsById['telephone'];
    const b = inventionsById['incandescent-lamp'];
    expect(earlierOf(a, b).id).toBe('telephone');
    expect(earlierOf(b, a).id).toBe('telephone');
    expect(() => earlierOf(a, a)).toThrow();
  });
});

describe('generatePair', () => {
  const pairs = play(400, 42);

  it('never pairs an invention with itself and always has exactly one correct answer', () => {
    for (const p of pairs) {
      expect(p.leftId).not.toBe(p.rightId);
      const a = inventionsById[p.leftId];
      const b = inventionsById[p.rightId];
      expect(canCompare(a, b)).toBe(true);
      expect(a.comparisonYear).not.toBe(b.comparisonYear);
      // ranges never overlap, so the order is unambiguous
      const [as, ae] = dateInterval(a);
      const [bs, be] = dateInterval(b);
      expect(ae < bs || be < as).toBe(true);
    }
  });

  it('does not repeat recent pairs', () => {
    const keys = pairs.map((p) => pairKey(p.leftId, p.rightId));
    for (let i = 0; i < keys.length; i++) {
      const window = keys.slice(Math.max(0, i - RECENT_PAIR_LIMIT), i);
      expect(window).not.toContain(keys[i]);
    }
  });

  it('does not show the same invention in consecutive rounds', () => {
    for (let i = 1; i < pairs.length; i++) {
      const prev = [pairs[i - 1].leftId, pairs[i - 1].rightId];
      expect(prev).not.toContain(pairs[i].leftId);
      expect(prev).not.toContain(pairs[i].rightId);
    }
  });

  it('randomises which side the earlier invention appears on', () => {
    const leftEarlier = pairs.filter(
      (p) => inventionsById[p.leftId].comparisonYear < inventionsById[p.rightId].comparisonYear,
    ).length;
    const ratio = leftEarlier / pairs.length;
    expect(ratio).toBeGreaterThan(0.4);
    expect(ratio).toBeLessThan(0.6);
  });

  it('mixes easy, medium and hard comparisons', () => {
    const counts = { easy: 0, medium: 0, hard: 0 };
    for (const p of pairs) counts[difficultyOf(inventionsById[p.leftId], inventionsById[p.rightId])]++;
    for (const n of Object.values(counts)) expect(n / pairs.length).toBeGreaterThan(0.15);
  });

  it('mostly mixes different categories', () => {
    const cross = pairs.filter((p) => inventionsById[p.leftId].category !== inventionsById[p.rightId].category).length;
    expect(cross / pairs.length).toBeGreaterThan(0.6);
  });

  it('always returns a pair even when the pool is tiny and history is saturated', () => {
    const pool = [inv('a', 1800), inv('b', 1900)];
    const history: PairHistory = { recentPairs: [pairKey('a', 'b')], recentIds: ['a', 'b'] };
    const p = generatePair(pool, history, seededRng(1));
    expect(new Set([p.leftId, p.rightId])).toEqual(new Set(['a', 'b']));
  });

  it('throws only if no comparable pair exists at all', () => {
    expect(() => generatePair([inv('a', 1800), inv('b', 1800)])).toThrow();
  });
});

describe('recordPair', () => {
  it('caps history and keeps most recent first', () => {
    let h: PairHistory = { recentPairs: [], recentIds: [] };
    for (const p of play(RECENT_PAIR_LIMIT + 20, 7)) h = recordPair(h, p);
    expect(h.recentPairs.length).toBe(RECENT_PAIR_LIMIT);
    expect(new Set(h.recentPairs).size).toBe(h.recentPairs.length);
  });
});

describe('buildExplanation', () => {
  it('explains the telephone vs light bulb example correctly', () => {
    const ex = buildExplanation(inventionsById['incandescent-lamp'], inventionsById['telephone']);
    expect(ex.earlier.id).toBe('telephone');
    expect(ex.headline).toBe('Telephone came first — 3 years earlier.');
    expect(ex.body).toContain('1876');
    expect(ex.body).toContain('1879');
    expect(ex.approximate).toBe(false);
  });
  it('qualifies gaps involving uncertain dates', () => {
    const ex = buildExplanation(inventionsById['wheel'], inventionsById['telephone']);
    expect(ex.headline).toMatch(/about/);
  });
});

describe('sanitizeStoredGame (session restoration)', () => {
  it('restores a valid saved round by id', () => {
    const g = sanitizeStoredGame({
      v: 1, screen: 'game', current: { leftId: 'telephone', rightId: 'incandescent-lamp' }, answer: 'left',
      upcoming: null, history: { recentPairs: ['a|b'], recentIds: ['telephone'] }, streak: 2, best: 5, round: 9,
    });
    expect(g?.current).toEqual({ leftId: 'telephone', rightId: 'incandescent-lamp' });
    expect(g?.answer).toBe('left');
    expect(g?.screen).toBe('game');
    expect(g?.round).toBe(9);
  });
  it('rejects corrupted or unknown data', () => {
    expect(sanitizeStoredGame(null)).toBeNull();
    expect(sanitizeStoredGame('garbage')).toBeNull();
    expect(sanitizeStoredGame({ current: { leftId: 'nope', rightId: 'telephone' } })).toBeNull();
    expect(sanitizeStoredGame({ current: { leftId: 'telephone', rightId: 'telephone' } })).toBeNull();
    expect(sanitizeStoredGame({ current: { leftId: 'x-ray', rightId: 'radio' } })).toBeNull(); // both 1895
  });
  it('repairs bad fields instead of failing', () => {
    const g = sanitizeStoredGame({
      current: { leftId: 'telephone', rightId: 'wheel' }, answer: 'sideways', history: 'oops', streak: -4, best: 'x',
    });
    expect(g).not.toBeNull();
    expect(g!.answer).toBeNull();
    expect(g!.history).toEqual({ recentPairs: [], recentIds: [] });
    expect(g!.streak).toBe(0);
    expect(g!.round).toBe(1);
  });
});
