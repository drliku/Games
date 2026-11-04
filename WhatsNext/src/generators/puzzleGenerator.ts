import type { Difficulty, PatternElement, Puzzle, PuzzleType, RuleFamily } from "../types/puzzle";
import { createRng, hashString, type Rng } from "../utils/random";
import { shuffle } from "../utils/shuffle";
import { alternativeAnswers, elementKey, elementsEqual, isWellFormed } from "../utils/puzzleValidation";
import { numberFamilies } from "./numberPatterns";
import { letterFamilies } from "./letterPatterns";
import { shapeFamilies } from "./shapePatterns";
import { colorFamilies } from "./colorPatterns";
import { visualFamilies } from "./visualPatterns";

export const PUZZLE_TYPES: PuzzleType[] = ["number", "letter", "shape", "color", "visual"];
export const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

export const FAMILIES_BY_TYPE: Record<PuzzleType, RuleFamily[]> = {
  number: numberFamilies,
  letter: letterFamilies,
  shape: shapeFamilies,
  color: colorFamilies,
  visual: visualFamilies,
};

export const ALL_FAMILIES: RuleFamily[] = PUZZLE_TYPES.flatMap((t) => FAMILIES_BY_TYPE[t]);

/** Stable identity of a puzzle (rule + visible sequence + answer), independent of option order. */
export function puzzleSignature(familyId: string, sequence: PatternElement[], answer: PatternElement): string {
  const body = [...sequence, answer].map(elementKey).join("|");
  return `${familyId}#${hashString(body).toString(36)}`;
}

/**
 * Turn a rule family's draft into a playable puzzle: drop distractors that are
 * duplicates, equal to the answer, or defensible under another simple rule,
 * then pick three and shuffle them with the answer.
 */
export function buildPuzzle(family: RuleFamily, rng: Rng): Puzzle {
  const draft = family.generate(rng);
  const alternatives = alternativeAnswers(draft.sequence).filter((a) => !elementsEqual(a, draft.answer));
  const seen = new Set<string>([elementKey(draft.answer)]);
  const pool: PatternElement[] = [];
  for (const d of draft.distractors) {
    const key = elementKey(d);
    if (seen.has(key) || !isWellFormed(d) || d.kind !== draft.answer.kind) continue;
    if (alternatives.some((a) => elementsEqual(a, d))) continue;
    seen.add(key);
    pool.push(d);
  }
  if (pool.length < 3) {
    throw new Error(`Family ${family.id} produced only ${pool.length} usable distractors`);
  }
  // Prefer the most plausible distractors, with a little variety.
  const chosen = shuffle(pool.slice(0, 4), rng).slice(0, 3);
  return {
    id: puzzleSignature(family.id, draft.sequence, draft.answer),
    type: family.type,
    family: family.id,
    sequence: draft.sequence,
    correctAnswer: draft.answer,
    options: shuffle([draft.answer, ...chosen], rng),
    explanation: draft.explanation,
    difficulty: family.difficulty,
  };
}

/** Families for a type at the requested difficulty, falling back to the nearest level. */
export function familiesFor(type: PuzzleType, difficulty: Difficulty): RuleFamily[] {
  const all = FAMILIES_BY_TYPE[type];
  const order: Record<Difficulty, Difficulty[]> = {
    easy: ["easy", "medium", "hard"],
    medium: ["medium", "easy", "hard"],
    hard: ["hard", "medium", "easy"],
  };
  for (const d of order[difficulty]) {
    const matches = all.filter((f) => f.difficulty === d);
    if (matches.length) return matches;
  }
  return all;
}

/**
 * Hidden adaptive difficulty. `skill` rises with clean solves and falls when
 * the player struggles; it only changes the mix of puzzles served.
 */
export function pickDifficulty(skill: number, rng: Rng): Difficulty {
  const weights: [number, number, number] =
    skill < 3 ? [1, 0, 0] : skill < 6 ? [0.5, 0.5, 0] : skill < 9 ? [0.2, 0.5, 0.3] : [0.1, 0.45, 0.45];
  const r = rng.next();
  if (r < weights[0]) return "easy";
  if (r < weights[0] + weights[1]) return "medium";
  return "hard";
}

export interface GenerateOptions {
  rng: Rng;
  type?: PuzzleType;
  difficulty?: Difficulty;
  /** Signatures of recently shown puzzles to avoid. */
  avoid?: Iterable<string>;
  /** Puzzle type to avoid repeating back-to-back (ignored if `type` is set). */
  avoidType?: PuzzleType;
}

export function generatePuzzle({ rng, type, difficulty = "easy", avoid = [], avoidType }: GenerateOptions): Puzzle {
  const avoidSet = new Set(avoid);
  let fallback: Puzzle | null = null;
  for (let attempt = 0; attempt < 40; attempt++) {
    const t = type ?? rng.pick(PUZZLE_TYPES.filter((p) => p !== avoidType));
    const family = rng.pick(familiesFor(t, difficulty));
    let puzzle: Puzzle;
    try {
      puzzle = buildPuzzle(family, rng);
    } catch {
      continue;
    }
    if (!avoidSet.has(puzzle.id)) return puzzle;
    fallback ??= puzzle;
  }
  if (fallback) return fallback;
  // Extremely unlikely; the simplest family always succeeds.
  return buildPuzzle(FAMILIES_BY_TYPE.number[0], rng);
}

/** UTC calendar date as YYYY-MM-DD. */
export function utcDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

/**
 * The Daily Challenge: one puzzle of each type, fully determined by the UTC
 * date so every player gets the same set.
 */
export function generateDailyPuzzles(dateKey: string): Puzzle[] {
  const rng = createRng(hashString(`whats-next:daily:${dateKey}`));
  const mix: Difficulty[] = shuffle(["easy", "medium", "medium", "hard", "medium"], rng);
  return PUZZLE_TYPES.map((type, i) => generatePuzzle({ rng, type, difficulty: mix[i] }));
}
