import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { getLesson } from "@/data/lessons";
import { bestGains, gainsByMove, hasForcedMate, matingKeys } from "@/lib/chess/analysis";
import type { MoveStep } from "@/types/lesson";
import type { Square } from "@/types/chess";

/**
 * Claims made in the Category 6 (part 4) and Category 7 (part 3) lessons.
 * The endgame results themselves (staircase wins, the Réti draw, the wrong-bishop
 * race) were checked with an exhaustive retrograde solver while writing the lessons;
 * these tests pin down the concrete facts the text relies on.
 */

const step = (lessonId: string, stepId: string) => getLesson(lessonId)!.steps.find((s) => s.id === stepId)!;
const fenOf = (lessonId: string, stepId: string) => (step(lessonId, stepId) as { board: { fen: string } }).board.fen;
const play = (fen: string, moves: string[]) => {
  const g = new Chess(fen);
  for (const m of moves) g.move(m);
  return g;
};

describe("queen against pawn", () => {
  it("Qe3+ forces the king in front of its pawn: every other reply loses the pawn for nothing", () => {
    const g = play(fenOf("c6-09-queen-vs-pawn", "staircase"), ["Qe3+"]);
    expect(g.inCheck()).toBe(true);
    const replies = g.moves({ verbose: true });
    expect(replies.map((m) => m.to)).toContain("d1");
    for (const r of replies.filter((m) => m.to !== "d1")) {
      const h = new Chess(g.fen());
      h.move(r);
      // White takes the pawn, and the queen can't be recaptured.
      h.move("Qxd2");
      expect(h.isStalemate()).toBe(false);
      expect(h.moves({ verbose: true }).some((m) => m.captured === "q"), r.san).toBe(false);
    }
  });

  it("the blocked pawn can't move, and the pin really pins", () => {
    const blocked = new Chess(fenOf("c6-09-queen-vs-pawn", "why").replace(" w ", " b "));
    expect(blocked.moves({ square: "d2" })).toEqual([]);
    for (const k of ["Kb7", "Ka7"]) {
      for (const pin of ["Qe2", "Qf2"]) {
        const g = play(fenOf("c6-09-queen-vs-pawn", "staircase"), ["Qe3+", "Kd1", k, "Kc2", pin]);
        expect(g.moves({ square: "d2" })).toEqual([]);
      }
    }
  });

  it("rook-pawn diagram is stalemate and Qxc2 stalemates in the bishop-pawn quiz", () => {
    expect(new Chess(fenOf("c6-09-queen-vs-pawn", "exceptions")).isStalemate()).toBe(true);
    expect(play(fenOf("c6-09-queen-vs-pawn", "stalemate"), ["Qxc2"]).isStalemate()).toBe(true);
  });
});

describe("endgame calculation", () => {
  it("pawn race: White queens first and the new queen guards h1", () => {
    const g = play(fenOf("c6-12-endgame-calculation", "race"), ["a5", "h4", "a6", "h3", "a7", "h2", "a8=Q"]);
    expect(g.fen().split(" ")[0]).toBe(fenOf("c6-12-endgame-calculation", "race-end").split(" ")[0]);
    expect(g.attackers("h1", "w")).toContain("a8");
    g.move("h1=Q");
    expect(g.moves({ verbose: true }).some((m) => m.from === "a8" && m.to === "h1")).toBe(true);
  });

  it("Réti: Black's natural tries fail after Kg7 Kf6", () => {
    const fen = fenOf("c6-12-endgame-calculation", "reti");
    // 1.c7? Kb7 catches the pawn, while the h-pawn is outside White's reach.
    const c7 = play(fen, ["c7", "Kb7"]);
    expect(c7.moves({ verbose: true }).filter((m) => m.from === "c7").every((m) => c7.isAttacked(m.to as Square, "b"))).toBe(true);
    // Main line: ...h3 Ke7 and both sides queen.
    const main = play(fen, ["Kg7", "h4", "Kf6", "h3", "Ke7", "h2", "c7", "Kb7", "Kd7", "h1=Q", "c8=Q+"]);
    expect(main.inCheck()).toBe(true);
    // ...Kb6 Ke5 Kxc6 Kf4: the king is inside the h-pawn's square.
    const side = play(fen, ["Kg7", "h4", "Kf6", "Kb6", "Ke5", "Kxc6", "Kf4", "h3", "Kg3", "h2", "Kxh2"]);
    expect(side.isInsufficientMaterial()).toBe(true);
  });
});

describe("fortresses", () => {
  it("h8 is dark; the first bishop is light-squared and the second dark-squared", () => {
    const g = new Chess();
    expect(g.squareColor("h8")).toBe("dark");
    expect(g.squareColor("e2")).toBe("light");
    expect(g.squareColor("e1")).toBe("dark");
    expect(new Chess(fenOf("c6-14-fortress", "idea")).get("e2")).toEqual({ type: "b", color: "w" });
    expect(new Chess(fenOf("c6-14-fortress", "right-bishop")).get("e1")).toEqual({ type: "b", color: "w" });
  });

  it("after ...Kf6? h6 the pawn takes g7; after ...Kf7 h6 Kg8 the diagram matches", () => {
    const run = fenOf("c6-14-fortress", "run");
    const bad = play(run, ["Kf6", "h6"]);
    expect(bad.isAttacked("g7", "w")).toBe(true);
    const good = play(run, ["Kf7", "h6", "Kg8"]);
    expect(good.fen().split(" ")[0]).toBe(fenOf("c6-14-fortress", "hold").split(" ")[0]);
    // The light-squared bishop can never attack h8.
    expect(good.squareColor("d3")).toBe("light");
  });
});

describe("category 7 part 3 claims", () => {
  it("interference: Bc8 wins at least a rook, nothing else comes close, and Black has no checks", () => {
    const fen = fenOf("c7-11-interference", "interfere");
    expect(bestGains(fen, 4)).toEqual({ gain: 8, moves: ["a6c8"] });
    const after = play(fen, ["Bc8"]);
    expect(after.moves().some((m) => m.includes("+"))).toBe(false);
  }, 60_000);

  it("x-ray: Qxd8+ wins a rook with luft and mates without it", () => {
    const fen = fenOf("c7-12-x-ray", "win");
    expect(bestGains(fen, 3)).toEqual({ gain: 5, moves: ["b6d8"] });
    const mate = fenOf("c7-12-x-ray", "mate");
    expect(matingKeys(mate, 2)).toEqual(["b6d8"]);
  }, 60_000);

  it("desperado: Nxc7 wins the exchange; doing nothing loses the knight", () => {
    const fen = fenOf("c7-13-desperado", "desperado");
    expect(bestGains(fen, 5)).toEqual({ gain: 2, moves: ["a8c7"] });
    expect(gainsByMove(fen, 5)["h2h3"]).toBe(-3);
  }, 60_000);

  it("exam: each exercise has one best move that wins what the feedback says", () => {
    expect(bestGains(fenOf("c7-14-tactics-exam", "promotion"), 5)).toEqual({ gain: 8, moves: ["e3d1"] });
    expect(bestGains(fenOf("c7-14-tactics-exam", "trapped"), 4)).toEqual({ gain: 2, moves: ["h1f2"] });
    expect(bestGains(fenOf("c7-14-tactics-exam", "fork"), 4).moves).toEqual(["d1a4"]);
    expect(gainsByMove(fenOf("c7-14-tactics-exam", "fork"), 4)["d1a4"]).toBeGreaterThanOrEqual(3);
    const xray = fenOf("c7-14-tactics-exam", "back-rank");
    expect(hasForcedMate(xray, 2)).toBe(true);
    // After Qxe1+ the rook recapture is forced.
    expect(play(xray, ["Qxe1+"]).moves()).toEqual(["Rxe1"]);
  }, 120_000);

  it("exam fork: Qa4+ checks and attacks the bishop", () => {
    const step4 = step("c7-14-tactics-exam", "fork") as MoveStep;
    const g = play(step4.board.fen, ["Qa4+"]);
    expect(g.inCheck()).toBe(true);
    expect(g.attackers("h4", "w")).toContain("a4");
  });
});
