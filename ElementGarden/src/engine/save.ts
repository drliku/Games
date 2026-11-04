import { ELEMENT_MAP, STARTERS } from '../data/elements';
import { QUEST_MAP } from './quests';
import { MAX_HINT_CHARGES } from './hints';

export const SAVE_VERSION = 1;
export const STORAGE_KEY = 'element-garden/save/v1';

export interface Settings {
  sound: boolean;
  volume: number; // 0..1
  reducedMotion: boolean;
  haptics: boolean;
}

export interface DailyState {
  date: string;
  target: string;
  limit: number;
  par: number;
  discovered: string[];
  combos: number;
  status: 'playing' | 'won' | 'lost';
}

export interface SaveData {
  version: number;
  discovered: string[];
  discoveredAt: Record<string, number>;
  /** result id → pair keys the player has used to make it */
  foundRecipes: Record<string, string[]>;
  favorites: string[];
  achievements: Record<string, number>;
  completedQuests: string[];
  activeQuest: string | null;
  settings: Settings;
  daily: DailyState | null;
  dailyHistory: Record<string, { won: boolean; combos: number }>;
  stats: { combinations: number; failed: number; hintsUsed: number; entriesRead: string[] };
  hints: { charges: number; updatedAt: number };
}

export const DEFAULT_SETTINGS: Settings = { sound: true, volume: 0.6, reducedMotion: false, haptics: true };

export function createSave(now = Date.now()): SaveData {
  return {
    version: SAVE_VERSION,
    discovered: [...STARTERS],
    discoveredAt: Object.fromEntries(STARTERS.map((s) => [s, now])),
    foundRecipes: {},
    favorites: [],
    achievements: {},
    completedQuests: [],
    activeQuest: null,
    settings: { ...DEFAULT_SETTINGS },
    daily: null,
    dailyHistory: {},
    stats: { combinations: 0, failed: 0, hintsUsed: 0, entriesRead: [] },
    hints: { charges: MAX_HINT_CHARGES, updatedAt: now },
  };
}

// ── Sanitizing: never trust stored or imported data ──

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
const num = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
const knownIds = (v: unknown) => [...new Set(strArr(v).filter((id) => ELEMENT_MAP[id]))];

export function sanitizeSave(raw: unknown, now = Date.now()): SaveData {
  const base = createSave(now);
  if (!isObj(raw)) return base;

  const discovered = knownIds(raw.discovered);
  for (const s of STARTERS) if (!discovered.includes(s)) discovered.unshift(s);

  const discoveredAt: Record<string, number> = {};
  const rawAt = isObj(raw.discoveredAt) ? raw.discoveredAt : {};
  for (const id of discovered) discoveredAt[id] = num(rawAt[id], now);

  const foundRecipes: Record<string, string[]> = {};
  if (isObj(raw.foundRecipes)) {
    for (const [id, pairs] of Object.entries(raw.foundRecipes)) {
      if (ELEMENT_MAP[id]) foundRecipes[id] = [...new Set(strArr(pairs))];
    }
  }

  const achievements: Record<string, number> = {};
  if (isObj(raw.achievements)) {
    for (const [id, t] of Object.entries(raw.achievements)) achievements[id] = num(t, now);
  }

  const s = isObj(raw.settings) ? raw.settings : {};
  const settings: Settings = {
    sound: typeof s.sound === 'boolean' ? s.sound : DEFAULT_SETTINGS.sound,
    volume: Math.min(1, Math.max(0, num(s.volume, DEFAULT_SETTINGS.volume))),
    reducedMotion: typeof s.reducedMotion === 'boolean' ? s.reducedMotion : DEFAULT_SETTINGS.reducedMotion,
    haptics: typeof s.haptics === 'boolean' ? s.haptics : DEFAULT_SETTINGS.haptics,
  };

  let daily: DailyState | null = null;
  if (isObj(raw.daily) && typeof raw.daily.date === 'string' && typeof raw.daily.target === 'string' && ELEMENT_MAP[raw.daily.target]) {
    const d = raw.daily;
    const dd = knownIds(d.discovered);
    for (const st of STARTERS) if (!dd.includes(st)) dd.unshift(st);
    daily = {
      date: d.date as string,
      target: d.target as string,
      limit: Math.max(1, num(d.limit, 10)),
      par: Math.max(1, num(d.par, 5)),
      discovered: dd,
      combos: Math.max(0, num(d.combos, 0)),
      status: d.status === 'won' || d.status === 'lost' ? d.status : 'playing',
    };
  }

  const dailyHistory: SaveData['dailyHistory'] = {};
  if (isObj(raw.dailyHistory)) {
    for (const [k, v] of Object.entries(raw.dailyHistory)) {
      if (isObj(v)) dailyHistory[k] = { won: v.won === true, combos: num(v.combos, 0) };
    }
  }

  const st = isObj(raw.stats) ? raw.stats : {};
  const h = isObj(raw.hints) ? raw.hints : {};
  const activeQuest = typeof raw.activeQuest === 'string' && QUEST_MAP[raw.activeQuest] ? raw.activeQuest : null;

  return {
    version: SAVE_VERSION,
    discovered,
    discoveredAt,
    foundRecipes,
    favorites: knownIds(raw.favorites),
    achievements,
    completedQuests: [...new Set(strArr(raw.completedQuests).filter((q) => QUEST_MAP[q]))],
    activeQuest,
    settings,
    daily,
    dailyHistory,
    stats: {
      combinations: Math.max(0, num(st.combinations, 0)),
      failed: Math.max(0, num(st.failed, 0)),
      hintsUsed: Math.max(0, num(st.hintsUsed, 0)),
      entriesRead: knownIds(st.entriesRead),
    },
    hints: {
      charges: Math.min(MAX_HINT_CHARGES, Math.max(0, Math.floor(num(h.charges, MAX_HINT_CHARGES)))),
      updatedAt: num(h.updatedAt, now),
    },
  };
}

// ── Storage ──

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function defaultStorage(): StorageLike | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export function loadSave(storage: StorageLike | null = defaultStorage()): SaveData {
  try {
    const text = storage?.getItem(STORAGE_KEY);
    if (!text) return createSave();
    return sanitizeSave(JSON.parse(text));
  } catch {
    return createSave();
  }
}

export function writeSave(save: SaveData, storage: StorageLike | null = defaultStorage()): boolean {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(save));
    return !!storage;
  } catch {
    return false;
  }
}

export function clearSave(storage: StorageLike | null = defaultStorage()) {
  try {
    storage?.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

// ── Export / import ──

const EXPORT_PREFIX = 'EG1:';

function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}

function fromBase64(b64: string): string {
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function exportSave(save: SaveData): string {
  return EXPORT_PREFIX + toBase64(JSON.stringify(save));
}

export class ImportError extends Error {}

/** Accepts an exported code (EG1:…) or raw JSON. Throws ImportError on invalid input. */
export function importSave(text: string): SaveData {
  const trimmed = text.trim();
  let json: string;
  try {
    json = trimmed.startsWith(EXPORT_PREFIX) ? fromBase64(trimmed.slice(EXPORT_PREFIX.length)) : trimmed;
  } catch {
    throw new ImportError('That save code looks damaged.');
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new ImportError('That save code could not be read.');
  }
  if (!isObj(parsed) || !Array.isArray(parsed.discovered)) {
    throw new ImportError("That doesn't look like an Element Garden save.");
  }
  return sanitizeSave(parsed);
}
