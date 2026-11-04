import { recipeBook, pairKey } from './recipeBook';
import { newlyEarned } from './achievements';
import { QUESTS } from './quests';
import { getDailyChallenge } from './daily';
import { getHint, rechargeHints, MAX_HINT_CHARGES, type Hint } from './hints';
import type { SaveData, Settings } from './save';
import { STARTERS } from '../data/elements';

export type Mode = 'classic' | 'daily';

export interface CombineOutcome {
  save: SaveData;
  result: string | null;
  /** First time this element has ever been discovered. */
  isNew: boolean;
  /** New for the current inventory (e.g. new in today's daily run). */
  isNewInMode: boolean;
  achievements: string[];
  quests: string[];
  daily: 'won' | 'lost' | null;
}

/** The set of elements usable in the given mode. */
export function inventoryOf(save: SaveData, mode: Mode): string[] {
  return mode === 'daily' && save.daily ? save.daily.discovered : save.discovered;
}

/** Records any achievements now earned. */
function settle(save: SaveData, now: number): { save: SaveData; achievements: string[] } {
  const earned = newlyEarned(save);
  if (!earned.length) return { save, achievements: [] };
  const achievements = { ...save.achievements };
  for (const id of earned) achievements[id] = now;
  return { save: { ...save, achievements }, achievements: earned };
}

export function combineElements(save: SaveData, a: string, b: string, mode: Mode, now = Date.now()): CombineOutcome {
  const inventory = new Set(inventoryOf(save, mode));
  const fail = (s: SaveData): CombineOutcome => {
    const settled = settle(s, now);
    return { save: settled.save, result: null, isNew: false, isNewInMode: false, achievements: settled.achievements, quests: [], daily: null };
  };

  // Daily runs that are over don't accept more combinations.
  if (mode === 'daily' && (!save.daily || save.daily.status !== 'playing')) return fail(save);
  if (!inventory.has(a) || !inventory.has(b)) return fail(save);

  const result = recipeBook.combine(a, b);
  if (!result) {
    return fail({ ...save, stats: { ...save.stats, failed: save.stats.failed + 1 } });
  }

  const isNew = !save.discovered.includes(result);
  const isNewInMode = !inventory.has(result);
  const key = pairKey(a, b);

  let next: SaveData = {
    ...save,
    stats: { ...save.stats, combinations: save.stats.combinations + 1 },
  };

  if (isNew) {
    next.discovered = [...save.discovered, result];
    next.discoveredAt = { ...save.discoveredAt, [result]: now };
  }
  const known = save.foundRecipes[result] ?? [];
  if (!known.includes(key)) next.foundRecipes = { ...save.foundRecipes, [result]: [...known, key] };

  // Quests
  const discoveredSet = new Set(next.discovered);
  const quests = QUESTS.filter((q) => !next.completedQuests.includes(q.id) && discoveredSet.has(q.target)).map((q) => q.id);
  if (quests.length) {
    next.completedQuests = [...next.completedQuests, ...quests];
    if (next.activeQuest && quests.includes(next.activeQuest)) next.activeQuest = null;
  }

  // Daily challenge
  let daily: CombineOutcome['daily'] = null;
  if (mode === 'daily' && next.daily) {
    const d = next.daily;
    const combos = d.combos + 1;
    const discovered = isNewInMode ? [...d.discovered, result] : d.discovered;
    let status: 'playing' | 'won' | 'lost' = d.status;
    if (result === d.target) status = 'won';
    else if (combos >= d.limit) status = 'lost';
    next.daily = { ...d, combos, discovered, status };
    if (status !== 'playing') {
      daily = status;
      const prev = next.dailyHistory[d.date];
      next.dailyHistory = {
        ...next.dailyHistory,
        [d.date]: { won: status === 'won' || !!prev?.won, combos: status === 'won' ? combos : prev?.combos ?? combos },
      };
    }
  }

  const settled = settle(next, now);
  return { save: settled.save, result, isNew, isNewInMode, achievements: settled.achievements, quests, daily };
}

/** Starts (or resumes) the daily challenge for `dateKey`. */
export function startDaily(save: SaveData, key: string): SaveData {
  if (save.daily && save.daily.date === key) return save;
  const c = getDailyChallenge(key);
  return {
    ...save,
    daily: { date: key, target: c.target, limit: c.limit, par: c.par, discovered: [...STARTERS], combos: 0, status: 'playing' },
  };
}

export function restartDaily(save: SaveData): SaveData {
  if (!save.daily) return save;
  return { ...save, daily: { ...save.daily, discovered: [...STARTERS], combos: 0, status: 'playing' } };
}

export function refreshHints(save: SaveData, now = Date.now()): SaveData {
  const h = rechargeHints(save.hints.charges, save.hints.updatedAt, now);
  if (h.charges === save.hints.charges && h.updatedAt === save.hints.updatedAt) return save;
  return { ...save, hints: h };
}

export function requestHint(
  save: SaveData,
  mode: Mode,
  now = Date.now(),
  rand: () => number = Math.random,
): { save: SaveData; hint: Hint | null; achievements: string[] } {
  let s = refreshHints(save, now);
  if (s.hints.charges <= 0) return { save: s, hint: null, achievements: [] };
  const inventory = new Set(inventoryOf(s, mode));
  const target = mode === 'daily' ? s.daily?.target : s.activeQuest ? QUESTS.find((q) => q.id === s.activeQuest)?.target : null;
  const hint = getHint(inventory, { rand, target });
  if (!hint) return { save: s, hint: null, achievements: [] };
  // Recharge timer starts when the first token is spent from a full bar.
  const wasFull = s.hints.charges >= MAX_HINT_CHARGES;
  s = {
    ...s,
    hints: { charges: s.hints.charges - 1, updatedAt: wasFull ? now : s.hints.updatedAt },
    stats: { ...s.stats, hintsUsed: s.stats.hintsUsed + 1 },
  };
  const settled = settle(s, now);
  return { save: settled.save, hint, achievements: settled.achievements };
}

export function toggleFavorite(save: SaveData, id: string, now = Date.now()) {
  const favorites = save.favorites.includes(id) ? save.favorites.filter((f) => f !== id) : [...save.favorites, id];
  return settle({ ...save, favorites }, now);
}

export function markRead(save: SaveData, id: string, now = Date.now()) {
  if (save.stats.entriesRead.includes(id)) return { save, achievements: [] as string[] };
  return settle({ ...save, stats: { ...save.stats, entriesRead: [...save.stats.entriesRead, id] } }, now);
}

export function setActiveQuest(save: SaveData, questId: string | null): SaveData {
  return { ...save, activeQuest: questId };
}

export function updateSettings(save: SaveData, patch: Partial<Settings>): SaveData {
  return { ...save, settings: { ...save.settings, ...patch } };
}
