import type { NumberElement, PuzzleDraft, RuleFamily } from "../types/puzzle";
import type { Rng } from "../utils/random";

const num = (value: number): NumberElement => ({ kind: "number", value });

/**
 * Build a draft from the full list of terms: every term except the last is
 * shown, the last one is the answer.
 */
function draft(terms: number[], distractors: number[], explanation: string): PuzzleDraft {
  const answer = terms[terms.length - 1];
  // Nearby values as a fallback, used only if rule-based distractors get filtered out.
  const fallback = [1, 2, 3, 4, 5].flatMap((d) => [answer + d, answer - d]);
  return {
    sequence: terms.slice(0, -1).map(num),
    answer: num(answer),
    distractors: [...distractors, ...fallback].filter((d) => Number.isInteger(d) && d >= 0 && d !== answer).map(num),
    explanation,
  };
}

const list = (terms: number[]) => terms.join(", ");
const signed = (d: number) => (d >= 0 ? `+${d}` : `−${Math.abs(d)}`);

export const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61];

export const addition: RuleFamily = {
  id: "number.add",
  type: "number",
  difficulty: "easy",
  generate(rng: Rng) {
    const start = rng.int(1, 20);
    const step = rng.int(2, 9);
    const terms = Array.from({ length: 5 }, (_, i) => start + i * step);
    const ans = terms[4];
    return draft(terms, [ans + 1, ans - 1, ans + step, ans + 2, ans - 2], `Add ${step} each time: ${list(terms)}.`);
  },
};

export const subtraction: RuleFamily = {
  id: "number.subtract",
  type: "number",
  difficulty: "easy",
  generate(rng) {
    const step = rng.int(2, 9);
    const end = rng.int(1, 20);
    const terms = Array.from({ length: 5 }, (_, i) => end + (4 - i) * step);
    const ans = end;
    return draft(
      terms,
      [ans + 1, ans - 1, ans - step, ans + 2, ans - 2],
      `Subtract ${step} each time: ${list(terms)}.`,
    );
  },
};

export const multiplication: RuleFamily = {
  id: "number.multiply",
  type: "number",
  difficulty: "easy",
  generate(rng) {
    const ratio = rng.pick([2, 2, 3]);
    const start = ratio === 2 ? rng.int(1, 6) : rng.int(1, 3);
    const terms = Array.from({ length: 5 }, (_, i) => start * ratio ** i);
    const [, , prev, last, ans] = terms;
    const verb = ratio === 2 ? "Each number doubles" : "Each number is multiplied by 3";
    return draft(
      terms,
      [2 * last - prev, ans + ratio * 2, ans - ratio * 2, ans + last, ans + 4],
      `${verb}: ${list(terms)}.`,
    );
  },
};

export const halving: RuleFamily = {
  id: "number.halve",
  type: "number",
  difficulty: "easy",
  generate(rng) {
    const end = rng.int(1, 10);
    const terms = Array.from({ length: 5 }, (_, i) => end * 2 ** (4 - i));
    const [, , prev, last, ans] = terms;
    return draft(
      terms,
      [last - (prev - last), ans + 1, ans + 2, ans - 1, last - 2, ans * 3],
      `Each number is halved: ${list(terms)}.`,
    );
  },
};

export const squares: RuleFamily = {
  id: "number.squares",
  type: "number",
  difficulty: "medium",
  generate(rng) {
    const s = rng.int(1, 6);
    const bases = Array.from({ length: 5 }, (_, i) => s + i);
    const terms = bases.map((b) => b * b);
    const [, , prev, last, ans] = terms;
    return draft(
      terms,
      [2 * last - prev, ans + 1, ans - 1, ans + 2, ans - 2],
      `These are consecutive square numbers: ${bases.map((b, i) => `${b}² = ${terms[i]}`).join(", ")}.`,
    );
  },
};

export const cubes: RuleFamily = {
  id: "number.cubes",
  type: "number",
  difficulty: "hard",
  generate(rng) {
    const s = rng.int(1, 3);
    const bases = Array.from({ length: 5 }, (_, i) => s + i);
    const terms = bases.map((b) => b ** 3);
    const [, , prev, last, ans] = terms;
    return draft(
      terms,
      [2 * last - prev, ans + 1, ans - 1, (s + 4) ** 2, ans + 10],
      `These are cube numbers (n × n × n): ${bases.map((b, i) => `${b}³ = ${terms[i]}`).join(", ")}.`,
    );
  },
};

export const growingGap: RuleFamily = {
  id: "number.growingGap",
  type: "number",
  difficulty: "medium",
  generate(rng) {
    const start = rng.int(1, 10);
    const gap = rng.int(1, 4);
    const inc = rng.int(1, 3);
    const gaps = [0, 1, 2, 3].map((i) => gap + i * inc);
    const terms = [start];
    gaps.forEach((g) => terms.push(terms[terms.length - 1] + g));
    const last = terms[3];
    const ans = terms[4];
    return draft(
      terms,
      [last + gaps[2], ans + inc, ans + 1, ans - 1, ans + 2],
      `The gap grows by ${inc} each time: ${gaps.map(signed).join(", ")}.`,
    );
  },
};

export const fibonacci: RuleFamily = {
  id: "number.fibonacci",
  type: "number",
  difficulty: "medium",
  generate(rng) {
    const a = rng.int(1, 4);
    const b = rng.int(a, a + 3);
    const terms = [a, b];
    while (terms.length < 5) terms.push(terms[terms.length - 1] + terms[terms.length - 2]);
    const [, , prev, last, ans] = terms;
    return draft(
      terms,
      [2 * last - prev, ans + 1, ans - 1, last * 2, ans + 2],
      `Each number is the sum of the two before it: ${prev} + ${last} = ${ans}.`,
    );
  },
};

export const primes: RuleFamily = {
  id: "number.primes",
  type: "number",
  difficulty: "medium",
  generate(rng) {
    const i = rng.int(0, 9);
    const terms = PRIMES.slice(i, i + 5);
    const [, , prev, last, ans] = terms;
    const candidates = [2 * last - prev, ans + 1, ans - 1, last + 2, ans + 3, ans + 2].filter(
      (d) => d > last && !PRIMES.includes(d),
    );
    return draft(
      terms,
      candidates,
      `These are consecutive prime numbers — numbers divisible only by 1 and themselves: ${list(terms)}.`,
    );
  },
};

export const alternatingGap: RuleFamily = {
  id: "number.alternatingGap",
  type: "number",
  difficulty: "medium",
  generate(rng) {
    const start = rng.int(5, 20);
    const up = rng.int(3, 9);
    const down = rng.int(1, up - 1);
    const terms = [start];
    for (let i = 0; i < 5; i++) terms.push(terms[i] + (i % 2 === 0 ? up : -down));
    const last = terms[4];
    const ans = terms[5];
    return draft(
      terms,
      [last - down, last + up - down, ans + 1, ans - 1, last + up + down],
      `The steps alternate: +${up}, −${down}, +${up}, −${down}, +${up}.`,
    );
  },
};

export const alternatingOps: RuleFamily = {
  id: "number.alternatingOps",
  type: "number",
  difficulty: "hard",
  generate(rng) {
    const start = rng.int(1, 5);
    const add = rng.int(1, 5);
    const addFirst = rng.chance(0.5);
    const terms = [start];
    for (let i = 0; i < 5; i++) {
      const doAdd = (i % 2 === 0) === addFirst;
      terms.push(doAdd ? terms[i] + add : terms[i] * 2);
    }
    const prev = terms[3];
    const last = terms[4];
    const ans = terms[5];
    const nextIsAdd = addFirst; // step index 4 is even
    const steps = Array.from({ length: 5 }, (_, i) => ((i % 2 === 0) === addFirst ? `+${add}` : "×2"));
    return draft(
      terms,
      [nextIsAdd ? last * 2 : last + add, ans + 1, ans - 1, 2 * last - prev, ans + add],
      `The rule alternates between two operations: ${steps.join(", ")}.`,
    );
  },
};

export const interleaved: RuleFamily = {
  id: "number.interleaved",
  type: "number",
  difficulty: "hard",
  generate(rng) {
    const a1 = rng.int(1, 9);
    const sa = rng.int(1, 5);
    const b1 = rng.int(20, 40);
    const sb = rng.pick([-3, -2, -1, 2, 3, 4, 5, 10]);
    const A = [0, 1, 2].map((i) => a1 + i * sa);
    const B = [0, 1, 2].map((i) => b1 + i * sb);
    const terms = [A[0], B[0], A[1], B[1], A[2], B[2]];
    const ans = B[2];
    return draft(
      terms,
      [A[2] + sa, ans + 1, ans - 1, B[1] + sa, ans + sb, B[1]],
      `Two sequences take turns: ${list(A)} (${signed(sa)} each) and ${list(B)} (${signed(sb)} each).`,
    );
  },
};

export const doublePlus: RuleFamily = {
  id: "number.doublePlus",
  type: "number",
  difficulty: "hard",
  generate(rng) {
    const start = rng.int(1, 4);
    const c = rng.int(1, 3);
    const terms = [start];
    for (let i = 0; i < 4; i++) terms.push(terms[i] * 2 + c);
    const [, , prev, last, ans] = terms;
    return draft(
      terms,
      [last * 2, ans + 1, ans - 1, ans + c, 2 * last - prev],
      `Double the number, then add ${c}: ${last} × 2 + ${c} = ${ans}.`,
    );
  },
};

export const growingFactor: RuleFamily = {
  id: "number.growingFactor",
  type: "number",
  difficulty: "hard",
  generate(rng) {
    const start = rng.int(1, 3);
    const m0 = rng.int(1, 2);
    const factors = [0, 1, 2, 3].map((i) => m0 + i);
    const terms = [start];
    factors.forEach((f) => terms.push(terms[terms.length - 1] * f));
    const last = terms[3];
    const ans = terms[4];
    const lastFactor = factors[3];
    return draft(
      terms,
      [last * (lastFactor - 1), last * (lastFactor + 1), ans + last, ans - last, ans + 1],
      `Multiply by ${factors.slice(0, 3).join(", then ")}, then ${lastFactor}: ${last} × ${lastFactor} = ${ans}.`,
    );
  },
};

export const numberFamilies: RuleFamily[] = [
  addition,
  subtraction,
  multiplication,
  halving,
  squares,
  cubes,
  growingGap,
  fibonacci,
  primes,
  alternatingGap,
  alternatingOps,
  interleaved,
  doublePlus,
  growingFactor,
];
