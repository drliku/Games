import type { PatternElement, RuleFamily, ShapeElement, ShapeFill, ShapeKind } from "../types/puzzle";
import { shuffle } from "../utils/shuffle";

export const POLYGON_BY_SIDES: Record<number, ShapeKind> = {
  3: "triangle",
  4: "square",
  5: "pentagon",
  6: "hexagon",
  7: "heptagon",
  8: "octagon",
};

export const SHAPE_NAMES: Record<ShapeKind, string> = {
  circle: "circle",
  triangle: "triangle",
  square: "square",
  pentagon: "pentagon",
  hexagon: "hexagon",
  heptagon: "heptagon",
  octagon: "octagon",
  diamond: "diamond",
  star: "star",
  semicircle: "half-circle",
  rightTriangle: "right triangle",
};

/** Shapes that look clearly different from one another, used for cycles. */
const DISTINCT: ShapeKind[] = ["circle", "triangle", "square", "star", "hexagon", "diamond"];
/** Shapes without rotational symmetry, so rotation is always visible. */
const ASYMMETRIC: ShapeKind[] = ["semicircle", "rightTriangle"];

export const shape = (
  kind: ShapeKind,
  opts: Partial<Omit<ShapeElement, "kind" | "shape">> = {},
): ShapeElement => ({
  kind: "shape",
  shape: kind,
  rotation: opts.rotation ?? 0,
  fill: opts.fill ?? "outline",
  count: opts.count ?? 1,
});

const polygon = (sides: number, fill: ShapeFill = "outline") => shape(POLYGON_BY_SIDES[sides], { fill });
const otherFill = (fill: ShapeFill): ShapeFill => (fill === "solid" ? "outline" : "solid");
const ordinalDir = (cw: boolean) => (cw ? "clockwise" : "counterclockwise");

function split(elements: PatternElement[], distractors: PatternElement[], explanation: string) {
  return {
    sequence: elements.slice(0, -1),
    answer: elements[elements.length - 1],
    distractors,
    explanation,
  };
}

export const moreSides: RuleFamily = {
  id: "shape.moreSides",
  type: "shape",
  difficulty: "easy",
  generate(rng) {
    const start = rng.int(3, 4);
    const fill = rng.pick<ShapeFill>(["outline", "solid"]);
    const sides = [0, 1, 2, 3, 4].map((i) => start + i);
    const ans = sides[4];
    return split(
      sides.map((s) => polygon(s, fill)),
      [
        polygon(ans - 2, fill),
        ans < 8 ? polygon(ans + 1, fill) : polygon(3, fill),
        polygon(ans, otherFill(fill)),
        shape("circle", { fill }),
        shape("star", { fill }),
      ],
      `Each shape has one more side than the last: ${sides.join(", ")} sides.`,
    );
  },
};

export const fewerSides: RuleFamily = {
  id: "shape.fewerSides",
  type: "shape",
  difficulty: "medium",
  generate(rng) {
    const start = rng.int(7, 8);
    const fill = rng.pick<ShapeFill>(["outline", "solid"]);
    const sides = [0, 1, 2, 3, 4].map((i) => start - i);
    const ans = sides[4];
    return split(
      sides.map((s) => polygon(s, fill)),
      [
        polygon(ans + 2, fill),
        polygon(ans === 3 ? 8 : ans - 1, fill),
        polygon(ans, otherFill(fill)),
        shape("circle", { fill }),
        shape("diamond", { fill }),
      ],
      `Each shape has one fewer side than the last: ${sides.join(", ")} sides.`,
    );
  },
};

export const cycleOfTwo: RuleFamily = {
  id: "shape.cycle2",
  type: "shape",
  difficulty: "easy",
  generate(rng) {
    const [a, b, c, d] = shuffle(DISTINCT, rng);
    const fill = rng.pick<ShapeFill>(["outline", "solid"]);
    const seq = [a, b, a, b, a].map((k) => shape(k, { fill }));
    return split(
      seq,
      [shape(b, { fill }), shape(c, { fill }), shape(a, { fill: otherFill(fill) }), shape(d, { fill })],
      `Two shapes take turns: ${SHAPE_NAMES[a]}, ${SHAPE_NAMES[b]}, ${SHAPE_NAMES[a]}, ${SHAPE_NAMES[b]}, ${SHAPE_NAMES[a]}.`,
    );
  },
};

export const cycleOfThree: RuleFamily = {
  id: "shape.cycle3",
  type: "shape",
  difficulty: "medium",
  generate(rng) {
    const [a, b, c, d] = shuffle(DISTINCT, rng);
    const fill = rng.pick<ShapeFill>(["outline", "solid"]);
    const seq = [a, b, c, a, b].map((k) => shape(k, { fill }));
    return split(
      seq,
      [shape(c, { fill }), shape(a, { fill }), shape(d, { fill }), shape(b, { fill: otherFill(fill) })],
      `Three shapes repeat in a cycle: ${SHAPE_NAMES[a]}, ${SHAPE_NAMES[b]}, ${SHAPE_NAMES[c]}, then back to the start.`,
    );
  },
};

export const growingCount: RuleFamily = {
  id: "shape.count",
  type: "shape",
  difficulty: "easy",
  generate(rng) {
    const start = rng.int(1, 2);
    const [k, other] = shuffle(DISTINCT, rng);
    const fill = rng.pick<ShapeFill>(["outline", "solid"]);
    const counts = [0, 1, 2, 3, 4].map((i) => start + i);
    const ans = counts[4];
    return split(
      counts.map((count) => shape(k, { fill, count })),
      [
        shape(k, { fill, count: ans - 1 }),
        shape(k, { fill, count: ans === 6 ? ans - 2 : ans + 1 }),
        shape(other, { fill, count: ans }),
        shape(k, { fill: otherFill(fill), count: ans }),
      ],
      `One more ${SHAPE_NAMES[k]} appears each time: ${counts.join(", ")}.`,
    );
  },
};

export const rotation: RuleFamily = {
  id: "shape.rotate",
  type: "shape",
  difficulty: "medium",
  generate(rng) {
    const k = rng.pick(ASYMMETRIC);
    const step = rng.pick([90, 90, 45]);
    const cw = rng.chance(0.5);
    const delta = cw ? step : -step;
    const start = rng.int(0, 7) * 45;
    const fill = rng.pick<ShapeFill>(["outline", "solid"]);
    const rots = [0, 1, 2, 3, 4].map((i) => start + i * delta);
    const ans = rots[4];
    return split(
      rots.map((r) => shape(k, { rotation: r, fill })),
      [
        shape(k, { rotation: ans + delta, fill }),
        shape(k, { rotation: ans - 2 * delta, fill }),
        shape(k, { rotation: ans + 180, fill }),
        shape(k, { rotation: ans - delta, fill }),
        shape(k, { rotation: ans + 90, fill }),
      ],
      `The ${SHAPE_NAMES[k]} rotates ${step}° ${ordinalDir(cw)} each step.`,
    );
  },
};

export const fillCycle: RuleFamily = {
  id: "shape.fillCycle",
  type: "shape",
  difficulty: "medium",
  generate(rng) {
    const [k, other] = shuffle(["circle", "square", "hexagon", "diamond"] as ShapeKind[], rng);
    const order: ShapeFill[] = rng.chance(0.5) ? ["outline", "half", "solid"] : ["solid", "half", "outline"];
    const fills = [0, 1, 2, 3, 4].map((i) => order[i % 3]);
    const ans = fills[4];
    return split(
      fills.map((fill) => shape(k, { fill })),
      [
        shape(k, { fill: order[2] }),
        shape(k, { fill: order[0] }),
        shape(other, { fill: ans }),
        shape(k, { fill: ans, count: 2 }),
      ],
      `The fill repeats in a cycle: ${order.join(" → ")}, then starts again.`,
    );
  },
};

export const sidesAndFill: RuleFamily = {
  id: "shape.sidesAndFill",
  type: "shape",
  difficulty: "hard",
  generate(rng) {
    const start = rng.int(3, 4);
    const fills: ShapeFill[] = rng.chance(0.5) ? ["outline", "solid"] : ["solid", "outline"];
    const items = [0, 1, 2, 3, 4].map((i) => polygon(start + i, fills[i % 2]));
    const ansSides = start + 4;
    const ansFill = fills[0];
    return split(
      items,
      [
        polygon(ansSides, fills[1]),
        polygon(ansSides - 1, ansFill),
        polygon(ansSides === 8 ? 3 : ansSides + 1, ansFill),
        polygon(ansSides - 1, fills[1]),
      ],
      `Two changes at once: each shape gains one side, and the fill alternates ${fills[0]} / ${fills[1]}.`,
    );
  },
};

export const alternateAndRotate: RuleFamily = {
  id: "shape.alternateRotate",
  type: "shape",
  difficulty: "hard",
  generate(rng) {
    const [a, b] = shuffle(ASYMMETRIC, rng);
    const step = rng.pick([90, 45]);
    const start = rng.int(0, 3) * 90;
    const fill = rng.pick<ShapeFill>(["outline", "solid"]);
    const items = [0, 1, 2, 3, 4].map((i) => shape(i % 2 === 0 ? a : b, { rotation: start + i * step, fill }));
    const ans = start + 4 * step;
    return split(
      items,
      [
        shape(b, { rotation: ans, fill }),
        shape(a, { rotation: ans - step, fill }),
        shape(a, { rotation: ans + step, fill }),
        shape(a, { rotation: ans + 180, fill }),
      ],
      `The shapes alternate (${SHAPE_NAMES[a]}, ${SHAPE_NAMES[b]}) while turning ${step}° clockwise each step.`,
    );
  },
};

export const shapeFamilies: RuleFamily[] = [
  moreSides,
  fewerSides,
  cycleOfTwo,
  cycleOfThree,
  growingCount,
  rotation,
  fillCycle,
  sidesAndFill,
  alternateAndRotate,
];
