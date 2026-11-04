import { useCallback, useEffect, useMemo, useRef } from "react";
import type { Puzzle } from "../types/puzzle";
import {
  generateDailyPuzzles,
  generatePuzzle,
  pickDifficulty,
  utcDateKey,
} from "../generators/puzzleGenerator";
import { createRng, randomSeed } from "../utils/random";
import { elementKey, elementsEqual, validatePuzzle } from "../utils/puzzleValidation";
import { useLocalStorage } from "./useLocalStorage";

/** State of the puzzle currently on screen. */
export interface RoundState {
  puzzle: Puzzle;
  /** Keys of options already tried and found wrong. */
  wrong: string[];
  solved: boolean;
  /** Increments on every wrong pick so the UI can replay the shake. */
  wrongNonce: number;
}

export interface RoundControls {
  round: RoundState;
  choose: (index: number) => void;
  next: () => void;
}

const MAX_SKILL = 12;
const RECENT_LIMIT = 30;
/** Ignore input briefly after advancing so a double click can't skip ahead. */
const ADVANCE_COOLDOWN_MS = 350;

export const newRound = (puzzle: Puzzle): RoundState => ({ puzzle, wrong: [], solved: false, wrongNonce: 0 });

/** Pure transition for picking an option; returns the same object when nothing changes. */
export function applyChoice(round: RoundState, index: number): RoundState {
  if (round.solved) return round;
  const option = round.puzzle.options[index];
  if (!option) return round;
  const key = elementKey(option);
  if (elementsEqual(option, round.puzzle.correctAnswer)) return { ...round, solved: true };
  if (round.wrong.includes(key)) return round;
  return { ...round, wrong: [...round.wrong, key], wrongNonce: round.wrongNonce + 1 };
}

/** Adaptive skill update after a solve; only ever used to choose the next puzzle's difficulty. */
export function updateSkill(skill: number, struggles: number, wrongCount: number) {
  let nextSkill = skill;
  let nextStruggles = struggles;
  if (wrongCount === 0) {
    nextSkill += 1;
    nextStruggles = 0;
  } else if (wrongCount === 1) {
    nextSkill += 0.25;
    nextStruggles = 0;
  } else {
    nextStruggles += 1;
    nextSkill -= nextStruggles >= 2 ? 2 : 1;
  }
  return { skill: Math.max(0, Math.min(MAX_SKILL, nextSkill)), struggles: nextStruggles };
}

function isValidRound(value: unknown): value is RoundState {
  try {
    const r = value as RoundState;
    return (
      !!r &&
      Array.isArray(r.wrong) &&
      typeof r.solved === "boolean" &&
      !!r.puzzle &&
      validatePuzzle(r.puzzle).length === 0
    );
  } catch {
    return false;
  }
}

function useCooldown() {
  const until = useRef(0);
  return useMemo(
    () => ({
      locked: () => Date.now() < until.current,
      lock: () => {
        until.current = Date.now() + ADVANCE_COOLDOWN_MS;
      },
    }),
    [],
  );
}

// ---------------------------------------------------------------------------
// Free play

interface GameState {
  round: RoundState;
  skill: number;
  struggles: number;
  recent: string[];
}

function freshPuzzle(skill: number, recent: string[], previous?: Puzzle): Puzzle {
  const rng = createRng(randomSeed());
  return generatePuzzle({
    rng,
    difficulty: pickDifficulty(skill, rng),
    avoid: recent,
    avoidType: previous?.type,
  });
}

function initialGame(): GameState {
  const puzzle = freshPuzzle(0, []);
  return { round: newRound(puzzle), skill: 0, struggles: 0, recent: [puzzle.id] };
}

export function useGame(): RoundControls {
  const [state, setState] = useLocalStorage<GameState>("wn:game", initialGame);
  const cooldown = useCooldown();

  // Recover from corrupted or outdated saved data.
  useEffect(() => {
    if (!isValidRound(state.round) || typeof state.skill !== "number" || !Array.isArray(state.recent)) {
      setState(initialGame());
    }
  }, [state, setState]);

  const choose = useCallback(
    (index: number) => {
      if (cooldown.locked()) return;
      setState((prev) => {
        const round = applyChoice(prev.round, index);
        if (round === prev.round) return prev;
        if (!round.solved) return { ...prev, round };
        const { skill, struggles } = updateSkill(prev.skill, prev.struggles, round.wrong.length);
        return { ...prev, round, skill, struggles };
      });
    },
    [setState, cooldown],
  );

  const next = useCallback(() => {
    if (cooldown.locked()) return;
    cooldown.lock();
    setState((prev) => {
      if (!prev.round.solved) return prev;
      const puzzle = freshPuzzle(prev.skill, prev.recent, prev.round.puzzle);
      return { ...prev, round: newRound(puzzle), recent: [puzzle.id, ...prev.recent].slice(0, RECENT_LIMIT) };
    });
  }, [setState, cooldown]);

  const round = isValidRound(state.round) ? state.round : newRound(freshPuzzle(0, []));
  return { round, choose, next };
}

// ---------------------------------------------------------------------------
// Daily Challenge

interface DailyState {
  date: string;
  index: number;
  wrong: string[];
  solved: boolean;
  wrongNonce: number;
  /** Wrong attempts needed for each finished puzzle. */
  attempts: number[];
}

const emptyDaily = (date: string): DailyState => ({
  date,
  index: 0,
  wrong: [],
  solved: false,
  wrongNonce: 0,
  attempts: [],
});

export interface DailyControls extends RoundControls {
  date: string;
  index: number;
  total: number;
  attempts: number[];
  complete: boolean;
}

export function useDailyChallenge(): DailyControls {
  const date = useMemo(() => utcDateKey(), []);
  const puzzles = useMemo(() => generateDailyPuzzles(date), [date]);
  const [stored, setStored] = useLocalStorage<DailyState>("wn:daily", () => emptyDaily(date));
  const state = stored && stored.date === date && Array.isArray(stored.attempts) ? stored : emptyDaily(date);
  const cooldown = useCooldown();

  useEffect(() => {
    if (state !== stored) setStored(state);
  }, [state, stored, setStored]);

  const complete = state.attempts.length >= puzzles.length;
  const index = Math.min(state.index, puzzles.length - 1);
  const round: RoundState = {
    puzzle: puzzles[index],
    wrong: state.wrong,
    solved: state.solved,
    wrongNonce: state.wrongNonce,
  };

  const choose = useCallback(
    (i: number) => {
      if (cooldown.locked()) return;
      setStored((prev) => {
        const base = prev.date === date ? prev : emptyDaily(date);
        if (base.attempts.length >= puzzles.length) return base;
        const before: RoundState = {
          puzzle: puzzles[base.index],
          wrong: base.wrong,
          solved: base.solved,
          wrongNonce: base.wrongNonce,
        };
        const after = applyChoice(before, i);
        if (after === before) return base;
        return { ...base, wrong: after.wrong, solved: after.solved, wrongNonce: after.wrongNonce };
      });
    },
    [date, puzzles, setStored, cooldown],
  );

  const next = useCallback(() => {
    if (cooldown.locked()) return;
    cooldown.lock();
    setStored((prev) => {
      if (prev.date !== date || !prev.solved) return prev;
      const attempts = [...prev.attempts, prev.wrong.length];
      const nextIndex = Math.min(prev.index + 1, puzzles.length - 1);
      return { ...prev, attempts, index: nextIndex, wrong: [], solved: false, wrongNonce: 0 };
    });
  }, [date, puzzles, setStored, cooldown]);

  return { round, choose, next, date, index, total: puzzles.length, attempts: state.attempts, complete };
}
