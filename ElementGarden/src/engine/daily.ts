import { ELEMENTS, STARTERS } from '../data/elements';
import { buildPlan } from './graph';
import { hashString, mulberry32 } from './rng';

export interface DailyChallenge {
  date: string;
  target: string;
  /** Number of combinations allowed. */
  limit: number;
  /** Length of the known shortest-ish path. */
  par: number;
}

export const DAILY_MIN_STEPS = 5;
export const DAILY_MAX_STEPS = 13;

export function dateKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

let candidateCache: { id: string; steps: number }[] | null = null;

/** Elements that make a satisfying daily target: not trivial, not exhausting. */
export function dailyCandidates() {
  if (candidateCache) return candidateCache;
  const starters = new Set<string>(STARTERS);
  candidateCache = ELEMENTS.filter((e) => !starters.has(e.id))
    .map((e) => ({ id: e.id, steps: buildPlan(e.id, STARTERS)?.length ?? Infinity }))
    .filter((c) => c.steps >= DAILY_MIN_STEPS && c.steps <= DAILY_MAX_STEPS);
  return candidateCache;
}

export function dailyLimit(par: number): number {
  return par + Math.max(4, Math.ceil(par * 0.6));
}

/** Deterministic daily challenge for a date key. Every target is reachable within its limit. */
export function getDailyChallenge(key: string = dateKey()): DailyChallenge {
  const rand = mulberry32(hashString(`element-garden-daily:${key}`));
  const candidates = dailyCandidates();
  const choice = candidates[Math.floor(rand() * candidates.length)];
  return { date: key, target: choice.id, par: choice.steps, limit: dailyLimit(choice.steps) };
}
