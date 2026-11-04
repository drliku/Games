import type { PuzzleProgress } from '../types/puzzle';

export type ThemeId = 'brain' | 'indigo' | 'ocean' | 'aurora';

export const THEME_IDS: ThemeId[] = ['brain', 'indigo', 'ocean', 'aurora'];

export interface Settings {
  sound: boolean;
  definitions: boolean;
  theme: ThemeId;
  /** True once the player picks a theme; until then the brand default applies. */
  themeChosen?: boolean;
}

export interface SavedState {
  version: 1;
  completed: string[];
  progress: Record<string, PuzzleProgress>;
  lastPuzzle: string | null;
  settings: Settings;
}

export const STORAGE_KEY = 'word-cross:v1';

export const defaultState = (): SavedState => ({
  version: 1,
  completed: [],
  progress: {},
  lastPuzzle: null,
  settings: { sound: false, definitions: true, theme: 'brain' },
});

const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');

/** Parse saved JSON defensively; anything malformed falls back to defaults. */
export function parseState(json: string | null): SavedState {
  const base = defaultState();
  if (!json) return base;
  try {
    const data = JSON.parse(json);
    if (!data || data.version !== 1) return base;
    const progress: Record<string, PuzzleProgress> = {};
    for (const [id, p] of Object.entries<Record<string, unknown>>(data.progress ?? {})) {
      if (!p) continue;
      progress[id] = {
        foundSlots: Array.isArray(p.foundSlots) ? p.foundSlots.filter((n): n is number => Number.isInteger(n)) : [],
        revealed: isStringArray(p.revealed) ? p.revealed : [],
        bonus: isStringArray(p.bonus) ? p.bonus : [],
      };
    }
    const s = data.settings ?? {};
    return {
      version: 1,
      completed: isStringArray(data.completed) ? data.completed : [],
      progress,
      lastPuzzle: typeof data.lastPuzzle === 'string' ? data.lastPuzzle : null,
      settings: {
        sound: typeof s.sound === 'boolean' ? s.sound : base.settings.sound,
        definitions: typeof s.definitions === 'boolean' ? s.definitions : base.settings.definitions,
        // Saves from before the brand theme existed only switch if the player chose a theme.
        theme: s.themeChosen === true && THEME_IDS.includes(s.theme) ? s.theme : base.settings.theme,
        themeChosen: s.themeChosen === true,
      },
    };
  } catch {
    return base;
  }
}

export function loadState(): SavedState {
  try {
    return parseState(localStorage.getItem(STORAGE_KEY));
  } catch {
    return defaultState();
  }
}

export function saveState(state: SavedState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage unavailable (private mode / quota): keep playing in memory.
  }
}
