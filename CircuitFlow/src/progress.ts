import type { DailyRecord } from './engine/daily';
import type { Snapshot } from './engine/game';

export interface Settings {
  sound: boolean;
  music: boolean;
  theme: 'dark' | 'light';
  reducedMotion: boolean;
}

export interface Progress {
  version: 1;
  /** Highest unlocked journey level. */
  unlocked: number;
  levels: Record<number, { best: number; stars: number }>;
  lastLevel: number;
  settings: Settings;
  achievements: Record<string, number>;
  zen: { size: number; solved: number; seed: number };
  daily: DailyRecord;
  tutorialDone: boolean;
  stats: { solved: number; parSolves: number; noHintAdvanced: number };
  inProgress: Record<string, Snapshot>;
}

const KEY = 'circuit-flow:v1';

export function defaultProgress(): Progress {
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const light = typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: light)').matches;
  return {
    version: 1,
    unlocked: 1,
    levels: {},
    lastLevel: 1,
    settings: { sound: true, music: false, theme: light ? 'light' : 'dark', reducedMotion: reduced },
    achievements: {},
    zen: { size: 5, solved: 0, seed: Math.floor(Math.random() * 1e9) },
    daily: { lastDate: null, streak: 0, best: 0, completed: [] },
    tutorialDone: false,
    stats: { solved: 0, parSolves: 0, noHintAdvanced: 0 },
    inProgress: {},
  };
}

export function loadProgress(): Progress {
  const d = defaultProgress();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return d;
    const p = JSON.parse(raw) as Partial<Progress>;
    if (p.version !== 1) return d;
    return {
      ...d,
      ...p,
      settings: { ...d.settings, ...p.settings },
      zen: { ...d.zen, ...p.zen },
      daily: { ...d.daily, ...p.daily },
      stats: { ...d.stats, ...p.stats },
    } as Progress;
  } catch {
    return d;
  }
}

export function saveProgress(p: Progress): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* storage unavailable (private mode / quota) — the game still works */
  }
}

export function clearProgress(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
