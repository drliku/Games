import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { getLesson } from "@/data/lessons";
import { bestGains, gainsByMove, hasForcedMate, materialBalance, matingKeys, shortestMate } from "@/lib/chess/analysis";
import type { DemoStep, LessonStep, MoveStep } from "@/types/lesson";
import type { Square } from "@/types/chess";
import { BACK_RANK_RACE, DISCOVERY, PROBLEM, QUIET_QUEEN, QUIET_ROOK, SAAVEDRA, SAAVEDRA_TRAP } from "./category-10";
import {
  AVRO_MOVE_30,
  AVRO_MOVE_32,
  KASPAROV_MOVE_24,
  KASPAROV_MOVE_28,
  KASPAROV_MOVE_34,
  LASKER_TRAP,
  SHORT_MOVE_31,
  SHORT_MOVE_34,
  SHORT_WHAT_IF,
} from "./category-10-part2";
import {
  OCTOPUS_MOVE_17,
  OCTOPUS_MOVE_34,
  OCTOPUS_MOVE_39,
  SOCHI_MOVE_15,
  SOCHI_MOVE_21,
  SOCHI_MOVE_24,
  SOCHI_MOVE_32,
} from "./category-10-part3";
import { EXAM_BACK_RANK, EXAM_INVASION, EXAM_QUIET, LADDER, ROOK_LIFT } from "./category-10-part4";

/** Claims made in the Category 10 lesson text, checked move by move. */

const placement = (fen: string) => fen.split(" ")[0];
const step = (lessonId: string, stepId: string): LessonStep => {
  const s = getLesson(lessonId)?.steps.find((x) => x.id === stepId);
  if (!s) throw new Error(`${lessonId}/${stepId} not found`);
  return s;
};
const san = (moves: string) => moves.replace(/\d+\.(\.\.)?/g, " ").split(/\s+/).filter(Boolean);
const replay = (pgn: string, plies?: number) => {
  const g = new Chess();
  for (const m of san(pgn).slice(0, plies)) g.move(m);
  return g;
};
/** The side to move "passes": used to show what a quiet move threatens. */
const pass = (fen: string) => {
  const parts = fen.split(" ");
  parts[1] = parts[1] === "w" ? "b" : "w";
  parts[3] = "-";
  return parts.join(" ");
};
/** Plays a demo step and returns the final position. */
const playDemo = (s: LessonStep) => {
  const d = s as DemoStep;
  const g = new Chess(d.board.fen);
  for (const m of d.moves) g.move(m);
  return g;
};
const key = (m: { from: string; to: string }) => m.from + m.to;

const AVRO =
  "1.d4 Nf6 2.c4 e6 3.Nc3 Bb4 4.e3 d5 5.a3 Bxc3+ 6.bxc3 c5 7.cxd5 exd5 8.Bd3 O-O 9.Ne2 b6 10.O-O Ba6 11.Bxa6 Nxa6 12.Bb2 Qd7 13.a4 Rfe8 14.Qd3 c4 15.Qc2 Nb8 16.Rae1 Nc6 17.Ng3 Na5 18.f3 Nb3 19.e4 Qxa4 20.e5 Nd7 21.Qf2 g6 22.f4 f5 23.exf6 Nxf6 24.f5 Rxe1 25.Rxe1 Re8 26.Re6 Rxe6 27.fxe6 Kg7 28.Qf4 Qe8 29.Qe5 Qe7 30.Ba3 Qxa3 31.Nh5+ gxh5 32.Qg5+ Kf8 33.Qxf6+ Kg8 34.e7 Qc1+ 35.Kf2 Qc2+ 36.Kg3 Qd3+ 37.Kh4 Qe4+ 38.Kxh5 Qe2+ 39.Kh4 Qe4+ 40.g4 Qe1+ 41.Kh5";
const KASPAROV =
  "1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Be3 Bg7 5.Qd2 c6 6.f3 b5 7.Nge2 Nbd7 8.Bh6 Bxh6 9.Qxh6 Bb7 10.a3 e5 11.O-O-O Qe7 12.Kb1 a6 13.Nc1 O-O-O 14.Nb3 exd4 15.Rxd4 c5 16.Rd1 Nb6 17.g3 Kb8 18.Na5 Ba8 19.Bh3 d5 20.Qf4+ Ka7 21.Rhe1 d4 22.Nd5 Nbxd5 23.exd5 Qd6 24.Rxd4 cxd4 25.Re7+ Kb6 26.Qxd4+ Kxa5 27.b4+ Ka4 28.Qc3 Qxd5 29.Ra7 Bb7 30.Rxb7 Qc4 31.Qxf6 Kxa3 32.Qxa6+ Kxb4 33.c3+ Kxc3 34.Qa1+ Kd2 35.Qb2+ Kd1 36.Bf1 Rd2 37.Rd7 Rxd7 38.Bxc4 bxc4 39.Qxh8 Rd3 40.Qa8 c3 41.Qa4+ Ke1 42.f4 f5 43.Kc1 Rd2 44.Qa7";
const SHORT =
  "1.e4 Nf6 2.e5 Nd5 3.d4 d6 4.Nf3 g6 5.Bc4 Nb6 6.Bb3 Bg7 7.Qe2 Nc6 8.O-O O-O 9.h3 a5 10.a4 dxe5 11.dxe5 Nd4 12.Nxd4 Qxd4 13.Re1 e6 14.Nd2 Nd5 15.Nf3 Qc5 16.Qe4 Qb4 17.Bc4 Nb6 18.b3 Nxc4 19.bxc4 Re8 20.Rd1 Qc5 21.Qh4 b6 22.Be3 Qc6 23.Bh6 Bh8 24.Rd8 Bb7 25.Rad1 Bg7 26.R8d7 Rf8 27.Bxg7 Kxg7 28.R1d4 Rae8 29.Qf6+ Kg8 30.h4 h5 31.Kh2 Rc8 32.Kg3 Rce8 33.Kf4 Bc8 34.Kg5";
const SOCHI =
  "1.d4 Nf6 2.c4 d6 3.Nc3 e5 4.e4 exd4 5.Qxd4 Nc6 6.Qd2 g6 7.b3 Bg7 8.Bb2 O-O 9.Bd3 Ng4 10.Nge2 Qh4 11.Ng3 Nge5 12.O-O f5 13.f3 Bh6 14.Qd1 f4 15.Nge2 g5 16.Nd5 g4 17.g3 fxg3 18.hxg3 Qh3 19.f4 Be6 20.Bc2 Rf7 21.Kf2 Qh2+ 22.Ke3 Bxd5 23.cxd5 Nb4 24.Rh1 Rxf4 25.Rxh2 Rf3+ 26.Kd4 Bg7 27.a4 c5+ 28.dxc6 bxc6 29.Bd3 Nexd3+ 30.Kc4 d5+ 31.exd5 cxd5+ 32.Kb5 Rb8+ 33.Ka5 Nc6+";
const OCTOPUS =
  "1.e4 c5 2.Nf3 e6 3.d4 cxd4 4.Nxd4 Nc6 5.Nb5 d6 6.c4 Nf6 7.N1c3 a6 8.Na3 d5 9.cxd5 exd5 10.exd5 Nb4 11.Be2 Bc5 12.O-O O-O 13.Bf3 Bf5 14.Bg5 Re8 15.Qd2 b5 16.Rad1 Nd3 17.Nab1 h6 18.Bh4 b4 19.Na4 Bd6 20.Bg3 Rc8 21.b3 g5 22.Bxd6 Qxd6 23.g3 Nd7 24.Bg2 Qf6 25.a3 a5 26.axb4 axb4 27.Qa2 Bg6 28.d6 g4 29.Qd2 Kg7 30.f3 Qxd6 31.fxg4 Qd4+ 32.Kh1 Nf6 33.Rf4 Ne4 34.Qxd3 Nf2+ 35.Rxf2 Bxd3 36.Rfd2 Qe3 37.Rxd3 Rc1 38.Nb2 Qf2 39.Nd2 Rxd1+ 40.Nxd1 Re1+";

describe("category 10: famous games replay legally and reach the positions shown", () => {
  it("Botvinnik vs Capablanca", () => {
    replay(AVRO);
    expect(placement(replay(AVRO, 58).fen())).toBe(placement(AVRO_MOVE_30));
    expect(placement(replay(AVRO, 62).fen())).toBe(placement(AVRO_MOVE_32));
    expect(placement(playDemo(step("c10-05-botvinnik-capablanca", "sac")).fen())).toBe(placement(AVRO_MOVE_32));
    expect(placement(playDemo(step("c10-05-botvinnik-capablanca", "finish")).fen())).toBe(placement(replay(AVRO).fen()));
  });

  it("Kasparov vs Topalov", () => {
    const g = replay(KASPAROV);
    expect(placement(replay(KASPAROV, 46).fen())).toBe(placement(KASPAROV_MOVE_24));
    expect(placement(replay(KASPAROV, 54).fen())).toBe(placement(KASPAROV_MOVE_28));
    expect(placement(replay(KASPAROV, 66).fen())).toBe(placement(KASPAROV_MOVE_34));
    expect(placement(playDemo(step("c10-06-kasparov-topalov", "hunt")).fen())).toBe(placement(KASPAROV_MOVE_28));
    expect(placement(playDemo(step("c10-06-kasparov-topalov", "march")).fen())).toBe(placement(KASPAROV_MOVE_34));
    expect(placement(playDemo(step("c10-06-kasparov-topalov", "end")).fen())).toBe(placement(g.fen()));
  });

  it("Short vs Timman", () => {
    expect(placement(replay(SHORT, 60).fen())).toBe(placement(SHORT_MOVE_31));
    expect(placement(replay(SHORT).fen())).toBe(placement(SHORT_MOVE_34));
    expect(placement(playDemo(step("c10-08-king-march", "march")).fen())).toBe(placement(SHORT_MOVE_34));
    const whatIf = new Chess(SHORT_MOVE_34);
    whatIf.move("Bb7");
    expect(whatIf.fen()).toBe(SHORT_WHAT_IF);
  });

  it("Polugaevsky vs Nezhmetdinov", () => {
    replay(SOCHI);
    expect(placement(replay(SOCHI, 28).fen())).toBe(placement(SOCHI_MOVE_15));
    expect(placement(replay(SOCHI, 41).fen())).toBe(placement(SOCHI_MOVE_21));
    expect(placement(replay(SOCHI, 47).fen())).toBe(placement(SOCHI_MOVE_24));
    expect(placement(replay(SOCHI, 63).fen())).toBe(placement(SOCHI_MOVE_32));
    expect(placement(playDemo(step("c10-10-nezhmetdinov-king-hunt", "storm")).fen())).toBe(placement(SOCHI_MOVE_21));
    expect(placement(playDemo(step("c10-10-nezhmetdinov-king-hunt", "chase")).fen())).toBe(placement(SOCHI_MOVE_24));
    expect(placement(playDemo(step("c10-10-nezhmetdinov-king-hunt", "hunt")).fen())).toBe(placement(SOCHI_MOVE_32));
  });

  it("Karpov vs Kasparov, game 16", () => {
    replay(OCTOPUS);
    expect(placement(replay(OCTOPUS, 32).fen())).toBe(placement(OCTOPUS_MOVE_17));
    expect(placement(replay(OCTOPUS, 66).fen())).toBe(placement(OCTOPUS_MOVE_34));
    expect(placement(replay(OCTOPUS, 77).fen())).toBe(placement(OCTOPUS_MOVE_39));
    expect(placement(playDemo(step("c10-11-kasparov-octopus", "break")).fen())).toBe(placement(OCTOPUS_MOVE_39));
  });

  it("the opening demos reach the Marshall main line and the Lasker Trap", () => {
    expect(placement(playDemo(step("c10-07-opening-depth", "marshall")).fen())).toBe(
      placement(replay("1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O 8.c3 d5 9.exd5 Nxd5 10.Nxe5 Nxe5 11.Rxe5 c6").fen()),
    );
    expect(playDemo(step("c10-07-opening-depth", "albin")).fen()).toBe(LASKER_TRAP);
  });
});

describe("category 10: game claims", () => {
  it("Botvinnik: Ba3 hits the blockading queen, and Qg5+ then Qxf6+ is the only way to win material", () => {
    const g = new Chess(AVRO_MOVE_30);
    expect(g.get("e7")).toEqual({ type: "q", color: "b" });
    g.move("Ba3");
    expect(g.attackers("e7", "w")).toContain("a3");
    expect(bestGains(AVRO_MOVE_32, 3)).toEqual({ gain: 3, moves: ["e5g5"] });
    const h = new Chess(AVRO_MOVE_32);
    h.move("Qg5+");
    h.move("Kf8");
    expect(bestGains(h.fen(), 3).moves).toEqual(["g5f6"]);
  }, 60_000);

  it("Kasparov: material was level, Qc3 threatened Qb3 mate, Qxd5 guarded b3, and Black was ahead on move 34", () => {
    expect(materialBalance(new Chess(KASPAROV_MOVE_24))).toBe(0);
    const g = new Chess(KASPAROV_MOVE_28);
    g.move("Qc3");
    const threat = new Chess(pass(g.fen()));
    threat.move("Qb3+");
    expect(threat.isCheckmate()).toBe(true);
    g.move("Qxd5");
    expect(g.attackers("b3", "b")).toContain("d5");
    expect(materialBalance(new Chess(KASPAROV_MOVE_34))).toBe(-3);
    expect(materialBalance(replay(KASPAROV))).toBeGreaterThan(0);
  });

  it("Short vs Timman: the king guards g7 and h8, and Kh6 then Qg7 is the threat", () => {
    const g = new Chess(SHORT_MOVE_31);
    expect(g.attackers("g7", "b")).toEqual(["g8"]);
    expect(g.attackers("h8", "b")).toEqual(["g8"]);
    expect(matingKeys(pass(SHORT_MOVE_34), 2)).toEqual(["g5h6"]);
  });

  it("Lasker Trap: queening is just taken, fxg1=N+ is best, and Rxg1 loses the queen to Bg4+", () => {
    const q = new Chess(LASKER_TRAP);
    q.move({ from: "f2", to: "g1", promotion: "q" });
    expect(q.moves()).toContain("Rxg1");
    const all = gainsByMove(LASKER_TRAP, 4);
    expect(all["f2g1n"]).toBeGreaterThan(all["f2g1q"]);
    const g = new Chess(LASKER_TRAP);
    g.move({ from: "f2", to: "g1", promotion: "n" });
    expect(g.inCheck()).toBe(true);
    g.move("Rxg1");
    g.move("Bg4+");
    for (const reply of g.moves()) {
      const h = new Chess(g.fen());
      h.move(reply);
      expect(h.get("d1")?.type, reply).toBe("q");
      expect(h.moves(), reply).toContain("Bxd1");
    }
  }, 60_000);

  it("Nezhmetdinov: the pieces in the text, the queen is attacked, Rf3+ is check, White is ahead before the finish", () => {
    const p = new Chess(SOCHI_MOVE_15);
    expect(p.get("h4")).toEqual({ type: "q", color: "b" });
    expect(p.get("h6")).toEqual({ type: "b", color: "b" });
    expect(p.get("e5")).toEqual({ type: "n", color: "b" });
    expect(p.get("g1")).toEqual({ type: "k", color: "w" });
    const q = new Chess(SOCHI_MOVE_24);
    expect(q.attackers("h2", "w")).toContain("h1");
    q.move("Rxf4");
    q.move("Rxh2");
    q.move("Rf3+");
    expect(q.inCheck()).toBe(true);
    expect(materialBalance(new Chess(SOCHI_MOVE_32))).toBeGreaterThanOrEqual(5);
    const f = new Chess(SOCHI_MOVE_32);
    f.move("Rb8+");
    expect(f.moves()).toEqual(["Ka5"]);
    f.move("Ka5");
    f.move("Nc6+");
    expect(f.moves()).toEqual(["Ka6"]);
  });

  it("Kasparov's octopus: d3 is guarded by f5 and can never be hit by a pawn; Re2 is a faster mate than the game", () => {
    const g = new Chess(OCTOPUS_MOVE_17);
    expect(g.attackers("d3", "b")).toContain("f5");
    expect(g.get("c2")).toBeUndefined();
    expect(g.get("e2")).toBeUndefined();
    const s34 = new Chess(OCTOPUS_MOVE_34);
    expect(s34.attackers("f2", "b").sort()).toEqual(["d3", "d4", "e4"]);
    expect(matingKeys(OCTOPUS_MOVE_39, 2)).toEqual(["e8e2"]);
    // The game move 39...Rxd1+ is slower: it doesn't mate in two.
    expect(gainsByMove(OCTOPUS_MOVE_39, 0)["c1d1"]).toBeDefined();
    const slow = new Chess(OCTOPUS_MOVE_39);
    slow.move("Rxd1+");
    slow.move("Nxd1");
    expect(shortestMate(slow.fen(), 1)).toBeNull();
    const r = new Chess(OCTOPUS_MOVE_39);
    r.move("Re2");
    expect(matingKeys(pass(r.fen()), 1)).toEqual(["f2g2"]);
    for (const bishopMove of r.moves({ square: "g2" })) {
      const h = new Chess(r.fen());
      h.move(bishopMove);
      expect(matingKeys(h.fen(), 1), bishopMove).toContain("f2h2");
    }
  });
});

describe("category 10: studies", () => {
  it("Saavedra: the walk reaches the trap; checks run out; Rc4+ stalemates a queen but not a rook", () => {
    expect(placement(playDemo(step("c10-04-saavedra", "walk")).fen())).toBe(placement(SAAVEDRA_TRAP));
    const g = new Chess(SAAVEDRA);
    for (const m of san("c7 Rd6+ Kb5 Rd5+ Kb4 Rd4+ Kb3 Rd3+ Kc2")) g.move(m);
    expect(g.moves().filter((m) => m.includes("+")).sort()).toEqual(["Rc3+", "Rd2+"]);
    for (const m of ["Rc3+", "Rd2+"]) {
      const h = new Chess(g.fen());
      h.move(m);
      expect(h.moves().some((x) => x.startsWith("Kx")), m).toBe(true);
    }
    expect(playDemo(step("c10-04-saavedra", "queen-fails")).isStalemate()).toBe(true);
    const q = new Chess(SAAVEDRA_TRAP);
    q.move({ from: "c7", to: "c8", promotion: "q" });
    q.move("Rc4+");
    for (const m of q.moves()) {
      const h = new Chess(q.fen());
      h.move(m);
      expect(h.isStalemate() || h.moves().includes("Rxc8"), m).toBe(true);
    }
    const r = new Chess(SAAVEDRA_TRAP);
    r.move({ from: "c7", to: "c8", promotion: "r" });
    const threat = new Chess(pass(r.fen()));
    expect(shortestMate(threat.fen(), 1)).toBeNull();
    expect(matingKeys(threat.fen(), 2)).toContain("c8a8");
    r.move("Rc4+");
    r.move("Rxc4");
    expect(r.moves()).toEqual(["Ka2"]);
  });

  it("Saavedra: c8=R is the best move, and after Ra4 Kb3 Black loses the rook or is mated", () => {
    const all = gainsByMove(SAAVEDRA_TRAP, 4);
    const best = Math.max(...Object.values(all));
    expect(all["c7c8r"]).toBe(best);
    expect(Object.keys(all).filter((k) => all[k] === best)).toEqual(["c7c8r"]);
    const g = new Chess(SAAVEDRA_TRAP);
    g.move({ from: "c7", to: "c8", promotion: "r" });
    g.move("Ra4");
    const gains = gainsByMove(g.fen(), 3);
    expect(Object.keys(gains).filter((k) => gains[k] === Math.max(...Object.values(gains)))).toEqual(["c2b3"]);
    g.move("Kb3");
    for (const reply of g.moves()) {
      const h = new Chess(g.fen());
      h.move(reply);
      const mates = shortestMate(h.fen(), 1) === 1;
      const winsRook = Math.max(...Object.values(gainsByMove(h.fen(), 0))) >= 5;
      expect(mates || winsRook, reply).toBe(true);
    }
  }, 60_000);
});

describe("category 10: puzzle claims", () => {
  it("the composed problem: Rxc8 is a try, Rd3 covers a3 and b3 and threatens Rg4 mate", () => {
    const t = new Chess(PROBLEM);
    t.move("Rxc8");
    expect(t.moves().sort()).toEqual(["Ka3", "Kb3", "Kb4"]);
    // After Ka3 or Kb3 there is no mate in two more moves, so Rxc8 is not mate in three.
    for (const escape of ["Ka3", "Kb3"]) {
      const h = new Chess(t.fen());
      h.move(escape);
      expect(hasForcedMate(h.fen(), 2), escape).toBe(false);
    }
    const k = new Chess(PROBLEM);
    k.move("Rd3");
    expect(k.moves()).not.toContain("Ka3");
    expect(k.moves()).not.toContain("Kb3");
    expect(k.moves({ square: "c8" })).not.toContain("Nxd6");
    expect(matingKeys(pass(k.fen()), 1)).toEqual(["g8g4"]);
  });

  it("quiet moves create the threats the text describes", () => {
    const rd8 = new Chess(QUIET_QUEEN);
    rd8.move("Rd8+");
    expect(rd8.moves()).toContain("Kg7");
    const qf6 = new Chess(QUIET_QUEEN);
    qf6.move("Qf6");
    expect(matingKeys(pass(qf6.fen()), 1)).toEqual(["d5d8"]);
    const rd7 = new Chess(QUIET_ROOK);
    rd7.move("Rd7");
    expect(matingKeys(pass(rd7.fen()), 2)).toEqual(["b2b8"]);
    const qe8 = new Chess(EXAM_QUIET);
    expect(qe8.attackers("f8", "b")).toEqual(["g8"]);
    qe8.move("Qe8");
    expect(matingKeys(pass(qe8.fen()), 1)).toEqual(["e8f8"]);
    const qg3 = new Chess(EXAM_BACK_RANK);
    expect(qg3.moves().filter((m) => m.includes("+"))).toEqual(["Qxh7+"]);
    qg3.move("Qg3");
    expect(matingKeys(pass(qg3.fen()), 1)).toEqual(["g3g7"]);
  });

  it("forcing lines: side-lines the prompts mention mate at once, and Black's threats are real", () => {
    const d = new Chess(DISCOVERY);
    d.move("Ng6+");
    expect(d.moves().sort()).toEqual(["Kf7", "Qf8"]);
    const qf8 = new Chess(d.fen());
    qf8.move("Qf8");
    expect(shortestMate(qf8.fen(), 1)).toBe(1);

    expect(shortestMate(pass(BACK_RANK_RACE), 2)).toBe(2);
    const r = new Chess(BACK_RANK_RACE);
    r.move("Rc8+");
    expect(r.moves().sort()).toEqual(["Kh7", "Rd8"]);
    const kh7 = new Chess(r.fen());
    kh7.move("Kh7");
    expect(shortestMate(kh7.fen(), 1)).toBe(1);

    expect(matingKeys(pass(LADDER), 1)).toEqual(["c2d1"]);
    expect(matingKeys(pass(ROOK_LIFT), 1)).toEqual(["e2b2"]);
    const lift = new Chess(ROOK_LIFT);
    lift.move("Rg3+");
    const kh8 = new Chess(lift.fen());
    kh8.move("Kh8");
    expect(matingKeys(kh8.fen(), 1)).toEqual(["d6f6"]);
  });

  it("the rook ladder is mate in four with every reply forced, and no mate in three", () => {
    const s = step("c10-09-long-calculation", "ladder") as MoveStep;
    const g = new Chess(s.board.fen);
    g.move((s.solutions as { from: Square; to: Square }[])[0]);
    for (const stage of s.then!) {
      expect(g.moves({ verbose: true }).map(key)).toEqual([key(stage.reply)]);
      g.move(stage.reply);
      const sols = stage.solutions as { from: Square; to: Square }[];
      if (stage === s.then!.at(-1)) expect(matingKeys(g.fen(), 1).sort()).toEqual(sols.map(key).sort());
      g.move(sols[0]);
    }
    expect(g.isCheckmate()).toBe(true);
    expect(hasForcedMate(LADDER, 3)).toBe(false);
  }, 60_000);

  it("the exam invasion is forced: one king move at each step", () => {
    const g = new Chess(EXAM_INVASION);
    g.move("Qxf7+");
    expect(g.moves()).toEqual(["Kh8"]);
    g.move("Kh8");
    g.move("Qf8+");
    expect(g.moves()).toEqual(["Kh7"]);
  });
});
