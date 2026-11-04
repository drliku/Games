import type { Difficulty } from '../types/puzzle';

export const STORAGE_KEY = 'pixel-logic:v1';

export type Theme = 'dark' | 'light';

export interface SaveData {
  theme?: Theme;
  /** Puzzle ids the player has solved at least once. */
  completed: Record<string, true>;
  /** Encoded board per puzzle id ('0' unknown, '1' filled, '2' crossed). */
  progress: Record<string, string>;
  lastPuzzle?: string;
  lastDifficulty?: Difficulty;
}

export const emptySave = (): SaveData => ({ completed: {}, progress: {} });

export const encodeBoard = (board: ArrayLike<number>) => Array.from(board).join('');

export function decodeBoard(encoded: string | undefined, length: number): number[] | null {
  if (!encoded || encoded.length !== length || !/^[012]+$/.test(encoded)) return null;
  return [...encoded].map(Number);
}

export function loadSave(storage: Pick<Storage, 'getItem'> | undefined = safeStorage()): SaveData {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return emptySave();
    const parsed = JSON.parse(raw);
    return {
      ...emptySave(),
      ...parsed,
      completed: { ...(parsed.completed ?? {}) },
      progress: { ...(parsed.progress ?? {}) },
    };
  } catch {
    return emptySave();
  }
}

export function writeSave(data: SaveData, storage: Pick<Storage, 'setItem'> | undefined = safeStorage()): void {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* storage full or unavailable — the game keeps working in memory */
  }
}

function safeStorage(): Storage | undefined {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage;
  } catch {
    return undefined;
  }
}
