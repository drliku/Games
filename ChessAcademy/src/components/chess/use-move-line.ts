"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MoveStep } from "@/types/lesson";
import type { MoveSpec, Square } from "@/types/chess";
import { evaluateMove, stageCount, stageTask } from "@/lib/validation/step-evaluation";
import { createGame } from "@/lib/chess/rules";
import { PIECE_NAMES } from "@/lib/chess/squares";
import { useMoveInteraction } from "./use-move-interaction";
import type { FeedbackTone } from "./square-styles";

const REVERT_MS = 1300;
const REPLY_MS = 700;

export type LineFeedback = { tone: "success" | "error" | "warning" | "info"; message: string; key: number } | null;

/**
 * Runs a move exercise that may be several moves long. Every attempt is
 * validated by chess.js first, then compared with the current stage's goal:
 * - illegal → nothing moves, the rule is explained
 * - legal but not the goal → the move is shown, explained, then undone
 * - correct → the move stays; in a line, the opponent replies and the next stage begins
 * Shared by lesson move steps and puzzles.
 */
export function useMoveLine(
  step: MoveStep,
  { solved, onSolved, onMistake, onAnswer }: { solved: boolean; onSolved: () => void; onMistake: () => void; onAnswer: (correct: boolean) => void },
) {
  const stages = stageCount(step);
  const [stage, setStage] = useState(0);
  const [stageFen, setStageFen] = useState(step.board.fen);
  const [fen, setFen] = useState(step.board.fen);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [mark, setMark] = useState<{ square: Square; tone: FeedbackTone } | null>(null);
  const [feedback, setFeedback] = useState<LineFeedback>(null);
  const [busy, setBusy] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const counter = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const say = useCallback((tone: NonNullable<LineFeedback>["tone"], message: string) => setFeedback({ tone, message, key: ++counter.current }), []);

  const revert = useCallback(() => {
    window.clearTimeout(timer.current);
    setBusy(false);
    setFen(stageFen);
    setLastMove(null);
    setMark(null);
  }, [stageFen]);

  const restart = useCallback(() => {
    window.clearTimeout(timer.current);
    setBusy(false);
    setStage(0);
    setStageFen(step.board.fen);
    setFen(step.board.fen);
    setLastMove(null);
    setMark(null);
    setFeedback(null);
  }, [step.board.fen]);

  const onAttempt = useCallback(
    (move: MoveSpec): boolean => {
      const result = evaluateMove(step, fen, move, stage);
      if (result.result === "illegal") {
        setMark({ square: move.to, tone: "wrong" });
        say("error", result.message);
        onAnswer(false);
        onMistake();
        return false;
      }
      const played = { from: result.move.from as Square, to: result.move.to as Square };
      setFen(result.move.after);
      setLastMove(played);

      if (result.result === "legal-but-wrong") {
        setMark({ square: played.to, tone: "legal" });
        say("warning", `${result.message} Let's put the ${PIECE_NAMES[result.move.piece]} back so you can try again.`);
        onAnswer(false);
        onMistake();
        setBusy(true);
        timer.current = window.setTimeout(revert, REVERT_MS);
        return true;
      }

      setMark({ square: played.to, tone: "correct" });
      onAnswer(true);
      if (stage === stages - 1) {
        say("success", result.message);
        onSolved();
        return true;
      }

      // Correct move in a line: the opponent answers, then the next stage starts.
      const next = step.then![stage];
      say("success", `${result.message} Now watch your opponent's reply.`);
      setBusy(true);
      timer.current = window.setTimeout(() => {
        const game = createGame(result.move.after);
        const reply = game.move({ from: next.reply.from, to: next.reply.to, promotion: next.reply.promotion });
        setFen(reply.after);
        setStageFen(reply.after);
        setLastMove({ from: reply.from as Square, to: reply.to as Square });
        setMark(null);
        setStage(stage + 1);
        setBusy(false);
        say("info", `Your opponent played ${PIECE_NAMES[reply.piece]} to ${reply.to}. ${stageTask(step, stage + 1).prompt}`);
      }, REPLY_MS);
      return true;
    },
    [step, fen, stage, stages, onSolved, onMistake, onAnswer, revert, say],
  );

  const movable = step.movableSquares;
  const canSelect = useCallback((sq: Square) => (stage === 0 && movable ? movable.includes(sq) : true), [movable, stage]);
  const interaction = useMoveInteraction({
    fen,
    enabled: !solved && !busy,
    canSelect,
    onAttempt,
    onIdleClick: (sq) => {
      if (stage === 0 && movable && !movable.includes(sq)) {
        say("info", movable.length === 1 ? `In this exercise, move the piece on ${movable[0]}.` : "In this exercise, move one of the highlighted pieces.");
      }
    },
  });

  return {
    fen,
    stage,
    stages,
    lastMove,
    mark,
    feedback,
    busy,
    restart,
    interaction,
    atStart: stage === 0 && fen === step.board.fen,
    prompt: stageTask(step, stage).prompt,
  };
}
