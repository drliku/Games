import { useCallback, useEffect, useMemo } from "react";
import { figureById, historicalFigures } from "../data/historicalFigures";
import type { HistoricalFigure, PersistedGame, RoundState } from "../types/game";
import { buildQueue, generateOptionIds } from "../utils/questionGenerator";
import { useLocalStorage } from "./useLocalStorage";

const STORAGE_KEY = "whoami:game:v1";
export const CLUE_COUNT = 5;

const allIds = historicalFigures.map((f) => f.id);

function emptyGame(): PersistedGame {
  return { version: 1, queue: [], round: null, roundsPlayed: 0 };
}

/** Drops anything stale (e.g. figures removed from the dataset) from a stored game. */
function sanitize(game: PersistedGame | null): PersistedGame {
  if (!game || game.version !== 1 || !Array.isArray(game.queue)) return emptyGame();

  const queue = game.queue.filter((id) => figureById.has(id));
  let round: RoundState | null = game.round;
  if (
    round &&
    !(
      figureById.has(round.figureId) &&
      Array.isArray(round.optionIds) &&
      round.optionIds.length === 4 &&
      round.optionIds.every((id) => figureById.has(id)) &&
      round.optionIds.filter((id) => id === round!.figureId).length === 1
    )
  ) {
    round = null;
  }
  if (round) {
    round = {
      ...round,
      cluesRevealed: Math.min(Math.max(1, round.cluesRevealed | 0), CLUE_COUNT),
      wrongIds: (round.wrongIds ?? []).filter((id) => round!.optionIds.includes(id) && id !== round!.figureId),
    };
  }
  return { version: 1, queue, round, roundsPlayed: Math.max(0, game.roundsPlayed | 0) };
}

function advance(game: PersistedGame): PersistedGame {
  const lastId = game.round?.figureId;
  let queue = game.queue.filter((id) => figureById.has(id) && id !== lastId);
  if (queue.length === 0) queue = buildQueue(allIds, lastId);

  const [nextId, ...rest] = queue;
  const figure = figureById.get(nextId)!;
  const number = game.roundsPlayed + 1;

  return {
    version: 1,
    queue: rest,
    roundsPlayed: number,
    round: {
      figureId: nextId,
      optionIds: generateOptionIds(figure, historicalFigures),
      cluesRevealed: 1,
      wrongIds: [],
      status: "playing",
      number,
    },
  };
}

export type GuessResult = "correct" | "wrong" | "ignored";

export function useGame() {
  const [stored, setStored] = useLocalStorage<PersistedGame | null>(STORAGE_KEY, null);
  const game = useMemo(() => sanitize(stored), [stored]);

  // Make sure there is always a round to play.
  useEffect(() => {
    if (!game.round) setStored(advance(game));
  }, [game, setStored]);

  const round = game.round;
  const figure: HistoricalFigure | null = round ? figureById.get(round.figureId) ?? null : null;
  const options = useMemo(
    () => (round ? round.optionIds.map((id) => figureById.get(id)!) : []),
    [round],
  );

  const updateRound = useCallback(
    (fn: (r: RoundState) => RoundState | null) =>
      setStored((prev) => {
        const g = sanitize(prev);
        if (!g.round) return g;
        const next = fn(g.round);
        return next ? { ...g, round: next } : g;
      }),
    [setStored],
  );

  const revealClue = useCallback(
    () =>
      updateRound((r) =>
        r.status === "playing" && r.cluesRevealed < CLUE_COUNT ? { ...r, cluesRevealed: r.cluesRevealed + 1 } : null,
      ),
    [updateRound],
  );

  const guess = useCallback(
    (id: string): GuessResult => {
      if (!round || round.status !== "playing" || round.wrongIds.includes(id)) return "ignored";
      if (id === round.figureId) {
        updateRound((r) => (r.status === "playing" ? { ...r, status: "solved" } : null));
        return "correct";
      }
      updateRound((r) => (r.status === "playing" && !r.wrongIds.includes(id) ? { ...r, wrongIds: [...r.wrongIds, id] } : null));
      return "wrong";
    },
    [round, updateRound],
  );

  const skip = useCallback(
    () => updateRound((r) => (r.status === "playing" ? { ...r, status: "skipped" } : null)),
    [updateRound],
  );

  const nextRound = useCallback(() => setStored((prev) => advance(sanitize(prev))), [setStored]);

  return { round, figure, options, revealClue, guess, skip, nextRound };
}
