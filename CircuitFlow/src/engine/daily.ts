import { generatePuzzle, zenConfig, type Puzzle } from './generator';
import { hashString, Rng } from './rng';

/** Local calendar date as YYYY-MM-DD. */
export function dateKey(d: Date = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function previousDateKey(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return dateKey(new Date(y, m - 1, d - 1));
}

// Board size by weekday (Sunday first): gentler early in the week.
const SIZES = [7, 5, 6, 6, 6, 7, 7];

/** Everyone gets the same puzzle for the same date. */
export function dailyPuzzle(key: string): Puzzle {
  const seed = hashString(`circuit-flow-daily-${key}`);
  const rng = new Rng(seed);
  const [y, m, d] = key.split('-').map(Number);
  const size = SIZES[new Date(y, m - 1, d).getDay()];
  const cfg = zenConfig(size, rng);
  cfg.switches = Math.max(1, cfg.switches);
  return generatePuzzle(cfg, seed, `daily-${key}`);
}

export interface DailyRecord {
  lastDate: string | null;
  streak: number;
  best: number;
  completed: string[];
}

export function recordDaily(rec: DailyRecord, key: string): DailyRecord {
  if (rec.completed.includes(key)) return rec;
  const streak = rec.lastDate === previousDateKey(key) ? rec.streak + 1 : 1;
  return {
    lastDate: key,
    streak,
    best: Math.max(rec.best, streak),
    completed: [...rec.completed, key].slice(-400),
  };
}

/** Current streak as seen today (a streak lapses after a missed day). */
export function liveStreak(rec: DailyRecord, today: string): number {
  if (rec.lastDate === today || rec.lastDate === previousDateKey(today)) return rec.streak;
  return 0;
}
