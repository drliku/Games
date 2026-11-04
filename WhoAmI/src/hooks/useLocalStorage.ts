import { useCallback, useEffect, useState } from "react";

function read<T>(key: string, fallback: T | (() => T)): T {
  const resolve = () => (typeof fallback === "function" ? (fallback as () => T)() : fallback);
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? resolve() : (JSON.parse(raw) as T);
  } catch {
    return resolve();
  }
}

/** `useState` that mirrors its value into localStorage. Storage failures are ignored. */
export function useLocalStorage<T>(key: string, initial: T | (() => T)) {
  const [value, setValue] = useState<T>(() => read(key, initial));

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Private mode or quota exceeded — the game still works, it just won't persist.
    }
  }, [key, value]);

  const set = useCallback((next: T | ((prev: T) => T)) => setValue(next), []);
  return [value, set] as const;
}
