import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { getLesson } from "@/data/lessons";
import { CATEGORY_9_LESSONS, CATEGORY_9_SLOTS } from "./category-9";
import { bestGains, gainsByMove, materialBalance, matingKeys, shortestMate } from "@/lib/chess/analysis";
import type { DemoStep, LessonStep, MoveStep } from "@/types/lesson";
import type { Square } from "@/types/chess";

/** Checks the chess claims made in the text of Category 9 ("Tournament-Level Chess"). */

const step = (lessonId: string, stepId: string): LessonStep => {
  const s = getLesson(lessonId)?.steps.find((x) => x.id === stepId);
  if (!s) throw new Error(`missing ${lessonId}/${stepId}`);
  return s;
};
const fenOf = (lessonId: string, stepId: string) => (step(lessonId, stepId) as { board: { fen: string } }).board.fen;
const placement = (fen: string) => fen.split(" ").slice(0, 2).join(" ");

/** Replays SAN moves from the start (or a FEN) and returns the FEN after every ply. */
function replay(moves: string, start?: string): string[] {
  const g = new Chess(start);
  const fens = [g.fen()];
  for (const m of moves.trim().split(/\s+/)) {
    g.move(m);
    fens.push(g.fen());
  }
  return fens;
}

/** Plays a demo step and returns the final FEN. */
function afterDemo(lessonId: string, stepId: string): string {
  const d = step(lessonId, stepId) as DemoStep;
  const g = new Chess(d.board.fen);
  for (const m of d.moves) g.move(m);
  return g.fen();
}

/** Can White keep giving check for n more moves against every defence? */
function keepChecking(g: Chess, n: number): boolean {
  if (n === 0) return true;
  for (const m of g.moves({ verbose: true })) {
    g.move(m);
    let ok = false;
    if (g.inCheck()) {
      ok = true;
      for (const r of g.moves({ verbose: true })) {
        g.move(r);
        const sub = keepChecking(g, n - 1);
        g.undo();
        if (!sub) {
          ok = false;
          break;
        }
      }
    }
    g.undo();
    if (ok) return true;
  }
  return false;
}

const checksOf = (g: Chess) =>
  g.moves({ verbose: true }).filter((m) => {
    g.move(m);
    const c = g.inCheck();
    g.undo();
    return c;
  });

const QGD_LINE = "d4 d5 c4 e6 Nc3 Nf6 Bg5";
const ELEPHANT = "d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8 Bb4+ Qd2 Bxd2+ Kxd2 Kxd8";
const RETI = "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Qd3 e5 dxe5 Qa5+ Bd2 Qxe5 O-O-O Nxe4 Qd8+ Kxd8 Bg5+ Kc7 Bd8#";
const IMMORTAL =
  "e4 e5 f4 exf4 Bc4 Qh4+ Kf1 b5 Bxb5 Nf6 Nf3 Qh6 d3 Nh5 Nh4 Qg5 Nf5 c6 g4 Nf6 Rg1 cxb5 h4 Qg6 h5 Qg5 Qf3 Ng8 Bxf4 Qf6 Nc3 Bc5 Nd5 Qxb2 Bd6 Bxg1 e5 Qxa1+ Ke2 Na6 Nxg7+ Kd8 Qf6+ Nxf6 Be7#";
const EVERGREEN =
  "e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O d3 Qb3 Qf6 e5 Qg6 Re1 Nge7 Ba3 b5 Qxb5 Rb8 Qa4 Bb6 Nbd2 Bb7 Ne4 Qf5 Bxd3 Qh5 Nf6+ gxf6 exf6 Rg8 Rad1 Qxf3 Rxe7+ Nxe7 Qxd7+ Kxd7 Bf5+ Ke8 Bd7+ Kf8 Bxe7#";
const CENTURY =
  "Nf3 Nf6 c4 g6 Nc3 Bg7 d4 O-O Bf4 d5 Qb3 dxc4 Qxc4 c6 e4 Nbd7 Rd1 Nb6 Qc5 Bg4 Bg5 Na4 Qa3 Nxc3 bxc3 Nxe4 Bxe7 Qb6 Bc4 Nxc3 Bc5 Rfe8+ Kf1 Be6 Bxb6 Bxc4+ Kg1 Ne2+ Kf1 Nxd4+ Kg1 Ne2+ Kf1 Nc3+ Kg1 axb6 Qb4 Ra4 Qxb6 Nxd1 h3 Rxa2 Kh2 Nxf2 Re1 Rxe1 Qd8+ Bf8 Nxe1 Bd5 Nf3 Ne4 Qb8 b5 h4 h5 Ne5 Kg7 Kg1 Bc5+ Kf1 Ng3+ Ke1 Bb4+ Kd1 Bb3+ Kc1 Ne2+ Kb1 Nc3+ Kc1 Rc2#";
const LASKER =
  "d4 e6 Nf3 f5 Nc3 Nf6 Bg5 Be7 Bxf6 Bxf6 e4 fxe4 Nxe4 b6 Ne5 O-O Bd3 Bb7 Qh5 Qe7 Qxh7+ Kxh7 Nxf6+ Kh6 Neg4+ Kg5 h4+ Kf4 g3+ Kf3 Be2+ Kg2 Rh2+ Kg1 Kd2#";
const RUBINSTEIN =
  "d4 d5 Nf3 e6 e3 c5 c4 Nc6 Nc3 Nf6 dxc5 Bxc5 a3 a6 b4 Bd6 Bb2 O-O Qd2 Qe7 Bd3 dxc4 Bxc4 b5 Bd3 Rd8 Qe2 Bb7 O-O Ne5 Nxe5 Bxe5 f4 Bc7 e4 Rac8 e5 Bb6+ Kh1 Ng4 Be4 Qh4 g3 Rxc3 gxh4 Rd2 Qxd2 Bxe4+ Qg2 Rh3";

describe("category 9 structure", () => {
  it("has 12 playable slots matching the 12 lessons, in order", () => {
    expect(CATEGORY_9_SLOTS).toHaveLength(12);
    expect(CATEGORY_9_SLOTS.every((s) => s.status === "playable")).toBe(true);
    expect(CATEGORY_9_LESSONS.map((l) => l.id)).toEqual(CATEGORY_9_SLOTS.map((s) => s.id));
    for (const l of CATEGORY_9_LESSONS) {
      expect(l.categoryId).toBe("tournament");
      expect(l.difficulty).toBe("Expert+");
      expect(l.id).toMatch(/^c9-\d\d-/);
    }
  });
});

describe("category 9 master games replay legally and match the lesson boards", () => {
  it("the Queen's Gambit and Elephant Trap lines", () => {
    const qgd = replay(QGD_LINE);
    expect(placement(afterDemo("c9-01-tournament-preparation", "line"))).toBe(placement(qgd.at(-1)!));
    expect(placement(fenOf("c9-01-tournament-preparation", "repertoire"))).toBe(placement(qgd.at(-1)!));
    expect(placement(fenOf("c9-02-opening-knowledge", "idea"))).toBe(placement(qgd.at(-1)!));

    const e = replay(ELEPHANT);
    expect(placement(afterDemo("c9-02-opening-knowledge", "setup"))).toBe(placement(e[11]));
    expect(placement(fenOf("c9-02-opening-knowledge", "spring"))).toBe(placement(e[11]));
    expect(placement(fenOf("c9-02-opening-knowledge", "finish"))).toBe(placement(e[13]));
    expect(placement(afterDemo("c9-02-opening-knowledge", "finish"))).toBe(placement(e[18]));
  });

  it("Réti–Tartakower 1910", () => {
    const f = replay(RETI);
    expect(new Chess(f.at(-1)!).isCheckmate()).toBe(true);
    expect(placement(afterDemo("c9-03-deep-calculation", "game"))).toBe(placement(f[16]));
    expect(placement(fenOf("c9-03-deep-calculation", "combo"))).toBe(placement(f[16]));
    expect(placement(fenOf("c9-03-deep-calculation", "branch"))).toBe(placement(f[19]));
  });

  it("the Immortal Game, 1851", () => {
    const f = replay(IMMORTAL);
    expect(new Chess(f.at(-1)!).isCheckmate()).toBe(true);
    expect(placement(fenOf("c9-10-anderssen", "immortal"))).toBe(placement(f[34]));
    expect(placement(afterDemo("c9-10-anderssen", "immortal"))).toBe(placement(f[42]));
    expect(placement(fenOf("c9-10-anderssen", "immortal-finish"))).toBe(placement(f[42]));
  });

  it("the Evergreen Game, 1852", () => {
    const f = replay(EVERGREEN);
    expect(new Chess(f.at(-1)!).isCheckmate()).toBe(true);
    expect(placement(fenOf("c9-10-anderssen", "evergreen"))).toBe(placement(f[38]));
    expect(placement(afterDemo("c9-10-anderssen", "evergreen"))).toBe(placement(f[42]));
    expect(placement(fenOf("c9-10-anderssen", "evergreen-finish"))).toBe(placement(f[42]));
  });

  it("the Game of the Century, 1956", () => {
    const f = replay(CENTURY);
    expect(new Chess(f.at(-1)!).isCheckmate()).toBe(true);
    const L = "c9-11-game-of-the-century";
    expect(placement(afterDemo(L, "opening"))).toBe(placement(f[22]));
    expect(placement(fenOf(L, "middlegame"))).toBe(placement(f[22]));
    expect(placement(afterDemo(L, "middlegame"))).toBe(placement(f[33]));
    expect(placement(fenOf(L, "be6"))).toBe(placement(f[33]));
    expect(placement(fenOf(L, "accept"))).toBe(placement(f[33]));
    expect(placement(afterDemo(L, "accept"))).toBe(placement(f[35]));
    expect(placement(fenOf(L, "windmill"))).toBe(placement(f[35]));
    expect(placement(fenOf(L, "windmill-demo"))).toBe(placement(f[36]));
    expect(placement(afterDemo(L, "windmill-demo"))).toBe(placement(f[46]));
    expect(placement(fenOf(L, "next"))).toBe(placement(f[46]));
    expect(placement(fenOf(L, "final"))).toBe(placement(f[79]));
  });

  it("Lasker–Thomas 1912 and Rotlewi–Rubinstein 1907", () => {
    const l = replay(LASKER);
    expect(new Chess(l.at(-1)!).isCheckmate()).toBe(true);
    const C = "c9-12-tournament-challenge";
    expect(placement(fenOf(C, "king-hunt"))).toBe(placement(l[20]));
    expect(placement(afterDemo(C, "king-hunt"))).toBe(placement(l[34]));
    expect(placement(fenOf(C, "king-hunt-mate"))).toBe(placement(l[34]));

    const r = replay(RUBINSTEIN);
    expect(placement(fenOf(C, "rubinstein"))).toBe(placement(r[43]));
    expect(placement(afterDemo(C, "rubinstein"))).toBe(placement(r[50]));
    expect(placement(fenOf(C, "rubinstein-threat"))).toBe(placement(r[50]));
  });
});

describe("category 9 claims", () => {
  it("Elephant Trap: Nxd5 wins material, Bb4+ is the only good follow-up, Qd2 is forced, and Black ends a piece for a pawn up", () => {
    const spring = step("c9-02-opening-knowledge", "spring") as MoveStep;
    expect(bestGains(spring.board.fen, 4).moves).toEqual(["f6d5"]);
    const g = new Chess(spring.board.fen);
    g.move("Nxd5");
    g.move("Bxd8");
    expect(bestGains(g.fen(), 3).moves).toEqual(["f8b4"]);
    g.move("Bb4+");
    expect(g.moves()).toEqual(["Qd2"]);
    const end = new Chess(replay(ELEPHANT).at(-1)!);
    expect(materialBalance(end)).toBe(-2); // Black: an extra knight (3) against White's extra pawn (1)
  }, 120_000);

  it("Réti: the queen can only be taken by the king, and 10...Ke8 allows Rd8#", () => {
    const g = new Chess(fenOf("c9-03-deep-calculation", "combo"));
    g.move("Qd8+");
    expect(g.moves()).toEqual(["Kxd8"]);
    const b = new Chess(fenOf("c9-03-deep-calculation", "branch"));
    expect(b.moves().sort()).toEqual(["Kc7", "Ke8"]);
    b.move("Ke8");
    b.move("Rd8#");
    expect(b.isCheckmate()).toBe(true);
  });

  it("perpetual check: Qh5+ is White's only check, each check leaves Black one move, and other checks let the king escape", () => {
    const fen = fenOf("c9-04-perpetual-check", "checks");
    const g = new Chess(fen);
    expect(materialBalance(g)).toBeLessThanOrEqual(-5); // White is (at least) a rook down
    expect(shortestMate(fen, 2)).toBeNull();
    expect(checksOf(g).map((m) => m.san)).toEqual(["Qh5+"]);
    const seen: string[] = [];
    for (const [white, black] of [["Qh5+", "Kg8"], ["Qe8+", "Kh7"], ["Qh5+", "Kg8"], ["Qe8+", "Kh7"]]) {
      // Every other check at this point lets the king escape within a few moves.
      for (const m of checksOf(g)) {
        if (m.san === white) continue;
        g.move(m);
        const escapes = g.moves({ verbose: true }).some((r) => {
          g.move(r);
          const stuck = keepChecking(g, 3);
          g.undo();
          return !stuck;
        });
        g.undo();
        expect(escapes, `${m.san} instead of ${white}`).toBe(true);
      }
      g.move(white);
      expect(g.moves()).toEqual([black]);
      g.move(black);
      seen.push(placement(g.fen()));
    }
    // The same positions keep coming back.
    expect(seen[2]).toBe(seen[0]);
    expect(seen[3]).toBe(seen[1]);
    expect(placement(fenOf("c9-04-perpetual-check", "only-move"))).toBe(placement(replay("Qh5+ Kg8 Qe8+", fen).at(-1)!));
  }, 120_000);

  it("stalemate trick: Qb8+ is the only check, every capture stalemates, and every other move allows mate within two", () => {
    const fen = fenOf("c9-05-stalemate-tricks", "sacrifice");
    expect(materialBalance(new Chess(fen))).toBeLessThanOrEqual(-5);
    expect(matingKeys(fen.replace(" w ", " b "), 1).length).toBeGreaterThan(0); // Black threatens mate
    const g = new Chess(fen);
    expect(checksOf(g).map((m) => m.san)).toEqual(["Qb8+"]);
    for (const m of g.moves()) {
      g.move(m);
      if (m === "Qb8+") {
        expect(g.moves().sort()).toEqual(["Kxb8", "Rxb8"]);
        for (const r of g.moves()) {
          g.move(r);
          expect(g.isStalemate(), r).toBe(true);
          g.undo();
        }
      } else {
        const mate = shortestMate(g.fen(), 2);
        expect(mate, m).not.toBeNull();
      }
      g.undo();
    }
    const after = new Chess(fenOf("c9-05-stalemate-tricks", "count"));
    expect(after.isStalemate()).toBe(true);
    expect(placement(after.fen())).toBe(placement(replay("Qb8+ Kxb8", fen).at(-1)!));
  }, 120_000);

  it("counterattack: Black threatens Qxg2#, and White's Qd8+ is the only mate in two", () => {
    const fen = fenOf("c9-06-counterattack", "strike");
    expect(matingKeys(fen.replace(" w ", " b "), 1)).toEqual(["b7g2"]);
    expect(matingKeys(fen, 1)).toEqual([]);
    expect(matingKeys(fen, 2)).toEqual(["d2d8"]);
  }, 60_000);

  it("cross-check: White is a rook up, and after Qd4+ the queens come off by force", () => {
    const fen = fenOf("c9-07-practical-decisions", "ahead");
    const g = new Chess(fen);
    expect(materialBalance(g)).toBe(5);
    expect(g.inCheck()).toBe(true);
    expect(g.moves()).toContain("Qe3");
    g.move("Qd4+");
    for (const r of g.moves({ verbose: true })) {
      g.move(r);
      const bq = g.findPiece({ type: "q", color: "b" })[0];
      if (g.findPiece({ type: "q", color: "w" }).length === 0) {
        expect(g.moves()).toContain("Rxd4");
      } else {
        // White's queen can capture Black's queen.
        expect(g.moves({ verbose: true }).some((m) => m.piece === "q" && m.to === bq), r.san).toBe(true);
      }
      g.undo();
    }
    // Qe3 blocks without check, so Black may decline the trade.
    const q = new Chess(fen);
    q.move("Qe3");
    expect(q.inCheck()).toBe(false);
  });

  it("time management: Re8 is the only mate in one", () => {
    expect(matingKeys(fenOf("c9-08-time-management", "blitz-finish"), 1)).toEqual(["e1e8"]);
  });

  it("breakthrough: b6 is the only winning move, and each sacrifice in the line is the only win", () => {
    const fen = fenOf("c9-09-complex-endgames", "break");
    const first = gainsByMove(fen, 8);
    expect(first["b5b6"]).toBeGreaterThanOrEqual(6);
    for (const [k, v] of Object.entries(first)) if (k !== "b5b6") expect(v, k).toBeLessThanOrEqual(0);

    const g = new Chess(fen);
    g.move("b6");
    g.move("cxb6");
    expect(bestGains(g.fen(), 6).moves).toEqual(["a5a6"]);
    g.move("a6");
    g.move("bxa6");
    expect(bestGains(g.fen(), 5).moves).toEqual(["c5c6"]);

    // The other capture: 1...axb6 2.c6! bxc6 3.a6 also queens.
    const o = new Chess(fen);
    o.move("b6");
    o.move("axb6");
    expect(bestGains(o.fen(), 6).moves).toEqual(["c5c6"]);
    o.move("c6");
    o.move("bxc6");
    expect(bestGains(o.fen(), 4).moves).toEqual(["a5a6"]);
    expect(bestGains(o.fen(), 4).gain).toBeGreaterThanOrEqual(8);
  }, 120_000);

  it("the challenge breakthrough (Black) mirrors the lesson", () => {
    const fen = fenOf("c9-12-tournament-challenge", "race");
    const first = gainsByMove(fen, 8);
    expect(first["b4b3"]).toBeGreaterThanOrEqual(6);
    for (const [k, v] of Object.entries(first)) if (k !== "b4b3") expect(v, k).toBeLessThanOrEqual(0);
    const g = new Chess(fen);
    g.move("b3");
    g.move("cxb3");
    expect(bestGains(g.fen(), 6).moves).toEqual(["a4a3"]);
    g.move("a3");
    g.move("bxa3");
    expect(bestGains(g.fen(), 5).moves).toEqual(["c4c3"]);
  }, 120_000);

  it("Anderssen: Immortal and Evergreen finishes", () => {
    const imm = new Chess(fenOf("c9-10-anderssen", "immortal-finish"));
    expect(imm.findPiece({ type: "r", color: "w" })).toEqual([]);
    imm.move("Qf6+");
    imm.move("Nxf6");
    imm.move("Be7#");
    expect(imm.isCheckmate()).toBe(true);

    // Before 20.Rxe7+, Black threatens Qxg2#.
    expect(matingKeys(fenOf("c9-10-anderssen", "evergreen").replace(" w ", " b "), 1)).toEqual(["f3g2"]);
    const ev = new Chess(fenOf("c9-10-anderssen", "evergreen-finish"));
    ev.move("Bf5+");
    const king = ev.findPiece({ type: "k", color: "b" })[0];
    expect(ev.attackers(king, "w").sort()).toEqual(["d1", "f5"]); // double check
    expect(ev.moves().sort()).toEqual(["Kc6", "Ke8"]);
    ev.move("Kc6");
    ev.move("Bd7#");
    expect(ev.isCheckmate()).toBe(true);
  });

  it("Game of the Century: the Be6 line, the windmill, the knight on c3 and both final mates", () => {
    const L = "c9-11-game-of-the-century";
    const be6 = new Chess(fenOf(L, "be6"));
    expect(be6.attackers("b6", "w")).toContain("c5");
    for (const m of "Be6 Bxe6 Qb5+ Kg1 Ne2+ Kf1 Ng3+ Kg1 Qf1+ Rxf1 Ne2#".split(" ")) be6.move(m);
    expect(be6.isCheckmate()).toBe(true);

    expect(bestGains(fenOf(L, "windmill"), 3).moves).toEqual(["e6c4"]);

    const next = new Chess(fenOf(L, "next"));
    expect(next.attackers("d1", "b")).toEqual(["c3"]);

    const fin = new Chess(fenOf(L, "final"));
    fin.move("Nc3+");
    expect(fin.moves()).toEqual(["Kc1"]);
    fin.move("Kc1");
    expect(matingKeys(fin.fen(), 1).sort()).toEqual(["a2c2", "b4a3"]);
  }, 60_000);

  it("challenge: Kd2# and O-O-O# both finish Lasker's hunt; Rf8+ forces stalemate; Rubinstein threatens Rxh2#", () => {
    const C = "c9-12-tournament-challenge";
    expect(matingKeys(fenOf(C, "king-hunt-mate"), 1).sort()).toEqual(["e1c1", "e1d2"]);

    const fen = fenOf(C, "stalemate");
    expect(matingKeys(fen.replace(" w ", " b "), 1).length).toBeGreaterThan(0);
    const s = new Chess(fen);
    expect(checksOf(s).map((m) => m.san)).toEqual(["Rf8+"]);
    s.move("Rf8+");
    expect(s.moves()).toEqual(["Kxf8"]);
    s.move("Kxf8");
    expect(s.isStalemate()).toBe(true);

    const end = fenOf(C, "rubinstein-threat");
    expect(matingKeys(end.replace(" w ", " b "), 1)).toEqual(["h3h2"]);
    // The queen on g2 is pinned by the bishop on e4: it can only move along that diagonal.
    const r = new Chess(end);
    const queenTargets = r.moves({ square: "g2" as Square, verbose: true }).map((m) => m.to).sort();
    expect(queenTargets).toEqual(["e4", "f3"]);
  });
});
