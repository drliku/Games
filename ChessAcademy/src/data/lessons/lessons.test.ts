import { describe, expect, it } from "vitest";
import { Chess, validateFen } from "chess.js";
import { getAllLessons, getCategorySlots, getLearningPath, getLesson } from "@/data/lessons";
import { CATEGORIES } from "@/data/categories";
import { parsePlacement, isSquare } from "@/lib/chess/squares";
import { legalTargetsFromFen } from "@/lib/chess/rules";
import { evaluateMove, evaluatePieceIdentification, evaluateQuiz, evaluateSquareSelection } from "@/lib/validation/step-evaluation";
import type { BoardSetup, LessonStep, MoveStep } from "@/types/lesson";
import type { MoveSpec, Square } from "@/types/chess";
import { meetsGoal, stageTask, stageCount } from "@/lib/validation/step-evaluation";

function boardsOf(step: LessonStep): BoardSetup[] {
  return "board" in step && step.board ? [step.board] : [];
}

function legalMovesFrom(fen: string, movable?: Square[]) {
  const game = new Chess(fen);
  return game
    .moves({ verbose: true })
    .filter((m) => !movable || movable.includes(m.from as Square))
    .map((m) => ({ from: m.from as Square, to: m.to as Square, promotion: m.promotion as MoveSpec["promotion"] }));
}

describe("curriculum structure", () => {
  it("has 10 categories with unique ids and numbers 1-10", () => {
    expect(CATEGORIES).toHaveLength(10);
    expect(new Set(CATEGORIES.map((c) => c.id)).size).toBe(10);
    expect(CATEGORIES.map((c) => c.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it("every category's slots match its planned lesson count, and playable lessons come first", () => {
    for (const c of CATEGORIES) {
      const slots = getCategorySlots(c.id);
      if (slots.length === 0) continue;
      expect(slots, c.id).toHaveLength(c.plannedLessons);
      expect(new Set(slots.map((s) => s.id)).size).toBe(slots.length);
      const playable = slots.filter((s) => s.status === "playable").map((s) => s.order);
      // No gaps: lessons unlock in order, so playable slots must be a prefix of the roadmap.
      expect(playable).toEqual(playable.map((_, i) => i + 1));
    }
  });

  it("every playable slot has lesson content and vice versa", () => {
    const path = getLearningPath();
    expect(path.map((l) => l.id)).toEqual(getAllLessons().map((l) => l.id));
  });

  it("lesson ids are unique across the whole curriculum", () => {
    const ids = getAllLessons().map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe.each(getAllLessons().map((l) => [l.id, l] as const))("lesson %s", (_id, lesson) => {
  it("is well formed", () => {
    expect(lesson.steps.length).toBeGreaterThan(2);
    expect(lesson.steps.at(-1)!.type).toBe("complete");
    expect(lesson.steps.filter((s) => s.type === "complete")).toHaveLength(1);
    expect(new Set(lesson.steps.map((s) => s.id)).size).toBe(lesson.steps.length);
    expect(lesson.xpReward).toBe(10);
    expect(lesson.steps.some((s) => ["select-square", "identify-piece", "move", "quiz"].includes(s.type))).toBe(true);
  });

  it("uses valid boards: game boards are legal chess positions", () => {
    for (const step of lesson.steps) {
      for (const board of boardsOf(step)) {
        expect(() => parsePlacement(board.fen)).not.toThrow();
        if (board.mode === "game") {
          const v = validateFen(board.fen);
          expect(v.ok, `${step.id}: ${v.error}`).toBe(true);
        }
        for (const h of board.highlights ?? []) for (const sq of h.squares) expect(isSquare(sq)).toBe(true);
        if (board.showMovesFrom) {
          expect(board.mode).toBe("game");
          expect(legalTargetsFromFen(board.fen, board.showMovesFrom).length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("has solvable interactive steps that reject unrelated answers", () => {
    for (const step of lesson.steps) {
      if (step.type === "select-square") {
        expect(step.answers.length).toBeGreaterThan(0);
        for (const a of step.answers) expect(evaluateSquareSelection(step, a).result).toBe("correct");
        const wrong = (["a1", "h8", "e4", "d5"] as Square[]).find((s) => !step.answers.includes(s))!;
        expect(evaluateSquareSelection(step, wrong).result).toBe("incorrect");
        expect(step.hints.length).toBeGreaterThan(0);
      }
      if (step.type === "identify-piece") {
        const placement = parsePlacement(step.board.fen);
        const matches = Object.entries(placement).filter(
          ([, p]) => p!.color === step.answer.color && p!.type === step.answer.piece,
        );
        expect(matches.length).toBeGreaterThan(0);
        for (const [sq] of matches) expect(evaluatePieceIdentification(step, sq as Square).result).toBe("correct");
        const other = Object.entries(placement).find(
          ([, p]) => !(p!.color === step.answer.color && p!.type === step.answer.piece),
        )!;
        expect(evaluatePieceIdentification(step, other[0] as Square).result).toBe("incorrect");
        expect(evaluatePieceIdentification(step, "e4").result).toBe("incorrect"); // empty square
      }
      if (step.type === "quiz") {
        expect(step.options.map((o) => o.id)).toContain(step.correctOptionId);
        expect(evaluateQuiz(step, step.correctOptionId).result).toBe("correct");
        for (const o of step.options.filter((o) => o.id !== step.correctOptionId)) {
          expect(evaluateQuiz(step, o.id).result).toBe("incorrect");
        }
      }
      if (step.type === "demo") {
        const game = new Chess(step.board.fen);
        for (const m of step.moves) expect(() => game.move(m)).not.toThrow();
      }
      if (step.type === "move") checkMoveStep(step);
    }
  });
});

/** Independent oracle: which legal moves should count as correct for a stage. */
function acceptedMoves(solutions: MoveStep["solutions"], fen: string, legal: MoveSpec[]): MoveSpec[] {
  if (solutions === "any-legal") return legal;
  if ("goal" in solutions) {
    return legal.filter((m) => {
      const g = new Chess(fen);
      const mv = g.move(m);
      return meetsGoal(g, mv, solutions.goal);
    });
  }
  return legal.filter((m) => solutions.some((s) => s.from === m.from && s.to === m.to && (s.promotion ?? "q") === (m.promotion ?? "q")));
}

/**
 * Checks one stage: every legal move is judged exactly as the oracle says,
 * explicit solutions are legal, and the scripted reply is legal after every accepted move.
 */
function checkStage(step: MoveStep, stage: number, fen: string, legal: MoveSpec[]) {
  const task = stageTask(step, stage);
  const ok = acceptedMoves(task.solutions, fen, legal);
  const label = `${step.id} stage ${stage}`;
  expect(ok.length, `${label}: no move solves it`).toBeGreaterThan(0);
  if (Array.isArray(task.solutions)) expect(ok.length, `${label}: an explicit solution is illegal`).toBe(task.solutions.length);
  for (const m of legal) {
    const expected = ok.includes(m) ? "correct" : "legal-but-wrong";
    expect(evaluateMove(step, fen, m, stage).result, `${label}: ${m.from}-${m.to}${m.promotion ?? ""}`).toBe(expected);
  }
  if (stage + 1 < stageCount(step)) {
    const reply = step.then![stage].reply;
    for (const m of ok) {
      const g = new Chess(fen);
      g.move(m);
      expect(() => g.move(reply), `${label}: reply ${reply.from}-${reply.to} after ${m.from}-${m.to}`).not.toThrow();
      checkStage(step, stage + 1, g.fen(), legalMovesFrom(g.fen()));
    }
  }
}

function checkMoveStep(step: MoveStep) {
  const fen = step.board.fen;
  const game = new Chess(fen);
  for (const sq of step.movableSquares ?? []) {
    expect(game.get(sq)?.color, `${step.id}: movable square ${sq}`).toBe(game.turn());
  }
  const legal = legalMovesFrom(fen, step.movableSquares);
  expect(legal.length).toBeGreaterThan(0);

  if (Array.isArray(step.solutions)) {
    // Target highlights must point at the solution squares.
    const targets = (step.board.highlights ?? []).filter((h) => h.tone === "target" || h.tone === "capture").flatMap((h) => h.squares);
    for (const t of targets) expect(step.solutions.map((s) => s.to), `${step.id}: target ${t}`).toContain(t);
  }
  checkStage(step, 0, fen, legal);
  // Squares with custom "illegal" messages must really be illegal.
  for (const target of Object.keys(step.illegalByTarget ?? {}) as Square[]) {
    for (const from of step.movableSquares ?? []) {
      expect(legal.some((m) => m.from === from && m.to === target), `${step.id}: ${from}-${target}`).toBe(false);
      expect(evaluateMove(step, fen, { from, to: target }).result).toBe("illegal");
    }
  }
  // Pieces outside movableSquares can never be used.
  if (step.movableSquares) {
    const others = new Chess(fen).moves({ verbose: true }).filter((m) => !step.movableSquares!.includes(m.from as Square));
    for (const m of others) expect(evaluateMove(step, fen, { from: m.from as Square, to: m.to as Square }).result).toBe("illegal");
  }
}

describe("chess accuracy of specific teaching claims", () => {
  const targetsOf = (fen: string, sq: Square) => legalTargetsFromFen(fen, sq).map((t) => t.to).sort();

  it("lesson 3: e2 pawn can go to e3 and e4 only", () => {
    const step = getLesson("c1-03-pawns")!.steps.find((s) => s.id === "two-step")!;
    expect(targetsOf((step as { board: BoardSetup }).board.fen, "e2")).toEqual(["e3", "e4"]);
  });

  it("lesson 3: the moved pawn on d4 can only go to d5", () => {
    expect(targetsOf("6k1/8/8/8/3P4/8/8/6K1 w - - 0 1", "d4")).toEqual(["d5"]);
  });

  it("lesson 3: a blocked pawn has no moves and the capture position allows only exd5", () => {
    expect(targetsOf("6k1/8/8/4p3/4P3/8/8/6K1 w - - 0 1", "e4")).toEqual([]);
    expect(targetsOf("6k1/8/8/3np3/4P3/8/8/6K1 w - - 0 1", "e4")).toEqual(["d5"]);
  });

  it("lesson 3: e2-e3 is legal-but-wrong and e2-d3 is illegal", () => {
    const step = getLesson("c1-03-pawns")!.steps.find((s) => s.id === "e2-e4") as MoveStep;
    expect(evaluateMove(step, step.board.fen, { from: "e2", to: "e3" }).result).toBe("legal-but-wrong");
    expect(evaluateMove(step, step.board.fen, { from: "e2", to: "d3" }).result).toBe("illegal");
    expect(evaluateMove(step, step.board.fen, { from: "e2", to: "e5" }).result).toBe("illegal");
  });

  it("lesson 4: a rook on d4 reaches 14 squares, and is blocked by its own pawns", () => {
    expect(targetsOf("6k1/8/8/8/3R4/8/8/6K1 w - - 0 1", "d4")).toHaveLength(14);
    const blocked = targetsOf("6k1/8/3P4/8/1P1R4/8/8/6K1 w - - 0 1", "d4");
    expect(blocked).toContain("d5");
    expect(blocked).toContain("c4");
    for (const sq of ["d6", "d7", "d8", "b4", "a4"]) expect(blocked).not.toContain(sq);
  });

  it("lesson 5: a bishop on d4 stays on dark squares and stops at f2 before its king", () => {
    const t = targetsOf("6k1/8/8/8/3B4/8/8/6K1 w - - 0 1", "d4");
    expect(t).toContain("f2");
    expect(t).not.toContain("g1");
    const game = new Chess();
    for (const sq of [...t, "d4"]) expect(game.squareColor(sq as Square)).toBe("dark");
    expect(targetsOf("6k1/8/8/8/8/8/3P4/2B3K1 w - - 0 1", "c1")).toEqual(["a3", "b2"]);
  });

  it("lesson 6: a knight on d4 has 8 moves, all on the opposite colour, and jumps over pawns", () => {
    const t = targetsOf("6k1/8/8/8/3N4/8/8/6K1 w - - 0 1", "d4");
    expect(t).toEqual(["b3", "b5", "c2", "c6", "e2", "e6", "f3", "f5"]);
    const game = new Chess();
    for (const sq of t) expect(game.squareColor(sq as Square)).toBe("light");
    expect(targetsOf("6k1/8/8/2PPP3/2PNP3/2PPP3/8/6K1 w - - 0 1", "d4")).toContain("f5");
    expect(targetsOf("6k1/8/8/8/8/8/PPP5/1N4K1 w - - 0 1", "b1")).toEqual(["a3", "c3", "d2"]);
  });

  it("lesson 2: the queens start on their own colour", () => {
    const game = new Chess();
    expect(game.get("d1")).toEqual({ type: "q", color: "w" });
    expect(game.squareColor("d1")).toBe("light");
    expect(game.squareColor("d8")).toBe("dark");
    expect(game.squareColor("h1")).toBe("light");
    expect(game.squareColor("a1")).toBe("dark");
  });
});
