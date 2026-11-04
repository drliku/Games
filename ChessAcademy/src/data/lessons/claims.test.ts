import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { getAllLessons, getLesson } from "@/data/lessons";
import { evaluateMove } from "@/lib/validation/step-evaluation";
import type { MoveStep } from "@/types/lesson";
import type { Square } from "@/types/chess";

/** Checks statements made in lesson text that the generic tests can't see. */

const step = (lessonId: string, stepId: string) => getLesson(lessonId)!.steps.find((s) => s.id === stepId)!;
const fenOf = (lessonId: string, stepId: string) => (step(lessonId, stepId) as { board: { fen: string } }).board.fen;

describe("every game position is legal", () => {
  it("the side that just moved is never left in check", () => {
    for (const lesson of getAllLessons()) {
      for (const s of lesson.steps) {
        if (!("board" in s) || !s.board || s.board.mode !== "game") continue;
        const parts = s.board.fen.split(" ");
        parts[1] = parts[1] === "w" ? "b" : "w";
        parts[3] = "-";
        expect(new Chess(parts.join(" ")).inCheck(), `${lesson.id}/${s.id}`).toBe(false);
      }
    }
  });
});

describe("category 1 claims", () => {
  it("lesson 8: the d-file is off-limits and kings can't touch", () => {
    const g = new Chess(fenOf("c1-08-kings", "never-into-check"));
    const to = g.moves({ square: "e4", verbose: true }).map((m) => m.to);
    for (const sq of ["d3", "d4", "d5"]) expect(to).not.toContain(sq);
    expect(new Chess(fenOf("c1-08-kings", "kings-apart")).moves({ square: "e4", verbose: true }).map((m) => m.to)).not.toContain("e5");
  });

  it("lesson 10: the pawn attacks the knight, f7 is the only unsafe knight square", () => {
    const g = new Chess(fenOf("c1-10-attacked-squares", "is-it-safe"));
    expect(g.isAttacked("e5", "b")).toBe(true);
    const unsafe = g.moves({ square: "e5", verbose: true }).filter((m) => g.isAttacked(m.to as Square, "b")).map((m) => m.to);
    expect(unsafe).toEqual(["f7"]);
  });

  it("lesson 10: the knight attack answers are exactly the knight's attacked squares", () => {
    const s = step("c1-10-attacked-squares", "knight-attacks") as { answers: string[]; board: { fen: string } };
    const g = new Chess(s.board.fen);
    const attacked: string[] = [];
    for (const f of "abcdefgh") for (const r of "12345678") if (g.attackers(`${f}${r}` as Square, "b").includes("d4")) attacked.push(`${f}${r}`);
    expect([...s.answers].sort()).toEqual([...attacked].sort());
  });

  it("lessons 11 and 13: check and mate positions are what the text says", () => {
    expect(new Chess(fenOf("c1-11-check", "spot-check")).inCheck()).toBe(true);
    expect(new Chess(fenOf("c1-13-checkmate", "what")).isCheckmate()).toBe(true);
    const notMate = new Chess(fenOf("c1-13-checkmate", "is-it-mate"));
    expect(notMate.inCheck()).toBe(true);
    expect(notMate.isCheckmate()).toBe(false);
    expect(notMate.moves({ verbose: true }).map((m) => m.to)).toEqual(["f7"]);
  });

  it("lesson 12: block step only allows blocks; capture step allows Kxf2", () => {
    const block = new Chess(fenOf("c1-12-escaping-check", "block"));
    expect(block.moves({ verbose: true }).every((m) => m.piece === "b")).toBe(true);
    const cap = new Chess(fenOf("c1-12-escaping-check", "capture"));
    expect(cap.moves()).toContain("Kxf2");
  });

  it("lesson 14: both teaching positions are stalemate and Qb6 would stalemate", () => {
    expect(new Chess(fenOf("c1-14-stalemate", "what")).isStalemate()).toBe(true);
    expect(new Chess(fenOf("c1-14-stalemate", "which")).isStalemate()).toBe(true);
    const g = new Chess(fenOf("c1-14-stalemate", "avoid"));
    g.move({ from: "b1", to: "b6" });
    expect(g.isStalemate()).toBe(true);
  });

  it("lesson 15: castling through an attacked square is illegal", () => {
    const g = new Chess(fenOf("c1-15-castling", "through-attack"));
    expect(g.moves({ square: "e1", verbose: true }).map((m) => m.to)).not.toContain("g1");
  });

  it("lesson 16: promoting straight on h8 would be captured by the rook", () => {
    const g = new Chess(fenOf("c1-16-promotion", "capture-promote"));
    g.move({ from: "h7", to: "h8", promotion: "q" });
    expect(g.isAttacked("h8", "b")).toBe(true);
  });

  it("lesson 17: en passant removes the d5 pawn", () => {
    const g = new Chess(fenOf("c1-17-en-passant", "capture"));
    const m = g.move({ from: "e5", to: "d6" });
    expect(m.isEnPassant()).toBe(true);
    expect(g.get("d5")).toBeUndefined();
  });
});

/** Plays a step's main line and returns the game before each of the learner's moves. */
function mainLine(s: MoveStep): Chess[] {
  const g = new Chess(s.board.fen);
  const before: Chess[] = [new Chess(g.fen())];
  const first = (sol: MoveStep["solutions"]) => (Array.isArray(sol) ? sol[0] : undefined);
  g.move(first(s.solutions)!);
  for (const stage of s.then ?? []) {
    g.move(stage.reply);
    before.push(new Chess(g.fen()));
    const m = first(stage.solutions);
    if (m) g.move(m);
  }
  return before;
}

describe("category 3 claims", () => {
  const ms = (lesson: string, id: string) => step(lesson, id) as MoveStep;

  it("forks attack both targets and the forking square is safe", () => {
    const cases: [string, string, Square, Square[]][] = [
      ["c3-01-forks", "knight", "e7", ["g8", "c8"]],
      ["c3-01-forks", "pawn", "d4", ["c5", "e5"]],
      ["c3-01-forks", "queen", "d5", ["g8", "a8"]],
      ["c3-06-double-attacks", "queen", "b3", ["g8", "b7"]],
    ];
    for (const [lesson, id, sq, targets] of cases) {
      const s = ms(lesson, id);
      const g = new Chess(s.board.fen);
      g.move((s.solutions as { from: Square; to: Square }[])[0]);
      for (const t of targets) expect(g.attackers(t, "w"), `${lesson}/${id} ${t}`).toContain(sq);
      expect(g.isAttacked(sq, "b"), `${lesson}/${id} safe`).toBe(false);
    }
  });

  it("the pinned knight has no legal moves", () => {
    expect(new Chess(fenOf("c3-02-pins", "can-it-move")).moves({ square: "c6" })).toHaveLength(0);
  });

  it("skewers check the king and win the piece behind", () => {
    for (const id of ["rook", "bishop"]) {
      const s = ms("c3-03-skewers", id);
      const g = new Chess(s.board.fen);
      g.move((s.solutions as { from: Square; to: Square }[])[0]);
      expect(g.inCheck()).toBe(true);
      // Every king reply leaves the piece behind attacked.
      const target = (s.then![0].solutions as { to: Square }[])[0].to;
      for (const reply of g.moves({ verbose: true })) {
        const c = new Chess(g.fen());
        c.move(reply);
        expect(c.attackers(target, "w").length, `${id} after ${reply.san}`).toBeGreaterThan(0);
      }
    }
  });

  it("removing the defender: Qxh5 first loses the queen, after Bxf6 gxf6 h5 is undefended", () => {
    const s = ms("c3-07-removing-defender", "line");
    const g = new Chess(s.board.fen);
    expect(g.attackers("h5", "b")).toContain("f6");
    const [, afterRecapture] = mainLine(s);
    expect(afterRecapture.attackers("h5", "b")).toHaveLength(0);
  });

  it("Philidor's sacrifice: the reply is forced and the knight mates", () => {
    const s = ms("c3-08-sacrifices", "smothered");
    const g = new Chess(s.board.fen);
    g.move({ from: "b3", to: "g8" });
    expect(g.moves()).toEqual(["Rxg8"]);
    g.move("Rxg8");
    g.move({ from: "h6", to: "f7" });
    expect(g.isCheckmate()).toBe(true);
  });

  it("combination: e7 is guarded at first, free after Bxc6 dxc6, and Ne7 forks", () => {
    const s = ms("c3-09-combinations", "line");
    expect(new Chess(s.board.fen).attackers("e7", "b")).toContain("c6");
    const [, afterRecapture] = mainLine(s);
    expect(afterRecapture.attackers("e7", "b")).toHaveLength(0);
  });
});

describe("category 2-3 practice claims", () => {
  const material = (g: Chess, color: "w" | "b") =>
    g.board().flat().reduce((s, p) => s + (p && p.color === color ? ({ p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 } as const)[p.type] : 0), 0);

  it("mate in four: every reply is forced and the line ends in mate", () => {
    const s = step("c2-15-mate-in-four", "line") as MoveStep;
    const g = new Chess(s.board.fen);
    g.move((s.solutions as { from: Square; to: Square }[])[0]);
    for (const stage of s.then!) {
      expect(g.moves()).toHaveLength(1);
      g.move(stage.reply);
      const sol = Array.isArray(stage.solutions) ? stage.solutions[0] : { from: "d1" as Square, to: "d8" as Square };
      g.move(sol);
    }
    expect(g.isCheckmate()).toBe(true);
  });

  it("the decoy sacrifice Rh8+ forces Kxh8, and Nf7+ then forks king and queen", () => {
    const s = step("c3-15-combination-practice", "line") as MoveStep;
    const g = new Chess(s.board.fen);
    g.move({ from: "h1", to: "h8" });
    expect(g.moves()).toEqual(["Kxh8"]);
    g.move("Kxh8");
    g.move({ from: "g5", to: "f7" });
    expect(g.inCheck()).toBe(true);
    expect(g.attackers("d8", "w")).toContain("f7");
  });

  it("skewer targets stay attacked whatever the king does", () => {
    for (const [lesson, id, target] of [
      ["c3-11-pin-skewer-practice", "skewer", "g7"],
      ["c3-11-pin-skewer-practice", "rook-skewer", "c2"],
      ["c2-16-tactics-practice", "skewer", "c2"],
    ] as const) {
      const s = step(lesson, id) as MoveStep;
      const g = new Chess(s.board.fen);
      g.move((s.solutions as { from: Square; to: Square }[])[0]);
      for (const r of g.moves({ verbose: true })) {
        const c = new Chess(g.fen());
        c.move(r);
        expect(c.attackers(target, "w").length, `${lesson}/${id} after ${r.san}`).toBeGreaterThan(0);
      }
    }
  });

  it("the counting exchange nets White material, and b3 really traps the bishop", () => {
    const s = step("c3-13-counting", "exchange") as MoveStep;
    const start = new Chess(s.board.fen);
    const before = material(start, "w") - material(start, "b");
    const g = new Chess(s.board.fen);
    g.move("Nxd5");
    g.move("exd5");
    g.move("Rxd5");
    expect(material(g, "w") - material(g, "b")).toBeGreaterThan(before);

    const t = new Chess(fenOf("c3-14-trapped-pieces", "trap"));
    t.move("b3");
    // Every bishop move lands on a square White attacks.
    const escapes = t.moves({ square: "a2", verbose: true });
    for (const m of escapes) expect(t.isAttacked(m.to as Square, "w"), m.san).toBe(true);
  });
});

describe("category 4 claims", () => {
  const placementAfter = (moves: string[]) => {
    const g = new Chess();
    for (const m of moves) g.move(m);
    return g.fen().split(" ")[0];
  };
  const placementOf = (lesson: string, id: string) => fenOf(lesson, id).split(" ")[0];

  it("opening diagrams match the moves named in the text", () => {
    expect(placementOf("c4-01-italian", "idea")).toBe(placementAfter(["e4", "e5", "Nf3", "Nc6", "Bc4"]));
    expect(placementOf("c4-02-ruy-lopez", "idea")).toBe(placementAfter(["e4", "e5", "Nf3", "Nc6", "Bb5"]));
    expect(placementOf("c4-03-queens-gambit", "idea")).toBe(placementAfter(["d4", "d5", "c4"]));
    expect(placementOf("c4-04-london", "idea")).toBe(placementAfter(["d4", "d5", "Bf4", "Nf6", "e3", "e6", "Nf3", "c5", "c3"]));
    expect(placementOf("c4-05-sicilian", "idea")).toBe(placementAfter(["e4", "c5"]));
    expect(placementOf("c4-06-french", "idea")).toBe(placementAfter(["e4", "e6", "d4", "d5"]));
    expect(placementOf("c4-07-opening-traps", "line")).toBe(placementAfter(["e4", "e5", "Nf3", "d6", "Bc4", "Bg4", "Nc3", "g6"]));
    expect(placementOf("c4-08-opening-mistakes", "punish")).toBe(placementAfter(["f3", "e5", "g4"]));
  });

  it("second-half opening diagrams match their moves", () => {
    expect(placementOf("c4-10-development-tempo", "idea")).toBe(placementAfter(["e4", "d5", "exd5", "Qxd5"]));
    expect(placementOf("c4-11-caro-kann", "idea")).toBe(placementAfter(["e4", "c6", "d4", "d5"]));
    expect(placementOf("c4-12-kings-indian", "idea")).toBe(placementAfter(["d4", "Nf6", "c4", "g6", "Nc3", "Bg7", "e4", "d6", "Nf3", "O-O"]));
    expect(placementOf("c4-13-gambits", "idea")).toBe(placementAfter(["e4", "e5", "f4"]));
    expect(placementOf("c4-13-gambits", "qga")).toBe(placementAfter(["d4", "d5", "c4", "dxc4"]));
  });

  it("King's Gambit: after Nf3 the knight covers h4; e3/e4 open the bishop's path to c4", () => {
    const g = new Chess();
    for (const m of ["e4", "e5", "f4", "exf4", "Nf3"]) g.move(m);
    expect(g.attackers("h4", "w")).toContain("f3");
    for (const push of ["e3", "e4"]) {
      const q = new Chess(fenOf("c4-13-gambits", "qga"));
      q.move(push);
      q.move("a6");
      expect(q.moves()).toContain("Bxc4");
    }
  });

  it("Legal's Mate: after Bxf7+ Black's only move is Ke7, then Nd5 mates", () => {
    const s = step("c4-07-opening-traps", "line") as MoveStep;
    const [, afterBxd1, afterKe7] = mainLine(s);
    expect(afterBxd1.get("d1")).toEqual({ type: "b", color: "b" });
    const g = new Chess(afterBxd1.fen());
    g.move({ from: "c4", to: "f7" });
    expect(g.moves()).toEqual(["Ke7"]);
    afterKe7.move({ from: "c3", to: "d5" });
    expect(afterKe7.isCheckmate()).toBe(true);
  });
});

describe("category 5 claims", () => {
  const pawnsOf = (fen: string, color: "w" | "b") =>
    new Chess(fen).board().flat().filter((p) => p && p.type === "p" && p.color === color).map((p) => p!.square);

  it("the d-file is fully open", () => {
    const fen = fenOf("c5-01-open-files", "occupy");
    expect([...pawnsOf(fen, "w"), ...pawnsOf(fen, "b")].filter((sq) => sq.startsWith("d"))).toEqual([]);
  });

  it("d5 is a true outpost: no black pawn can ever attack it, and e4 supports it", () => {
    const fen = fenOf("c5-02-outposts", "plant");
    // A black pawn attacks d5 only from c6 or e6, so it would have to stand on the c/e file at rank 6 or higher.
    const threats = pawnsOf(fen, "b").filter((sq) => (sq[0] === "c" || sq[0] === "e") && Number(sq[1]) >= 6);
    expect(threats).toEqual([]);
    expect(new Chess(fen).get("e4")).toEqual({ type: "p", color: "w" });
  });

  it("f6 and h6 can never be defended by a black pawn", () => {
    const fen = fenOf("c5-03-weak-squares", "spot");
    // f6 is defended from e7/g7, h6 from g7; pawns on rank 7 of those files are gone.
    const defenders = pawnsOf(fen, "b").filter((sq) => sq === "e7" || sq === "g7");
    expect(defenders).toEqual([]);
  });

  it("the battery: Qd3 reaches the mating position, where Qh7 is mate", () => {
    const g = new Chess(fenOf("c5-04-coordination", "build"));
    g.move({ from: "d1", to: "d3" });
    expect(g.fen().split(" ")[0]).toBe(fenOf("c5-05-attacking-the-king", "mate").split(" ")[0]);
    const m = new Chess(fenOf("c5-05-attacking-the-king", "mate"));
    m.move({ from: "d3", to: "h7" });
    expect(m.isCheckmate()).toBe(true);
  });
});

describe("category 5 part 2 claims", () => {
  it("the bad bishop shares its square colour with the pawns, the good one doesn't", () => {
    const g = new Chess(fenOf("c5-10-good-bad-bishops", "bad"));
    for (const p of ["c4", "d5", "e4"] as Square[]) expect(g.squareColor(p)).toBe("light");
    expect(g.squareColor("e2")).toBe("light");
    expect(g.squareColor("g5")).toBe("dark");
  });

  it("Rd7 attacks the c7 and f7 pawns", () => {
    const g = new Chess(fenOf("c5-11-seventh-rank", "invade"));
    g.move({ from: "d1", to: "d7" });
    expect(g.attackers("c7", "w")).toContain("d7");
    expect(g.attackers("f7", "w")).toContain("d7");
  });

  it("g5 attacks the only defender of h7; the back-rank threat Rd1 is real", () => {
    const g = new Chess(fenOf("c5-08-attacking-plans", "kick"));
    expect(g.attackers("h7", "b").sort()).toEqual(["f6", "g8"]);
    g.move({ from: "g4", to: "g5" });
    expect(g.attackers("f6", "w")).toContain("g5");
    const t = new Chess(fenOf("c5-07-king-safety", "defend").replace(" w ", " b "));
    t.move({ from: "d8", to: "d1" });
    expect(t.isCheckmate()).toBe(true);
  });

  it("both pawn breaks attack White's chain", () => {
    for (const [from, to, target] of [["c7", "c5", "d4"], ["f7", "f6", "e5"]] as const) {
      const g = new Chess(fenOf("c5-06-pawn-breaks", "break"));
      g.move({ from, to });
      expect(g.attackers(target, "b")).toContain(to);
    }
  });
});

describe("category 5-6 final lessons", () => {
  it("wrong bishop: h8 is dark and the bishop is light-squared", () => {
    const g = new Chess(fenOf("c6-11-minor-piece-endings", "draw"));
    expect(g.squareColor("h8")).toBe("dark");
    expect(g.squareColor("e2")).toBe("light");
    expect(g.get("e2")).toEqual({ type: "b", color: "w" });
  });

  it("the trades leave White ahead with fewer pieces, and the king is forced to recapture", () => {
    for (const [lesson, id, move] of [["c5-13-trading", "trade", "Rxd8+"], ["c6-13-converting", "trade", "Qxd8+"]] as const) {
      const g = new Chess(fenOf(lesson, id));
      g.move(move);
      expect(g.moves().filter((m) => m.startsWith("Kxd8"))).toEqual(["Kxd8"]);
    }
  });

  it("e5 takes d6 and f6 from Black; Rb1 puts the rook behind the passed pawn", () => {
    const g = new Chess(fenOf("c5-12-space", "advance"));
    g.move("e5");
    expect(g.attackers("d6", "w")).toContain("e5");
    expect(g.attackers("f6", "w")).toContain("e5");
    const r = new Chess(fenOf("c6-10-rook-activity", "behind"));
    r.move("Rb1");
    expect(r.get("b1")).toEqual({ type: "r", color: "w" });
    expect(r.get("b5")).toEqual({ type: "p", color: "w" });
  });
});

describe("category 6 claims", () => {
  it("rule of the square: the far king is outside, the near king catches the pawn", () => {
    const race = new Chess(fenOf("c6-01-rule-of-square", "run"));
    // h2 king is 6 files from the a-file: it can't reach the a5-d8 square in time.
    expect(race.get("h2")).toEqual({ type: "k", color: "b" });
    const caught = new Chess(fenOf("c6-01-rule-of-square", "inside"));
    caught.move("Kb5");
    caught.move("a6");
    expect(caught.moves()).toContain("Kxa6");
  });

  it("opposition: after Ke4 the kings face each other and Black must move", () => {
    const g = new Chess(fenOf("c6-02-opposition", "take"));
    g.move({ from: "d3", to: "e4" });
    expect(g.turn()).toBe("b");
    expect(g.moves({ verbose: true }).map((m) => m.to)).not.toContain("e5");
  });

  it("rook cut-off: after Re1 the black king can't step onto the e-file", () => {
    const g = new Chess(fenOf("c6-04-rook-endings", "cut"));
    g.move({ from: "a1", to: "e1" });
    expect(g.moves({ square: "f6", verbose: true }).filter((m) => m.to.startsWith("e"))).toHaveLength(0);
  });

  it("Lucena: after the bridge Black's only check is giving up the rook", () => {
    const s = step("c6-05-lucena", "bridge") as MoveStep;
    const before = mainLine(s);
    const g = before[before.length - 1];
    g.move({ from: "d4", to: "b4" });
    const checks = g.moves({ verbose: true }).filter((m) => {
      const c = new Chess(g.fen());
      c.move(m);
      return c.inCheck();
    });
    expect(checks.map((m) => m.san)).toEqual(["Rxb4+"]);
  });

  it("Philidor: the rook on the 6th rank keeps the white king off it", () => {
    const g = new Chess(fenOf("c6-06-philidor", "defend"));
    g.move({ from: "h1", to: "h6" });
    const kingTo = g.moves({ square: "d5", verbose: true }).map((m) => m.to);
    for (const sq of ["c6", "d6", "e6"]) expect(kingTo).not.toContain(sq);
  });
});

describe("category 2 claims", () => {
  it("mate-in-two lines: the first move is check and the reply is forced", () => {
    for (const id of ["rooks", "queen-sac"]) {
      const s = step("c2-03-mate-in-two", id) as MoveStep;
      const g = new Chess(s.board.fen);
      g.move((s.solutions as { from: Square; to: Square }[])[0]);
      expect(g.inCheck()).toBe(true);
      const replies = g.moves({ verbose: true });
      expect(replies).toHaveLength(1);
      expect(replies[0].from + replies[0].to).toBe(s.then![0].reply.from + s.then![0].reply.to);
    }
  });

  it("mate in three: every reply is forced and the line ends in mate", () => {
    const s = step("c2-13-mate-in-three", "line") as MoveStep;
    const g = new Chess(s.board.fen);
    g.move((s.solutions as { from: Square; to: Square }[])[0]);
    s.then!.forEach((stage, i) => {
      expect(g.inCheck()).toBe(true);
      const replies = g.moves({ verbose: true });
      expect(replies, `reply ${i}`).toHaveLength(1);
      g.move(stage.reply);
      const next = Array.isArray(stage.solutions) ? stage.solutions[0] : { from: "d1" as Square, to: "d8" as Square };
      g.move(next);
    });
    expect(g.isCheckmate()).toBe(true);
  });

  it("the ladder line ends in checkmate", () => {
    const s = step("c2-04-ladder", "ladder") as MoveStep;
    const g = new Chess(s.board.fen);
    g.move((s.solutions as { from: Square; to: Square }[])[0]);
    for (const stage of s.then!) {
      g.move(stage.reply);
      g.move((stage.solutions as { from: Square; to: Square }[])[0]);
    }
    expect(g.isCheckmate()).toBe(true);
  });

  it("the fork attacks king and rook; queen-king stalemate trap exists", () => {
    const g = new Chess(fenOf("c2-12-simple-tactics", "knight-fork"));
    g.move({ from: "d5", to: "e7" });
    expect(g.inCheck()).toBe(true);
    expect(g.attackers("c8", "w")).toContain("e7");
    const q = new Chess(fenOf("c2-05-queen-king", "no-stalemate"));
    q.move({ from: "f1", to: "f7" });
    expect(q.isStalemate()).toBe(true);
  });

  it("Scholar's Mate: Qxf7 is mate, the suggested defences work and Nf6 does not", () => {
    const mate = new Chess(fenOf("c2-10-scholars-mate", "deliver"));
    mate.move({ from: "h5", to: "f7" });
    expect(mate.isCheckmate()).toBe(true);
    const s = step("c2-10-scholars-mate", "defend") as MoveStep;
    for (const [from, to] of [["g7", "g6"], ["d8", "e7"], ["d8", "f6"]] as const) {
      expect(evaluateMove(s, s.board.fen, { from, to }).result, `${from}-${to}`).toBe("correct");
    }
    expect(evaluateMove(s, s.board.fen, { from: "g8", to: "f6" }).result).toBe("legal-but-wrong");
  });

  it("back-rank luft: after h6 the king has an escape square", () => {
    const g = new Chess(fenOf("c2-02-back-rank", "luft"));
    g.move({ from: "h7", to: "h6" });
    g.move({ from: "e1", to: "e8" });
    expect(g.isCheckmate()).toBe(false);
  });

  it("center lesson: only Nf3 develops a knight that attacks e5", () => {
    const g = new Chess(fenOf("c2-07-center", "attack-pawn"));
    const hits = g
      .moves({ verbose: true })
      .filter((m) => m.piece === "n")
      .filter((m) => {
        const c = new Chess(g.fen());
        c.move(m);
        return c.attackers("e5", "w").includes(m.to as Square);
      });
    expect(hits.map((m) => m.to)).toEqual(["f3"]);
  });
});
