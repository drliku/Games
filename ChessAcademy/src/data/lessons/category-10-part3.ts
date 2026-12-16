import type { Lesson } from "@/types/lesson";
import { CALCULATION, FINAL_CHALLENGE } from "./category-10-part4";

const CATEGORY_ID = "master-challenge";
const base = { categoryId: CATEGORY_ID, difficulty: "Master Curriculum" as const, xpReward: 10 };

/* Polugaevsky vs Nezhmetdinov, Sochi 1958. Positions are checked against a replay of the game. */
export const SOCHI_MOVE_15 = "r1b2rk1/ppp4p/2np2pb/4n3/2P1Pp1q/1PNB1PN1/PB4PP/R2Q1RK1 w - - 0 15";
export const SOCHI_MOVE_21 = "r5k1/ppp2r1p/2npb2b/3Nn3/2P1PPp1/1P4Pq/PBB1NK2/R2Q1R2 b - - 4 21";
export const SOCHI_MOVE_24 = "r5k1/ppp2r1p/3p3b/3Pn3/1n2PPp1/1P2K1P1/PBB1N2q/R2Q3R b - - 2 24";
export const SOCHI_MOVE_32 = "r5k1/p5bp/8/1K1p4/Pn4p1/1P1n1rP1/1B2N2R/R2Q4 b - - 1 32";

/* Karpov vs Kasparov, World Championship 1985, game 16. */
export const OCTOPUS_MOVE_17 = "r2qr1k1/5ppp/p4n2/1pbP1bB1/8/N1Nn1B2/PP1Q1PPP/3R1RK1 w - - 2 17";
export const OCTOPUS_MOVE_34 = "2r1r3/5pk1/6bp/8/Np1qnRP1/1P1n2P1/3Q2BP/1N1R3K w - - 5 34";
export const OCTOPUS_MOVE_39 = "4r3/5pk1/7p/8/1p4P1/1P1R2P1/1N1N1qBP/2rR3K b - - 4 39";

/* ------------------------------------------------------------------ */
/* 10.10 — Full-Game Decisions: Nezhmetdinov's King Hunt               */
/* ------------------------------------------------------------------ */

const sochi: Lesson = {
  ...base,
  id: "c10-10-nezhmetdinov-king-hunt",
  title: "Full-Game Decisions: Nezhmetdinov's King Hunt",
  description: "Play Black's decisions in one of the wildest attacking games ever.",
  objective: "Follow a queen sacrifice and a king hunt, then finish it yourself.",
  estimatedMinutes: 10,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "Sochi, 1958",
      body: [
        "Lev Polugaevsky, White, later one of the world's best players, faced Rashid Nezhmetdinov, a famous attacking player. You'll play Black's side.",
        "You'll follow the game from move 15 and stop at each turning point.",
      ],
      board: { fen: SOCHI_MOVE_15, mode: "game", orientation: "black", highlights: [{ squares: ["h4", "h6", "e5"], tone: "focus" }] },
    },
    {
      type: "quiz",
      id: "decision-1",
      title: "Decision 1: where to play",
      body: ["Black's queen is on h4, the bishop on h6 and the knight on e5. White's king is on g1."],
      board: { fen: SOCHI_MOVE_15, mode: "game", orientation: "black" },
      question: "Where should Black look for play?",
      options: [
        { id: "king", label: "On the kingside, against White's king" },
        { id: "queenside", label: "On the queenside, with pawn moves" },
        { id: "trade", label: "Trade queens and play an endgame" },
      ],
      correctOptionId: "king",
      hints: ["Where are Black's pieces pointing?"],
      feedback: {
        correct: "Right. Black's pieces are already aimed at White's king. Nezhmetdinov pushed his pawns there too.",
        incorrect: "Black's queen, bishop and knight all point at White's king. That's where to play.",
      },
    },
    {
      type: "demo",
      id: "storm",
      title: "The pawn storm",
      body: ["Black's g-pawn and f-pawn crash forward. White's king is soon walking towards the centre."],
      board: { fen: SOCHI_MOVE_15, mode: "game", orientation: "black" },
      moves: [
        { from: "g3", to: "e2" }, { from: "g6", to: "g5" },
        { from: "c3", to: "d5" }, { from: "g5", to: "g4" },
        { from: "g2", to: "g3" }, { from: "f4", to: "g3" },
        { from: "h2", to: "g3" }, { from: "h4", to: "h3" },
        { from: "f3", to: "f4" }, { from: "c8", to: "e6" },
        { from: "d3", to: "c2" }, { from: "f8", to: "f7" },
        { from: "g1", to: "f2" },
      ],
      caption: "15.Nge2 g5 16.Nd5 g4 17.g3 fxg3 18.hxg3 Qh3 19.f4 Be6 20.Bc2 Rf7 21.Kf2",
    },
    {
      type: "demo",
      id: "chase",
      title: "Chasing the king out",
      body: ["Nezhmetdinov checks on h2, and White's king has to step up to e3."],
      board: { fen: SOCHI_MOVE_21, mode: "game", orientation: "black" },
      moves: [
        { from: "h3", to: "h2" }, { from: "f2", to: "e3" },
        { from: "e6", to: "d5" }, { from: "c4", to: "d5" },
        { from: "c6", to: "b4" }, { from: "f1", to: "h1" },
      ],
      caption: "21...Qh2+ 22.Ke3 Bxd5 23.cxd5 Nb4 24.Rh1",
    },
    {
      type: "quiz",
      id: "decision-2",
      title: "Decision 2: the queen is attacked",
      body: ["White's rook on h1 attacks your queen on h2. White's king stands on e3, in the middle of the board."],
      board: { fen: SOCHI_MOVE_24, mode: "game", orientation: "black", highlights: [{ squares: ["h2"], tone: "capture" }, { squares: ["e3"], tone: "focus" }] },
      question: "Nezhmetdinov didn't save his queen. He played 24...Rxf4!. Why?",
      options: [
        { id: "hunt", label: "To keep attacking the exposed king: Rf3+ comes next" },
        { id: "mistake", label: "He didn't notice the queen was attacked" },
        { id: "trade", label: "To trade rooks" },
      ],
      correctOptionId: "hunt",
      hints: ["Where is White's king? What can the rook do from f4?"],
      feedback: {
        correct: "Exactly. The king in the centre matters more than the queen.",
        incorrect: "It was deliberate. With White's king stuck in the centre, the attack was worth more than the queen.",
      },
    },
    {
      type: "demo",
      id: "hunt",
      title: "The king hunt",
      body: ["White takes the queen, and Black's rooks, knights and bishop chase the king across the board to b5."],
      board: { fen: SOCHI_MOVE_24, mode: "game", orientation: "black" },
      moves: [
        { from: "f7", to: "f4" }, { from: "h1", to: "h2" },
        { from: "f4", to: "f3" }, { from: "e3", to: "d4" },
        { from: "h6", to: "g7" }, { from: "a2", to: "a4" },
        { from: "c7", to: "c5" }, { from: "d5", to: "c6" },
        { from: "b7", to: "c6" }, { from: "c2", to: "d3" },
        { from: "e5", to: "d3" }, { from: "d4", to: "c4" },
        { from: "d6", to: "d5" }, { from: "e4", to: "d5" },
        { from: "c6", to: "d5" }, { from: "c4", to: "b5" },
      ],
      caption: "24...Rxf4 25.Rxh2 Rf3+ 26.Kd4 Bg7 27.a4 c5+ 28.dxc6 bxc6 29.Bd3 Nexd3+ 30.Kc4 d5+ 31.exd5 cxd5+ 32.Kb5",
    },
    {
      type: "move",
      id: "finish",
      title: "Decision 3: finish the hunt",
      body: ["Black to move. White is far ahead in material, but the king is on b5. Checkmate in three."],
      prompt: "Bring the a8 rook into the attack with check.",
      board: { fen: SOCHI_MOVE_32, mode: "game", orientation: "black", highlights: [{ squares: ["b5"], tone: "focus" }] },
      solutions: [{ from: "a8", to: "b8" }],
      then: [
        { reply: { from: "b5", to: "a5" }, solutions: [{ from: "b4", to: "c6" }], prompt: "The king's only square was a5. Check with a knight." },
        { reply: { from: "a5", to: "a6" }, solutions: { goal: "checkmate" }, prompt: "The king's only square was a6. Deliver checkmate." },
      ],
      showLegalMoves: true,
      hints: ["Rb8+ drives the king to a5.", "Then Nc6+ leaves only a6."],
      legalButWrong: "That gives White time. Keep checking the king.",
      feedback: {
        correct: "32...Rb8+ 33.Ka5 Nc6+ and mate next. In the game, Polugaevsky resigned after 33...Nc6+.",
        incorrect: "Check with the rook.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "King hunt",
      body: ["You've made the decisions of a legendary attacking game."],
      recap: [
        "Point your pieces at the enemy king, then open lines with pawns.",
        "A king driven into the centre can be worth more than a queen.",
        "Keep checking: every free move helps the defender.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 10.11 — Kasparov's Octopus Knight                                   */
/* ------------------------------------------------------------------ */

const octopus: Lesson = {
  ...base,
  id: "c10-11-kasparov-octopus",
  title: "Kasparov's Octopus Knight",
  description: "A knight on d3 paralyses a world champion's position.",
  objective: "Understand an unshakeable outpost and find a faster finish than the game.",
  estimatedMinutes: 9,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "World Championship, 1985",
      body: [
        "Game 16 of the World Championship match: Anatoly Karpov, White, against Garry Kasparov, who won the title later that year.",
        "Kasparov's knight has just landed on d3, deep inside White's position. It is protected by the bishop on f5.",
      ],
      board: { fen: OCTOPUS_MOVE_17, mode: "game", orientation: "black", highlights: [{ squares: ["d3"], tone: "focus" }, { squares: ["f5"], tone: "path" }] },
    },
    {
      type: "quiz",
      id: "outpost",
      title: "Why the knight is so strong",
      body: ["White has no c-pawn or e-pawn left in front of d3: the squares c2 and e2 are empty."],
      board: { fen: OCTOPUS_MOVE_17, mode: "game", orientation: "black", highlights: [{ squares: ["c2", "e2"], tone: "blocked" }] },
      question: "What makes the knight on d3 an ideal outpost?",
      options: [
        { id: "pawns", label: "No White pawn can ever attack it, and it covers key squares in White's camp" },
        { id: "check", label: "It gives check" },
        { id: "material", label: "It is about to win a rook" },
      ],
      correctOptionId: "pawns",
      hints: ["Which pawns could attack d3? Pawns can't move backwards."],
      feedback: {
        correct: "Right. Only a pawn on c2 or e2 could hit it, and none can ever get there. The knight cramps White for the rest of the game.",
        incorrect: "The key is that pawns can't move backwards. With c2 and e2 empty, no pawn can ever chase the knight away.",
      },
    },
    {
      type: "info",
      id: "squeeze",
      title: "Seventeen moves later",
      body: [
        "The knight stayed on d3 for many moves while Kasparov improved his other pieces. White's knights were pushed back to a4 and b1.",
        "Now a second black knight has arrived on e4. Both knights, and the queen on d4, are aimed at f2.",
      ],
      board: { fen: OCTOPUS_MOVE_34, mode: "game", orientation: "black", highlights: [{ squares: ["d3", "e4"], tone: "focus" }, { squares: ["a4", "b1"], tone: "blocked" }] },
    },
    {
      type: "demo",
      id: "break",
      title: "The knight finally strikes",
      body: ["Karpov takes the octopus at last, but another knight forks with check, and Black's pieces flood into White's position."],
      board: { fen: OCTOPUS_MOVE_34, mode: "game", orientation: "black" },
      moves: [
        { from: "d2", to: "d3" }, { from: "e4", to: "f2" },
        { from: "f4", to: "f2" }, { from: "g6", to: "d3" },
        { from: "f2", to: "d2" }, { from: "d4", to: "e3" },
        { from: "d2", to: "d3" }, { from: "c8", to: "c1" },
        { from: "a4", to: "b2" }, { from: "e3", to: "f2" },
        { from: "b1", to: "d2" },
      ],
      caption: "34.Qxd3 Nf2+ 35.Rxf2 Bxd3 36.Rfd2 Qe3 37.Rxd3 Rc1 38.Nb2 Qf2 39.Nd2",
    },
    {
      type: "move",
      id: "faster",
      title: "A faster finish",
      body: [
        "Kasparov won here with 39...Rxd1+ 40.Nxd1 Re1+, and Karpov resigned. But there was an even quicker way.",
        "Black to move. Checkmate in two.",
      ],
      prompt: "Find the quiet rook move that makes mate unstoppable.",
      board: { fen: OCTOPUS_MOVE_39, mode: "game", orientation: "black", highlights: [{ squares: ["g2"], tone: "focus" }] },
      solutions: [{ from: "e8", to: "e2" }],
      then: [{ reply: { from: "d2", to: "f3" }, solutions: { goal: "checkmate" }, prompt: "White's knight tried to cover the king. Deliver checkmate." }],
      showLegalMoves: true,
      hints: ["Add a second attacker against g2 on the second rank.", "Re2 threatens Qxg2 mate, and if the bishop moves, the queen mates on h2."],
      legalButWrong: "That's not the fastest. Find the rook move that adds a second attacker on the second rank.",
      feedback: { correct: "39...Re2! and mate next move: White can't guard both g2 and h2.", incorrect: "Use the e8 rook." },
    },
    {
      type: "complete",
      id: "done",
      title: "The octopus",
      body: ["You've seen how one well-placed knight can strangle a position."],
      recap: [
        "An outpost is a square no enemy pawn can attack.",
        "A knight on an outpost deep in enemy territory cramps every enemy piece.",
        "Even in famous games, always look for a faster win.",
      ],
    },
  ],
};

export const CATEGORY_10_PART_3: Lesson[] = [CALCULATION, sochi, octopus, FINAL_CHALLENGE];
