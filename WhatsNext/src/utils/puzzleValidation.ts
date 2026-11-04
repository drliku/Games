import type { PatternElement, Puzzle, ShapeElement } from "../types/puzzle";

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Rotational symmetry (in degrees) of a shape — rotating by this looks identical. */
export function shapeSymmetry(el: ShapeElement): number {
  if (el.fill === "half") return 360;
  switch (el.shape) {
    case "circle":
      return 1; // any rotation looks the same
    case "triangle":
      return 120;
    case "square":
    case "diamond":
      return 90;
    case "pentagon":
    case "star":
      return 72;
    case "hexagon":
      return 60;
    case "heptagon":
      return 360 / 7;
    case "octagon":
      return 45;
    case "semicircle":
    case "rightTriangle":
      return 360;
  }
}

/**
 * Canonical key describing how an element *looks*. Two elements with the same
 * key are visually indistinguishable, so they must never both be options.
 */
export function elementKey(el: PatternElement): string {
  switch (el.kind) {
    case "number":
      return `n:${el.value}`;
    case "letter":
      return `l:${el.value}`;
    case "shape": {
      const sym = shapeSymmetry(el);
      const rot = sym === 1 ? 0 : Math.round(mod(el.rotation, sym) * 100) / 100;
      return `s:${el.shape}:${rot}:${el.fill}:${el.count}`;
    }
    case "color":
      return `c:${el.color}:${el.shade ?? "-"}`;
    case "arrow":
      return `a:${mod(el.rotation, 360)}`;
    case "dots":
      return `d:${el.count}`;
    case "grid":
      return `g:${el.size}:${[...el.cells].sort((a, b) => a - b).join(",")}`;
  }
}

export function elementsEqual(a: PatternElement, b: PatternElement): boolean {
  return elementKey(a) === elementKey(b);
}

export const letterIndex = (letter: string) => letter.charCodeAt(0) - 65;
export const indexLetter = (index: number) => String.fromCharCode(65 + index);

/**
 * Next values predicted by common "simple" rules that happen to fit the
 * visible terms. If a distractor equals one of these, a player could defend it
 * as correct — so such distractors are removed.
 */
export function alternativePredictions(values: number[]): number[] {
  const out = new Set<number>();
  const n = values.length;
  if (n < 3) return [];
  const diffs = values.slice(1).map((v, i) => v - values[i]);

  // Constant difference.
  if (diffs.every((d) => d === diffs[0])) out.add(values[n - 1] + diffs[0]);

  // Constant integer ratio.
  if (values.every((v) => v !== 0)) {
    const r = values[1] / values[0];
    if (Number.isInteger(r) && values.every((v, i) => i === 0 || v === values[i - 1] * r)) {
      out.add(values[n - 1] * r);
    }
    const inv = values[0] / values[1];
    if (Number.isInteger(inv) && inv > 1 && values.every((v, i) => i === 0 || v * inv === values[i - 1])) {
      out.add(values[n - 1] / inv);
    }
  }

  // Constant second difference.
  if (diffs.length >= 3) {
    const second = diffs.slice(1).map((d, i) => d - diffs[i]);
    if (second.every((d) => d === second[0])) out.add(values[n - 1] + diffs[diffs.length - 1] + second[0]);
  }

  // Alternating differences (needs at least 4 terms → 3 diffs).
  if (diffs.length >= 3 && diffs.every((d, i) => i < 2 || d === diffs[i - 2])) {
    out.add(values[n - 1] + diffs[diffs.length - 2]);
  }

  // Fibonacci-like: each term is the sum of the previous two.
  if (n >= 4 && values.every((v, i) => i < 2 || v === values[i - 1] + values[i - 2])) {
    out.add(values[n - 1] + values[n - 2]);
  }

  // Period-2 repetition.
  if (values.every((v, i) => i < 2 || v === values[i - 2])) out.add(values[n - 2]);

  return [...out];
}

/** Elements a player could reasonably argue for, given the visible sequence. */
export function alternativeAnswers(sequence: PatternElement[]): PatternElement[] {
  if (sequence.every((e) => e.kind === "number")) {
    return alternativePredictions(sequence.map((e) => (e as { value: number }).value))
      .filter((v) => Number.isFinite(v))
      .map((value) => ({ kind: "number", value }));
  }
  if (sequence.every((e) => e.kind === "letter")) {
    return alternativePredictions(sequence.map((e) => letterIndex((e as { value: string }).value)))
      .filter((i) => i >= 0 && i < 26 && Number.isInteger(i))
      .map((i) => ({ kind: "letter", value: indexLetter(i) }));
  }
  return [];
}

export function isWellFormed(el: PatternElement): boolean {
  switch (el.kind) {
    case "number":
      return Number.isInteger(el.value) && el.value >= 0 && el.value < 1_000_000;
    case "letter":
      return /^[A-Z]$/.test(el.value);
    case "shape":
      return Number.isFinite(el.rotation) && el.count >= 1 && el.count <= 6;
    case "color":
      return el.shade === undefined || (Number.isInteger(el.shade) && el.shade >= 0 && el.shade <= 4);
    case "arrow":
      return Number.isFinite(el.rotation);
    case "dots":
      return Number.isInteger(el.count) && el.count >= 1 && el.count <= 9;
    case "grid":
      return (
        el.size >= 2 &&
        el.size <= 4 &&
        new Set(el.cells).size === el.cells.length &&
        el.cells.every((c) => Number.isInteger(c) && c >= 0 && c < el.size * el.size)
      );
  }
}

/** Structural validation; returns a list of problems (empty when valid). */
export function validatePuzzle(p: Puzzle): string[] {
  const errors: string[] = [];
  if (p.sequence.length < 3) errors.push("sequence too short");
  if (p.options.length !== 4) errors.push(`expected 4 options, got ${p.options.length}`);
  const keys = p.options.map(elementKey);
  if (new Set(keys).size !== keys.length) errors.push("duplicate options");
  const correct = p.options.filter((o) => elementsEqual(o, p.correctAnswer)).length;
  if (correct !== 1) errors.push(`expected exactly 1 correct option, got ${correct}`);
  const all = [...p.sequence, p.correctAnswer, ...p.options];
  if (!all.every(isWellFormed)) errors.push("malformed element");
  const kinds = new Set([...p.sequence, ...p.options].map((e) => e.kind));
  if (kinds.size !== 1) errors.push("mixed element kinds");
  if (!p.explanation.trim()) errors.push("missing explanation");
  const alts = alternativeAnswers(p.sequence).filter((a) => !elementsEqual(a, p.correctAnswer));
  if (p.options.some((o) => alts.some((a) => elementsEqual(a, o)))) {
    errors.push("an option matches an alternative interpretation");
  }
  return errors;
}
