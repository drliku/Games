import type { LetterElement, PuzzleDraft, RuleFamily } from "../types/puzzle";
import { indexLetter } from "../utils/puzzleValidation";

/** Letters are generated as 0-based alphabet indexes (A = 0 … Z = 25). */
const letter = (index: number): LetterElement => ({ kind: "letter", value: indexLetter(index) });

function draft(indexes: number[], distractors: number[], explanation: string): PuzzleDraft {
  const answer = indexes[indexes.length - 1];
  // Nearby letters as a fallback, used only when the rule-based ones fall off the alphabet.
  const fallback = [1, 2, 3, 4, 5].flatMap((d) => [answer - d, answer + d]);
  return {
    sequence: indexes.slice(0, -1).map(letter),
    answer: letter(answer),
    distractors: [...distractors, ...fallback].filter((d) => Number.isInteger(d) && d >= 0 && d <= 25 && d !== answer).map(letter),
    explanation,
  };
}

const word = (indexes: number[]) => indexes.map(indexLetter).join(", ");
const pos = (indexes: number[]) => indexes.map((i) => `${indexLetter(i)}=${i + 1}`).join(", ");

export const forwardStep: RuleFamily = {
  id: "letter.forward",
  type: "letter",
  difficulty: "easy",
  generate(rng) {
    const step = rng.int(1, 3);
    const start = rng.int(0, 25 - 4 * step);
    const idx = Array.from({ length: 5 }, (_, i) => start + i * step);
    const ans = idx[4];
    const explanation =
      step === 1
        ? `The letters follow the alphabet in order: ${word(idx)}.`
        : `Move forward ${step} letters each time (skipping ${step - 1}): ${word(idx)}.`;
    return draft(idx, [ans + 1, ans - 1, ans + step, ans + 2, ans - 2, ans - 3, ans + 3], explanation);
  },
};

export const backwardStep: RuleFamily = {
  id: "letter.backward",
  type: "letter",
  difficulty: "medium",
  generate(rng) {
    const step = rng.int(1, 3);
    const start = rng.int(4 * step, 25);
    const idx = Array.from({ length: 5 }, (_, i) => start - i * step);
    const ans = idx[4];
    const explanation =
      step === 1
        ? `The letters go backward through the alphabet: ${word(idx)}.`
        : `Move backward ${step} letters each time: ${word(idx)}.`;
    return draft(idx, [ans - 1, ans + 1, ans - step, ans + 2, ans - 2, ans + 3, ans - 3], explanation);
  },
};

export const growingGap: RuleFamily = {
  id: "letter.growingGap",
  type: "letter",
  difficulty: "medium",
  generate(rng) {
    const gap = rng.int(1, 2);
    const gaps = [0, 1, 2, 3].map((i) => gap + i);
    const total = gaps.reduce((a, b) => a + b, 0);
    const start = rng.int(0, 25 - total);
    const idx = [start];
    gaps.forEach((g) => idx.push(idx[idx.length - 1] + g));
    const last = idx[3];
    const ans = idx[4];
    return draft(
      idx,
      [last + gaps[2], ans + 1, ans - 1, ans + 2, last + 1],
      `The gap grows by one letter each time: ${gaps.map((g) => `+${g}`).join(", ")} (${word(idx)}).`,
    );
  },
};

export const oddGap: RuleFamily = {
  id: "letter.oddGap",
  type: "letter",
  difficulty: "hard",
  generate(rng) {
    const gaps = [1, 3, 5, 7];
    const start = rng.int(0, 25 - 16);
    const idx = [start];
    gaps.forEach((g) => idx.push(idx[idx.length - 1] + g));
    const last = idx[3];
    const ans = idx[4];
    return draft(
      idx,
      [last + 5, last + 6, ans + 1, ans - 1, ans + 2],
      `The gap grows by two letters each time: +1, +3, +5, +7 (${word(idx)}).`,
    );
  },
};

export const interleaved: RuleFamily = {
  id: "letter.interleaved",
  type: "letter",
  difficulty: "hard",
  generate(rng) {
    const step = rng.int(1, 2);
    const a = rng.int(0, 6);
    const b = rng.int(19, 25);
    const A = [0, 1, 2].map((i) => a + i * step);
    const B = [0, 1, 2].map((i) => b - i * step);
    const idx = [A[0], B[0], A[1], B[1], A[2], B[2]];
    const ans = B[2];
    return draft(
      idx,
      [A[2] + step, ans - 1, ans + 1, B[1] + step, ans - step],
      `Two sequences take turns: ${word(A)} moves forward and ${word(B)} moves backward${
        step === 1 ? "" : ", two letters at a time"
      }.`,
    );
  },
};

export const alternatingGap: RuleFamily = {
  id: "letter.alternatingGap",
  type: "letter",
  difficulty: "hard",
  generate(rng) {
    const p = rng.int(1, 3);
    let q = rng.int(1, 3);
    if (q === p) q = p === 3 ? 1 : p + 1;
    const start = rng.int(0, 25 - (3 * p + 2 * q));
    const idx = [start];
    for (let i = 0; i < 5; i++) idx.push(idx[i] + (i % 2 === 0 ? p : q));
    const last = idx[4];
    const ans = idx[5];
    return draft(
      idx,
      [last + q, ans + 1, ans - 1, last + p + q, ans + 2],
      `The jumps alternate: +${p}, +${q}, +${p}, +${q}, +${p} (${word(idx)}).`,
    );
  },
};

export const vowels: RuleFamily = {
  id: "letter.vowels",
  type: "letter",
  difficulty: "medium",
  generate(rng) {
    const v = [0, 4, 8, 14, 20]; // A E I O U
    const idx = rng.chance(0.5) ? v : [...v].reverse();
    const ans = idx[4];
    const reversed = idx[0] > idx[4];
    return draft(
      idx,
      reversed ? [ans + 2, ans + 1, 3, 1, 6] : [18, 19, 21, 24, 22],
      reversed
        ? `These are the vowels in reverse order: ${word(idx)}.`
        : `These are the vowels in alphabetical order: ${word(idx)}.`,
    );
  },
};

export const squarePositions: RuleFamily = {
  id: "letter.squarePositions",
  type: "letter",
  difficulty: "hard",
  generate() {
    const idx = [1, 4, 9, 16, 25].map((n) => n - 1); // A D I P Y
    return draft(
      idx,
      [21, 22, 23, 25, 20],
      `Each letter's position in the alphabet is a square number: ${pos(idx)}.`,
    );
  },
};

export const letterFamilies: RuleFamily[] = [
  forwardStep,
  backwardStep,
  growingGap,
  oddGap,
  interleaved,
  alternatingGap,
  vowels,
  squarePositions,
];
