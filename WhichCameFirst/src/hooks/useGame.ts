import { useCallback, useMemo } from 'react';
import { inventions, inventionsById } from '../data/inventions';
import type { Invention, Pair, Side } from '../types/invention';
import { generatePair, recordPair, type PairHistory } from '../utils/comparisonGenerator';
import { canCompare } from '../utils/historyValidation';
import { useLocalStorage } from './useLocalStorage';

export type Screen = 'home' | 'game';

/** Only ids are stored — never full historical entries. */
export interface StoredGame {
  v: 1;
  screen: Screen;
  current: Pair;
  answer: Side | null;
  upcoming: Pair | null;
  history: PairHistory;
  streak: number;
  best: number;
  round: number;
}

const STORAGE_KEY = 'wcf:game';

function freshGame(): StoredGame {
  const current = generatePair(inventions);
  return {
    v: 1,
    screen: 'home',
    current,
    answer: null,
    upcoming: null,
    history: recordPair({ recentPairs: [], recentIds: [] }, current),
    streak: 0,
    best: 0,
    round: 1,
  };
}

const isValidPair = (p: unknown): p is Pair => {
  if (!p || typeof p !== 'object') return false;
  const { leftId, rightId } = p as Pair;
  const a = inventionsById[leftId];
  const b = inventionsById[rightId];
  return !!a && !!b && canCompare(a, b);
};

const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];

const count = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);

/** Rebuilds a valid game from whatever was in storage, or returns null to start fresh. */
export function sanitizeStoredGame(raw: unknown): StoredGame | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as Partial<StoredGame>;
  if (!isValidPair(s.current)) return null;
  const history = (s.history ?? {}) as Partial<PairHistory>;
  return {
    v: 1,
    screen: s.screen === 'game' ? 'game' : 'home',
    current: s.current,
    answer: s.answer === 'left' || s.answer === 'right' ? s.answer : null,
    upcoming: isValidPair(s.upcoming) ? s.upcoming : null,
    history: { recentPairs: strings(history.recentPairs), recentIds: strings(history.recentIds) },
    streak: count(s.streak),
    best: Math.max(count(s.best), count(s.streak)),
    round: Math.max(1, count(s.round)),
  };
}

export interface GameView {
  screen: Screen;
  left: Invention;
  right: Invention;
  answer: Side | null;
  correctSide: Side;
  isCorrect: boolean | null;
  upcoming: [Invention, Invention] | null;
  streak: number;
  best: number;
  round: number;
  start: () => void;
  goHome: () => void;
  choose: (side: Side) => void;
  next: () => void;
}

export function useGame(): GameView {
  const [game, setGame] = useLocalStorage<StoredGame>(STORAGE_KEY, freshGame, sanitizeStoredGame);

  const left = inventionsById[game.current.leftId];
  const right = inventionsById[game.current.rightId];
  const correctSide: Side = left.comparisonYear < right.comparisonYear ? 'left' : 'right';

  const start = useCallback(() => setGame((g) => ({ ...g, screen: 'game' })), [setGame]);
  const goHome = useCallback(() => setGame((g) => ({ ...g, screen: 'home' })), [setGame]);

  const choose = useCallback(
    (side: Side) =>
      setGame((g) => {
        if (g.answer) return g;
        const l = inventionsById[g.current.leftId];
        const r = inventionsById[g.current.rightId];
        const correct = (side === 'left') === l.comparisonYear < r.comparisonYear;
        const streak = correct ? g.streak + 1 : 0;
        // Pre-pick the next pair now so its images can preload while the player reads.
        const upcoming = g.upcoming ?? generatePair(inventions, g.history);
        return { ...g, answer: side, streak, best: Math.max(g.best, streak), upcoming };
      }),
    [setGame],
  );

  const next = useCallback(
    () =>
      setGame((g) => {
        if (!g.answer) return g;
        const current = g.upcoming ?? generatePair(inventions, g.history);
        return {
          ...g,
          current,
          answer: null,
          upcoming: null,
          history: recordPair(g.history, current),
          round: g.round + 1,
        };
      }),
    [setGame],
  );

  const upcoming = useMemo<[Invention, Invention] | null>(
    () => (game.upcoming ? [inventionsById[game.upcoming.leftId], inventionsById[game.upcoming.rightId]] : null),
    [game.upcoming],
  );

  return {
    screen: game.screen,
    left,
    right,
    answer: game.answer,
    correctSide,
    isCorrect: game.answer ? game.answer === correctSide : null,
    upcoming,
    streak: game.streak,
    best: game.best,
    round: game.round,
    start,
    goHome,
    choose,
    next,
  };
}
