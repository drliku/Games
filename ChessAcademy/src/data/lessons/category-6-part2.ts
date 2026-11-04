import type { Lesson } from "@/types/lesson";

const CATEGORY_ID = "endgames";
const base = { categoryId: CATEGORY_ID, difficulty: "Intermediate+" as const, xpReward: 10 };

const KEY = "8/3k4/8/5K2/4P3/8/8/8 w - - 0 1";
const OUTSIDE = "8/5pp1/8/4k3/P7/4K3/5PP1/8 w - - 0 1";

/* ------------------------------------------------------------------ */
/* 6.7 — Key Squares                                                   */
/* ------------------------------------------------------------------ */

const keySquares: Lesson = {
  ...base,
  id: "c6-07-key-squares",
  title: "Key Squares",
  description: "Reach the right square with your king and the pawn promotes.",
  objective: "Find and reach the key squares in a king-and-pawn ending.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Squares that win",
      body: [
        "In a king and pawn against king ending, the key squares are the squares where your king guarantees promotion, whoever is to move.",
        "For a pawn on its 2nd, 3rd or 4th rank, the key squares are the three squares two ranks in front of it. For this e4 pawn: d6, e6 and f6.",
      ],
      board: { fen: KEY, mode: "game", highlights: [{ squares: ["e4"], tone: "focus" }, { squares: ["d6", "e6", "f6"], tone: "target" }] },
    },
    {
      type: "select-square",
      id: "find",
      title: "Name a key square",
      body: ["Count two ranks in front of the pawn."],
      prompt: "Click one of the key squares for the e4 pawn.",
      board: { fen: KEY, mode: "game" },
      answers: ["d6", "e6", "f6"],
      hints: ["They're on the 6th rank: the pawn's file and the files on either side."],
      feedback: { correct: "Right, that's a key square.", incorrect: "{square} isn't one of the key squares. Look two ranks in front of the pawn: d6, e6 or f6." },
    },
    {
      type: "move",
      id: "reach",
      title: "Reach a key square",
      body: ["e6 is next to Black's king, so your king can't go there. But another key square is free."],
      prompt: "Move your king to a key square.",
      board: { fen: KEY, mode: "game" },
      solutions: [{ from: "f5", to: "f6" }],
      showLegalMoves: true,
      hints: ["f6 is a key square and the black king doesn't guard it."],
      legalButWrong: "That's legal, but it isn't a key square. Head for d6, e6 or f6.",
      feedback: { correct: "Your king stands on a key square: the pawn will promote.", incorrect: "Reach a key square." },
    },
    {
      type: "complete",
      id: "done",
      title: "Key squares",
      body: ["You know where your king needs to be."],
      recap: ["Key squares guarantee promotion.", "For pawns on ranks 2-4: two ranks ahead, three files wide.", "Get your king there before you push the pawn."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 6.8 — The Outside Passed Pawn                                       */
/* ------------------------------------------------------------------ */

const outside: Lesson = {
  ...base,
  id: "c6-08-outside-passed-pawn",
  title: "The Outside Passed Pawn",
  description: "A decoy that drags the enemy king away.",
  objective: "Use an outside passed pawn to win the other pawns.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Far from the action",
      body: [
        "An outside passed pawn is a passed pawn far away from the other pawns. The enemy king has to go and stop it.",
        "While the black king chases your a-pawn, your king walks over and eats Black's kingside pawns.",
      ],
      board: { fen: OUTSIDE, mode: "game", highlights: [{ squares: ["a4"], tone: "focus" }, { squares: ["f7", "g7"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "push",
      title: "Use the decoy",
      body: ["Push the outside passer so the black king has to run after it."],
      prompt: "Push your outside passed pawn.",
      board: { fen: OUTSIDE, mode: "game" },
      solutions: [{ from: "a4", to: "a5" }],
      showLegalMoves: true,
      hints: ["Advance the a-pawn."],
      legalButWrong: "That's legal, but the a-pawn is your trump. Push it to drag the black king away.",
      feedback: { correct: "Black's king must chase the a-pawn, leaving the kingside pawns to your king.", incorrect: "Push the a-pawn." },
    },
    {
      type: "quiz",
      id: "why",
      title: "Why it wins",
      body: ["Think about where each king has to go."],
      question: "Why is an outside passed pawn so strong in king endings?",
      options: [
        { id: "decoy", label: "It pulls the enemy king away from the other pawns" },
        { id: "faster", label: "Edge pawns move faster" },
        { id: "queen", label: "It always promotes" },
      ],
      correctOptionId: "decoy",
      hints: ["The king can't be in two places at once."],
      feedback: { correct: "Exactly. It's a decoy: one pawn ties down the whole enemy king.", incorrect: "It doesn't move faster or always promote. It's a decoy that pulls the king away." },
    },
    {
      type: "complete",
      id: "done",
      title: "Outside passer",
      body: ["You know one of the most important endgame advantages."],
      recap: ["An outside passed pawn is far from the other pawns.", "It decoys the enemy king.", "Your king then wins the pawns left behind."],
    },
  ],
};

export const CATEGORY_6_PART_2: Lesson[] = [keySquares, outside];
