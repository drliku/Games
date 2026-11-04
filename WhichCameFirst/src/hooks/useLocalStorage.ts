import { useCallback, useEffect, useState } from 'react';

/** Reads and JSON-parses a key. Returns `fallback` if storage is unavailable, empty or corrupted. */
export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

/** Writes a JSON value. Silently ignores storage errors (private mode, quota, disabled storage). */
export function writeStorage(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable — the game keeps working in memory */
  }
}

/**
 * useState backed by localStorage. `sanitize` receives whatever was stored (possibly garbage)
 * and must return a valid value — this is how corrupted data is recovered from.
 */
export function useLocalStorage<T>(
  key: string,
  initial: () => T,
  sanitize: (stored: unknown) => T | null = (v) => v as T,
): [T, (update: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(() => {
    const stored = readStorage<unknown>(key, null);
    if (stored === null) return initial();
    try {
      return sanitize(stored) ?? initial();
    } catch {
      return initial();
    }
  });

  useEffect(() => {
    writeStorage(key, value);
  }, [key, value]);

  const set = useCallback((update: T | ((prev: T) => T)) => setValue(update), []);
  return [value, set];
}
