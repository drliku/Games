import type { QuizResult, QuizSettings, TopicId } from "./types";

const BEST_KEY = "geoquest:best:v1";
const LAST_KEY = "geoquest:last-result";

export interface BestScore {
  score: number;
  correct: number;
  total: number;
  accuracy: number;
  difficulty: QuizResult["difficulty"];
  date: number;
}

function safeRead<T>(storage: () => Storage, key: string, fallback: T): T {
  try {
    const raw = storage().getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(storage: () => Storage, key: string, value: unknown) {
  try {
    storage().setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable (private mode etc.) */
  }
}

export function getAllBest(): Partial<Record<TopicId, BestScore>> {
  return safeRead(() => localStorage, BEST_KEY, {});
}

export function getBest(topic: TopicId): BestScore | undefined {
  return getAllBest()[topic];
}

/** Saves a finished quiz; returns true when it beats the previous best. */
export function recordResult(result: QuizResult): boolean {
  const all = getAllBest();
  const prev = all[result.topic];
  const accuracy = result.total ? Math.round((result.correct / result.total) * 100) : 0;
  const isNewBest = !prev || result.score > prev.score;
  if (isNewBest) {
    all[result.topic] = {
      score: result.score,
      correct: result.correct,
      total: result.total,
      accuracy,
      difficulty: result.difficulty,
      date: result.finishedAt,
    };
    safeWrite(() => localStorage, BEST_KEY, all);
  }
  return isNewBest;
}

export interface StoredLastResult {
  result: QuizResult;
  isNewBest: boolean;
  previousBest?: BestScore;
  settings: QuizSettings;
}

export function saveLastResult(value: StoredLastResult) {
  safeWrite(() => sessionStorage, LAST_KEY, value);
  // Also keep a copy in localStorage so a refresh on /results still works.
  safeWrite(() => localStorage, LAST_KEY, value);
}

export function readLastResult(): StoredLastResult | null {
  return safeRead<StoredLastResult | null>(() => sessionStorage, LAST_KEY, null) ?? safeRead(() => localStorage, LAST_KEY, null);
}

export function readPref<T>(key: string, fallback: T): T {
  return safeRead(() => localStorage, `geoquest:pref:${key}`, fallback);
}

export function writePref(key: string, value: unknown) {
  safeWrite(() => localStorage, `geoquest:pref:${key}`, value);
}
