import type { Lesson } from "@/types/lesson";
import type { LessonSlot } from "@/types/curriculum";
import { CATEGORY_7_PART_2 } from "./category-7-part2";
import { CATEGORY_7_PART_3 } from "./category-7-part3";

const CATEGORY_ID = "advanced-tactics";
const base = { categoryId: CATEGORY_ID, difficulty: "Advanced" as const, xpReward: 10 };

export const CATEGORY_7_SLOTS: LessonSlot[] = [
  ["c7-01-pinning-the-queen", "Advanced Pins: Pinning the Queen", "playable"],
  ["c7-02-deflection", "Deflection", "playable"],
  ["c7-03-decoy", "Decoy Sacrifices", "playable"],
  ["c7-04-calculation-trees", "Calculation Trees", "playable"],
  ["c7-05-candidate-moves", "Candidate Moves", "playable"],
  ["c7-06-overloaded", "Overloaded Defenders", "playable"],
  ["c7-07-zwischenzug", "Zwischenzugs", "playable"],
  ["c7-08-advanced-forks", "Advanced Forks", "playable"],
  ["c7-09-multi-move", "Multi-Move Combinations", "playable"],
  ["c7-10-calculation-practice", "Calculation Practice", "playable"],
  ["c7-11-interference", "Interference", "playable"],
  ["c7-12-x-ray", "X-Ray Attacks", "playable"],
  ["c7-13-desperado", "Desperado Pieces", "playable"],
  ["c7-14-tactics-exam", "Advanced Tactics Exam", "playable"],
].map(([id, title, status], i) => ({ id, categoryId: CATEGORY_ID, order: i + 1, title, status: status as LessonSlot["status"] }));

const QUEEN_PIN = "4k3/pp3ppp/8/4q3/8/8/PP3K2/R7 w - - 0 1";
const OPERA = "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w - - 1 16";
const QUEEN_SAC = "1r4k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1";
const PHILIDOR = "r6k/6pp/7N/8/8/1Q6/8/6K1 w - - 0 1";
const DECOY_FORK = "3q2k1/6p1/8/6N1/8/8/5PP1/6KR w - - 0 1";
const DANCE = "r6k/6pp/4Q3/6N1/8/8/8/6K1 w - - 0 1";
const BODEN = "2kr4/pp1n4/2n5/8/5B2/5Q2/5PPP/5BK1 w - - 0 1";
const ANASTASIA = "5r1k/4Nppp/8/7Q/8/R7/8/6K1 w - - 0 1";

/* ------------------------------------------------------------------ */
/* 7.1 — Pinning the Queen                                             */
/* ------------------------------------------------------------------ */

const queenPin: Lesson = {
  ...base,
  id: "c7-01-pinning-the-queen",
  title: "Advanced Pins: Pinning the Queen",
  description: "Pin the most valuable piece against the king.",
  objective: "Win the queen by pinning it to its king.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Even queens can be pinned",
      body: [
        "Black's queen and king stand on the same file. If a rook lands on that file, the queen can't step aside: that would expose the king.",
        "The queen's only way out is to capture the rook, and if the rook is defended, Black gives up the queen for a rook.",
      ],
      board: { fen: QUEEN_PIN, mode: "game", highlights: [{ squares: ["e5", "e8"], tone: "capture" }, { squares: ["e1"], tone: "target" }] },
    },
    {
      type: "move",
      id: "pin",
      title: "Pin it",
      body: ["Your king on f2 will guard the rook on e1."],
      prompt: "Pin the black queen to the king.",
      board: { fen: QUEEN_PIN, mode: "game" },
      solutions: [{ from: "a1", to: "e1" }],
      then: [{ reply: { from: "e5", to: "e1" }, solutions: [{ from: "f2", to: "e1" }], prompt: "The queen had to take. Recapture." }],
      showLegalMoves: true,
      hints: ["Put the rook on the e-file, defended by your king."],
      legalButWrong: "That's legal, but the queen can still escape. Pin her on the e-file.",
      feedback: { correct: "Pinned and won: a rook for the queen.", incorrect: "Pin the queen." },
    },
    {
      type: "quiz",
      id: "why",
      title: "Why it works",
      body: ["Think about the queen's options after Re1."],
      question: "After Re1, why can't the queen just move away?",
      options: [
        { id: "king", label: "Leaving the e-file would expose her own king to check" },
        { id: "trapped", label: "Every square is attacked" },
        { id: "rule", label: "Queens can't move after being attacked" },
      ],
      correctOptionId: "king",
      hints: ["It's an absolute pin."],
      feedback: { correct: "Exactly. It's an absolute pin, so the queen may only move along the e-file.", incorrect: "The key is the king behind her: moving off the file would be illegal." },
    },
    {
      type: "complete",
      id: "done",
      title: "Queen pinned",
      body: ["You can pin even the strongest piece."],
      recap: ["Line up the queen and king on one line.", "Pin with a defended piece.", "The queen can only take the pinner and be recaptured."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 7.2 — Deflection                                                    */
/* ------------------------------------------------------------------ */

const deflection: Lesson = {
  ...base,
  id: "c7-02-deflection",
  title: "Deflection",
  description: "Force a defender away from the square it guards.",
  objective: "Use sacrifices to deflect defenders.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Pull the guard away",
      body: [
        "Deflection forces an enemy piece to leave a square or line it is defending, usually with a sacrifice it can't refuse.",
        "Here Black's rook on b8 is the only defender of the back rank. Offer it something it must take.",
      ],
      board: { fen: QUEEN_SAC, mode: "game", highlights: [{ squares: ["b8"], tone: "focus" }, { squares: ["d8"], tone: "target" }] },
    },
    {
      type: "move",
      id: "back-rank",
      title: "Deflect the back-rank guard",
      body: ["White to move. Checkmate in two."],
      prompt: "Sacrifice to deflect the rook.",
      board: { fen: QUEEN_SAC, mode: "game" },
      solutions: [{ from: "d2", to: "d8" }],
      then: [{ reply: { from: "b8", to: "d8" }, solutions: { goal: "checkmate" }, prompt: "The rook left b8. Deliver checkmate." }],
      showLegalMoves: true,
      hints: ["Queen to d8 is check. Black must capture with the rook."],
      legalButWrong: "That's legal, but it doesn't deflect the defender. Sacrifice on d8.",
      feedback: { correct: "Deflected and mated!", incorrect: "Sacrifice on d8." },
    },
    {
      type: "info",
      id: "opera-intro",
      title: "Morphy's Opera Game",
      body: [
        "Paris, 1858. Paul Morphy played this game in a box at the opera. Black's knight on d7 blocks the d-file and guards b8.",
        "Morphy sacrificed his queen to drag the knight off d7, opening the file for his rook.",
      ],
      board: { fen: OPERA, mode: "game", highlights: [{ squares: ["d7"], tone: "focus" }, { squares: ["d1"], tone: "path" }] },
    },
    {
      type: "move",
      id: "opera",
      title: "Play Morphy's finish",
      body: ["White to move. Checkmate in two."],
      prompt: "Find Morphy's queen sacrifice.",
      board: { fen: OPERA, mode: "game" },
      solutions: [{ from: "b3", to: "b8" }],
      then: [{ reply: { from: "d7", to: "b8" }, solutions: { goal: "checkmate" }, prompt: "The knight was deflected. Deliver checkmate." }],
      showLegalMoves: true,
      hints: ["Queen to b8 is check, and only the knight can take it."],
      legalButWrong: "That's legal, but Morphy found something far stronger: a queen sacrifice with check.",
      feedback: { correct: "Exactly as Morphy played it: one of the most famous finishes in chess.", incorrect: "Find the sacrifice." },
    },
    {
      type: "complete",
      id: "done",
      title: "Deflection",
      body: ["You can pull defenders out of position."],
      recap: ["Find the piece guarding a key square or line.", "Offer it a sacrifice it must accept.", "Then strike where it used to defend."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 7.3 — Decoy Sacrifices                                              */
/* ------------------------------------------------------------------ */

const decoy: Lesson = {
  ...base,
  id: "c7-03-decoy",
  title: "Decoy Sacrifices",
  description: "Lure a piece onto the square where you want it.",
  objective: "Decoy the king or a defender onto a fatal square.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Deflection's twin",
      body: [
        "Deflection pulls a piece away from a square; a decoy pulls a piece onto a square. Often it's the king, dragged onto a square where a fork or mate awaits.",
      ],
      board: { fen: PHILIDOR, mode: "game", highlights: [{ squares: ["g8"], tone: "target" }] },
    },
    {
      type: "move",
      id: "philidor",
      title: "Philidor's legacy",
      body: ["Lure Black's rook onto g8, where it blocks its own king in."],
      prompt: "White to move. Checkmate in two.",
      board: { fen: PHILIDOR, mode: "game" },
      solutions: [{ from: "b3", to: "g8" }],
      then: [{ reply: { from: "a8", to: "g8" }, solutions: { goal: "checkmate" }, prompt: "The rook was decoyed to g8. Mate with the knight." }],
      showLegalMoves: true,
      hints: ["The king can't take on g8: your knight guards it."],
      legalButWrong: "That's legal, but there's a forced mate starting with a queen sacrifice.",
      feedback: { correct: "Smothered mate after a decoy!", incorrect: "Find the decoy." },
    },
    {
      type: "move",
      id: "fork",
      title: "Decoy the king into a fork",
      body: ["A rook sacrifice drags the king onto h8, where a knight fork waits."],
      prompt: "Win material with a decoy.",
      board: { fen: DECOY_FORK, mode: "game" },
      solutions: [{ from: "h1", to: "h8" }],
      then: [
        { reply: { from: "g8", to: "h8" }, solutions: [{ from: "g5", to: "f7" }], prompt: "The king was decoyed. Fork it." },
        { reply: { from: "h8", to: "g8" }, solutions: [{ from: "f7", to: "d8" }], prompt: "Take the queen." },
      ],
      showLegalMoves: true,
      hints: ["Rook to h8 with check: the king's only move is to capture."],
      legalButWrong: "That's legal, but a rook sacrifice sets up a winning fork.",
      feedback: { correct: "Decoy and fork: rook for queen.", incorrect: "Find the decoy." },
    },
    {
      type: "complete",
      id: "done",
      title: "Decoys",
      body: ["You can put enemy pieces exactly where you want them."],
      recap: ["A decoy lures a piece onto a fatal square.", "Checks make decoys forced.", "Look for forks and mates on the square you lure to."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 7.4 — Calculation Trees                                             */
/* ------------------------------------------------------------------ */

const trees: Lesson = {
  ...base,
  id: "c7-04-calculation-trees",
  title: "Calculation Trees",
  description: "Calculate every defence, not just the one you hope for.",
  objective: "Calculate a branching forced mate.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Branches",
      body: [
        "Strong players calculate in a tree: for each of your moves, list every reasonable reply, then your answer to each.",
        "A combination only works if it works against every defence. In this position: 1.Nf7+ Kg8 2.Nd8+ (a discovered check from the queen), and now Black has two king moves. Each needs its own mate.",
      ],
      examples: [
        { label: "Branch A", text: "2...Kh8 3.Qe8#" },
        { label: "Branch B", text: "2...Kf8 3.Qf7#" },
      ],
      board: { fen: DANCE, mode: "game", highlights: [{ squares: ["g5"], tone: "focus" }, { squares: ["e6"], tone: "focus" }] },
    },
    {
      type: "move",
      id: "line",
      title: "Play the tree",
      body: ["White to move. Checkmate in three."],
      prompt: "Start with a knight check.",
      board: { fen: DANCE, mode: "game" },
      solutions: [{ from: "g5", to: "f7" }],
      then: [
        { reply: { from: "h8", to: "g8" }, solutions: [{ from: "f7", to: "d8" }], prompt: "Move the knight with discovered check from the queen." },
        { reply: { from: "g8", to: "h8" }, solutions: { goal: "checkmate" }, prompt: "Black chose Kh8. Deliver checkmate." },
      ],
      showLegalMoves: true,
      hints: ["Nf7+, then Nd8+ uncovers the queen's diagonal to g8."],
      legalButWrong: "That's legal, but it doesn't keep the attack forcing.",
      feedback: { correct: "Branch A complete!", incorrect: "Keep it forcing." },
    },
    {
      type: "quiz",
      id: "branch-b",
      title: "The other branch",
      body: ["After 1.Nf7+ Kg8 2.Nd8+, suppose Black plays 2...Kf8 instead."],
      board: { fen: "r2N1k2/6pp/4Q3/8/8/8/8/6K1 w - - 2 3", mode: "game" },
      question: "What's the mate after 2...Kf8?",
      options: [
        { id: "qf7", label: "Qf7#" },
        { id: "qe8", label: "Qe8+" },
        { id: "nf7", label: "Nf7" },
      ],
      correctOptionId: "qf7",
      hints: ["Which queen move covers e8, e7, g8 and g7 at once?"],
      feedback: {
        correct: "Right: on f7 the queen is protected by the knight on d8, and she covers every square the king could flee to. Both branches end in mate.",
        incorrect: "Not quite. Look for a queen move right next to the king, on a square your knight protects.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Tree calculator",
      body: ["You checked every branch before committing."],
      recap: ["List every reasonable defence.", "Find an answer to each one.", "Only then play the first move."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 7.5 — Candidate Moves                                               */
/* ------------------------------------------------------------------ */

const candidates: Lesson = {
  ...base,
  id: "c7-05-candidate-moves",
  title: "Candidate Moves",
  description: "Checks, captures and threats: the moves to look at first.",
  objective: "Find forcing candidate moves in sharp positions.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Forcing moves first",
      body: [
        "Before choosing a move, list your candidates. Start with the most forcing moves: checks, then captures, then threats.",
        "Forcing moves limit your opponent's replies, which makes them easier to calculate, and they're where combinations hide.",
      ],
      examples: [{ label: "Order", text: "Checks → captures → threats" }],
      board: { fen: BODEN, mode: "game" },
    },
    {
      type: "move",
      id: "boden",
      title: "Boden's mate",
      body: ["White to move. Look at every check first, even the surprising ones."],
      prompt: "Checkmate in two.",
      board: { fen: BODEN, mode: "game" },
      solutions: [{ from: "f3", to: "c6" }],
      then: [{ reply: { from: "b7", to: "c6" }, solutions: { goal: "checkmate" }, prompt: "Now the a6-c8 diagonal is open. Mate!" }],
      showLegalMoves: true,
      hints: ["The capture-with-check Qxc6+ forces bxc6. Then a bishop delivers mate, with the f4 bishop covering b8 and c7."],
      legalButWrong: "That's legal, but there's a forcing capture with check that leads to mate.",
      feedback: { correct: "Boden's mate: two bishops on crossing diagonals.", incorrect: "Check the forcing moves." },
    },
    {
      type: "move",
      id: "anastasia",
      title: "A surprising check",
      body: ["White to move. The most forcing move here is a queen sacrifice."],
      prompt: "Checkmate in two.",
      board: { fen: ANASTASIA, mode: "game" },
      solutions: [{ from: "h5", to: "h7" }],
      then: [{ reply: { from: "h8", to: "h7" }, solutions: { goal: "checkmate" }, prompt: "The king took. Deliver checkmate." }],
      showLegalMoves: true,
      hints: ["Qxh7+ forces Kxh7, then the rook joins along the h-file."],
      legalButWrong: "That's legal, but a forcing queen sacrifice leads to mate.",
      feedback: { correct: "Anastasia's mate after a queen sacrifice!", incorrect: "Check the forcing moves." },
    },
    {
      type: "complete",
      id: "done",
      title: "Candidate moves",
      body: ["You look at forcing moves first, even the shocking ones."],
      recap: ["List candidate moves before choosing.", "Checks, then captures, then threats.", "Don't dismiss a sacrifice until you've calculated it."],
    },
  ],
};

export const CATEGORY_7_LESSONS: Lesson[] = [queenPin, deflection, decoy, trees, candidates, ...CATEGORY_7_PART_2, ...CATEGORY_7_PART_3];
