import type {
  BoardArrow,
  BoardOrientation,
  HighlightTone,
  MoveSpec,
  PieceColor,
  PieceKind,
  Square,
} from "./chess";

/**
 * How a board is used by a step.
 * - "display": an instructional diagram. It does not need to be a legal chess
 *   position (e.g. a lone king) and is never fed to the move validator.
 * - "game": a complete, legal chess position validated by chess.js.
 */
export type BoardMode = "display" | "game";

export interface HighlightGroup {
  squares: Square[];
  tone: HighlightTone;
}

export interface BoardSetup {
  fen: string;
  mode: BoardMode;
  orientation?: BoardOrientation;
  highlights?: HighlightGroup[];
  arrows?: BoardArrow[];
  /** Show every legal destination of the piece on this square (game mode only). */
  showMovesFrom?: Square;
  /** Force coordinates on, regardless of the user's setting (used when teaching coordinates). */
  forceCoordinates?: boolean;
}

/** A short line of text rendered inside the explanation panel. */
export interface ExampleCallout {
  label: string;
  text: string;
}

interface StepBase {
  /** Stable within a lesson; used for analytics and React keys. */
  id: string;
  title: string;
  /** Short paragraphs. Keep each one to one idea. */
  body: string[];
  examples?: ExampleCallout[];
}

interface InteractiveBase extends StepBase {
  /** One sentence telling the learner exactly what to do. */
  prompt: string;
  hints: string[];
  feedback: {
    correct: string;
    /** Generic message for a wrong answer. `{square}` is replaced with the clicked square. */
    incorrect: string;
  };
}

export interface InfoStep extends StepBase {
  type: "info";
  board?: BoardSetup;
}

export interface DemoStep extends StepBase {
  type: "demo";
  board: BoardSetup & { mode: "game" };
  /** Moves played automatically, in order, once the learner presses Play. */
  moves: MoveSpec[];
  caption?: string;
}

export interface SelectSquareStep extends InteractiveBase {
  type: "select-square";
  board: BoardSetup;
  /** Any of these squares is accepted. */
  answers: Square[];
  /** For single-answer steps: explain whether the file or the rank was wrong. */
  coordinateFeedback?: boolean;
}

export interface IdentifyPieceStep extends InteractiveBase {
  type: "identify-piece";
  board: BoardSetup;
  answer: { color: PieceColor; piece: PieceKind };
  /** Message when the learner clicks a square with no piece. */
  emptyFeedback?: string;
}

/**
 * A goal judged from the real position after the move:
 * - check / checkmate: the move gives check / delivers checkmate
 * - safe: the moved piece cannot be captured on its new square
 * - capture: the move captures something
 * - stop-mate: afterwards the opponent has no checkmate in one
 */
export type MoveGoal = "check" | "double-check" | "checkmate" | "safe" | "capture" | "stop-mate";

/**
 * Accepted solutions. "any-legal" accepts any legal move by one of the movable
 * pieces (open "make a valid move" tasks); `{ goal }` accepts any move that achieves the goal.
 */
export type MoveSolutions = MoveSpec[] | "any-legal" | { goal: MoveGoal };

/** A later move in a multi-move line: the opponent replies, then the learner moves again. */
export interface MoveStage {
  /** The opponent's reply, played automatically before this stage. */
  reply: MoveSpec;
  solutions: MoveSolutions;
  prompt?: string;
  legalButWrong?: string;
  correct?: string;
}

export interface MoveStep extends InteractiveBase {
  type: "move";
  board: BoardSetup & { mode: "game" };
  solutions: MoveSolutions;
  /** Optional continuation, making this step a multi-move line. */
  then?: MoveStage[];
  /** Only pieces on these squares may be picked up. Defaults to all pieces of the side to move. */
  movableSquares?: Square[];
  /** Show legal destination dots after a piece is selected. */
  showLegalMoves?: boolean;
  /** Message for a legal move that is not the solution. */
  legalButWrong?: string;
  /** Message for a destination the piece cannot legally reach. Falls back to the piece's movement rule. */
  illegal?: string;
  /** Extra messages for specific illegal destinations, keyed by target square. */
  illegalByTarget?: Partial<Record<Square, string>>;
}

export interface QuizOption {
  id: string;
  label: string;
}

export interface QuizStep extends StepBase {
  type: "quiz";
  board?: BoardSetup;
  question: string;
  options: QuizOption[];
  correctOptionId: string;
  hints: string[];
  feedback: {
    correct: string;
    incorrect: string;
    /** Optional explanation per wrong option. */
    byOption?: Record<string, string>;
  };
}

export interface CompleteStep extends StepBase {
  type: "complete";
  board?: BoardSetup;
  /** What the learner can now do. */
  recap: string[];
}

export type LessonStep =
  | InfoStep
  | DemoStep
  | SelectSquareStep
  | IdentifyPieceStep
  | MoveStep
  | QuizStep
  | CompleteStep;

export type LessonStepType = LessonStep["type"];
export type InteractiveStep = SelectSquareStep | IdentifyPieceStep | MoveStep | QuizStep;

export const INTERACTIVE_STEP_TYPES: readonly LessonStepType[] = [
  "select-square",
  "identify-piece",
  "move",
  "quiz",
];

export function isInteractiveStep(step: LessonStep): step is InteractiveStep {
  return INTERACTIVE_STEP_TYPES.includes(step.type);
}

export type Difficulty =
  | "Complete Beginner"
  | "Beginner"
  | "Developing Player"
  | "Improving Player"
  | "Intermediate"
  | "Intermediate+"
  | "Advanced"
  | "Expert"
  | "Expert+"
  | "Master Curriculum";

/** Full, playable lesson content. */
export interface Lesson {
  id: string;
  categoryId: string;
  title: string;
  description: string;
  objective: string;
  difficulty: Difficulty;
  xpReward: number;
  estimatedMinutes: number;
  steps: LessonStep[];
}
