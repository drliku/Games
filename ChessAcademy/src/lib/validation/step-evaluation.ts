import type { Chess, Move } from "chess.js";
import type { IdentifyPieceStep, MoveGoal, MoveSolutions, MoveStep, QuizStep, SelectSquareStep } from "@/types/lesson";
import type { MoveSpec, Square } from "@/types/chess";
import { createGame, MOVEMENT_RULES, sameMove } from "@/lib/chess/rules";
import { describePiece, parsePlacement } from "@/lib/chess/squares";

export type Evaluation =
  | { result: "correct"; message: string }
  | { result: "incorrect"; message: string };

function fill(template: string, square: string): string {
  return template.replaceAll("{square}", square);
}

export function evaluateSquareSelection(step: SelectSquareStep, square: Square): Evaluation {
  if (step.answers.includes(square)) return { result: "correct", message: step.feedback.correct };
  if (step.coordinateFeedback && step.answers.length === 1) {
    const target = step.answers[0];
    const [file, rank] = [square[0], square[1]];
    if (file === target[0]) {
      return {
        result: "incorrect",
        message: `So close! ${square} is on the right file (${file}), but it's on rank ${rank}. Count the numbers on the side to find rank ${target[1]}.`,
      };
    }
    if (rank === target[1]) {
      return {
        result: "incorrect",
        message: `So close! ${square} is on the right rank (${rank}), but it's on the ${file}-file. Find the letter ${target[0]} along the bottom edge.`,
      };
    }
  }
  return { result: "incorrect", message: fill(step.feedback.incorrect, square) };
}

export function evaluatePieceIdentification(step: IdentifyPieceStep, square: Square): Evaluation {
  const piece = parsePlacement(step.board.fen)[square];
  if (!piece) {
    return {
      result: "incorrect",
      message: fill(step.emptyFeedback ?? "{square} is an empty square. Click a square that has a piece on it.", square),
    };
  }
  if (piece.color === step.answer.color && piece.type === step.answer.piece) {
    return { result: "correct", message: step.feedback.correct };
  }
  const clicked = describePiece(piece);
  return {
    result: "incorrect",
    message: `That's a ${clicked}. ${fill(step.feedback.incorrect, square)}`,
  };
}

export function evaluateQuiz(step: QuizStep, optionId: string): Evaluation {
  if (optionId === step.correctOptionId) return { result: "correct", message: step.feedback.correct };
  return { result: "incorrect", message: step.feedback.byOption?.[optionId] ?? step.feedback.incorrect };
}

export type MoveEvaluation =
  | { result: "correct"; move: Move; message: string }
  /** A legal chess move that does not solve the task. The board is reset afterwards. */
  | { result: "legal-but-wrong"; move: Move; message: string }
  /** Not a legal chess move; nothing is played. */
  | { result: "illegal"; message: string };

export function isMovableSquare(step: MoveStep, fen: string, square: Square): boolean {
  const game = createGame(fen);
  const piece = game.get(square);
  if (!piece || piece.color !== game.turn()) return false;
  return step.movableSquares ? step.movableSquares.includes(square) : true;
}

/** Whether a move that has just been played on `game` achieves the goal. */
export function meetsGoal(game: Chess, move: Move, goal: MoveGoal): boolean {
  switch (goal) {
    case "check":
      return game.inCheck();
    case "double-check": {
      const king = game.findPiece({ type: "k", color: game.turn() })[0];
      return !!king && game.attackers(king, game.turn() === "w" ? "b" : "w").length >= 2;
    }
    case "checkmate":
      return game.isCheckmate();
    case "capture":
      return move.isCapture() || move.isEnPassant();
    case "safe":
      return !game.isAttacked(move.to as Square, game.turn());
    case "stop-mate":
      return !game.moves({ verbose: true }).some((reply) => {
        game.move(reply);
        const mate = game.isCheckmate();
        game.undo();
        return mate;
      });
  }
}

function isSolution(solutions: MoveSolutions, game: Chess, move: Move): boolean {
  if (solutions === "any-legal") return true;
  if ("goal" in solutions) return meetsGoal(game, move, solutions.goal);
  const spec = { from: move.from as Square, to: move.to as Square, promotion: move.promotion as MoveSpec["promotion"] };
  return solutions.some((s) => sameMove(s, spec));
}

/** Explains a legal move that misses the goal, using what actually happened on the board. */
function explainMiss(game: Chess, solutions: MoveSolutions, fallback: string): string {
  if (game.isStalemate()) {
    return "Careful, that's stalemate! Your opponent has no legal moves but isn't in check, so the game would end in a draw.";
  }
  if (typeof solutions === "object" && "goal" in solutions) {
    if (solutions.goal === "checkmate" && game.inCheck()) return "That's check, but the king can still escape. Find a check with no way out.";
    if (solutions.goal === "safe") return "That square is attacked, so your piece could be captured there. Find a square no enemy piece attacks.";
    if (solutions.goal === "stop-mate") return "That move doesn't stop the threat: your opponent could now deliver checkmate. Protect the target square or block the attack.";
  }
  return fallback;
}

/**
 * The move task for one stage of a step. Stage 0 is the step itself; later
 * stages come from `then` and inherit the step's movable squares and messages.
 */
export function stageTask(step: MoveStep, stage: number) {
  // The step's success message belongs to the final move of a line; earlier moves get their own or a neutral one.
  const last = stage === stageCount(step) - 1;
  if (stage === 0) {
    return { solutions: step.solutions, legalButWrong: step.legalButWrong, correct: last ? step.feedback.correct : "Good move!", prompt: step.prompt };
  }
  const s = step.then![stage - 1];
  return {
    solutions: s.solutions,
    legalButWrong: s.legalButWrong ?? step.legalButWrong,
    correct: s.correct ?? (last ? step.feedback.correct : "Good move!"),
    prompt: s.prompt ?? step.prompt,
  };
}

export function stageCount(step: MoveStep): number {
  return 1 + (step.then?.length ?? 0);
}

export function evaluateMove(step: MoveStep, fen: string, attempt: MoveSpec, stage = 0): MoveEvaluation {
  const game = createGame(fen);
  const piece = game.get(attempt.from);
  // Movable-square restrictions apply to the opening position only.
  if (!piece || piece.color !== game.turn() || (stage === 0 && !isMovableSquare(step, fen, attempt.from))) {
    return { result: "illegal", message: "Pick up one of the highlighted pieces to make your move." };
  }

  let move: Move;
  try {
    move = game.move({ from: attempt.from, to: attempt.to, promotion: attempt.promotion ?? "q" });
  } catch {
    const message =
      (stage === 0 ? step.illegalByTarget?.[attempt.to] : undefined) ??
      (game.inCheck() ? "Your king is in check, so your move must get it out of check." : undefined) ??
      step.illegal ??
      MOVEMENT_RULES[piece.type];
    return { result: "illegal", message };
  }

  const task = stageTask(step, stage);
  if (isSolution(task.solutions, game, move)) return { result: "correct", move, message: task.correct };
  return {
    result: "legal-but-wrong",
    move,
    message: explainMiss(game, task.solutions, task.legalButWrong ?? fill(step.feedback.incorrect, attempt.to)),
  };
}
