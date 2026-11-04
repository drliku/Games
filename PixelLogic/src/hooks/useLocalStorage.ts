import { useCallback, useSyncExternalStore } from 'react';
import { loadSave, writeSave, type SaveData } from '../utils/storage';

/**
 * A tiny shared store for the save file. Every component reads the same
 * snapshot, and every update is written straight to localStorage.
 */
let snapshot: SaveData = loadSave();
const listeners = new Set<() => void>();

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export function updateSave(fn: (prev: SaveData) => SaveData): void {
  const next = fn(snapshot);
  if (next === snapshot) return;
  snapshot = next;
  writeSave(snapshot);
  listeners.forEach((l) => l());
}

export const getSave = () => snapshot;

export function useSave(): [SaveData, typeof updateSave] {
  const data = useSyncExternalStore(subscribe, getSave, getSave);
  return [data, useCallback(updateSave, [])];
}
