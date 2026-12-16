import type { Lesson } from "@/types/lesson";

const CATEGORY_ID = "master-challenge";
const base = { categoryId: CATEGORY_ID, difficulty: "Master Curriculum" as const, xpReward: 10 };

/* Botvinnik vs Capablanca, AVRO tournament 1938. Positions are checked against a replay of the game. */
export const AVRO_MOVE_30 = "8/p3q1kp/1p2Pnp1/3pQ3/2pP4/1nP3N1/1B4PP/6K1 w - - 5 30";
export const AVRO_MOVE_32 = "8/p5kp/1p2Pn2/3pQ2p/2pP4/qnP5/6PP/6K1 w - - 0 32";

/* Kasparov vs Topalov, Wijk aan Zee 1999. */
export const KASPAROV_MOVE_24 = "b2r3r/k4p1p/p2q1np1/NppP4/3p1Q2/P4PPB/1PP4P/1K1RR3 w - - 1 24";
export const KASPAROV_MOVE_28 = "b2r3r/4Rp1p/p2q1np1/1p1P4/kP1Q4/P4PPB/2P4P/1K6 w - - 1 28";
export const KASPAROV_MOVE_34 = "3r3r/1R3p1p/Q5p1/1p6/2q5/2k2PPB/7P/1K6 w - - 0 34";

/* Lasker Trap (Albin Countergambit) and the Marshall Attack. */
export const LASKER_TRAP = "rnbqk1nr/ppp2ppp/8/4P3/1BP5/8/PP2KpPP/RN1Q1BNR b kq - 1 7";
const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

/* Short vs Timman, Tilburg 1991. */
export const SHORT_MOVE_31 = "4rrk1/1bpR1p2/1pq1pQp1/p3P2p/P1PR3P/5N2/2P2PP1/6K1 w - - 0 31";
export const SHORT_MOVE_34 = "2b1rrk1/2pR1p2/1pq1pQp1/p3P1Kp/P1PR3P/5N2/2P2PP1/8 b - - 7 34";
/** The final position with Black to move: what if Black had played 34...Bb7? */
export const SHORT_WHAT_IF = "4rrk1/1bpR1p2/1pq1pQp1/p3P1Kp/P1PR3P/5N2/2P2PP1/8 w - - 8 35";

/* ------------------------------------------------------------------ */
/* 10.5 — Botvinnik's Bishop Sacrifice                                 */
/* ------------------------------------------------------------------ */

const botvinnik: Lesson = {
  ...base,
  id: "c10-05-botvinnik-capablanca",
  title: "Botvinnik's Bishop Sacrifice",
  description: "A future world champion beats a former one with a deflection.",
  objective: "Understand how a sacrifice frees a passed pawn, and win back the material.",
  estimatedMinutes: 8,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "AVRO, 1938",
      body: [
        "Mikhail Botvinnik, White, played José Raúl Capablanca at the famous AVRO tournament in the Netherlands. Botvinnik later became world champion; Capablanca had already been one.",
        "White's pawn on e6 is passed and wants to run. Black's queen on e7 blocks it.",
      ],
      board: { fen: AVRO_MOVE_30, mode: "game", highlights: [{ squares: ["e6"], tone: "focus" }, { squares: ["e7"], tone: "capture" }] },
    },
    {
      type: "quiz",
      id: "ba3",
      title: "The bishop offer",
      body: ["Botvinnik played 30.Ba3!!. The bishop attacks Black's queen along the a3-e7 diagonal."],
      board: { fen: AVRO_MOVE_30, mode: "game", arrows: [{ from: "b2", to: "a3", tone: "gold" }, { from: "a3", to: "e7", tone: "red" }] },
      question: "What is the idea of 30.Ba3?",
      options: [
        { id: "deflect", label: "To pull Black's queen away from e7, where it blocks the passed pawn" },
        { id: "trade", label: "To trade bishops" },
        { id: "defend", label: "To defend the a-pawn" },
      ],
      correctOptionId: "deflect",
      hints: ["What does Black's queen do on e7?"],
      feedback: {
        correct: "Right. If the queen takes the bishop, it leaves the blockade, and the e-pawn can run.",
        incorrect: "The point is deflection: the queen is the only thing holding back the e-pawn.",
      },
    },
    {
      type: "demo",
      id: "sac",
      title: "Capablanca takes",
      body: ["Black takes the bishop. Botvinnik follows up with a knight sacrifice that pulls the g6 pawn away from the king."],
      board: { fen: AVRO_MOVE_30, mode: "game" },
      moves: [
        { from: "b2", to: "a3" },
        { from: "e7", to: "a3" },
        { from: "g3", to: "h5" },
        { from: "g6", to: "h5" },
      ],
      caption: "30.Ba3 Qxa3 31.Nh5+ gxh5",
    },
    {
      type: "move",
      id: "win-back",
      title: "Win back the material",
      body: ["White to move. You've given a bishop and a knight. Now win a piece back with checks."],
      prompt: "Check the king, then take the knight on f6.",
      board: { fen: AVRO_MOVE_32, mode: "game", highlights: [{ squares: ["f6"], tone: "focus" }] },
      solutions: [{ from: "e5", to: "g5" }],
      then: [{ reply: { from: "g7", to: "f8" }, solutions: [{ from: "g5", to: "f6" }], prompt: "The king went to f8. Take the knight with check." }],
      showLegalMoves: true,
      hints: ["With the g-pawn gone, the queen can check on g5.", "After the king moves, the knight on f6 is loose."],
      legalButWrong: "That doesn't win the material back. Check on the g-file first.",
      feedback: { correct: "32.Qg5+ Kf8 33.Qxf6+. The knight falls, and the e-pawn is ready to run.", incorrect: "Check on g5." },
    },
    {
      type: "demo",
      id: "finish",
      title: "The pawn decides",
      body: ["The pawn reaches e7. Black tries a long series of checks, but Botvinnik's king walks up the board. After 41.Kh5, Capablanca resigned."],
      board: { fen: AVRO_MOVE_32, mode: "game" },
      moves: [
        { from: "e5", to: "g5" }, { from: "g7", to: "f8" },
        { from: "g5", to: "f6" }, { from: "f8", to: "g8" },
        { from: "e6", to: "e7" }, { from: "a3", to: "c1" },
        { from: "g1", to: "f2" }, { from: "c1", to: "c2" },
        { from: "f2", to: "g3" }, { from: "c2", to: "d3" },
        { from: "g3", to: "h4" }, { from: "d3", to: "e4" },
        { from: "h4", to: "h5" }, { from: "e4", to: "e2" },
        { from: "h5", to: "h4" }, { from: "e2", to: "e4" },
        { from: "g2", to: "g4" }, { from: "e4", to: "e1" },
        { from: "h4", to: "h5" },
      ],
      caption: "32.Qg5+ Kf8 33.Qxf6+ Kg8 34.e7 Qc1+ 35.Kf2 Qc2+ 36.Kg3 Qd3+ 37.Kh4 Qe4+ 38.Kxh5 Qe2+ 39.Kh4 Qe4+ 40.g4 Qe1+ 41.Kh5",
    },
    {
      type: "complete",
      id: "done",
      title: "Deflection in a master game",
      body: ["You've seen one of the most famous combinations of the 1930s."],
      recap: [
        "A blockading piece is a target: deflect it and the pawn runs.",
        "Sacrifices can be followed by checks that win the material back.",
        "A passed pawn on the seventh rank ties down the whole enemy army.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 10.6 — Kasparov's Rook Sacrifice                                    */
/* ------------------------------------------------------------------ */

const kasparov: Lesson = {
  ...base,
  id: "c10-06-kasparov-topalov",
  title: "Kasparov's Rook Sacrifice",
  description: "A king hunt across the whole board by a world champion.",
  objective: "Follow Kasparov's king hunt and understand its key ideas.",
  estimatedMinutes: 9,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "Wijk aan Zee, 1999",
      body: [
        "Garry Kasparov, then world champion, had White against Veselin Topalov. Material is level.",
        "Black's king sits on a7, with Black's own pawns in front of it. It looks safe.",
      ],
      board: { fen: KASPAROV_MOVE_24, mode: "game", highlights: [{ squares: ["a7"], tone: "focus" }, { squares: ["d4"], tone: "capture" }] },
    },
    {
      type: "quiz",
      id: "idea",
      title: "Giving a whole rook",
      body: ["Kasparov played 24.Rxd4, offering his rook for a pawn. After 24...cxd4 the c-pawn is gone, and the e-file rook can check on e7."],
      board: { fen: KASPAROV_MOVE_24, mode: "game", arrows: [{ from: "d1", to: "d4", tone: "gold" }] },
      question: "What is the main point of the sacrifice?",
      options: [
        { id: "hunt", label: "To pull Black's king out into the open" },
        { id: "pawn", label: "To win the d4 pawn" },
        { id: "trade", label: "To trade pieces into an endgame" },
      ],
      correctOptionId: "hunt",
      hints: ["Watch where Black's king goes after the checks start."],
      feedback: {
        correct: "Yes. Material matters less than the safety of the king.",
        incorrect: "A rook for a pawn is a bad trade on its own. The point is the attack on the king.",
      },
    },
    {
      type: "demo",
      id: "hunt",
      title: "The king is dragged forward",
      body: ["Watch Black's king. It is chased from a7 all the way to a4, deep in White's half of the board."],
      board: { fen: KASPAROV_MOVE_24, mode: "game" },
      moves: [
        { from: "d1", to: "d4" },
        { from: "c5", to: "d4" },
        { from: "e1", to: "e7" },
        { from: "a7", to: "b6" },
        { from: "f4", to: "d4" },
        { from: "b6", to: "a5" },
        { from: "b2", to: "b4" },
        { from: "a5", to: "a4" },
      ],
      caption: "24.Rxd4 cxd4 25.Re7+ Kb6 26.Qxd4+ Kxa5 27.b4+ Ka4",
    },
    {
      type: "quiz",
      id: "qc3",
      title: "The quiet queen move",
      body: ["Kasparov now played 28.Qc3. Imagine Black did nothing."],
      board: { fen: KASPAROV_MOVE_28, mode: "game", highlights: [{ squares: ["a4"], tone: "focus" }], arrows: [{ from: "d4", to: "c3", tone: "gold" }] },
      question: "What does 28.Qc3 threaten?",
      options: [
        { id: "qb3", label: "Qb3, checkmate" },
        { id: "qxf6", label: "Qxf6, winning a knight" },
        { id: "re1", label: "Nothing, it is a defensive move" },
      ],
      correctOptionId: "qb3",
      hints: ["From c3 the queen can reach b3, next to Black's king. What protects b3?"],
      feedback: {
        correct: "Right. Qb3 would be mate, protected by the c2 pawn. Topalov answered 28...Qxd5, guarding b3.",
        incorrect: "Look at b3. From there the queen checks the king on a4, and the c2 pawn protects it. That would be mate.",
      },
    },
    {
      type: "demo",
      id: "march",
      title: "The king keeps walking",
      body: ["Black defends, and the hunt goes on. Black's king ends up on c3, surrounded by White's pieces."],
      board: { fen: KASPAROV_MOVE_28, mode: "game" },
      moves: [
        { from: "d4", to: "c3" },
        { from: "d6", to: "d5" },
        { from: "e7", to: "a7" },
        { from: "a8", to: "b7" },
        { from: "a7", to: "b7" },
        { from: "d5", to: "c4" },
        { from: "c3", to: "f6" },
        { from: "a4", to: "a3" },
        { from: "f6", to: "a6" },
        { from: "a3", to: "b4" },
        { from: "c2", to: "c3" },
        { from: "b4", to: "c3" },
      ],
      caption: "28.Qc3 Qxd5 29.Ra7 Bb7 30.Rxb7 Qc4 31.Qxf6 Kxa3 32.Qxa6+ Kxb4 33.c3+ Kxc3",
    },
    {
      type: "quiz",
      id: "material",
      title: "Count the material",
      body: ["White has a queen, a rook, a bishop and three pawns. Black has a queen, two rooks and four pawns."],
      board: { fen: KASPAROV_MOVE_34, mode: "game", highlights: [{ squares: ["c3"], tone: "focus" }] },
      question: "Who is ahead in material here?",
      options: [
        { id: "black", label: "Black" },
        { id: "white", label: "White" },
        { id: "equal", label: "It is equal" },
      ],
      correctOptionId: "black",
      hints: ["Count: queen 9, rook 5, bishop 3, pawn 1."],
      feedback: {
        correct: "Right: Black is ahead. But Black's king is in the middle of White's army, and that matters more.",
        incorrect: "Count again: White has 20 points, Black has 23. Black is ahead, yet it's White who is attacking.",
      },
    },
    {
      type: "demo",
      id: "end",
      title: "The finish",
      body: ["Kasparov keeps chasing the king and wins back material with interest. After 44.Qa7, Topalov resigned."],
      board: { fen: KASPAROV_MOVE_34, mode: "game" },
      moves: [
        { from: "a6", to: "a1" },
        { from: "c3", to: "d2" },
        { from: "a1", to: "b2" },
        { from: "d2", to: "d1" },
        { from: "h3", to: "f1" },
        { from: "d8", to: "d2" },
        { from: "b7", to: "d7" },
        { from: "d2", to: "d7" },
        { from: "f1", to: "c4" },
        { from: "b5", to: "c4" },
        { from: "b2", to: "h8" },
        { from: "d7", to: "d3" },
        { from: "h8", to: "a8" },
        { from: "c4", to: "c3" },
        { from: "a8", to: "a4" },
        { from: "d1", to: "e1" },
        { from: "f3", to: "f4" },
        { from: "f7", to: "f5" },
        { from: "b1", to: "c1" },
        { from: "d3", to: "d2" },
        { from: "a4", to: "a7" },
      ],
      caption: "34.Qa1+ Kd2 35.Qb2+ Kd1 36.Bf1 Rd2 37.Rd7 Rxd7 38.Bxc4 bxc4 39.Qxh8 Rd3 40.Qa8 c3 41.Qa4+ Ke1 42.f4 f5 43.Kc1 Rd2 44.Qa7",
    },
    {
      type: "complete",
      id: "done",
      title: "A world champion's attack",
      body: ["You've followed one of the most famous king hunts of modern chess."],
      recap: [
        "A sacrifice can be worth it if it exposes the enemy king.",
        "Quiet moves like 28.Qc3 can carry deadly threats.",
        "A king in the open can matter more than extra material.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 10.7 — Advanced Opening Variations                                  */
/* ------------------------------------------------------------------ */

const openings: Lesson = {
  ...base,
  id: "c10-07-opening-depth",
  title: "Advanced Opening Variations",
  description: "Deep gambits and traps that masters must know.",
  objective: "Understand the Marshall Attack and spring the Lasker Trap.",
  estimatedMinutes: 8,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "Theory runs deep",
      body: [
        "Strong players don't just learn the first few moves. They know the ideas behind lines that go ten or more moves deep.",
        "Here are two famous examples: a gambit that became main-line theory, and a trap that ends with a rare promotion.",
      ],
    },
    {
      type: "demo",
      id: "marshall",
      title: "The Marshall Attack",
      body: [
        "In the Ruy Lopez, Black gives up a pawn on move 8 with 8...d5. Frank Marshall first played it against Capablanca in New York, 1918.",
        "Capablanca won that game, but the gambit survived and is still played at the top level today.",
      ],
      board: { fen: START, mode: "game" },
      moves: [
        { from: "e2", to: "e4" }, { from: "e7", to: "e5" },
        { from: "g1", to: "f3" }, { from: "b8", to: "c6" },
        { from: "f1", to: "b5" }, { from: "a7", to: "a6" },
        { from: "b5", to: "a4" }, { from: "g8", to: "f6" },
        { from: "e1", to: "g1" }, { from: "f8", to: "e7" },
        { from: "f1", to: "e1" }, { from: "b7", to: "b5" },
        { from: "a4", to: "b3" }, { from: "e8", to: "g8" },
        { from: "c2", to: "c3" }, { from: "d7", to: "d5" },
        { from: "e4", to: "d5" }, { from: "f6", to: "d5" },
        { from: "f3", to: "e5" }, { from: "c6", to: "e5" },
        { from: "e1", to: "e5" }, { from: "c7", to: "c6" },
      ],
      caption: "1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O 8.c3 d5 9.exd5 Nxd5 10.Nxe5 Nxe5 11.Rxe5 c6",
    },
    {
      type: "quiz",
      id: "compensation",
      title: "What does Black get?",
      body: ["Black is a pawn down. But White's queenside pieces, the knight on b1 and the bishop on c1, are still at home."],
      board: { fen: "r1bq1rk1/4bppp/p1p5/1p1nR3/8/1BP5/PP1P1PPP/RNBQ2K1 w - - 0 12", mode: "game", highlights: [{ squares: ["b1", "c1"], tone: "focus" }] },
      question: "What does Black get for the pawn in the Marshall Attack?",
      options: [
        { id: "attack", label: "Fast development and attacking chances against White's king" },
        { id: "material", label: "The pawn back by force on the next move" },
        { id: "endgame", label: "A better endgame" },
      ],
      correctOptionId: "attack",
      hints: ["Count developed pieces, and look at where Black's pieces can go: d6, g4, h4."],
      feedback: {
        correct: "Right. Black's pieces swing towards White's king while White's queenside sleeps.",
        incorrect: "A gambit is about time and activity. Black gets quick development and chances against White's king.",
      },
    },
    {
      type: "demo",
      id: "albin",
      title: "The Albin Countergambit",
      body: [
        "Against the Queen's Gambit, Black can answer with 2...e5!?. In this line White grabs a bishop on b4, but the black pawn marching down the board is not finished.",
      ],
      board: { fen: START, mode: "game" },
      moves: [
        { from: "d2", to: "d4" }, { from: "d7", to: "d5" },
        { from: "c2", to: "c4" }, { from: "e7", to: "e5" },
        { from: "d4", to: "e5" }, { from: "d5", to: "d4" },
        { from: "e2", to: "e3" }, { from: "f8", to: "b4" },
        { from: "c1", to: "d2" }, { from: "d4", to: "e3" },
        { from: "d2", to: "b4" }, { from: "e3", to: "f2" },
        { from: "e1", to: "e2" },
      ],
      caption: "1.d4 d5 2.c4 e5 3.dxe5 d4 4.e3 Bb4+ 5.Bd2 dxe3 6.Bxb4 exf2+ 7.Ke2",
    },
    {
      type: "move",
      id: "lasker-trap",
      title: "The Lasker Trap",
      body: [
        "Black to move. The pawn on f2 can capture on g1 and promote. A queen there would just be taken by the rook on h1.",
        "When the promotion menu appears, think carefully about which piece to choose.",
      ],
      prompt: "Promote with check.",
      board: { fen: LASKER_TRAP, mode: "game", orientation: "black", highlights: [{ squares: ["f2"], tone: "focus" }, { squares: ["g1"], tone: "target" }] },
      solutions: [{ from: "f2", to: "g1", promotion: "n" }],
      showLegalMoves: true,
      hints: ["Which piece gives check from g1 to the king on e2?", "A knight on g1 attacks e2."],
      legalButWrong: "That lets White off the hook. Promote to a piece that gives check.",
      feedback: {
        correct: "7...fxg1=N+! The knight comes with check, so White never gets time to sort things out. This is the Lasker Trap.",
        incorrect: "Promote to a knight, with check.",
      },
    },
    {
      type: "quiz",
      id: "skewer",
      title: "If White takes the knight",
      body: ["Suppose White answers 8.Rxg1. White's king on e2 and queen on d1 now stand on one diagonal."],
      board: { fen: "rnbqk1nr/ppp2ppp/8/4P3/1BP5/8/PP2K1PP/RN1Q1BR1 b kq - 0 8", mode: "game", highlights: [{ squares: ["e2", "d1"], tone: "focus" }] },
      question: "How does Black punish 8.Rxg1?",
      options: [
        { id: "bg4", label: "8...Bg4+, skewering the king and queen" },
        { id: "qh4", label: "8...Qh4, attacking h2" },
        { id: "nc6", label: "8...Nc6, developing" },
      ],
      correctOptionId: "bg4",
      hints: ["Look at the diagonal g4-f3-e2-d1."],
      feedback: {
        correct: "Yes. The king must move, and the bishop takes the queen on d1.",
        incorrect: "Look at the diagonal from g4 to d1. Bg4+ checks the king, and the queen behind it falls.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Deep theory",
      body: ["You've explored two famous lines deep in opening theory."],
      recap: [
        "Gambits trade material for time and activity.",
        "Know the ideas behind a line, not just the moves.",
        "Always consider underpromotion, especially with check.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 10.8 — Strategic Planning: The King March                           */
/* ------------------------------------------------------------------ */

const kingMarch: Lesson = {
  ...base,
  id: "c10-08-king-march",
  title: "Strategic Planning: The King March",
  description: "When the enemy is tied up, even your king can attack.",
  objective: "Understand how a long-term plan led to a famous king march.",
  estimatedMinutes: 8,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "Tilburg, 1991",
      body: [
        "Nigel Short, White, against Jan Timman. White has traded off Black's dark-squared bishop, and now the dark squares around Black's king are weak.",
        "White's queen sits on f6 and a rook on d7. Black's pieces are passive and can't easily drive them away.",
      ],
      board: { fen: SHORT_MOVE_31, mode: "game", highlights: [{ squares: ["f6", "d7"], tone: "focus" }, { squares: ["g7", "h6", "h8"], tone: "target" }] },
    },
    {
      type: "quiz",
      id: "missing",
      title: "One attacker short",
      body: ["White's queen would love to mate on g7 or h8, but the king guards both squares. Qg7+ or Qh8+ would just lose the queen."],
      board: { fen: SHORT_MOVE_31, mode: "game" },
      question: "What does White need for a mating attack on the dark squares?",
      options: [
        { id: "helper", label: "One more piece that can support the queen on g7 or h8" },
        { id: "pawns", label: "To trade all the pawns" },
        { id: "queen", label: "A second queen" },
      ],
      correctOptionId: "helper",
      hints: ["A queen on g7 needs a defender, or the king just takes it."],
      feedback: {
        correct: "Right. Short found a surprising helper: his own king.",
        incorrect: "The queen can't mate alone. White needs one more piece to support it.",
      },
    },
    {
      type: "demo",
      id: "march",
      title: "The king walks forward",
      body: [
        "Black's pieces are tied to defence. So Short simply marches his king up the board: h2, g3, f4, g5.",
      ],
      board: { fen: SHORT_MOVE_31, mode: "game" },
      moves: [
        { from: "g1", to: "h2" },
        { from: "e8", to: "c8" },
        { from: "h2", to: "g3" },
        { from: "c8", to: "e8" },
        { from: "g3", to: "f4" },
        { from: "b7", to: "c8" },
        { from: "f4", to: "g5" },
      ],
      caption: "31.Kh2 Rc8 32.Kg3 Rce8 33.Kf4 Bc8 34.Kg5. Timman resigned.",
    },
    {
      type: "quiz",
      id: "threat",
      title: "Why Black resigned",
      body: ["White's king stands on g5, next to h6."],
      board: { fen: SHORT_MOVE_34, mode: "game", highlights: [{ squares: ["g5"], tone: "focus" }, { squares: ["h6", "g7"], tone: "target" }] },
      question: "What is White threatening?",
      options: [
        { id: "kh6", label: "Kh6, then Qg7 checkmate" },
        { id: "rxf7", label: "Rxf7, winning a pawn" },
        { id: "kxh5", label: "Kxh5, winning a pawn" },
      ],
      correctOptionId: "kh6",
      hints: ["From h6 the king would protect g7."],
      feedback: {
        correct: "Exactly. With the king on h6 guarding g7, Qg7 is mate.",
        incorrect: "Think bigger: Kh6 brings the king next to g7, and then Qg7 is checkmate.",
      },
    },
    {
      type: "move",
      id: "what-if",
      title: "Finish the plan",
      body: ["Suppose Black had played on with 34...Bb7. White to move. Checkmate in two."],
      prompt: "Bring the king in to support the queen.",
      board: { fen: SHORT_WHAT_IF, mode: "game", highlights: [{ squares: ["g5"], tone: "focus" }] },
      solutions: [{ from: "g5", to: "h6" }],
      then: [{ reply: { from: "c6", to: "f3" }, solutions: { goal: "checkmate" }, prompt: "Black grabbed the knight. Deliver checkmate." }],
      showLegalMoves: true,
      hints: ["Your king wants to stand next to g7.", "Kh6, then Qg7."],
      legalButWrong: "That lets Black off the hook. Bring the king next to g7.",
      feedback: { correct: "Kh6 and Qg7#. The king finished what the plan started.", incorrect: "Use your king." },
    },
    {
      type: "complete",
      id: "done",
      title: "Plans win games",
      body: ["You've seen how a long-term plan can end in a crushing attack."],
      recap: [
        "Weak squares near the king are long-term targets.",
        "Tie down the defender's pieces before you go for the kill.",
        "When the opponent has no threats, even the king can attack.",
      ],
    },
  ],
};

export const CATEGORY_10_PART_2: Lesson[] = [botvinnik, kasparov, openings, kingMarch];
