import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { getLesson } from "@/data/lessons";
import { bestGains, gainsByMove } from "@/lib/chess/analysis";
import type { MoveStep } from "@/types/lesson";
import type { Square } from "@/types/chess";
import { BAD_BISHOP, IMBALANCE, MINORITY, MINORITY_AFTER, OUTPOST, PROPHYLAXIS } from "./category-8";
import { BACKWARD, DOUBLED, HANGING, HANGING_AFTER, IQP, MAJORITY, MANEUVER } from "./category-8-part2";
import {
  DOUBLED_WHITE,
  EXCHANGE_SAC,
  EXCHANGE_SAC_AFTER,
  IQP_BLACK,
  MAJORITY_BLACK,
  OUTPOST_BLACK,
  PROPHYLAXIS_BLACK,
  TRANSFORM,
} from "./category-8-part3";

/** Checks the positional claims made in the Category 8 lesson text. */

const ms = (lesson: string, id: string) => getLesson(lesson)!.steps.find((s) => s.id === id) as MoveStep;
const play = (fen: string, moves: string[]) => {
  const g = new Chess(fen);
  for (const m of moves) g.move(m);
  return g;
};
const pawns = (fen: string, color: "w" | "b") =>
  new Chess(fen).board().flat().filter((p) => p && p.type === "p" && p.color === color).map((p) => p!.square as string);
/** Squares from which a pawn of `color` could ever attack `sq`: adjacent files, on the far side of the square. */
const canEverBePawnAttacked = (fen: string, sq: Square, color: "w" | "b") => {
  const file = sq.charCodeAt(0);
  const rank = Number(sq[1]);
  return pawns(fen, color).some((p) => Math.abs(p.charCodeAt(0) - file) === 1 && (color === "w" ? Number(p[1]) < rank : Number(p[1]) > rank));
};
const knightTargets = (sq: string) => {
  const f = sq.charCodeAt(0) - 97;
  const r = Number(sq[1]) - 1;
  return [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]
    .map(([df, dr]) => [f + df, r + dr])
    .filter(([x, y]) => x >= 0 && x < 8 && y >= 0 && y < 8)
    .map(([x, y]) => `${String.fromCharCode(97 + x)}${y + 1}`);
};
const material = (fen: string) => {
  const v: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  let s = 0;
  for (const p of new Chess(fen).board().flat()) if (p) s += (p.color === "w" ? 1 : -1) * v[p.type];
  return s;
};
const colourMirror = (fen: string) => {
  const [placement, turn] = fen.split(" ");
  const rows = placement.split("/").reverse().map((r) => r.replace(/[a-zA-Z]/g, (c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())));
  return `${rows.join("/")} ${turn === "w" ? "b" : "w"}`;
};

describe("category 8: prophylaxis and planning", () => {
  it("d4 is supported by e5; c3 is the only pawn move that takes it away, and it covers b4 too", () => {
    const g = new Chess(PROPHYLAXIS);
    expect(g.attackers("d4", "b")).toEqual(expect.arrayContaining(["e5", "c6"]));
    const denying = g
      .moves({ verbose: true })
      .filter((m) => m.piece === "p")
      .filter((m) => {
        const c = new Chess(g.fen());
        c.move(m);
        return c.attackers("d4", "w").some((sq) => c.get(sq as Square)?.type === "p");
      })
      .map((m) => m.san);
    expect(denying).toEqual(["c3"]);
    const after = play(PROPHYLAXIS, ["c3"]);
    expect(after.attackers("b4", "w")).toContain("c3");
  });

  it("waiting allows ...Nd4; then c3 runs into ...Nc2 forking the rooks and Black wins the exchange", () => {
    const g = play(PROPHYLAXIS, ["h3", "Nd4"]);
    expect(g.attackers("c2", "b")).toContain("d4");
    g.move("c3");
    g.move("Nc2");
    expect(g.attackers("a1", "b")).toContain("c2");
    expect(g.attackers("e1", "b")).toContain("c2");
    expect(Math.max(...Object.values(gainsByMove(g.fen(), 3)))).toBeLessThanOrEqual(-2);
  }, 60_000);

  it("Black's mirrored version: ...c6 denies d5, and after Nd5 a late ...c6 allows Nc7 forking the rooks", () => {
    expect(colourMirror(PROPHYLAXIS_BLACK)).toBe(PROPHYLAXIS.split(" ").slice(0, 2).join(" "));
    expect(play(PROPHYLAXIS_BLACK, ["c6"]).attackers("d5", "b")).toContain("c6");
    const g = play(PROPHYLAXIS_BLACK, ["h6", "Nd5", "c6", "Nc7"]);
    expect(g.attackers("a8", "w")).toContain("c7");
    expect(g.attackers("e8", "w")).toContain("c7");
  });

  it("minority attack: b4 is safe, and the demo leaves a backward c6 pawn facing White's rook", () => {
    expect(play(MINORITY, ["b4"]).isAttacked("b4", "b")).toBe(false);
    const demo = getLesson("c8-02-long-term-planning")!.steps.find((s) => s.id === "plan") as { board: { fen: string }; moves: { from: Square; to: Square }[] };
    const g = new Chess(demo.board.fen);
    for (const m of demo.moves) g.move(m);
    expect(g.fen()).toBe(MINORITY_AFTER);
    // c6 could only be defended by a black pawn on b7 or d7.
    expect(pawns(MINORITY_AFTER, "b").filter((p) => p === "b7" || p === "d7")).toEqual([]);
    expect(pawns(MINORITY_AFTER, "w").filter((p) => p.startsWith("c"))).toEqual([]);
    expect(g.attackers("c6", "w")).toContain("c1");
  });
});

describe("category 8: pieces", () => {
  it("imbalances: material is level, no white pawn can ever attack d5, and Bxd5 loses nothing", () => {
    expect(material(IMBALANCE)).toBe(0);
    expect(canEverBePawnAttacked(IMBALANCE, "d5", "w")).toBe(false);
    const best = bestGains(IMBALANCE, 3);
    expect(best.gain).toBe(0);
    expect(best.moves).toContain("f3d5");
  }, 60_000);

  it("bad bishop: its centre pawns share its colour; h3 is the only bishop move outside the chain and hits d7", () => {
    const g = new Chess(BAD_BISHOP);
    for (const sq of ["c4", "d5", "e4", "f3", "f1"] as Square[]) expect(g.squareColor(sq)).toBe("light");
    expect(g.moves({ square: "f1", verbose: true }).map((m) => m.to).sort()).toEqual(["d3", "e2", "g2", "h3"]);
    const after = play(BAD_BISHOP, ["Bh3"]);
    expect(after.attackers("d7", "w")).toContain("h3");
    expect(after.isAttacked("h3", "b")).toBe(false);
    expect(material(BAD_BISHOP)).toBe(0);
  });

  it("outpost: no black pawn can ever attack d5, the bad bishop can't either, and e3 is the only stepping stone", () => {
    const g = new Chess(OUTPOST);
    expect(canEverBePawnAttacked(OUTPOST, "d5", "b")).toBe(false);
    expect(g.attackers("d5", "w").sort()).toEqual(["c4", "e4"]);
    expect(g.squareColor("e7")).toBe("dark");
    expect(g.squareColor("d5")).toBe("light");
    for (const p of ["c5", "d6", "e5"] as Square[]) expect(g.squareColor(p)).toBe("dark");
    expect(knightTargets("f1").filter((sq) => knightTargets(sq).includes("d5"))).toEqual(["e3"]);
    expect(material(OUTPOST)).toBe(0);
  });

  it("Black's mirrored outpost: no white pawn can ever attack d4, and e6 is the only stepping stone", () => {
    expect(colourMirror(OUTPOST_BLACK)).toBe(OUTPOST.split(" ").slice(0, 2).join(" "));
    expect(canEverBePawnAttacked(OUTPOST_BLACK, "d4", "w")).toBe(false);
    expect(knightTargets("f8").filter((sq) => knightTargets(sq).includes("d4"))).toEqual(["e6"]);
  });
});

describe("category 8: pawn structures", () => {
  it("IQP: d4 is isolated and no white pawn can ever attack d5; Black's mirrored IQP likewise on d4", () => {
    expect(pawns(IQP, "w").filter((p) => p[0] === "c" || p[0] === "e")).toEqual([]);
    expect(canEverBePawnAttacked(IQP, "d5", "w")).toBe(false);
    expect(colourMirror(IQP_BLACK)).toBe(IQP.split(" ").slice(0, 2).join(" "));
    expect(canEverBePawnAttacked(IQP_BLACK, "d4", "b")).toBe(false);
    expect(material(IQP)).toBe(0);
  });

  it("hanging pawns: no white b- or e-pawn; they control b5-e5; d5 leaves an isolated passed pawn attacked by Nb4", () => {
    expect(pawns(HANGING, "w").filter((p) => p[0] === "b" || p[0] === "e")).toEqual([]);
    expect(pawns(HANGING, "b").filter((p) => p[0] === "c" || p[0] === "d")).toEqual([]);
    const g = new Chess(HANGING);
    expect(g.attackers("b5", "w")).toContain("c4");
    expect(g.attackers("d5", "w")).toContain("c4");
    expect(g.attackers("c5", "w")).toContain("d4");
    expect(g.attackers("e5", "w")).toContain("d4");
    const after = play(HANGING, ["d5", "exd5", "cxd5", "Nb4"]);
    expect(after.fen()).toBe(HANGING_AFTER);
    expect(pawns(HANGING_AFTER, "w").filter((p) => p[0] === "c" || p[0] === "e")).toEqual([]);
    expect(pawns(HANGING_AFTER, "b").filter((p) => "cde".includes(p[0]))).toEqual([]);
    expect(after.attackers("d5", "b")).toContain("b4");
    expect(after.attackers("a2", "b")).toContain("b4");
    expect(material(HANGING)).toBe(0);
  });

  it("backward pawn: d6 can't be defended by a pawn, d5 is a hole controlled by White", () => {
    expect(pawns(BACKWARD, "b").filter((p) => p === "c7" || p === "e7")).toEqual([]);
    expect(canEverBePawnAttacked(BACKWARD, "d5", "b")).toBe(false);
    expect(new Chess(BACKWARD).attackers("d5", "w")).toEqual(expect.arrayContaining(["e4", "c3"]));
    expect(new Chess(BACKWARD).attackers("d6", "w")).toContain("d1");
  });

  it("doubled pawns: after Bxc6 only the b-pawn can recapture, leaving doubled c-pawns and an isolated a-pawn", () => {
    for (const [fen, move, sq, color] of [[DOUBLED, "Bxc6", "c6", "b"], [DOUBLED_WHITE, "Bxc3", "c3", "w"]] as const) {
      const g = play(fen, [move]);
      const recaptures = g.moves({ verbose: true }).filter((m) => m.to === sq).map((m) => m.from);
      expect(recaptures).toEqual([color === "b" ? "b7" : "b2"]);
      g.move(color === "b" ? "bxc6" : "bxc3");
      const own = pawns(g.fen(), color);
      expect(own.filter((p) => p[0] === "c")).toHaveLength(2);
      expect(own.filter((p) => p[0] === "b")).toEqual([]);
      expect(gainsByMove(fen, 3)[move === "Bxc6" ? "b5c6" : "b4c3"]).toBe(0);
    }
  }, 60_000);

  it("majorities: 3 v 2 on the queenside, 4 v 3 on the kingside, and the c-pawn is the candidate", () => {
    const q = (fen: string, c: "w" | "b") => pawns(fen, c).filter((p) => "abc".includes(p[0])).length;
    expect([q(MAJORITY, "w"), q(MAJORITY, "b")]).toEqual([3, 2]);
    expect(pawns(MAJORITY, "b").filter((p) => "efgh".includes(p[0]))).toHaveLength(4);
    expect(pawns(MAJORITY, "w").filter((p) => "efgh".includes(p[0]))).toHaveLength(3);
    expect(pawns(MAJORITY, "b").filter((p) => p[0] === "c")).toEqual([]);
    expect(colourMirror(MAJORITY_BLACK)).toBe(MAJORITY.split(" ").slice(0, 2).join(" "));
    expect(material(MAJORITY)).toBe(0);
  });
});

describe("category 8: manoeuvres, sacrifices and transformation", () => {
  it("maneuver: f5 is a permanent hole and c3-e2-g3-f5 is the only safe three-move route", () => {
    const g = new Chess(MANEUVER);
    expect(canEverBePawnAttacked(MANEUVER, "f5", "b")).toBe(false);
    expect(g.attackers("d4", "b")).toEqual(expect.arrayContaining(["c5", "e5"]));
    expect(g.attackers("f4", "b")).toContain("e5");
    expect(material(MANEUVER)).toBe(0);
    // Every shortest path over empty squares not attacked by Black.
    const ok = (sq: string) => !g.get(sq as Square) && !g.isAttacked(sq as Square, "b");
    const paths: string[][] = [];
    const walk = (path: string[]) => {
      const last = path[path.length - 1];
      if (path.length === 4) {
        if (last === "f5") paths.push(path);
        return;
      }
      for (const n of knightTargets(last)) if (ok(n)) walk([...path, n]);
    };
    walk(["c3"]);
    expect(paths).toEqual([["c3", "e2", "g3", "f5"]]);
    for (const sq of knightTargets("c3")) for (const s2 of knightTargets(sq)) expect(knightTargets(s2).includes("f5") && ok(sq) && ok(s2) && sq !== "e2").toBe(false);
    const arrived = play(MANEUVER, ["Ne2", "Kg8", "Ng3", "Kh8", "Nf5"]);
    expect(arrived.attackers("d6", "w")).toContain("f5");
    expect(arrived.attackers("e7", "w")).toContain("f5");
  });

  it("exchange sacrifice: c3 is e4's only defender, and after ...Rxc3 bxc3 Nxe4 both forks are real", () => {
    expect(material(EXCHANGE_SAC)).toBe(0);
    expect(new Chess(EXCHANGE_SAC).attackers("e4", "w")).toEqual(["c3"]);
    const g = play(EXCHANGE_SAC, ["Rxc3"]);
    expect(g.moves({ verbose: true }).filter((m) => m.to === "c3").map((m) => m.from)).toEqual(["b2"]);
    g.move("bxc3");
    g.move("Nxe4");
    expect(g.fen()).toBe(EXCHANGE_SAC_AFTER);
    // Black is down the exchange for a pawn (rook 5 for knight 3 and a pawn).
    expect(material(EXCHANGE_SAC_AFTER)).toBe(1);
    const fork = (move: string, targets: Square[]) => {
      const f = play(EXCHANGE_SAC_AFTER.replace(" w ", " b "), [move]);
      for (const t of targets) expect(f.attackers(t, "b"), `${move} ${t}`).toContain(move.slice(-2).replace("+", ""));
    };
    fork("Nxc3", ["b1", "d1"]);
    fork("Nxf2", ["d1", "h1"]);
    expect(play(EXCHANGE_SAC_AFTER.replace(" w ", " b "), ["Nxc3"]).inCheck()).toBe(true);
    // White's structure: doubled c-pawns and an isolated a-pawn.
    expect(pawns(EXCHANGE_SAC_AFTER, "w").filter((p) => p[0] === "c")).toHaveLength(2);
    expect(pawns(EXCHANGE_SAC_AFTER, "w").filter((p) => p[0] === "b")).toEqual([]);
    // White can't parry both forks: every reply loses at least two more points.
    expect(Math.max(...Object.values(gainsByMove(EXCHANGE_SAC_AFTER, 3)))).toBeLessThanOrEqual(-2);
  }, 120_000);

  it("transformation: d6 is attacked three times (with the rook behind) and defended twice; both captures win a pawn", () => {
    const g = new Chess(TRANSFORM);
    expect(material(TRANSFORM)).toBe(0);
    expect(g.attackers("d6", "w").sort()).toEqual(["d2", "f5"]);
    expect(g.get("d1")).toEqual({ type: "r", color: "w" });
    expect(g.attackers("d6", "b")).toEqual(["d7"]);
    expect(g.get("d8")).toEqual({ type: "r", color: "b" });
    const all = gainsByMove(TRANSFORM, 4);
    const accepted = (ms("c8-12-transforming-advantages", "cash-in").solutions as { from: string; to: string }[]).map((m) => m.from + m.to);
    for (const a of accepted) expect(all[a], a).toBeGreaterThanOrEqual(1);
    expect(Math.max(...accepted.map((a) => all[a]))).toBe(bestGains(TRANSFORM, 4).gain);
  }, 120_000);
});
