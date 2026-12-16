import type { Lesson } from "@/types/lesson";

const CATEGORY_ID = "tournament";
const base = { categoryId: CATEGORY_ID, difficulty: "Expert+" as const, xpReward: 10 };

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const BREAKTHROUGH = "6k1/ppp5/8/PPP5/8/8/8/6K1 w - - 0 1";
const BREAKTHROUGH_BLACK = "6k1/8/8/8/ppp5/8/PPP5/6K1 b - - 0 1";

/** Anderssen–Kieseritzky, London 1851 ("The Immortal Game"), before 18.Bd6. */
const IMMORTAL_18 = "rnb1k1nr/p2p1ppp/8/1pbN1N1P/4PBP1/3P1Q2/PqP5/R4KR1 w kq - 0 18";
/** The Immortal Game before 22.Qf6+. */
const IMMORTAL_22 = "r1bk2nr/p2p1pNp/n2B4/1p1NP2P/6P1/3P1Q2/P1P1K3/q5b1 w - - 1 22";
/** Anderssen–Dufresne, Berlin 1852 ("The Evergreen Game"), before 20.Rxe7+. */
const EVERGREEN_20 = "1r2k1r1/pbppnp1p/1bn2P2/8/Q7/B1PB1q2/P4PPP/3RR1K1 w - - 0 20";
/** The Evergreen Game before 22.Bf5+. */
const EVERGREEN_22 = "1r4r1/pbpknp1p/1b3P2/8/8/B1PB1q2/P4PPP/3R2K1 w - - 0 22";

/** D. Byrne–Fischer, New York 1956 ("The Game of the Century"), after 11...Na4. */
const CENTURY_12 = "r2q1rk1/pp2ppbp/2p2np1/2Q3B1/n2PP1b1/2N2N2/PP3PPP/3RKB1R w K - 7 12";
/** Before 17...Be6. */
const CENTURY_17 = "r3r1k1/pp3pbp/1qp3p1/2B5/2BP2b1/Q1n2N2/P4PPP/3R1K1R b - - 3 17";
/** After 17...Be6 18.Bxb6: the windmill begins. */
const CENTURY_18 = "r3r1k1/pp3pbp/1Bp1b1p1/8/2BP4/Q1n2N2/P4PPP/3R1K1R b - - 0 18";
/** After 18...Bxc4+. */
const CENTURY_19 = "r3r1k1/pp3pbp/1Bp3p1/8/2bP4/Q1n2N2/P4PPP/3R1K1R w - - 0 19";
/** After 23...axb6. */
const CENTURY_24 = "r3r1k1/1p3pbp/1pp3p1/8/2b5/Q1n2N2/P4PPP/3R2KR w - - 0 24";
/** Before 40...Nc3+. */
const CENTURY_40 = "1Q6/5pk1/2p3p1/1p2N2p/1b5P/1b6/r3n1P1/1K6 b - - 13 40";

/** Ed. Lasker–Thomas, London 1912, before 11.Qxh7+. */
const LASKER_11 = "rn3rk1/pbppq1pp/1p2pb2/4N2Q/3PN3/3B4/PPP2PPP/R3K2R w KQ - 6 11";
/** After 17...Kg1. */
const LASKER_18 = "rn3r2/pbppq1p1/1p2pN2/8/3P2NP/6P1/PPP1BP1R/R3K1k1 w Q - 5 18";
const ROOK_STALEMATE = "6k1/6pp/8/8/8/p2q4/P7/K4R2 w - - 0 1";
/** Rotlewi–Rubinstein, Łódź 1907, before 22...Rxc3. */
const RUBINSTEIN_22 = "2rr2k1/1b3ppp/pb2p3/1p2P3/1P2BPnq/P1N3P1/1B2Q2P/R4R1K b - - 0 22";
/** After 25...Rh3. */
const RUBINSTEIN_END = "6k1/5ppp/pb2p3/1p2P3/1P2bPnP/P6r/1B4QP/R4R1K w - - 2 26";

/* ------------------------------------------------------------------ */
/* 9.9 — Complex Endgames: The Breakthrough                            */
/* ------------------------------------------------------------------ */

const breakthrough: Lesson = {
  ...base,
  id: "c9-09-complex-endgames",
  title: "Complex Endgames: The Breakthrough",
  description: "Three pawns against three, and one of them becomes a queen.",
  objective: "Calculate a pawn breakthrough to a new queen.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Three against three",
      body: [
        "White's pawns on a5, b5 and c5 face Black's pawns on a7, b7 and c7. Both kings are far away.",
        "It looks blocked, but White can force a new queen by sacrificing two pawns. This is the breakthrough.",
      ],
      board: { fen: BREAKTHROUGH, mode: "game", highlights: [{ squares: ["a5", "b5", "c5"], tone: "focus" }, { squares: ["g8"], tone: "path" }] },
    },
    {
      type: "move",
      id: "break",
      title: "Break through",
      body: ["White to move. Start with the middle pawn."],
      prompt: "Force a passed pawn.",
      board: { fen: BREAKTHROUGH, mode: "game" },
      solutions: [{ from: "b5", to: "b6" }],
      then: [
        {
          reply: { from: "c7", to: "b6" },
          solutions: [{ from: "a5", to: "a6" }],
          prompt: "Black took with the c-pawn. Sacrifice again.",
          legalButWrong: "That doesn't break through. Attack the b7-pawn with another pawn.",
        },
        {
          reply: { from: "b7", to: "a6" },
          solutions: [{ from: "c5", to: "c6" }],
          prompt: "Black took again. Your c-pawn is free. Run!",
          legalButWrong: "Your c-pawn has a clear road now. Push it.",
        },
      ],
      showLegalMoves: true,
      hints: ["Push b6 first. Whatever Black takes with, push the pawn next to the capture."],
      legalButWrong: "That doesn't break through. Push the middle pawn first.",
      feedback: { correct: "The c-pawn is unstoppable: c7 and c8=Q. Black's king is too far away.", incorrect: "Push the b-pawn." },
    },
    {
      type: "quiz",
      id: "other-capture",
      title: "The other capture",
      body: ["After 1.b6, Black could take with the a-pawn instead: 1...axb6."],
      board: { fen: "6k1/1pp5/1p6/P1P5/8/8/8/6K1 w - - 0 2", mode: "game" },
      question: "How does White break through after 1...axb6?",
      options: [
        { id: "c6", label: "2.c6!, and after 2...bxc6 the a-pawn runs: 3.a6" },
        { id: "axb6", label: "2.axb6, winning a pawn back" },
        { id: "king", label: "Bring the king over first" },
      ],
      correctOptionId: "c6",
      hints: ["It's a mirror image of the line you just played."],
      feedback: {
        correct: "Right. 2.c6 bxc6 3.a6 and the a-pawn promotes. It's the same idea on the other side.",
        incorrect: "Think of the mirror: sacrifice the c-pawn so the a-pawn gets a free road. 2.c6! bxc6 3.a6.",
      },
    },
    {
      type: "quiz",
      id: "kings",
      title: "Why the kings matter",
      body: ["The breakthrough costs two pawns and several moves."],
      question: "When does a pawn breakthrough work?",
      options: [
        { id: "far", label: "When the defending king is too far away to catch the new passed pawn" },
        { id: "always", label: "Always, in any position" },
        { id: "near", label: "Only when the defending king is right next to the pawns" },
      ],
      correctOptionId: "far",
      hints: ["Use the rule of the square on the pawn that gets through."],
      feedback: {
        correct: "Exactly. Count the moves: if the king can't reach the queening square in time, the breakthrough wins.",
        incorrect: "If the king is close, it simply eats the passed pawn. The breakthrough works when the king is too far away.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Breakthrough",
      body: ["You can create a passed pawn from a blocked pawn chain."],
      recap: [
        "Three pawns against three: push the middle pawn first.",
        "Then sacrifice the pawn next to the capture.",
        "The last pawn runs to promotion.",
        "Check the defending king's distance before you start.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 9.10 — Master Games: Anderssen                                      */
/* ------------------------------------------------------------------ */

const anderssen: Lesson = {
  ...base,
  id: "c9-10-anderssen",
  title: "Master Games: Anderssen's Immortal and Evergreen",
  description: "Two of the most famous attacking games ever played.",
  objective: "Replay and finish Anderssen's two masterpieces.",
  estimatedMinutes: 8,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Adolf Anderssen",
      body: [
        "Adolf Anderssen was one of the strongest players of the 1850s. Two of his games are so beautiful they have names: the Immortal Game and the Evergreen Game.",
        "In both, he gave away huge amounts of material to hunt the enemy king. Watch how active pieces matter more than counting points.",
      ],
    },
    {
      type: "demo",
      id: "immortal",
      title: "The Immortal Game, London 1851",
      body: ["Anderssen (White) against Kieseritzky. White has already sacrificed a bishop. Now he gives up both rooks too."],
      board: { fen: IMMORTAL_18, mode: "game" },
      moves: [
        { from: "f4", to: "d6" },
        { from: "c5", to: "g1" },
        { from: "e4", to: "e5" },
        { from: "b2", to: "a1" },
        { from: "f1", to: "e2" },
        { from: "b8", to: "a6" },
        { from: "f5", to: "g7" },
        { from: "e8", to: "d8" },
      ],
      caption: "18.Bd6 Bxg1 19.e5 Qxa1+ 20.Ke2 Na6 21.Nxg7+ Kd8",
    },
    {
      type: "move",
      id: "immortal-finish",
      title: "The immortal finish",
      body: ["White has only a queen, two knights and a bishop left, but Black's king is trapped. Checkmate in two."],
      prompt: "Find Anderssen's final sacrifice.",
      board: { fen: IMMORTAL_22, mode: "game" },
      solutions: [{ from: "f3", to: "f6" }],
      then: [{ reply: { from: "g8", to: "f6" }, solutions: { goal: "checkmate" }, prompt: "The knight took the queen. Mate with a minor piece." }],
      showLegalMoves: true,
      hints: ["Give up the queen with check on f6.", "After Nxf6, the bishop on d6 has a mating square."],
      legalButWrong: "That's legal, but Anderssen found a forced mate: one more sacrifice.",
      feedback: { correct: "22.Qf6+ Nxf6 23.Be7#. With only three minor pieces left, Anderssen delivered mate.", incorrect: "Sacrifice the queen." },
    },
    {
      type: "demo",
      id: "evergreen",
      title: "The Evergreen Game, Berlin 1852",
      body: ["Anderssen (White) against Dufresne. Black threatens mate on g2, so White must act with checks."],
      board: { fen: EVERGREEN_20, mode: "game" },
      moves: [
        { from: "e1", to: "e7" },
        { from: "c6", to: "e7" },
        { from: "a4", to: "d7" },
        { from: "e8", to: "d7" },
      ],
      caption: "20.Rxe7+ Nxe7 21.Qxd7+!! Kxd7",
    },
    {
      type: "move",
      id: "evergreen-finish",
      title: "The evergreen finish",
      body: ["White has given up a rook and the queen. Now a double check starts the end. Checkmate in three."],
      prompt: "Finish Anderssen's combination.",
      board: { fen: EVERGREEN_22, mode: "game" },
      solutions: [{ from: "d3", to: "f5" }],
      then: [
        {
          reply: { from: "d7", to: "e8" },
          solutions: [{ from: "f5", to: "d7" }],
          prompt: "The king went to e8. Check again with the bishop.",
          correct: "Good. Only one square is left for the king.",
        },
        { reply: { from: "e8", to: "f8" }, solutions: { goal: "checkmate" }, prompt: "Now mate with the other bishop." },
      ],
      showLegalMoves: true,
      hints: ["Move the bishop from d3 with check, uncovering the rook on d1 too.", "After ...Ke8, the bishop checks again from d7."],
      legalButWrong: "That's legal, but there's a forced mate. Start with a double check.",
      feedback: { correct: "22.Bf5+ Ke8 23.Bd7+ Kf8 24.Bxe7#. The Evergreen Game, finished exactly as Anderssen played it.", incorrect: "Start with the double check." },
    },
    {
      type: "quiz",
      id: "lesson",
      title: "What these games teach",
      body: ["In both games Anderssen was far behind on material when he delivered mate."],
      question: "What is the main lesson?",
      options: [
        { id: "activity", label: "Active pieces aimed at the king can be worth more than extra material" },
        { id: "material", label: "Material never matters" },
        { id: "luck", label: "Sacrifices always work" },
      ],
      correctOptionId: "activity",
      hints: ["Compare the pieces near each king."],
      feedback: {
        correct: "Right. Anderssen calculated that his active pieces would mate before the extra material mattered.",
        incorrect: "Material does matter, and not every sacrifice works. Here, Anderssen's pieces were far more active, and he calculated the mate.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Anderssen's masterpieces",
      body: ["You have replayed two of the most famous games in chess history."],
      recap: [
        "The Immortal Game ended 22.Qf6+ Nxf6 23.Be7#.",
        "The Evergreen Game ended 22.Bf5+ Ke8 23.Bd7+ Kf8 24.Bxe7#.",
        "Double checks are the most forcing attacking weapon.",
        "Activity can outweigh material, but only if you calculate it.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 9.11 — Master Games: The Game of the Century                        */
/* ------------------------------------------------------------------ */

const century: Lesson = {
  ...base,
  id: "c9-11-game-of-the-century",
  title: "Master Games: The Game of the Century",
  description: "Thirteen-year-old Bobby Fischer's famous queen sacrifice.",
  objective: "Understand Fischer's queen sacrifice and the windmill that followed.",
  estimatedMinutes: 9,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "New York, 1956",
      body: [
        "Donald Byrne, one of America's best players, had White. Black was Bobby Fischer, aged 13.",
        "The game was soon called \"The Game of the Century\". Fischer would later become World Champion.",
      ],
    },
    {
      type: "demo",
      id: "opening",
      title: "The opening",
      body: ["Fischer chooses a Grünfeld-style setup: let White take the centre, then attack it. His knight leaps to a4."],
      board: { fen: START, mode: "game" },
      moves: [
        { from: "g1", to: "f3" },
        { from: "g8", to: "f6" },
        { from: "c2", to: "c4" },
        { from: "g7", to: "g6" },
        { from: "b1", to: "c3" },
        { from: "f8", to: "g7" },
        { from: "d2", to: "d4" },
        { from: "e8", to: "g8" },
        { from: "c1", to: "f4" },
        { from: "d7", to: "d5" },
        { from: "d1", to: "b3" },
        { from: "d5", to: "c4" },
        { from: "b3", to: "c4" },
        { from: "c7", to: "c6" },
        { from: "e2", to: "e4" },
        { from: "b8", to: "d7" },
        { from: "a1", to: "d1" },
        { from: "d7", to: "b6" },
        { from: "c4", to: "c5" },
        { from: "c8", to: "g4" },
        { from: "f4", to: "g5" },
        { from: "b6", to: "a4" },
      ],
      caption: "1.Nf3 Nf6 2.c4 g6 3.Nc3 Bg7 4.d4 O-O 5.Bf4 d5 6.Qb3 dxc4 7.Qxc4 c6 8.e4 Nbd7 9.Rd1 Nb6 10.Qc5 Bg4 11.Bg5 Na4!",
    },
    {
      type: "demo",
      id: "middlegame",
      title: "White's king stays in the centre",
      body: ["Fischer grabs the e4-pawn and opens the e-file. White's king never gets to castle."],
      board: { fen: CENTURY_12, mode: "game" },
      moves: [
        { from: "c5", to: "a3" },
        { from: "a4", to: "c3" },
        { from: "b2", to: "c3" },
        { from: "f6", to: "e4" },
        { from: "g5", to: "e7" },
        { from: "d8", to: "b6" },
        { from: "f1", to: "c4" },
        { from: "e4", to: "c3" },
        { from: "e7", to: "c5" },
        { from: "f8", to: "e8" },
        { from: "e1", to: "f1" },
      ],
      caption: "12.Qa3 Nxc3 13.bxc3 Nxe4 14.Bxe7 Qb6 15.Bc4 Nxc3 16.Bc5 Rfe8+ 17.Kf1",
    },
    {
      type: "quiz",
      id: "be6",
      title: "17...Be6!!",
      body: [
        "Black's queen on b6 is attacked by the bishop on c5. Fischer didn't move it. He played 17...Be6!!, offering the queen.",
        "If 18.Bxe6, Black attacks with 18...Qb5+. One line: 19.Kg1 Ne2+ 20.Kf1 Ng3+ 21.Kg1 Qf1+!! 22.Rxf1 Ne2#, a smothered mate.",
      ],
      board: { fen: CENTURY_17, mode: "game", orientation: "black", highlights: [{ squares: ["b6"], tone: "capture" }, { squares: ["e6"], tone: "target" }, { squares: ["f1"], tone: "focus" }] },
      question: "What is the idea of 17...Be6, attacking the bishop on c4?",
      options: [
        { id: "king", label: "If White takes the queen, Black's pieces hunt White's king with checks" },
        { id: "blunder", label: "Fischer simply missed that his queen was attacked" },
        { id: "trade", label: "To trade queens" },
      ],
      correctOptionId: "king",
      hints: ["White's king is on f1, uncastled, facing the rook on e8."],
      feedback: {
        correct: "Right. Fischer saw that taking the queen would unleash a series of checks against White's king.",
        incorrect: "It was no blunder. White's king is stuck on f1, and Black's pieces are ready to give a series of checks.",
      },
    },
    {
      type: "demo",
      id: "accept",
      title: "Byrne takes the queen",
      body: ["White accepts: 18.Bxb6. Now it's Black's move."],
      board: { fen: CENTURY_17, mode: "game", orientation: "black" },
      moves: [
        { from: "g4", to: "e6" },
        { from: "c5", to: "b6" },
      ],
      caption: "17...Be6!! 18.Bxb6",
    },
    {
      type: "move",
      id: "windmill",
      title: "Start the windmill",
      body: ["You are Fischer. You're a queen down. Start winning material back with check."],
      prompt: "Black to move. Find the strongest move.",
      board: { fen: CENTURY_18, mode: "game", orientation: "black" },
      solutions: [{ from: "e6", to: "c4" }],
      showLegalMoves: true,
      hints: ["Capture with check. The rook on e8 and the bishop work together against White's king."],
      legalButWrong: "That's legal, but Fischer started with a capture that also gives check.",
      feedback: { correct: "18...Bxc4+! Now the knight and bishop take turns giving check and collecting material.", incorrect: "Capture with check." },
    },
    {
      type: "demo",
      id: "windmill-demo",
      title: "The windmill",
      body: ["Watch the knight give discovered checks: each time White's king moves, Black grabs something."],
      board: { fen: CENTURY_19, mode: "game", orientation: "black" },
      moves: [
        { from: "f1", to: "g1" },
        { from: "c3", to: "e2" },
        { from: "g1", to: "f1" },
        { from: "e2", to: "d4" },
        { from: "f1", to: "g1" },
        { from: "d4", to: "e2" },
        { from: "g1", to: "f1" },
        { from: "e2", to: "c3" },
        { from: "f1", to: "g1" },
        { from: "a7", to: "b6" },
      ],
      caption: "19.Kg1 Ne2+ 20.Kf1 Nxd4+ 21.Kg1 Ne2+ 22.Kf1 Nc3+ 23.Kg1 axb6",
    },
    {
      type: "quiz",
      id: "next",
      title: "What's next?",
      body: ["Black has won two bishops and a pawn for the queen. White's rook on h1 is still stuck."],
      board: { fen: CENTURY_24, mode: "game", orientation: "black", highlights: [{ squares: ["c3"], tone: "focus" }] },
      question: "Which white piece is Black's knight on c3 attacking?",
      options: [
        { id: "rook", label: "The rook on d1" },
        { id: "queen", label: "The queen on a3" },
        { id: "knight", label: "The knight on f3" },
      ],
      correctOptionId: "rook",
      hints: ["Trace the knight's L-shaped jumps from c3."],
      feedback: {
        correct: "Right. Fischer later took it (25...Nxd1), and his pieces swarmed White's king.",
        incorrect: "A knight on c3 jumps to d1, b1, a2, a4, b5, d5, e4 and e2. It attacks the rook on d1.",
      },
    },
    {
      type: "move",
      id: "final",
      title: "Fischer's final attack",
      body: ["Many moves later, Black's pieces surround White's king on b1. Checkmate in two."],
      prompt: "Black to move. Finish the Game of the Century.",
      board: { fen: CENTURY_40, mode: "game", orientation: "black" },
      solutions: [{ from: "e2", to: "c3" }],
      then: [{ reply: { from: "b1", to: "c1" }, solutions: { goal: "checkmate" }, prompt: "The king had to go to c1. Checkmate." }],
      showLegalMoves: true,
      hints: ["Knight check from c3 drives the king to c1.", "Then the rook on a2 or the bishop on b4 mates."],
      legalButWrong: "That's legal, but there's a forced mate in two. Start with a knight check.",
      feedback: { correct: "40...Nc3+ 41.Kc1 Rc2#. The Game of the Century is complete.", incorrect: "Start with Nc3+." },
    },
    {
      type: "complete",
      id: "done",
      title: "The Game of the Century",
      body: ["You've replayed Fischer's most famous game."],
      recap: [
        "An uncastled king in the centre is a target.",
        "17...Be6!! offered the queen for a crushing attack.",
        "A windmill of discovered checks collects material.",
        "Many pieces working together can beat a queen.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 9.12 — Tournament Challenge                                         */
/* ------------------------------------------------------------------ */

const challenge: Lesson = {
  ...base,
  id: "c9-12-tournament-challenge",
  title: "Tournament Challenge",
  description: "A mixed test of attack, defence, endgames and judgement.",
  objective: "Show everything you've learned in this category.",
  estimatedMinutes: 10,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "Your tournament",
      body: [
        "Five rounds: a king hunt, a desperate defence, an endgame race, a master game and a clock decision.",
        "Take your time. Check every forcing move before you play.",
      ],
    },
    {
      type: "demo",
      id: "king-hunt",
      title: "Round 1: Edward Lasker's king hunt",
      body: ["London 1912. Lasker sacrifices his queen on h7 and chases Black's king all the way to g1."],
      board: { fen: LASKER_11, mode: "game" },
      moves: [
        { from: "h5", to: "h7" },
        { from: "g8", to: "h7" },
        { from: "e4", to: "f6" },
        { from: "h7", to: "h6" },
        { from: "e5", to: "g4" },
        { from: "h6", to: "g5" },
        { from: "h2", to: "h4" },
        { from: "g5", to: "f4" },
        { from: "g2", to: "g3" },
        { from: "f4", to: "f3" },
        { from: "d3", to: "e2" },
        { from: "f3", to: "g2" },
        { from: "h1", to: "h2" },
        { from: "g2", to: "g1" },
      ],
      caption: "11.Qxh7+!! Kxh7 12.Nxf6+ Kh6 13.Neg4+ Kg5 14.h4+ Kf4 15.g3+ Kf3 16.Be2+ Kg2 17.Rh2+ Kg1",
    },
    {
      type: "move",
      id: "king-hunt-mate",
      title: "Finish the hunt",
      body: ["Black's king has been driven to g1, deep in White's camp."],
      prompt: "White to move. Checkmate in one.",
      board: { fen: LASKER_18, mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Your own king can give the final blow, by uncovering the rook on a1."],
      legalButWrong: "Not mate. The g1-king has no squares; uncover a rook along the first rank.",
      feedback: { correct: "Checkmate! Lasker played 18.Kd2#. Castling, 18.O-O-O#, mates too.", incorrect: "Find the mate." },
    },
    {
      type: "move",
      id: "stalemate",
      title: "Round 2: Save the game",
      body: ["You're a queen for a rook down, and Black threatens mate. Your king on a1 has no moves."],
      prompt: "White to move. Find the drawing resource.",
      board: { fen: ROOK_STALEMATE, mode: "game" },
      solutions: [{ from: "f1", to: "f8" }],
      showLegalMoves: true,
      hints: ["If your rook disappears, can White move at all?", "Give a check that the king must answer by capturing."],
      legalButWrong: "That leaves Black a queen against a rook. Give up your rook so that you have no legal move.",
      feedback: { correct: "Rf8+! Kxf8 is forced, and White is stalemated. A draw!", incorrect: "Sacrifice the rook with check." },
    },
    {
      type: "move",
      id: "race",
      title: "Round 3: Endgame breakthrough",
      body: ["This time you have Black, and it's your move. Both kings are far away."],
      prompt: "Black to move. Break through and make a queen.",
      board: { fen: BREAKTHROUGH_BLACK, mode: "game", orientation: "black" },
      solutions: [{ from: "b4", to: "b3" }],
      then: [
        {
          reply: { from: "c2", to: "b3" },
          solutions: [{ from: "a4", to: "a3" }],
          prompt: "White took with the c-pawn. Keep sacrificing.",
          legalButWrong: "That doesn't break through. Attack the b2-pawn.",
        },
        {
          reply: { from: "b2", to: "a3" },
          solutions: [{ from: "c4", to: "c3" }],
          prompt: "Now your c-pawn has a free road.",
          legalButWrong: "Push the free c-pawn.",
        },
      ],
      showLegalMoves: true,
      hints: ["It's the breakthrough from earlier, seen from Black's side. Start with the middle pawn."],
      legalButWrong: "That doesn't break through. Push the middle pawn.",
      feedback: { correct: "The c-pawn will queen: White's king is too far away.", incorrect: "Push the b-pawn." },
    },
    {
      type: "demo",
      id: "rubinstein",
      title: "Round 4: Rubinstein's Immortal",
      body: ["Rotlewi against Rubinstein, Łódź 1907. Black gives up the queen and both rooks join the attack."],
      board: { fen: RUBINSTEIN_22, mode: "game", orientation: "black" },
      moves: [
        { from: "c8", to: "c3" },
        { from: "g3", to: "h4" },
        { from: "d8", to: "d2" },
        { from: "e2", to: "d2" },
        { from: "b7", to: "e4" },
        { from: "d2", to: "g2" },
        { from: "c3", to: "h3" },
      ],
      caption: "22...Rxc3!! 23.gxh4 Rd2!! 24.Qxd2 Bxe4+ 25.Qg2 Rh3, and White resigned.",
    },
    {
      type: "quiz",
      id: "rubinstein-threat",
      title: "Why White resigned",
      body: ["Black's bishops sweep the long diagonals toward White's king."],
      board: { fen: RUBINSTEIN_END, mode: "game", orientation: "black", highlights: [{ squares: ["h3"], tone: "focus" }, { squares: ["h2"], tone: "capture" }] },
      question: "What does Black threaten?",
      options: [
        { id: "mate", label: "...Rxh2 checkmate" },
        { id: "queen", label: "To win the queen with ...Bxg2+, and nothing more" },
        { id: "nothing", label: "Nothing special" },
      ],
      correctOptionId: "mate",
      hints: ["White's queen on g2 is pinned by the bishop on e4."],
      feedback: {
        correct: "Right. The pinned queen can't guard h2, so ...Rxh2 would be mate. Rotlewi resigned.",
        incorrect: "The queen on g2 is pinned against the king. Black threatens ...Rxh2 checkmate.",
      },
    },
    {
      type: "quiz",
      id: "clock",
      title: "Round 5: The clock",
      body: ["Final round. You need a draw to win the tournament. Your position is equal, and you have two minutes left against your opponent's twenty."],
      question: "What is the practical choice?",
      options: [
        { id: "solid", label: "Play safe, solid moves, and be ready to repeat moves for a draw" },
        { id: "sac", label: "Sacrifice a piece to play for a win" },
        { id: "think", label: "Spend a minute and a half on the next move" },
      ],
      correctOptionId: "solid",
      hints: ["What result do you need, and how much time do you have?"],
      feedback: {
        correct: "Exactly. A draw wins the event, and you're short of time. Keep it safe and simple.",
        incorrect: "You need only a draw and you're short of time. Play solid moves and take a repetition if offered.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Tournament champion",
      body: ["You've finished Tournament-Level Chess."],
      recap: [
        "Calculate forcing lines to the end.",
        "When lost, look for perpetual check and stalemate.",
        "Know your endgame techniques, like the breakthrough.",
        "Learn from the classic master games.",
        "Make practical choices that fit the score and the clock.",
      ],
    },
  ],
};

export const CATEGORY_9_PART_3: Lesson[] = [breakthrough, anderssen, century, challenge];
