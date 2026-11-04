export type ThemeChoice = 'auto' | 'light' | 'dark';

export interface Settings {
  sfx: boolean;
  music: boolean;
  theme: ThemeChoice;
  facts: boolean;
}

export interface SaveData {
  version: 1;
  /** Ids of completed levels. */
  completed: string[];
  /** Dates (YYYY-MM-DD) of completed daily puzzles. */
  daily: string[];
  /** In-progress bridges per puzzle id. */
  inProgress: Record<string, number[]>;
  settings: Settings;
}

const KEY = 'island-connect:save';

export const DEFAULT_SAVE: SaveData = {
  version: 1,
  completed: [],
  daily: [],
  inProgress: {},
  settings: { sfx: true, music: false, theme: 'auto', facts: true },
};

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE);
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      ...structuredClone(DEFAULT_SAVE),
      ...parsed,
      settings: { ...DEFAULT_SAVE.settings, ...(parsed.settings ?? {}) },
    };
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

export function writeSave(data: SaveData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Storage may be unavailable (private mode); progress just won't persist.
  }
}
