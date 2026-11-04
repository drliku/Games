import { describe, expect, it } from "vitest";
import type { PatternElement, Puzzle, ShapeElement } from "../types/puzzle";
import { createRng, hashString } from "../utils/random";
import { shuffle } from "../utils/shuffle";
import {
  alternativePredictions,
  elementKey,
  elementsEqual,
  letterIndex,
  validatePuzzle,
} from "../utils/puzzleValidation";
import {
  ALL_FAMILIES,
  DIFFICULTIES,
  FAMILIES_BY_TYPE,
  PUZZLE_TYPES,
  buildPuzzle,
  generateDailyPuzzles,
  generatePuzzle,
  pickDifficulty,
} from "./puzzleGenerator";
import { PRIMES } from "./numberPatterns";
import { FILL_ORDERS, PERIMETER } from "./visualPatterns";
import { applyChoice, newRound, updateSkill } from "../hooks/useGame";

// ---------------------------------------------------------------------------
// Helpers

const SAMPLES_PER_FAMILY = 150;

function samples(familyId: string, n = SAMPLES_PER_FAMILY): Puzzle[] {
  const family = ALL_FAMILIES.find((f) => f.id === familyId)!;
  return Array.from({ length: n }, (_, i) => buildPuzzle(family, createRng(hashString(`${familyId}:${i}`))));
}

const full = (p: Puzzle) => [...p.sequence, p.correctAnswer];
const nums = (els: PatternElement[]) => els.map((e) => (e as { value: number }).value);
const lets = (els: PatternElement[]) => els.map((e) => letterIndex((e as { value: string }).value));
const diffs = (v: number[]) => v.slice(1).map((x, i) => x - v[i]);
const mod = (n: number, m: number) => ((n % m) + m) % m;
/** Signed angle difference in (-180, 180]. */
const angle = (d: number) => {
  const m = mod(d, 360);
  return m > 180 ? m - 360 : m;
};
const allEqual = <T>(xs: T[]) => xs.every((x) => x === xs[0]);
const isPrime = (n: number) => {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
};
const SIDES: Record<string, number> = { triangle: 3, square: 4, pentagon: 5, hexagon: 6, heptagon: 7, octagon: 8 };
const shapes = (els: PatternElement[]) => els as ShapeElement[];
const keys = (els: PatternElement[]) => els.map(elementKey);
const periodic = (ks: string[], period: number) => ks.every((k, i) => k === ks[i % period]);
const colors = (els: PatternElement[]) => els.map((e) => (e as { color: string }).color);
const shadesOf = (els: PatternElement[]) => els.map((e) => (e as { shade?: number }).shade);
const cells = (el: PatternElement) => (el as { cells: number[] }).cells;
const perimeterIndex = (cell: number) => PERIMETER.indexOf(cell);

// ---------------------------------------------------------------------------
// Rule-specific correctness checks — one per rule family. Each one re-derives
// the rule from the visible sequence + answer, independently of the generator.

type Check = (p: Puzzle) => void;

const checks: Record<string, Check> = {
  // Numbers --------------------------------------------------------------
  "number.add": (p) => {
    const d = diffs(nums(full(p)));
    expect(allEqual(d)).toBe(true);
    expect(d[0]).toBeGreaterThan(0);
    expect(p.explanation).toContain(`Add ${d[0]}`);
  },
  "number.subtract": (p) => {
    const d = diffs(nums(full(p)));
    expect(allEqual(d)).toBe(true);
    expect(d[0]).toBeLessThan(0);
    expect(p.explanation).toContain(`Subtract ${-d[0]}`);
  },
  "number.multiply": (p) => {
    const v = nums(full(p));
    const r = v[1] / v[0];
    expect([2, 3]).toContain(r);
    v.forEach((x, i) => i && expect(x).toBe(v[i - 1] * r));
    expect(p.explanation).toContain(r === 2 ? "doubles" : "multiplied by 3");
  },
  "number.halve": (p) => {
    const v = nums(full(p));
    v.forEach((x, i) => i && expect(x * 2).toBe(v[i - 1]));
  },
  "number.squares": (p) => {
    const roots = nums(full(p)).map(Math.sqrt);
    roots.forEach((r) => expect(Number.isInteger(r)).toBe(true));
    expect(allEqual(diffs(roots))).toBe(true);
    expect(diffs(roots)[0]).toBe(1);
    expect(p.explanation).toContain(`${roots[4]}² = ${roots[4] ** 2}`);
  },
  "number.cubes": (p) => {
    const roots = nums(full(p)).map((x) => Math.round(Math.cbrt(x)));
    nums(full(p)).forEach((x, i) => expect(roots[i] ** 3).toBe(x));
    expect(diffs(roots).every((d) => d === 1)).toBe(true);
    expect(p.explanation).toContain(`³ = ${nums([p.correctAnswer])[0]}`);
  },
  "number.growingGap": (p) => {
    const second = diffs(diffs(nums(full(p))));
    expect(allEqual(second)).toBe(true);
    expect(second[0]).toBeGreaterThan(0);
    expect(p.explanation).toContain(`grows by ${second[0]}`);
  },
  "number.fibonacci": (p) => {
    const v = nums(full(p));
    for (let i = 2; i < v.length; i++) expect(v[i]).toBe(v[i - 1] + v[i - 2]);
    expect(p.explanation).toContain(`= ${v[v.length - 1]}`);
  },
  "number.primes": (p) => {
    const v = nums(full(p));
    v.forEach((x) => expect(isPrime(x)).toBe(true));
    for (let i = 1; i < v.length; i++) {
      for (let k = v[i - 1] + 1; k < v[i]; k++) expect(isPrime(k)).toBe(false);
    }
  },
  "number.alternatingGap": (p) => {
    const d = diffs(nums(full(p)));
    expect(d.length).toBe(5);
    expect(d[0]).toBeGreaterThan(0);
    expect(d[1]).toBeLessThan(0);
    d.forEach((x, i) => expect(x).toBe(d[i % 2]));
    expect(p.explanation).toContain(`+${d[0]}, −${-d[1]}`);
  },
  "number.alternatingOps": (p) => {
    const v = nums(full(p));
    const fits = (addFirst: boolean) => {
      const a = addFirst ? v[1] - v[0] : v[2] - v[1];
      if (a <= 0) return false;
      return v.every((x, i) => {
        if (i === 0) return true;
        const isAdd = ((i - 1) % 2 === 0) === addFirst;
        return isAdd ? x === v[i - 1] + a : x === v[i - 1] * 2;
      });
    };
    expect(fits(true) || fits(false)).toBe(true);
  },
  "number.interleaved": (p) => {
    const v = nums(full(p));
    const evens = v.filter((_, i) => i % 2 === 0);
    const odds = v.filter((_, i) => i % 2 === 1);
    expect(allEqual(diffs(evens))).toBe(true);
    expect(allEqual(diffs(odds))).toBe(true);
  },
  "number.doublePlus": (p) => {
    const v = nums(full(p));
    const c = v[1] - 2 * v[0];
    expect(c).toBeGreaterThan(0);
    v.forEach((x, i) => i && expect(x).toBe(v[i - 1] * 2 + c));
    expect(p.explanation).toContain(`add ${c}`);
  },
  "number.growingFactor": (p) => {
    const v = nums(full(p));
    const ratios = v.slice(1).map((x, i) => x / v[i]);
    ratios.forEach((r) => expect(Number.isInteger(r)).toBe(true));
    expect(diffs(ratios).every((d) => d === 1)).toBe(true);
  },

  // Letters --------------------------------------------------------------
  "letter.forward": (p) => {
    const d = diffs(lets(full(p)));
    expect(allEqual(d)).toBe(true);
    expect(d[0]).toBeGreaterThanOrEqual(1);
    expect(d[0]).toBeLessThanOrEqual(3);
  },
  "letter.backward": (p) => {
    const d = diffs(lets(full(p)));
    expect(allEqual(d)).toBe(true);
    expect(d[0]).toBeLessThanOrEqual(-1);
    expect(d[0]).toBeGreaterThanOrEqual(-3);
  },
  "letter.growingGap": (p) => {
    const d = diffs(lets(full(p)));
    expect(diffs(d).every((x) => x === 1)).toBe(true);
  },
  "letter.oddGap": (p) => {
    expect(diffs(lets(full(p)))).toEqual([1, 3, 5, 7]);
  },
  "letter.interleaved": (p) => {
    const v = lets(full(p));
    const a = diffs(v.filter((_, i) => i % 2 === 0));
    const b = diffs(v.filter((_, i) => i % 2 === 1));
    expect(allEqual(a) && a[0] > 0).toBe(true);
    expect(allEqual(b) && b[0] < 0).toBe(true);
    expect(a[0]).toBe(-b[0]);
  },
  "letter.alternatingGap": (p) => {
    const d = diffs(lets(full(p)));
    expect(d[0]).not.toBe(d[1]);
    d.forEach((x, i) => expect(x).toBe(d[i % 2]));
  },
  "letter.vowels": (p) => {
    const word = full(p)
      .map((e) => (e as { value: string }).value)
      .join("");
    expect(["AEIOU", "UOIEA"]).toContain(word);
  },
  "letter.squarePositions": (p) => {
    expect(lets(full(p)).map((i) => i + 1)).toEqual([1, 4, 9, 16, 25]);
  },

  // Shapes ---------------------------------------------------------------
  "shape.moreSides": (p) => {
    const s = shapes(full(p));
    expect(diffs(s.map((x) => SIDES[x.shape])).every((d) => d === 1)).toBe(true);
    expect(allEqual(s.map((x) => x.fill))).toBe(true);
  },
  "shape.fewerSides": (p) => {
    const s = shapes(full(p));
    expect(diffs(s.map((x) => SIDES[x.shape])).every((d) => d === -1)).toBe(true);
    expect(allEqual(s.map((x) => x.fill))).toBe(true);
  },
  "shape.cycle2": (p) => {
    const k = keys(full(p));
    expect(k[0]).not.toBe(k[1]);
    expect(periodic(k, 2)).toBe(true);
  },
  "shape.cycle3": (p) => {
    const k = keys(full(p));
    expect(new Set(k.slice(0, 3)).size).toBe(3);
    expect(periodic(k, 3)).toBe(true);
  },
  "shape.count": (p) => {
    const s = shapes(full(p));
    expect(diffs(s.map((x) => x.count)).every((d) => d === 1)).toBe(true);
    expect(allEqual(s.map((x) => x.shape))).toBe(true);
    expect(allEqual(s.map((x) => x.fill))).toBe(true);
  },
  "shape.rotate": (p) => {
    const s = shapes(full(p));
    const d = diffs(s.map((x) => x.rotation)).map(angle);
    expect(allEqual(d)).toBe(true);
    expect([45, 90, -45, -90]).toContain(d[0]);
    expect(allEqual(s.map((x) => x.shape))).toBe(true);
    expect(p.explanation).toContain(`${Math.abs(d[0])}° ${d[0] > 0 ? "clockwise" : "counterclockwise"}`);
  },
  "shape.fillCycle": (p) => {
    const s = shapes(full(p));
    const fills = s.map((x) => x.fill);
    expect(new Set(fills.slice(0, 3)).size).toBe(3);
    expect(periodic(fills, 3)).toBe(true);
    expect(allEqual(s.map((x) => `${x.shape}:${x.count}`))).toBe(true);
  },
  "shape.sidesAndFill": (p) => {
    const s = shapes(full(p));
    expect(diffs(s.map((x) => SIDES[x.shape])).every((d) => d === 1)).toBe(true);
    const fills = s.map((x) => x.fill);
    expect(fills[0]).not.toBe(fills[1]);
    expect(periodic(fills, 2)).toBe(true);
  },
  "shape.alternateRotate": (p) => {
    const s = shapes(full(p));
    const names = s.map((x) => x.shape);
    expect(names[0]).not.toBe(names[1]);
    expect(periodic(names, 2)).toBe(true);
    const d = diffs(s.map((x) => x.rotation)).map(angle);
    expect(allEqual(d)).toBe(true);
  },

  // Colors ---------------------------------------------------------------
  "color.alternate": (p) => {
    const c = colors(full(p));
    expect(c[0]).not.toBe(c[1]);
    expect(periodic(c, 2)).toBe(true);
  },
  "color.cycle3": (p) => {
    const c = colors(full(p));
    expect(new Set(c.slice(0, 3)).size).toBe(3);
    expect(periodic(c, 3)).toBe(true);
  },
  "color.cycle4": (p) => {
    const c = colors(full(p));
    expect(new Set(c.slice(0, 4)).size).toBe(4);
    expect(periodic(c, 4)).toBe(true);
  },
  "color.pairs": (p) => {
    const c = colors(full(p));
    expect(c.length).toBe(6);
    for (let i = 0; i < 6; i += 2) expect(c[i]).toBe(c[i + 1]);
    const pairColors = [c[0], c[2], c[4]];
    expect(pairColors[0]).not.toBe(pairColors[1]);
    // Either two colors (A A B B A A) or three colors (A A B B C C).
    expect(pairColors[2] === pairColors[0] || new Set(pairColors).size === 3).toBe(true);
  },
  "color.growingRuns": (p) => {
    const [a, b1, b2, c1, c2, c3] = colors(full(p));
    expect(b1).toBe(b2);
    expect(c1 === c2 && c2 === c3).toBe(true);
    expect(new Set([a, b1, c1]).size).toBe(3);
  },
  "color.shades": (p) => {
    const els = full(p);
    expect(allEqual(colors(els))).toBe(true);
    const d = diffs(shadesOf(els) as number[]);
    expect(allEqual(d) && Math.abs(d[0]) === 1).toBe(true);
  },
  "color.alternateShade": (p) => {
    const els = full(p);
    const c = colors(els);
    expect(c[0]).not.toBe(c[1]);
    expect(periodic(c, 2)).toBe(true);
    const d = diffs(shadesOf(els) as number[]);
    expect(allEqual(d) && Math.abs(d[0]) === 1).toBe(true);
  },

  // Visual logic ---------------------------------------------------------
  "visual.arrow90": (p) => {
    const d = diffs(full(p).map((e) => (e as { rotation: number }).rotation)).map(angle);
    expect(allEqual(d) && Math.abs(d[0]) === 90).toBe(true);
  },
  "visual.arrow45": (p) => {
    const d = diffs(full(p).map((e) => (e as { rotation: number }).rotation)).map(angle);
    expect(allEqual(d) && Math.abs(d[0]) === 45).toBe(true);
  },
  "visual.arrowAccelerating": (p) => {
    const d = diffs(full(p).map((e) => (e as { rotation: number }).rotation)).map((x) => mod(x, 360));
    expect(d).toEqual([45, 90, 135, 180]);
  },
  "visual.dots": (p) => {
    const d = diffs(full(p).map((e) => (e as { count: number }).count));
    expect(d.every((x) => x === 1)).toBe(true);
  },
  "visual.dotsAlternating": (p) => {
    const d = diffs(full(p).map((e) => (e as { count: number }).count));
    expect(d).toEqual([2, -1, 2, -1, 2]);
  },
  "visual.walkingDot": (p) => {
    const pos = full(p).map((e) => {
      expect(cells(e).length).toBe(1);
      return perimeterIndex(cells(e)[0]);
    });
    pos.forEach((x) => expect(x).toBeGreaterThanOrEqual(0));
    const d = diffs(pos).map((x) => (mod(x, 8) === 7 ? -1 : mod(x, 8)));
    expect(allEqual(d) && Math.abs(d[0]) === 1).toBe(true);
  },
  "visual.fillingGrid": (p) => {
    const g = full(p).map(cells);
    const order = FILL_ORDERS.find((o) =>
      g.every((c) => [...c].sort().join() === [...o.order.slice(0, c.length)].sort().join()),
    );
    expect(order).toBeDefined();
    expect(diffs(g.map((c) => c.length)).every((x) => x === 1)).toBe(true);
    expect(p.explanation).toContain(order!.name);
  },
  "visual.twoWalkers": (p) => {
    const g = full(p).map((e) => cells(e).map(perimeterIndex));
    g.forEach((c) => expect(c.length).toBe(2));
    const step = (from: number, d: number) => mod(from + d, 8);
    const walk = (a0: number, b0: number) =>
      g.every((c, i) => {
        const a = step(a0, i);
        const b = step(b0, -i);
        return new Set(c).size === 2 && c.includes(a) && c.includes(b);
      });
    const [x, y] = g[0];
    expect(walk(x, y) || walk(y, x)).toBe(true);
  },
};

// ---------------------------------------------------------------------------

describe("rule families", () => {
  it("every family has a rule-specific check", () => {
    const missing = ALL_FAMILIES.map((f) => f.id).filter((id) => !checks[id]);
    expect(missing).toEqual([]);
  });

  it("every type has easy, medium and hard families", () => {
    for (const type of PUZZLE_TYPES) {
      const levels = new Set(FAMILIES_BY_TYPE[type].map((f) => f.difficulty));
      expect([...levels].sort()).toEqual([...DIFFICULTIES].sort());
    }
  });

  for (const family of ALL_FAMILIES) {
    describe(family.id, () => {
      const puzzles = samples(family.id);

      it("produces structurally valid puzzles", () => {
        for (const p of puzzles) expect(validatePuzzle(p), JSON.stringify(p)).toEqual([]);
      });

      it("follows its rule (sequence + answer)", () => {
        for (const p of puzzles) checks[family.id](p);
      });

      it("marks the answer as one of the options and nothing else", () => {
        for (const p of puzzles) {
          const matches = p.options.filter((o) => elementsEqual(o, p.correctAnswer));
          expect(matches.length).toBe(1);
          expect(p.type).toBe(family.type);
          expect(p.difficulty).toBe(family.difficulty);
        }
      });

      it("never offers a wrong option that also satisfies the rule check", () => {
        for (const p of puzzles) {
          for (const o of p.options) {
            if (elementsEqual(o, p.correctAnswer)) continue;
            const alt: Puzzle = { ...p, correctAnswer: o };
            expect(() => checks[family.id](alt), `${family.id}: ${elementKey(o)} also fits`).toThrow();
          }
        }
      });

      it("is deterministic for a given seed", () => {
        const a = buildPuzzle(family, createRng(42));
        const b = buildPuzzle(family, createRng(42));
        expect(a).toEqual(b);
      });
    });
  }
});

describe("mixed generation", () => {
  it("generates 3,000 valid puzzles across all difficulties", () => {
    const rng = createRng(2024);
    const types = new Set<string>();
    for (let i = 0; i < 3000; i++) {
      const difficulty = DIFFICULTIES[i % 3];
      const p = generatePuzzle({ rng, difficulty });
      expect(validatePuzzle(p), JSON.stringify(p)).toEqual([]);
      checks[p.family](p);
      types.add(p.type);
    }
    expect(types.size).toBe(5);
  });

  it("produces many distinct puzzles", () => {
    const rng = createRng(7);
    const ids = new Set<string>();
    for (let i = 0; i < 3000; i++) ids.add(generatePuzzle({ rng, difficulty: DIFFICULTIES[i % 3] }).id);
    expect(ids.size).toBeGreaterThan(1000);
  });

  it("does not repeat recent puzzles or the same type back-to-back", () => {
    const rng = createRng(99);
    const recent: string[] = [];
    let prev: Puzzle | undefined;
    for (let i = 0; i < 500; i++) {
      const p = generatePuzzle({ rng, difficulty: pickDifficulty(i % 12, rng), avoid: recent, avoidType: prev?.type });
      if (prev) {
        expect(p.id).not.toBe(prev.id);
        expect(p.type).not.toBe(prev.type);
      }
      expect(recent.slice(0, 10)).not.toContain(p.id);
      recent.unshift(p.id);
      recent.length = Math.min(recent.length, 30);
      prev = p;
    }
  });

  it("respects a requested type", () => {
    const rng = createRng(5);
    for (const type of PUZZLE_TYPES) {
      for (let i = 0; i < 20; i++) expect(generatePuzzle({ rng, type }).type).toBe(type);
    }
  });
});

describe("daily challenge", () => {
  it("is identical for the same UTC date", () => {
    expect(generateDailyPuzzles("2026-10-19")).toEqual(generateDailyPuzzles("2026-10-19"));
  });

  it("differs between dates", () => {
    const a = generateDailyPuzzles("2026-10-19").map((p) => p.id);
    const b = generateDailyPuzzles("2026-10-20").map((p) => p.id);
    expect(a).not.toEqual(b);
  });

  it("contains one valid puzzle of each type, in order", () => {
    for (let d = 1; d <= 60; d++) {
      const date = `2027-01-${String((d % 28) + 1).padStart(2, "0")}`;
      const puzzles = generateDailyPuzzles(date);
      expect(puzzles.map((p) => p.type)).toEqual(PUZZLE_TYPES);
      puzzles.forEach((p) => {
        expect(validatePuzzle(p)).toEqual([]);
        checks[p.family](p);
      });
    }
  });
});

describe("adaptive difficulty", () => {
  it("starts with easy puzzles only", () => {
    const rng = createRng(1);
    for (let i = 0; i < 200; i++) expect(pickDifficulty(0, rng)).toBe("easy");
  });

  it("introduces medium then hard puzzles as skill grows", () => {
    const rng = createRng(1);
    const mid = new Set(Array.from({ length: 300 }, () => pickDifficulty(4, rng)));
    expect(mid.has("medium")).toBe(true);
    expect(mid.has("hard")).toBe(false);
    const high = new Set(Array.from({ length: 300 }, () => pickDifficulty(10, rng)));
    expect(high.has("hard")).toBe(true);
  });

  it("raises skill on clean solves and lowers it when struggling", () => {
    expect(updateSkill(0, 0, 0).skill).toBe(1);
    const once = updateSkill(5, 0, 3);
    expect(once.skill).toBe(4);
    const twice = updateSkill(once.skill, once.struggles, 2);
    expect(twice.skill).toBe(2);
    expect(updateSkill(0, 5, 3).skill).toBe(0);
    expect(updateSkill(12, 0, 0).skill).toBe(12);
  });
});

describe("answer flow", () => {
  const puzzle = generatePuzzle({ rng: createRng(3) });
  const correctIndex = puzzle.options.findIndex((o) => elementsEqual(o, puzzle.correctAnswer));
  const wrongIndex = puzzle.options.findIndex((o) => !elementsEqual(o, puzzle.correctAnswer));

  it("records wrong picks without ending the round", () => {
    const r = applyChoice(newRound(puzzle), wrongIndex);
    expect(r.solved).toBe(false);
    expect(r.wrong).toHaveLength(1);
    expect(applyChoice(r, wrongIndex)).toBe(r); // same wrong pick again → no change
  });

  it("solves on the correct pick and then ignores further input", () => {
    const solved = applyChoice(applyChoice(newRound(puzzle), wrongIndex), correctIndex);
    expect(solved.solved).toBe(true);
    expect(applyChoice(solved, wrongIndex)).toBe(solved);
  });
});

describe("utilities", () => {
  it("rng is deterministic and in range", () => {
    const a = createRng(123);
    const b = createRng(123);
    for (let i = 0; i < 100; i++) {
      const x = a.int(3, 9);
      expect(x).toBe(b.int(3, 9));
      expect(x).toBeGreaterThanOrEqual(3);
      expect(x).toBeLessThanOrEqual(9);
    }
  });

  it("shuffle keeps every element", () => {
    const items = [1, 2, 3, 4, 5, 6];
    expect(shuffle(items, createRng(1)).sort()).toEqual(items);
  });

  it("treats visually identical shapes as equal", () => {
    const sq = (rotation: number): ShapeElement => ({ kind: "shape", shape: "square", rotation, fill: "solid", count: 1 });
    expect(elementKey(sq(0))).toBe(elementKey(sq(90)));
    expect(elementKey(sq(0))).not.toBe(elementKey(sq(45)));
    const half = { ...sq(0), fill: "half" as const };
    expect(elementKey(half)).not.toBe(elementKey({ ...half, rotation: 90 }));
  });

  it("detects alternative interpretations", () => {
    expect(alternativePredictions([2, 4, 6, 8])).toContain(10);
    expect(alternativePredictions([2, 4, 8, 16])).toContain(32);
    expect(alternativePredictions([1, 1, 2, 3])).toContain(5);
    expect(alternativePredictions([1, 4, 9, 16])).toContain(25);
    expect(alternativePredictions([1, 2])).toEqual([]);
  });

  it("primes table is correct", () => {
    PRIMES.forEach((p) => expect(isPrime(p)).toBe(true));
  });
});
