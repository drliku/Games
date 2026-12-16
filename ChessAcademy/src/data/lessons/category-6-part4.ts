import type { Lesson } from "@/types/lesson";

const CATEGORY_ID = "endgames";
const base = { categoryId: CATEGORY_ID, difficulty: "Intermediate+" as const, xpReward: 10 };

// Queen against pawn
const STAIRCASE = "K7/8/8/2Q5/8/8/3p4/4k3 w - - 0 1";
const BLOCKED = "K7/8/8/8/8/4Q3/3p4/3k4 w - - 0 1";
const BISHOP_PAWN = "6K1/8/8/8/8/3Q4/2p5/k7 w - - 0 1";
const ROOK_PAWN = "6K1/8/8/8/8/1Q6/p7/k7 b - - 0 1";

// Endgame calculation
const RACE = "8/8/7k/7p/P7/8/2K5/8 w - - 0 1";
const RACE_END = "Q7/8/7k/8/8/8/2K4p/8 b - - 0 4";
const RETI = "7K/8/k1P5/7p/8/8/8/8 w - - 0 1";

// Fortresses
const CORNER = "7k/8/8/7P/6K1/8/4B3/8 w - - 0 1";
const RIGHT_BISHOP = "7k/8/8/7P/6K1/8/8/4B3 w - - 0 1";
const RUN = "8/8/4k3/7P/6K1/3B4/8/8 b - - 0 1";
const HOME = "6k1/8/7P/8/6K1/3B4/8/8 w - - 0 3";

/* ------------------------------------------------------------------ */
/* 6.14 — Queen Against Pawn                                           */
/* ------------------------------------------------------------------ */

const queenVsPawn: Lesson = {
  ...base,
  id: "c6-09-queen-vs-pawn",
  title: "Queen Against Pawn",
  description: "Stop a pawn on the 7th with the staircase method.",
  objective: "Win with a queen against a pawn on the 7th, and know when it's only a draw.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "One step from queening",
      body: [
        "Black's pawn is one step from becoming a queen, and its king protects it. Your king is far away on a8.",
        "Your queen can't win the pawn alone. The plan: check and pin until the black king has to stand in front of its own pawn.",
        "While the king blocks the pawn, the pawn can't move. That gives your king a free move to walk closer.",
      ],
      board: { fen: STAIRCASE, mode: "game", highlights: [{ squares: ["d2"], tone: "focus" }, { squares: ["d1"], tone: "target" }] },
    },
    {
      type: "move",
      id: "staircase",
      title: "Force the king in front",
      body: ["White to move. Black's king on e1 guards the pawn and the promotion square."],
      prompt: "Give a check that forces the black king in front of its pawn.",
      board: { fen: STAIRCASE, mode: "game" },
      solutions: [{ from: "c5", to: "e3" }],
      then: [
        {
          reply: { from: "e1", to: "d1" },
          solutions: [
            { from: "a8", to: "b7" },
            { from: "a8", to: "a7" },
          ],
          prompt: "The king blocks its own pawn. Bring your king one step closer.",
          legalButWrong: "That's legal, but this is the moment for your king. The pawn is blocked, so step towards it.",
          correct: "One step closer. The pawn still can't move.",
        },
        {
          reply: { from: "d1", to: "c2" },
          solutions: [
            { from: "e3", to: "e2" },
            { from: "e3", to: "f2" },
          ],
          prompt: "The king stepped aside. Pin the pawn to the king.",
          legalButWrong: "That's legal, but pin the pawn first: put your queen on the 2nd rank, behind the pawn.",
        },
      ],
      showLegalMoves: true,
      hints: ["Check from e3. Kf1 would let you take the pawn, so the king must go to d1."],
      legalButWrong: "That's legal, but it doesn't force the king in front of its pawn. Look for a check from e3.",
      feedback: {
        correct: "Pinned! Black must keep guarding the pawn. Repeat checks and pins until your king arrives, then win the pawn.",
        incorrect: "Force the king to d1.",
      },
    },
    {
      type: "quiz",
      id: "why",
      title: "Why it works",
      body: ["Black's king is on d1, right in front of the pawn."],
      board: { fen: BLOCKED, mode: "game", highlights: [{ squares: ["d1", "d2"], tone: "focus" }] },
      question: "Why does White have time for a king move here?",
      options: [
        { id: "blocked", label: "The king blocks its own pawn, so the pawn can't promote this move" },
        { id: "check", label: "Black is in check" },
        { id: "pinned", label: "The pawn is pinned" },
      ],
      correctOptionId: "blocked",
      hints: ["Can the d2 pawn move while its own king sits on d1?"],
      feedback: {
        correct: "Right. Every time the king blocks the pawn, your king gets a free step closer.",
        incorrect: "Look at d1: the king stands in front of its pawn, so the pawn is stuck.",
      },
    },
    {
      type: "info",
      id: "exceptions",
      title: "Rook and bishop pawns",
      body: [
        "With a rook pawn the defending king hides in the corner. Here Black has no legal move: it's stalemate.",
        "So White never gets the free tempo. When the white king is far away, queen against a rook pawn or a bishop pawn on the 7th is a known draw.",
      ],
      board: { fen: ROOK_PAWN, mode: "game", highlights: [{ squares: ["a1", "a2"], tone: "focus" }] },
    },
    {
      type: "quiz",
      id: "stalemate",
      title: "The bishop-pawn trick",
      body: ["Black's king has run to a1 instead of defending the pawn. White to move."],
      board: { fen: BISHOP_PAWN, mode: "game", highlights: [{ squares: ["c2"], tone: "focus" }] },
      question: "Should White take the pawn with Qxc2?",
      options: [
        { id: "no", label: "No: Qxc2 leaves Black with no legal move, so it's stalemate" },
        { id: "yes", label: "Yes: queen against a lone king is an easy win" },
      ],
      correctOptionId: "no",
      hints: ["After Qxc2, where can the king on a1 go?"],
      feedback: {
        correct: "Right. The pawn is poisoned. With White's king this far away, Black holds the draw.",
        incorrect: "Check the king's squares after Qxc2: a2, b1 and b2 are all covered. That's stalemate.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Queen against pawn",
      body: ["You know how to stop a pawn on the 7th, and when you can't."],
      recap: [
        "Check and pin until the king blocks its own pawn.",
        "Each time it does, bring your king one step closer.",
        "Rook and bishop pawns hold the draw with stalemate tricks when your king is far away.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 6.15 — Endgame Calculation                                          */
/* ------------------------------------------------------------------ */

const calculation: Lesson = {
  ...base,
  id: "c6-12-endgame-calculation",
  title: "Endgame Calculation",
  description: "Count pawn races exactly, and find a king route with two goals.",
  objective: "Count races and calculate king routes move by move.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Count, don't guess",
      body: [
        "Endgames with few pieces can be calculated exactly. Count how many moves each pawn needs to queen.",
        "Then ask one more question: what happens right after the first pawn queens?",
      ],
      board: { fen: RACE, mode: "game", highlights: [{ squares: ["a4", "h5"], tone: "focus" }] },
    },
    {
      type: "quiz",
      id: "race",
      title: "Who wins the race?",
      body: ["White to move. Both sides just push their pawns."],
      board: { fen: RACE, mode: "game", highlights: [{ squares: ["a8", "h1"], tone: "target" }] },
      question: "What happens?",
      options: [
        { id: "white", label: "White queens first, and the new queen on a8 guards h1" },
        { id: "black", label: "Black queens first, because the h-pawn is further up the board" },
        { id: "draw", label: "Both pawns queen, so it's a draw" },
      ],
      correctOptionId: "white",
      hints: ["Count: a5, a6, a7, a8. Black needs h4, h3, h2, h1. Who moves first?"],
      feedback: {
        correct: "Right. After 1.a5 h4 2.a6 h3 3.a7 h2 4.a8=Q, the queen watches h1 along the long diagonal. If Black queens, Qxh1.",
        incorrect: "Count again: both need four moves, but White moves first. And the new queen on a8 covers h1.",
      },
    },
    {
      type: "info",
      id: "race-end",
      title: "One move ahead is enough",
      body: ["White's queen arrived first, and it controls h1. Black's pawn is stuck one step from promotion."],
      board: { fen: RACE_END, mode: "game", arrows: [{ from: "a8", to: "h1", tone: "green" }] },
    },
    {
      type: "info",
      id: "reti-idea",
      title: "A king with two jobs",
      body: [
        "This famous study by Richard Réti looks hopeless for White. The h-pawn is far outside your king's reach, and Black's king will catch your c-pawn.",
        "But a king moving diagonally gets closer to two places at once. Walk towards the h-pawn and your own pawn at the same time.",
      ],
      board: { fen: RETI, mode: "game", highlights: [{ squares: ["h8"], tone: "focus" }, { squares: ["g7", "f6", "e5"], tone: "path" }] },
    },
    {
      type: "move",
      id: "reti",
      title: "The Réti manoeuvre",
      body: ["White to move. Counting says the h-pawn is too fast. Count again, move by move."],
      prompt: "Save the game with your king.",
      board: { fen: RETI, mode: "game" },
      solutions: [{ from: "h8", to: "g7" }],
      then: [
        {
          reply: { from: "h5", to: "h4" },
          solutions: [{ from: "g7", to: "f6" }],
          prompt: "Keep walking down the diagonal.",
          legalButWrong: "That's legal, but it loses. Stay on the diagonal: f6 heads for the h-pawn and your c-pawn at once.",
        },
      ],
      showLegalMoves: true,
      hints: ["Kg7. Your king gets closer to the h-pawn and to c7 at the same time."],
      legalButWrong: "That's legal, but it loses. Only the diagonal Kg7 keeps both chances alive.",
      feedback: {
        correct: "Draw! If ...h3, then Ke7 and both pawns queen. If ...Kb6 instead, Ke5! Black needs a move to take your pawn, and your king catches the h-pawn.",
        incorrect: "Start with Kg7.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Endgame calculation",
      body: ["You count races and calculate king routes."],
      recap: [
        "Count the moves each pawn needs to queen.",
        "Check what the first new queen controls.",
        "A king on a diagonal can chase two goals at once.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 6.16 — Fortresses                                                   */
/* ------------------------------------------------------------------ */

const fortress: Lesson = {
  ...base,
  id: "c6-14-fortress",
  title: "Fortresses",
  description: "Save a lost-looking ending by building a wall.",
  objective: "Reach a fortress the stronger side can't break.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Material isn't everything",
      body: [
        "A fortress is a position the stronger side can't break, even with extra material.",
        "The classic one: a rook pawn plus a bishop that can't control the promotion square. Here h8 is dark and the bishop moves on light squares.",
        "With Black's king in the corner, White can never drive it out. It's a draw.",
      ],
      board: { fen: CORNER, mode: "game", highlights: [{ squares: ["h8"], tone: "dark" }, { squares: ["e2"], tone: "focus" }] },
    },
    {
      type: "quiz",
      id: "right-bishop",
      title: "The right bishop",
      body: ["Same position, but now White's bishop moves on dark squares."],
      board: { fen: RIGHT_BISHOP, mode: "game", highlights: [{ squares: ["h8"], tone: "dark" }, { squares: ["e1"], tone: "focus" }] },
      question: "Is the corner still a fortress?",
      options: [
        { id: "no", label: "No: this bishop can control h8 and drive the king out, so White wins" },
        { id: "yes", label: "Yes: any rook pawn and bishop is a draw" },
      ],
      correctOptionId: "no",
      hints: ["What colour is h8? What colour is this bishop?"],
      feedback: {
        correct: "Right. The fortress only works when the bishop can't control the promotion square.",
        incorrect: "This bishop is dark-squared, like h8. It can drive the king away, so White wins.",
      },
    },
    {
      type: "move",
      id: "run",
      title: "Race to the corner",
      body: [
        "You're Black, a bishop and a pawn down. Your fortress is the h8 corner, but you have to get there in time.",
        "Careful: after ...Kf6?, White plays h6! and the pawn takes g7 away from your king.",
      ],
      prompt: "Head for the corner.",
      board: { fen: RUN, mode: "game", orientation: "black" },
      solutions: [{ from: "e6", to: "f7" }],
      then: [
        {
          reply: { from: "h5", to: "h6" },
          solutions: [{ from: "f7", to: "g8" }],
          prompt: "White pushes on. Step into the corner zone.",
          legalButWrong: "That's legal, but only g8 keeps your king in front of the pawn.",
        },
      ],
      showLegalMoves: true,
      hints: ["From f7 your king can reach g7 or g8."],
      legalButWrong: "That's legal, but your king won't reach the corner in time. Only one move holds.",
      feedback: { correct: "You made it. The bishop can never cover h8, so White can't make progress.", incorrect: "Head for f7." },
    },
    {
      type: "quiz",
      id: "hold",
      title: "Holding the fortress",
      body: ["Your king is on g8. White's bishop can check you on g8, but never on h8."],
      board: { fen: HOME, mode: "game", orientation: "black", highlights: [{ squares: ["g8", "h8"], tone: "path" }] },
      question: "How does Black hold the draw from here?",
      options: [
        { id: "shuffle", label: "Stay in the corner and never leave it" },
        { id: "attack", label: "Walk out and attack the bishop" },
        { id: "pawn", label: "Go after the pawn at once, whatever happens" },
      ],
      correctOptionId: "shuffle",
      hints: ["A fortress works by staying put."],
      feedback: {
        correct: "Right. Stay in the corner. White can't drive you out, and careless moves can even give stalemate.",
        incorrect: "Leaving the corner lets White's king take control of g7 and h8. Stay home.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Category 6 complete!",
      body: ["You can save positions that look lost. That completes the endgame category."],
      recap: [
        "A fortress is a wall the stronger side can't break.",
        "Rook pawn plus the wrong bishop: run to the corner.",
        "Get there in time, then stay put.",
      ],
    },
  ],
};

export const CATEGORY_6_PART_4: Lesson[] = [queenVsPawn, calculation, fortress];
