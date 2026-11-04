import type { Rng } from "../utils/random";

export type PuzzleType = "number" | "letter" | "shape" | "color" | "visual";

export type Difficulty = "easy" | "medium" | "hard";

export type ShapeKind =
  | "circle"
  | "triangle"
  | "square"
  | "pentagon"
  | "hexagon"
  | "heptagon"
  | "octagon"
  | "diamond"
  | "star"
  | "semicircle"
  | "rightTriangle";

export type ShapeFill = "outline" | "half" | "solid";

export type ColorName = "red" | "blue" | "green" | "yellow" | "purple" | "orange";

export interface NumberElement {
  kind: "number";
  value: number;
}

export interface LetterElement {
  kind: "letter";
  /** A single uppercase letter A–Z. */
  value: string;
}

export interface ShapeElement {
  kind: "shape";
  shape: ShapeKind;
  /** Clockwise rotation in degrees. */
  rotation: number;
  fill: ShapeFill;
  /** Number of copies drawn in the tile (1–6). */
  count: number;
}

export interface ColorElement {
  kind: "color";
  color: ColorName;
  /** Optional brightness level 0 (lightest) – 4 (darkest). */
  shade?: number;
}

export interface ArrowElement {
  kind: "arrow";
  /** Clockwise rotation in degrees; 0 points up. */
  rotation: number;
}

export interface DotsElement {
  kind: "dots";
  count: number;
}

export interface GridElement {
  kind: "grid";
  /** Grid edge length (e.g. 3 for a 3×3 grid). */
  size: number;
  /** Indexes (row-major) of filled cells. */
  cells: number[];
}

export type PatternElement =
  | NumberElement
  | LetterElement
  | ShapeElement
  | ColorElement
  | ArrowElement
  | DotsElement
  | GridElement;

/**
 * What a rule family produces before options are assembled: the sequence is
 * built from the rule, and the answer is the rule applied one more step.
 */
export interface PuzzleDraft {
  sequence: PatternElement[];
  answer: PatternElement;
  /** Candidate wrong answers, most plausible first (filtered and trimmed later). */
  distractors: PatternElement[];
  explanation: string;
}

export interface RuleFamily {
  id: string;
  type: PuzzleType;
  difficulty: Difficulty;
  generate(rng: Rng): PuzzleDraft;
}

export interface Puzzle {
  id: string;
  type: PuzzleType;
  /** Identifier of the rule family that produced the puzzle. */
  family: string;
  sequence: PatternElement[];
  correctAnswer: PatternElement;
  options: PatternElement[];
  explanation: string;
  difficulty: Difficulty;
}
