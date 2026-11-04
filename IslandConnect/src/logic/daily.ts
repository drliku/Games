import { puzzleFromSpec } from './graph';
import { generate } from './generator';
import { hashString, mulberry32, randInt } from './rng';
import type { Puzzle } from './types';

const cache = new Map<string, Puzzle>();

/** Local calendar date as YYYY-MM-DD. */
export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Deterministic puzzle for a date: everyone gets the same daily puzzle. */
export function dailyPuzzle(date: string): Puzzle {
  const hit = cache.get(date);
  if (hit) return hit;
  const base = hashString(`island-connect:${date}`);
  const rng = mulberry32(base);
  const islands = randInt(rng, 10, 14);
  const size = islands > 12 ? 9 : 8;
  let res = null;
  for (let k = 0; !res; k++) {
    res = generate({
      width: size,
      height: size,
      islands,
      seed: base + k * 101,
      minGrade: k < 20 ? 1 : 0,
      maxGrade: 1,
      maxAttempts: 200,
    });
  }
  const p = puzzleFromSpec(`D${date}`, res.spec);
  cache.set(date, p);
  return p;
}

export function formatDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'long', day: 'numeric' });
}

/** Number of consecutive solved days ending today (or yesterday). */
export function dailyStreak(solved: string[], today = new Date()): number {
  const set = new Set(solved);
  const d = new Date(today);
  if (!set.has(todayKey(d))) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (set.has(todayKey(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}
