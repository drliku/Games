import { describe, expect, it } from "vitest";
import { getAllLessons, getLesson } from "@/data/lessons";
import { Chess } from "chess.js";
import { bestGains, gainsByMove, hasForcedMate, matingKeys, shortestMate } from "@/lib/chess/analysis";
import type { MoveStep } from "@/types/lesson";

/**
 * Exhaustive-search checks on lesson exercises. These caught real mistakes:
 * exercises that rejected a checkmate as "wrong", and tactics that didn't
 * actually win what the text claimed.
 */

const key = (m: { from: string; to: string; promotion?: string }) => m.from + m.to + (m.promotion && m.promotion !== "q" ? m.promotion : "");
const norm = (k: string) => (k.length === 5 && k.endsWith("q") ? k.slice(0, 4) : k);

const moveSteps = getAllLessons().flatMap((l) =>
  l.steps.filter((s): s is MoveStep => s.type === "move" && Array.isArray(s.solutions)).map((s) => [`${l.id}/${s.id}`, s] as const),
);

describe("no exercise rejects a quicker checkmate", () => {
  it.each(moveSteps)("%s", (_name, step) => {
    const fen = step.board.fen;
    if (fen.split(" ")[0].replace(/[^a-zA-Z]/g, "").length > 18) return; // opening steps teach principles
    const accepted = (step.solutions as { from: string; to: string; promotion?: string }[]).map(key);
    const mate = shortestMate(fen, 2);
    if (!mate) return;
    // Any move that mates as fast as possible must be accepted.
    for (const k of matingKeys(fen, mate).map(norm)) expect(accepted, `mate-in-${mate} key ${k}`).toContain(k);
  }, 60_000);
});

describe("every lesson mating line is an exact forced mate with unique keys", () => {
  // The stacked-rook mates (c2-13, c2-15, c2-18 and the Category 2 rook line) have too many
  // rook moves to search exhaustively; their forced replies are proven step by step in claims.test.ts.
  const STACKED_ROOKS = ["c2-03-mate-in-two/rooks", "c2-13-mate-in-three/line", "c2-15-mate-in-four/line", "c2-18-victory-challenge/mate-two"];
  // Opening traps only work if the opponent errs (the lesson text says so), so they aren't forced mates.
  const TRAPS = ["c4-07-opening-traps/line"];
  const mateLines = moveSteps.filter(([name, s]) => {
    const last = s.then?.at(-1);
    return (
      ![...STACKED_ROOKS, ...TRAPS].includes(name) &&
      last &&
      !Array.isArray(last.solutions) &&
      last.solutions !== "any-legal" &&
      last.solutions.goal === "checkmate"
    );
  });

  it("the opening trap's mating line itself is real", () => {
    const step = getLesson("c4-07-opening-traps")!.steps.find((s) => s.id === "line") as MoveStep;
    const g = new Chess(step.board.fen);
    g.move({ from: "f3", to: "e5" });
    g.move(step.then![0].reply);
    // Once Black grabs the queen, White mates in two by force.
    expect(hasForcedMate(g.fen(), 2)).toBe(true);
  }, 60_000);
  it.each(mateLines)("%s", (_name, step) => {
    const n = 1 + step.then!.length;
    expect(hasForcedMate(step.board.fen, n)).toBe(true);
    expect(hasForcedMate(step.board.fen, n - 1)).toBe(false);
    const g = new Chess(step.board.fen);
    const stages = [{ solutions: step.solutions }, ...step.then!];
    stages.forEach((stage, i) => {
      if (i > 0) g.move(step.then![i - 1].reply);
      if (!Array.isArray(stage.solutions)) return;
      const keys = matingKeys(g.fen(), n - i).map(norm).sort();
      expect(keys, `stage ${i}`).toEqual(stage.solutions.map(key).sort());
      g.move(stage.solutions[0]);
    });
  }, 120_000);
});

describe("category 7 claims", () => {
  it("pinning the queen wins at least a queen for a rook, and nothing does better", () => {
    const step = getLesson("c7-01-pinning-the-queen")!.steps.find((s) => s.id === "pin") as MoveStep;
    expect(gainsByMove(step.board.fen, 3)["a1e1"]).toBeGreaterThanOrEqual(4);
    expect(bestGains(step.board.fen, 3).moves).toEqual(["a1e1"]);
  }, 60_000);

  it("Branch B of the calculation tree: the diagram is right and Qf7 is mate", () => {
    const g = new Chess("r6k/6pp/4Q3/6N1/8/8/8/6K1 w - - 0 1");
    for (const m of ["Nf7+", "Kg8", "Nd8+", "Kf8"]) g.move(m);
    const quiz = getLesson("c7-04-calculation-trees")!.steps.find((s) => s.id === "branch-b") as { board: { fen: string } };
    expect(g.fen().split(" ")[0]).toBe(quiz.board.fen.split(" ")[0]);
    g.move("Qf7");
    expect(g.isCheckmate()).toBe(true);
  });
});

describe("tactics win what the lesson says", () => {
  const cases: [lessonId: string, stepId: string, minGain: number, plies: number][] = [
    ["c3-01-forks", "knight", 9, 3],
    ["c3-01-forks", "pawn", 2, 4],
    ["c3-01-forks", "queen", 5, 3],
    ["c3-02-pins", "use-pin", 2, 3],
    ["c3-03-skewers", "rook", 4, 3],
    ["c3-03-skewers", "bishop", 5, 3],
    ["c3-07-removing-defender", "line", 3, 4],
    ["c3-11-pin-skewer-practice", "pin", 2, 5],
    ["c3-12-discovery-practice", "rook", 2, 3],
    ["c3-13-counting", "exchange", 1, 3],
    ["c3-14-trapped-pieces", "trap", 2, 4],
    ["c3-15-combination-practice", "line", 4, 4],
    ["c7-06-overloaded", "exploit", 3, 3],
    ["c7-07-zwischenzug", "line", 3, 3],
    ["c7-08-advanced-forks", "underpromotion", 11, 3],
    ["c7-10-calculation-practice", "skewer", 9, 3],
  ];

  it("overload: if the rook recaptures, Rd8 is mate; reflex gxf3 in the zwischenzug loses the queen", () => {
    const o = getLesson("c7-06-overloaded")!.steps.find((s) => s.id === "exploit") as MoveStep;
    const g = new Chess(o.board.fen);
    for (const m of ["Qxc5", "Rxc5", "Rd8#"]) g.move(m);
    expect(g.isCheckmate()).toBe(true);

    const z = getLesson("c7-07-zwischenzug")!.steps.find((s) => s.id === "line") as MoveStep;
    const reflex = new Chess(z.board.fen);
    reflex.move("gxf3");
    expect(reflex.moves()).toContain("Qxd1+");
    expect(gainsByMove(z.board.fen, 3)["g2f3"]).toBeLessThan(0);
  }, 60_000);
  it.each(cases)("%s/%s gains at least %i", (lessonId, stepId, minGain, plies) => {
    const step = getLesson(lessonId)!.steps.find((s) => s.id === stepId) as MoveStep;
    const fen = step.board.fen;
    const accepted = (step.solutions as { from: string; to: string }[]).map(key);
    const all = gainsByMove(fen, plies);
    for (const a of accepted) expect(all[a], a).toBeGreaterThanOrEqual(minGain);
    // Nothing else does better than the accepted move.
    const best = bestGains(fen, plies);
    expect(Math.max(...accepted.map((a) => all[a]))).toBe(best.gain);
  }, 120_000);

  it("the seventh-rank and Philidor exercises have no hidden material or mate", () => {
    const seventh = getLesson("c5-11-seventh-rank")!.steps.find((s) => s.id === "invade") as MoveStep;
    expect(shortestMate(seventh.board.fen, 1)).toBeNull();
    const philidor = getLesson("c6-06-philidor")!.steps.find((s) => s.id === "defend") as MoveStep;
    expect(bestGains(philidor.board.fen, 3).gain).toBe(0);
  }, 60_000);
});
