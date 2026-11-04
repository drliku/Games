import { useSyncExternalStore } from "react";

/**
 * In-memory router for the single-file build. A Claude artifact runs in a
 * sandboxed frame, so navigation stays inside the page instead of changing URLs.
 */
let path = "/";
const listeners = new Set<() => void>();

export function navigate(to: string) {
  const next = to.split("#")[0].split("?")[0] || "/";
  if (next === path) return;
  path = next;
  listeners.forEach((l) => l());
  try {
    window.scrollTo({ top: 0 });
  } catch {
    /* ignore */
  }
}

export function usePath(): string {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => path,
    () => path,
  );
}
