import type { Invention, Pair } from '../types/invention';
import { canCompare } from './historyValidation';
import { yearsBetween } from './dateFormatting';
import { shuffle, type Rng } from './shuffle';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface PairHistory {
  /** Most recent first. Pair keys (order-independent). */
  recentPairs: string[];
  /** Most recent first. Invention ids shown recently. */
  recentIds: string[];
}

export const RECENT_PAIR_LIMIT = 150;
export const RECENT_ID_LIMIT = 10;

/** Order-independent key for a pair of inventions. */
export const pairKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

/** Classify how hard a comparison is by how far apart the milestones are. */
export function difficultyOf(a: Invention, b: Invention): Difficulty {
  const gap = yearsBetween(a.comparisonYear, b.comparisonYear);
  if (gap <= 15) return 'hard';
  if (gap <= 80) return 'medium';
  return 'easy';
}

const DIFFICULTY_WEIGHTS: [Difficulty, number][] = [
  ['easy', 0.3],
  ['medium', 0.4],
  ['hard', 0.3],
];

function pickDifficulty(rng: Rng): Difficulty {
  let r = rng();
  for (const [d, w] of DIFFICULTY_WEIGHTS) {
    if ((r -= w) < 0) return d;
  }
  return 'medium';
}

interface Constraints {
  difficulty?: Difficulty;
  avoidRecentIds: boolean;
  crossCategory: boolean;
}

function findPair(
  pool: readonly Invention[],
  history: PairHistory,
  c: Constraints,
  rng: Rng,
): [Invention, Invention] | null {
  const recentIds = new Set(c.avoidRecentIds ? history.recentIds : []);
  const recentPairs = new Set(history.recentPairs);
  for (const a of shuffle(pool, rng)) {
    if (recentIds.has(a.id)) continue;
    const partners = pool.filter(
      (b) =>
        !recentIds.has(b.id) &&
        !recentPairs.has(pairKey(a.id, b.id)) &&
        canCompare(a, b) &&
        (!c.crossCategory || a.category !== b.category) &&
        (!c.difficulty || difficultyOf(a, b) === c.difficulty),
    );
    if (partners.length) return [a, partners[Math.floor(rng() * partners.length)]];
  }
  return null;
}

/**
 * Picks the next comparison.
 * - never the same invention twice, never an uncertain/overlapping pair (see canCompare)
 * - avoids recently seen pairs and recently seen inventions
 * - mixes difficulties (easy / medium / hard) and favours cross-category pairs
 * - randomises left/right placement
 * Constraints are relaxed step by step so a pair is always returned.
 */
export function generatePair(
  pool: readonly Invention[],
  history: PairHistory = { recentPairs: [], recentIds: [] },
  rng: Rng = Math.random,
): Pair {
  const difficulty = pickDifficulty(rng);
  const crossCategory = rng() < 0.75;
  const attempts: Constraints[] = [
    { difficulty, avoidRecentIds: true, crossCategory },
    { difficulty, avoidRecentIds: true, crossCategory: false },
    { avoidRecentIds: true, crossCategory: false },
    { avoidRecentIds: false, crossCategory: false },
  ];
  let found: [Invention, Invention] | null = null;
  for (const c of attempts) {
    found = findPair(pool, history, c, rng);
    if (found) break;
  }
  if (!found) {
    // Every comparable pair has been seen recently: ignore pair history entirely.
    found = findPair(pool, { recentPairs: [], recentIds: [] }, { avoidRecentIds: false, crossCategory: false }, rng);
  }
  if (!found) throw new Error('No comparable pair exists in the invention pool');
  const [a, b] = rng() < 0.5 ? found : [found[1], found[0]];
  return { leftId: a.id, rightId: b.id };
}

/** Returns the history updated with a newly shown pair (most recent first, capped). */
export function recordPair(history: PairHistory, pair: Pair): PairHistory {
  const key = pairKey(pair.leftId, pair.rightId);
  return {
    recentPairs: [key, ...history.recentPairs.filter((k) => k !== key)].slice(0, RECENT_PAIR_LIMIT),
    recentIds: [
      pair.leftId,
      pair.rightId,
      ...history.recentIds.filter((id) => id !== pair.leftId && id !== pair.rightId),
    ].slice(0, RECENT_ID_LIMIT),
  };
}
