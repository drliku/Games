import { ALL_LEVELS, AnyLevel } from '../levels';

const KEY = 'mystery-lab:v1';

export interface Settings { music: boolean; sfx: boolean; volume: number }
export interface Progress {
  stars: Record<string, number>;   // best stars per level id
  bestMoves: Record<string, number>;
  settings: Settings;
}

export const DEFAULT_PROGRESS: Progress = {
  stars: {}, bestMoves: {},
  settings: { music: true, sfx: true, volume: 0.7 },
};

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredCloneSafe(DEFAULT_PROGRESS);
    const p = JSON.parse(raw);
    return {
      stars: p.stars ?? {}, bestMoves: p.bestMoves ?? {},
      settings: { ...DEFAULT_PROGRESS.settings, ...(p.settings ?? {}) },
    };
  } catch { return structuredCloneSafe(DEFAULT_PROGRESS); }
}

export function saveProgress(p: Progress) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage unavailable: keep playing */ }
}

function structuredCloneSafe<T>(v: T): T { return JSON.parse(JSON.stringify(v)); }

/** Stars for a finished level. No timer: only the number of moves matters. */
export function starsFor(moves: number, par: number): number {
  if (moves <= par) return 3;
  if (moves <= par + Math.max(2, Math.ceil(par * 0.5))) return 2;
  return 1;
}

/** First level of each lab is open; the rest unlock when the previous one in that lab is done. */
export function isUnlocked(level: AnyLevel, p: Progress): boolean {
  if (level.index === 1) return true;
  const prev = ALL_LEVELS.find((l) => l.lab === level.lab && l.index === level.index - 1);
  return !!prev && (p.stars[prev.id] ?? 0) > 0;
}

export function totals(p: Progress) {
  const done = ALL_LEVELS.filter((l) => (p.stars[l.id] ?? 0) > 0).length;
  const stars = ALL_LEVELS.reduce((s, l) => s + (p.stars[l.id] ?? 0), 0);
  return { done, stars, levels: ALL_LEVELS.length, maxStars: ALL_LEVELS.length * 3 };
}
