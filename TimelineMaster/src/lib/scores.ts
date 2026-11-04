/** Personal top scores, kept in this browser only. */

export interface ScoreEntry {
  score: number;
  /** ISO date the run ended */
  date: string;
}

const KEY = "timeline-master:top-scores";
const MAX = 5;

export function loadTopScores(): ScoreEntry[] {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as ScoreEntry[]) : [];
    return Array.isArray(list) ? list.filter((e) => typeof e.score === "number").slice(0, MAX) : [];
  } catch {
    return [];
  }
}

/** Records a finished run. Returns the updated list. Zero-point runs are ignored. */
export function recordScore(score: number): ScoreEntry[] {
  const list = loadTopScores();
  if (score <= 0) return list;
  const next = [...list, { score, date: new Date().toISOString() }]
    .sort((a, b) => b.score - a.score || a.date.localeCompare(b.date))
    .slice(0, MAX);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable (private mode, blocked site data) — scores just won't persist.
  }
  return next;
}

export function bestScore(): number {
  return loadTopScores()[0]?.score ?? 0;
}
