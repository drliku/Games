import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { PUZZLES, puzzleStep } from "@/data/puzzles";
import { positionError } from "@/lib/chess/rules";
import { bestGains, gainsByMove, hasForcedMate, matingKeys } from "@/lib/chess/analysis";
import { evaluateMove } from "@/lib/validation/step-evaluation";
import type { MoveSolutions } from "@/types/lesson";

const key = (m: { from: string; to: string; promotion?: string }) => m.from + m.to + (m.promotion && m.promotion !== "q" ? m.promotion : "");
const explicit = (s: MoveSolutions) => (Array.isArray(s) ? s.map(key).sort() : null);
const norm = (k: string) => (k.length === 5 && k.endsWith("q") ? k.slice(0, 4) : k);

describe("puzzle collection", () => {
  it("has unique ids and puzzles at every level", () => {
    expect(new Set(PUZZLES.map((p) => p.id)).size).toBe(PUZZLES.length);
    for (const level of ["Beginner", "Intermediate", "Advanced"]) expect(PUZZLES.filter((p) => p.level === level).length).toBeGreaterThan(3);
  });
});

describe.each(PUZZLES.map((p) => [p.id, p] as const))("puzzle %s", (_id, puzzle) => {
  it("starts from a legal position", () => {
    expect(positionError(puzzle.fen)).toBeNull();
  });

  it("plays through its solution line, with every reply legal", () => {
    const step = puzzleStep(puzzle);
    const g = new Chess(puzzle.fen);
    const stages = [{ solutions: puzzle.solutions }, ...(puzzle.then ?? [])];
    stages.forEach((stage, i) => {
      if (i > 0) expect(() => g.move(puzzle.then![i - 1].reply), `reply ${i}`).not.toThrow();
      const sols = Array.isArray(stage.solutions) ? stage.solutions : null;
      if (sols) {
        for (const s of sols) expect(evaluateMove(step, g.fen(), s, i).result, `stage ${i} ${key(s)}`).toBe("correct");
        g.move(sols[0]);
      } else {
        // Goal stages (checkmate): play any accepted move to continue.
        const ok = g.moves({ verbose: true }).find((m) => evaluateMove(step, g.fen(), { from: m.from, to: m.to, promotion: m.promotion } as never, i).result === "correct");
        expect(ok, `stage ${i} has a solution`).toBeTruthy();
        g.move(ok!);
      }
    });
    if ("mateIn" in puzzle.proof) expect(g.isCheckmate()).toBe(true);
  });

  if ("mateIn" in puzzle.proof) {
    const n = puzzle.proof.mateIn;
    it(`is a forced mate in exactly ${n}, with a unique key at every move`, () => {
      expect(hasForcedMate(puzzle.fen, n)).toBe(true);
      if (n > 1) expect(hasForcedMate(puzzle.fen, n - 1)).toBe(false);
      // The accepted moves are exactly the moves that keep a forced mate on schedule.
      const g = new Chess(puzzle.fen);
      const stages = [{ solutions: puzzle.solutions }, ...(puzzle.then ?? [])];
      stages.forEach((stage, i) => {
        if (i > 0) g.move(puzzle.then![i - 1].reply);
        const remaining = n - i;
        const keys = matingKeys(g.fen(), remaining).map(norm).sort();
        const sols = explicit(stage.solutions);
        if (sols) expect(keys, `stage ${i}`).toEqual(sols);
        else expect(remaining, `goal stages must be the final mating move`).toBe(1);
        const next = sols ? (stage.solutions as { from: string; to: string }[])[0] : null;
        if (next) g.move(next);
      });
    }, 120_000);
  } else {
    const { gain, plies } = puzzle.proof;
    it(`guarantees a gain of at least ${gain}, and the solution is the only best move`, () => {
      const sols = explicit(puzzle.solutions)!;
      const all = gainsByMove(puzzle.fen, plies);
      for (const s of sols) expect(all[s] ?? all[s + "q"], s).toBeGreaterThanOrEqual(gain);
      expect(bestGains(puzzle.fen, plies).moves.map(norm).sort()).toEqual(sols);
    }, 60_000);
  }
});
