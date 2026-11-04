import type { ArrowElement, DotsElement, GridElement, PatternElement, RuleFamily } from "../types/puzzle";

const arrow = (rotation: number): ArrowElement => ({ kind: "arrow", rotation: ((rotation % 360) + 360) % 360 });
const dots = (count: number): DotsElement => ({ kind: "dots", count });
const grid = (cells: number[], size = 3): GridElement => ({ kind: "grid", size, cells: [...cells].sort((a, b) => a - b) });

/** Clockwise walk around the edge of a 3×3 grid (row-major indexes). */
export const PERIMETER = [0, 1, 2, 5, 8, 7, 6, 3];
const around = (i: number) => PERIMETER[((i % 8) + 8) % 8];

export const FILL_ORDERS: { name: string; order: number[] }[] = [
  { name: "row by row, left to right", order: [0, 1, 2, 3, 4, 5, 6, 7, 8] },
  { name: "column by column, top to bottom", order: [0, 3, 6, 1, 4, 7, 2, 5, 8] },
  { name: "in a zig-zag (snake) path", order: [0, 1, 2, 5, 4, 3, 6, 7, 8] },
  { name: "in a clockwise spiral", order: [0, 1, 2, 5, 8, 7, 6, 3, 4] },
];

const DIRS = ["up", "up-right", "right", "down-right", "down", "down-left", "left", "up-left"];
const dirName = (deg: number) => DIRS[(((deg % 360) + 360) % 360) / 45];

function split(elements: PatternElement[], distractors: PatternElement[], explanation: string) {
  return {
    sequence: elements.slice(0, -1),
    answer: elements[elements.length - 1],
    distractors,
    explanation,
  };
}

function arrowTurn(id: string, step: number, difficulty: "easy" | "medium"): RuleFamily {
  return {
    id,
    type: "visual",
    difficulty,
    generate(rng) {
      const cw = rng.chance(0.5);
      const delta = cw ? step : -step;
      const start = rng.int(0, 360 / step - 1) * step;
      const rots = [0, 1, 2, 3, 4].map((i) => start + i * delta);
      const ans = rots[4];
      return split(
        rots.map(arrow),
        [arrow(ans + delta), arrow(ans - 2 * delta), arrow(ans + 180), arrow(ans - delta), arrow(ans + 90)],
        `The arrow turns ${step}° ${cw ? "clockwise" : "counterclockwise"} each step: ${rots.map(dirName).join(" → ")}.`,
      );
    },
  };
}

export const arrow90 = arrowTurn("visual.arrow90", 90, "easy");
export const arrow45 = arrowTurn("visual.arrow45", 45, "medium");

export const arrowAccelerating: RuleFamily = {
  id: "visual.arrowAccelerating",
  type: "visual",
  difficulty: "hard",
  generate(rng) {
    const start = rng.int(0, 7) * 45;
    const turns = [45, 90, 135, 180];
    const rots = [start];
    turns.forEach((t) => rots.push(rots[rots.length - 1] + t));
    const last = rots[3];
    const ans = rots[4];
    return split(
      rots.map(arrow),
      [arrow(last + 135), arrow(last + 90), arrow(last + 225), arrow(last + 45), arrow(last)],
      `Each turn is 45° bigger than the last (clockwise): 45°, 90°, 135°, then 180° — so it ends pointing ${dirName(ans)}.`,
    );
  },
};

export const growingDots: RuleFamily = {
  id: "visual.dots",
  type: "visual",
  difficulty: "easy",
  generate(rng) {
    const start = rng.int(1, 5);
    const counts = [0, 1, 2, 3, 4].map((i) => start + i);
    const ans = counts[4];
    return split(
      counts.map(dots),
      [ans - 1, ans + 1, ans + 2, ans - 2, ans - 3].filter((c) => c >= 1 && c <= 9).map(dots),
      `One more dot is added each time: ${counts.join(", ")}.`,
    );
  },
};

export const alternatingDots: RuleFamily = {
  id: "visual.dotsAlternating",
  type: "visual",
  difficulty: "medium",
  generate(rng) {
    const start = rng.int(1, 3);
    const counts = [start];
    for (let i = 0; i < 5; i++) counts.push(counts[i] + (i % 2 === 0 ? 2 : -1));
    const last = counts[4];
    const ans = counts[5];
    return split(
      counts.map(dots),
      [dots(last - 1), dots(ans + 1), dots(last), dots(ans + 2)],
      `The dots alternate: add 2, remove 1, add 2, remove 1, add 2 (${counts.join(", ")}).`,
    );
  },
};

export const walkingDot: RuleFamily = {
  id: "visual.walkingDot",
  type: "visual",
  difficulty: "easy",
  generate(rng) {
    const cw = rng.chance(0.5);
    const d = cw ? 1 : -1;
    const start = rng.int(0, 7);
    const pos = [0, 1, 2, 3, 4].map((i) => start + i * d);
    const ans = pos[4];
    return split(
      pos.map((p) => grid([around(p)])),
      [grid([around(ans + d)]), grid([around(ans - 2 * d)]), grid([4]), grid([around(ans + 4)])],
      `The filled square moves one step ${cw ? "clockwise" : "counterclockwise"} around the edge of the grid.`,
    );
  },
};

export const fillingGrid: RuleFamily = {
  id: "visual.fillingGrid",
  type: "visual",
  difficulty: "medium",
  generate(rng) {
    const { name, order } = rng.pick(FILL_ORDERS);
    const startCount = rng.int(1, 3);
    const counts = [0, 1, 2, 3, 4].map((i) => startCount + i);
    const ans = counts[4];
    const kept = order.slice(0, ans - 1);
    // A cell that is neither filled nor the rightful next one.
    const stray = order.slice(ans + 1)[0];
    return split(
      counts.map((c) => grid(order.slice(0, c))),
      [
        grid([...kept, order[ans]]), // skipped the right cell
        grid(order.slice(0, ans + 1)), // one too many
        grid(kept), // no change
        grid([...kept, stray]),
      ],
      `One more square fills in each step, ${name}: ${counts.join(", ")} squares.`,
    );
  },
};

export const twoWalkers: RuleFamily = {
  id: "visual.twoWalkers",
  type: "visual",
  difficulty: "hard",
  generate(rng) {
    // Dot A walks clockwise, dot B walks counterclockwise; pick starts that never collide.
    for (;;) {
      const a = rng.int(0, 7);
      const b = rng.int(0, 7);
      const posA = [0, 1, 2, 3, 4].map((i) => around(a + i));
      const posB = [0, 1, 2, 3, 4].map((i) => around(b - i));
      if (posA.some((p, i) => p === posB[i])) continue;
      const [ansA, ansB] = [posA[4], posB[4]];
      return split(
        posA.map((p, i) => grid([p, posB[i]])),
        [
          grid([ansA, around(b - 3)]), // B did not move
          grid([around(a + 3), ansB]), // A did not move
          grid([around(a + 5), around(b - 5)]), // both moved too far
          grid([around(a + 3), around(b - 3)]), // nothing moved
          grid([ansA, 4]),
          grid([4, ansB]),
        ].filter((g) => new Set(g.cells).size === 2),
        `Two filled squares travel around the edge in opposite directions — one clockwise, one counterclockwise — one step at a time.`,
      );
    }
  },
};

export const visualFamilies: RuleFamily[] = [
  arrow90,
  arrow45,
  arrowAccelerating,
  growingDots,
  alternatingDots,
  walkingDot,
  fillingGrid,
  twoWalkers,
];
