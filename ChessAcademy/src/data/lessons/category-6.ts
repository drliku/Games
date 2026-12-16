import type { Lesson } from "@/types/lesson";
import type { LessonSlot } from "@/types/curriculum";
import { CATEGORY_6_PART_2 } from "./category-6-part2";
import { CATEGORY_6_PART_3 } from "./category-6-part3";
import { CATEGORY_6_PART_4 } from "./category-6-part4";

const CATEGORY_ID = "endgames";
const base = { categoryId: CATEGORY_ID, difficulty: "Intermediate+" as const, xpReward: 10 };

export const CATEGORY_6_SLOTS: LessonSlot[] = [
  ["c6-01-rule-of-square", "King and Pawn: The Rule of the Square", "playable"],
  ["c6-02-opposition", "Opposition", "playable"],
  ["c6-03-passed-pawns", "Passed Pawns", "playable"],
  ["c6-04-rook-endings", "Basic Rook Endings", "playable"],
  ["c6-05-lucena", "The Lucena Position", "playable"],
  ["c6-06-philidor", "The Philidor Position", "playable"],
  ["c6-07-key-squares", "Key Squares", "playable"],
  ["c6-08-outside-passed-pawn", "The Outside Passed Pawn", "playable"],
  ["c6-10-rook-activity", "Active Rooks", "playable"],
  ["c6-11-minor-piece-endings", "Minor Piece Endings", "playable"],
  ["c6-13-converting", "Converting Material Advantages", "playable"],
  ["c6-15-endgame-review", "Endgame Review", "playable"],
  ["c6-16-endgame-challenge", "Endgame Challenge", "playable"],
  ["c6-09-queen-vs-pawn", "Queen Against Pawn", "upcoming"],
  ["c6-12-endgame-calculation", "Endgame Calculation", "upcoming"],
  ["c6-14-fortress", "Fortresses", "upcoming"],
].map(([id, title, status], i) => ({ id, categoryId: CATEGORY_ID, order: i + 1, title, status: status as LessonSlot["status"] }));

/* ------------------------------------------------------------------ */
/* 6.1 — Rule of the Square                                            */
/* ------------------------------------------------------------------ */

const RACE = "8/8/8/P7/8/8/7k/K7 w - - 0 1";
const CAUGHT = "8/8/8/P7/2k5/8/8/K7 b - - 0 1";

const square: Lesson = {
  ...base,
  id: "c6-01-rule-of-square",
  title: "King and Pawn: The Rule of the Square",
  description: "Can the king catch the pawn? Count it in a glance.",
  objective: "Use the rule of the square to judge pawn races.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Draw the square",
      body: [
        "Imagine a square with one side running from the pawn to its promotion square. For the a5 pawn that's a5 to a8, so the square covers a5 to d8.",
        "If the defending king can step inside that square on its move, it catches the pawn. If not, the pawn promotes.",
      ],
      board: {
        fen: RACE,
        mode: "game",
        highlights: [
          { squares: ["a5", "b5", "c5", "d5", "a6", "b6", "c6", "d6", "a7", "b7", "c7", "d7", "a8", "b8", "c8", "d8"], tone: "path" },
          { squares: ["h2"], tone: "focus" },
        ],
      },
    },
    {
      type: "quiz",
      id: "inside",
      title: "Inside the square?",
      body: ["It's Black's turn. The king on c4 can step to b5."],
      board: { fen: CAUGHT, mode: "game", highlights: [{ squares: ["c4"], tone: "focus" }] },
      question: "Can the black king catch the a5 pawn?",
      options: [
        { id: "yes", label: "Yes, it can step into the square" },
        { id: "no", label: "No, the pawn is too fast" },
      ],
      correctOptionId: "yes",
      hints: ["Is b5 inside the square a5 to d8?"],
      feedback: { correct: "Right. After Kb5 the king catches the pawn.", incorrect: "b5 is inside the square, so the king arrives in time." },
    },
    {
      type: "move",
      id: "run",
      title: "Run, pawn, run",
      body: ["Black's king on h2 is far outside the square. Just push."],
      prompt: "Push your pawn towards promotion.",
      board: { fen: RACE, mode: "game" },
      solutions: [{ from: "a5", to: "a6" }],
      then: [
        { reply: { from: "h2", to: "g3" }, solutions: [{ from: "a6", to: "a7" }], prompt: "Keep going." },
        { reply: { from: "g3", to: "f4" }, solutions: [{ from: "a7", to: "a8", promotion: "q" }], prompt: "Promote to a queen." },
      ],
      showLegalMoves: true,
      hints: ["Don't waste time with the king: the pawn is faster."],
      legalButWrong: "That's legal, but it wastes a move. The pawn wins the race on its own.",
      feedback: { correct: "New queen! The king never had a chance.", incorrect: "Push the pawn." },
    },
    {
      type: "complete",
      id: "done",
      title: "Square counted",
      body: ["You can judge pawn races without calculating every move."],
      recap: ["Draw a square from the pawn to its promotion rank.", "If the king can step inside it, it catches the pawn.", "If not, push!"],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 6.2 — Opposition                                                    */
/* ------------------------------------------------------------------ */

const OPP = "8/8/4k3/8/8/3K4/8/8 w - - 0 1";

const opposition: Lesson = {
  ...base,
  id: "c6-02-opposition",
  title: "Opposition",
  description: "The king duel that decides pawn endings.",
  objective: "Take the opposition.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Kings face to face",
      body: [
        "Kings can never stand next to each other. When two kings stand on the same file with one square between them, the player who must move has to give way.",
        "If it's your opponent's turn in that standoff, you have the opposition, and their king must step aside.",
      ],
      board: { fen: "8/8/4k3/8/4K3/8/8/8 b - - 0 1", mode: "game", highlights: [{ squares: ["e4", "e6"], tone: "focus" }, { squares: ["e5"], tone: "blocked" }] },
    },
    {
      type: "move",
      id: "take",
      title: "Take the opposition",
      body: ["Put your king on the same file as Black's king with exactly one square between them, so Black has to move."],
      prompt: "Take the opposition.",
      board: { fen: OPP, mode: "game" },
      solutions: [{ from: "d3", to: "e4" }],
      showLegalMoves: true,
      hints: ["The black king is on e6. Which square is two squares below it?"],
      legalButWrong: "That's legal, but the kings aren't facing each other with one square between. Try e4.",
      feedback: { correct: "You have the opposition: Black must give way.", incorrect: "Take the opposition." },
    },
    {
      type: "quiz",
      id: "why",
      title: "Why it matters",
      body: ["In king and pawn endings, kings fight for key squares in front of the pawn."],
      question: "What happens to the side that has to move in the opposition?",
      options: [
        { id: "yield", label: "Its king must step aside and let the other king through" },
        { id: "capture", label: "It loses its king" },
        { id: "nothing", label: "Nothing special" },
      ],
      correctOptionId: "yield",
      hints: ["Remember: kings can't stand next to each other."],
      feedback: { correct: "Exactly. That's how the attacking king gets past to escort its pawn.", incorrect: "The king can't be captured, but it must yield ground." },
    },
    {
      type: "complete",
      id: "done",
      title: "Opposition",
      body: ["You understand the king duel."],
      recap: ["Kings on the same file, one square apart, form the opposition.", "The side not to move has the opposition.", "Having it lets your king push past."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 6.3 — Passed Pawns                                                  */
/* ------------------------------------------------------------------ */

const PASSED_BOARD = "6k1/pp3ppp/8/3P4/8/8/PP4PP/6K1 w - - 0 1";

const passed: Lesson = {
  ...base,
  id: "c6-03-passed-pawns",
  title: "Passed Pawns",
  description: "In the endgame, a passed pawn is a queen in waiting.",
  objective: "Spot and push passed pawns.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Free to run",
      body: [
        "A passed pawn has no enemy pawns ahead of it on its own file or the neighbouring files. Only pieces can stop it.",
        "In the endgame, with fewer pieces left, passed pawns often decide the game. “Passed pawns must be pushed.”",
      ],
      board: { fen: PASSED_BOARD, mode: "game", highlights: [{ squares: ["d5"], tone: "focus" }, { squares: ["d6", "d7", "d8"], tone: "path" }] },
    },
    {
      type: "select-square",
      id: "spot",
      title: "Find the passed pawn",
      body: ["Check each white pawn for black pawns in front of it or beside its path."],
      prompt: "Click White's passed pawn.",
      board: { fen: PASSED_BOARD, mode: "game" },
      answers: ["d5"],
      hints: ["Black has no pawns on the c-, d- or e-files."],
      feedback: { correct: "Yes, d5 is passed.", incorrect: "{square} isn't a passed pawn. Find the white pawn with no black pawns ahead of it on its own or neighbouring files." },
    },
    {
      type: "move",
      id: "push",
      title: "Push it",
      body: ["The black king is far away on g8."],
      prompt: "Push your passed pawn.",
      board: { fen: PASSED_BOARD, mode: "game" },
      solutions: [{ from: "d5", to: "d6" }],
      showLegalMoves: true,
      hints: ["Advance the d-pawn."],
      legalButWrong: "That's legal, but your passed pawn is your trump card. Push it!",
      feedback: { correct: "Pushed! The black king will need several moves just to stop it.", incorrect: "Push the passed pawn." },
    },
    {
      type: "complete",
      id: "done",
      title: "Passed pawns",
      body: ["You know the endgame's most valuable pawn."],
      recap: ["No enemy pawns ahead or alongside: passed.", "Passed pawns must be pushed.", "The further advanced, the more dangerous."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 6.4 — Basic Rook Endings                                            */
/* ------------------------------------------------------------------ */

const CUT_OFF = "7r/8/5k2/8/3P4/8/3K4/R7 w - - 0 1";

const rookEndings: Lesson = {
  ...base,
  id: "c6-04-rook-endings",
  title: "Basic Rook Endings",
  description: "Cut off the enemy king and keep your rook active.",
  objective: "Use your rook to cut off the defending king.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Rook endings are everywhere",
      body: [
        "Rook endings are the most common endgames. Two ideas win most of them: keep your rook active, and cut the enemy king off from your pawn.",
        "A rook controlling a whole file can stop a king from crossing it.",
      ],
      board: { fen: CUT_OFF, mode: "game", highlights: [{ squares: ["d4"], tone: "focus" }, { squares: ["f6"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "cut",
      title: "Cut off the king",
      body: ["Black's king wants to reach your d-pawn. Use your rook as a wall."],
      prompt: "Cut the black king off along the e-file.",
      board: { fen: CUT_OFF, mode: "game" },
      solutions: [{ from: "a1", to: "e1" }],
      showLegalMoves: true,
      hints: ["Put the rook on the e-file, between the king and your pawn."],
      legalButWrong: "That's legal, but the black king can still walk towards your pawn. Build a wall on the e-file.",
      feedback: { correct: "Cut off! The black king can't cross the e-file to stop your pawn.", incorrect: "Cut the king off on the e-file." },
    },
    {
      type: "quiz",
      id: "behind",
      title: "Where does the rook belong?",
      body: ["A famous rule of thumb from rook endings."],
      question: "Where is a rook usually best placed in relation to a passed pawn?",
      options: [
        { id: "behind", label: "Behind the passed pawn" },
        { id: "front", label: "In front of it" },
        { id: "side", label: "Far away on the side" },
      ],
      correctOptionId: "behind",
      hints: ["As the pawn advances, which rook gains more squares?"],
      feedback: { correct: "Right. Behind the pawn, the rook's reach grows as the pawn advances.", incorrect: "Rooks belong behind passed pawns, yours or your opponent's." },
    },
    {
      type: "complete",
      id: "done",
      title: "Rook basics",
      body: ["You know the two key rook-ending ideas."],
      recap: ["Cut the enemy king off with your rook.", "Rooks belong behind passed pawns.", "An active rook is worth more than a passive one."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 6.5 — Lucena                                                        */
/* ------------------------------------------------------------------ */

const LUCENA = "1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1";

const lucena: Lesson = {
  ...base,
  id: "c6-05-lucena",
  title: "The Lucena Position",
  description: "Build a bridge to promote your pawn.",
  objective: "Win the Lucena position by building a bridge.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "The most important rook ending",
      body: [
        "Your pawn is on the 7th rank and your king is in front of it, but Black's rook keeps checking from the side and behind.",
        "The winning method is called building a bridge: cut the black king off, then put your rook on the 4th rank to block the checks.",
      ],
      board: { fen: LUCENA, mode: "game", highlights: [{ squares: ["b7", "b8"], tone: "focus" }, { squares: ["d4"], tone: "target" }] },
    },
    {
      type: "move",
      id: "bridge",
      title: "Build the bridge",
      body: ["Seven moves. The prompt tells you each step."],
      prompt: "First, check to push the black king away from your pawn: rook to d1.",
      board: { fen: LUCENA, mode: "game" },
      solutions: [{ from: "c1", to: "d1" }],
      then: [
        { reply: { from: "d7", to: "e7" }, solutions: [{ from: "d1", to: "d4" }], prompt: "Now the key move: rook to the 4th rank, d4." },
        { reply: { from: "a2", to: "a1" }, solutions: [{ from: "b8", to: "c7" }], prompt: "Step out with the king: c7." },
        { reply: { from: "a1", to: "c1" }, solutions: [{ from: "c7", to: "b6" }], prompt: "Check! Walk towards your rook: b6." },
        { reply: { from: "c1", to: "b1" }, solutions: [{ from: "b6", to: "c6" }], prompt: "Another check. Go to c6." },
        { reply: { from: "b1", to: "c1" }, solutions: [{ from: "c6", to: "b5" }], prompt: "Keep walking: b5." },
        { reply: { from: "c1", to: "b1" }, solutions: [{ from: "d4", to: "b4" }], prompt: "Block the check with your rook on b4. The bridge is built!" },
      ],
      showLegalMoves: true,
      hints: ["Follow the prompts: Rd1+, Rd4, then walk the king down towards the rook and block with Rb4."],
      legalButWrong: "That's legal, but it isn't the bridge-building method. Follow the prompt.",
      feedback: {
        correct: "Bridge built! Black has no more useful checks. Taking your rook only lets your king recapture, and the pawn promotes.",
        incorrect: "Follow the bridge method.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Lucena mastered",
      body: ["You know how to win the most important rook ending."],
      recap: ["Cut off the enemy king with a check.", "Put your rook on the 4th rank.", "Walk your king out and block the last check with the rook."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 6.6 — Philidor                                                      */
/* ------------------------------------------------------------------ */

const PHILIDOR = "8/4k3/8/3KP3/8/8/R7/7r b - - 0 1";

const philidor: Lesson = {
  ...base,
  id: "c6-06-philidor",
  title: "The Philidor Position",
  description: "The classic way to draw a rook ending a pawn down.",
  objective: "Defend with the third-rank rook and checks from behind.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Defending a pawn down",
      body: [
        "You're Black, a pawn down. Your king stands in front of the pawn. Put your rook on your third rank (the 6th rank from White's side) so White's king can't advance.",
        "If White pushes the pawn to that rank, the king loses its shelter: swing your rook to the far side and check from behind.",
      ],
      board: { fen: PHILIDOR, mode: "game", orientation: "black", highlights: [{ squares: ["e7"], tone: "focus" }, { squares: ["a6", "b6", "c6", "d6", "e6", "f6", "g6", "h6"], tone: "path" }] },
    },
    {
      type: "move",
      id: "defend",
      title: "The Philidor defence",
      body: ["You're Black."],
      prompt: "Put your rook on the 6th rank.",
      board: { fen: PHILIDOR, mode: "game", orientation: "black" },
      solutions: [{ from: "h1", to: "h6" }],
      then: [{ reply: { from: "e5", to: "e6" }, solutions: [{ from: "h6", to: "h1" }], prompt: "White pushed to e6. Now go back to the first rank to check from behind." }],
      showLegalMoves: true,
      hints: ["Rook to h6 stops White's king from coming forward. After e6, the rook returns to h1."],
      legalButWrong: "That's legal, but it lets White's king advance. Follow the Philidor method.",
      feedback: { correct: "That's the Philidor defence: White's king has no shelter from your checks, and the game is a draw.", incorrect: "Follow the Philidor method." },
    },
    {
      type: "complete",
      id: "done",
      title: "Philidor mastered",
      body: ["You can hold a rook ending a pawn down."],
      recap: ["Rook on your third rank to keep the king out.", "When the pawn advances, check from behind.", "King in front of the pawn."],
    },
  ],
};

export const CATEGORY_6_LESSONS: Lesson[] = [square, opposition, passed, rookEndings, lucena, philidor, ...CATEGORY_6_PART_2, ...CATEGORY_6_PART_3, ...CATEGORY_6_PART_4];
