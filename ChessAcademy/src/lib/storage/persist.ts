import { createJSONStorage, type StateStorage } from "zustand/middleware";

export const STORAGE_KEYS = {
  progress: "chess-academy:progress",
  settings: "chess-academy:settings",
} as const;

/** localStorage that never throws (private mode, quota, disabled storage, SSR). */
const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    try {
      return typeof window === "undefined" ? null : window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value);
    } catch {
      /* storage unavailable: progress lives in memory for this session */
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name);
    } catch {
      /* ignore */
    }
  },
};

/**
 * JSON storage that tolerates corrupted values: unparsable JSON is treated as
 * "nothing saved" instead of breaking hydration.
 */
export const safeJSONStorage = createJSONStorage(() => ({
  ...safeLocalStorage,
  getItem: (name) => {
    const value = safeLocalStorage.getItem(name) as string | null;
    if (value === null) return null;
    try {
      JSON.parse(value);
      return value;
    } catch {
      return null;
    }
  },
}));
