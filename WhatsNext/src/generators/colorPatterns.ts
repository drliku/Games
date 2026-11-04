import type { ColorElement, ColorName, PatternElement, RuleFamily } from "../types/puzzle";
import { shuffle } from "../utils/shuffle";

export const COLOR_NAMES: ColorName[] = ["red", "blue", "green", "yellow", "purple", "orange"];

const color = (c: ColorName, shade?: number): ColorElement =>
  shade === undefined ? { kind: "color", color: c } : { kind: "color", color: c, shade };

function split(elements: PatternElement[], distractors: PatternElement[], explanation: string) {
  return {
    sequence: elements.slice(0, -1),
    answer: elements[elements.length - 1],
    distractors,
    explanation,
  };
}

const names = (cs: ColorName[]) => cs.join(", ");

export const alternating: RuleFamily = {
  id: "color.alternate",
  type: "color",
  difficulty: "easy",
  generate(rng) {
    const [a, b, c, d] = shuffle(COLOR_NAMES, rng);
    return split(
      [a, b, a, b, a].map((x) => color(x)),
      [color(b), color(c), color(d)],
      `Two colors take turns: ${names([a, b, a, b, a])}.`,
    );
  },
};

export const cycleOfThree: RuleFamily = {
  id: "color.cycle3",
  type: "color",
  difficulty: "easy",
  generate(rng) {
    const [a, b, c, d] = shuffle(COLOR_NAMES, rng);
    return split(
      [a, b, c, a, b].map((x) => color(x)),
      [color(c), color(a), color(d)],
      `Three colors repeat in order: ${names([a, b, c])}, then the cycle starts again.`,
    );
  },
};

export const cycleOfFour: RuleFamily = {
  id: "color.cycle4",
  type: "color",
  difficulty: "medium",
  generate(rng) {
    const [a, b, c, d, e] = shuffle(COLOR_NAMES, rng);
    return split(
      [a, b, c, d, a, b].map((x) => color(x)),
      [color(c), color(e), color(d), color(a)],
      `Four colors repeat in order: ${names([a, b, c, d])}, then the cycle starts again.`,
    );
  },
};

export const pairs: RuleFamily = {
  id: "color.pairs",
  type: "color",
  difficulty: "medium",
  generate(rng) {
    const k = rng.int(2, 3);
    const palette = shuffle(COLOR_NAMES, rng);
    const used = palette.slice(0, k);
    const seq = [0, 1, 2, 3, 4, 5].map((i) => used[Math.floor(i / 2) % k]);
    const ans = seq[5];
    const wrong = palette.filter((c) => c !== ans);
    return split(
      seq.map((x) => color(x)),
      wrong.map((x) => color(x)),
      `Each color appears twice in a row: ${names(seq)}.`,
    );
  },
};

export const growingRuns: RuleFamily = {
  id: "color.growingRuns",
  type: "color",
  difficulty: "medium",
  generate(rng) {
    const palette = shuffle(COLOR_NAMES, rng);
    const [a, b, c] = palette;
    const seq = [a, b, b, c, c, c];
    return split(
      seq.map((x) => color(x)),
      [color(a), color(b), color(palette[3]), color(palette[4])],
      `Each new color repeats one more time: one ${a}, two ${b}, three ${c}.`,
    );
  },
};

export const shades: RuleFamily = {
  id: "color.shades",
  type: "color",
  difficulty: "medium",
  generate(rng) {
    const [c, other] = shuffle(COLOR_NAMES, rng);
    const darker = rng.chance(0.5);
    const levels = darker ? [0, 1, 2, 3, 4] : [4, 3, 2, 1, 0];
    const ans = levels[4];
    const last = levels[3];
    return split(
      levels.map((s) => color(c, s)),
      [color(c, last), color(c, 2), color(other, ans), color(other, last)],
      `The ${c} gets ${darker ? "darker" : "lighter"} one step at a time — count the dots: ${levels
        .map((s) => s + 1)
        .join(", ")}.`,
    );
  },
};

export const alternateAndShade: RuleFamily = {
  id: "color.alternateShade",
  type: "color",
  difficulty: "hard",
  generate(rng) {
    const [a, b, c] = shuffle(COLOR_NAMES, rng);
    const darker = rng.chance(0.5);
    const levels = darker ? [0, 1, 2, 3, 4] : [4, 3, 2, 1, 0];
    const items = levels.map((s, i) => color(i % 2 === 0 ? a : b, s));
    const ans = levels[4];
    return split(
      items,
      [color(b, ans), color(a, levels[3]), color(c, ans), color(a, levels[2])],
      `Two changes at once: the colors alternate ${a} / ${b}, and each tile is one step ${
        darker ? "darker" : "lighter"
      } than the one before.`,
    );
  },
};

export const colorFamilies: RuleFamily[] = [
  alternating,
  cycleOfThree,
  cycleOfFour,
  pairs,
  growingRuns,
  shades,
  alternateAndShade,
];
