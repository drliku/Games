import type { Lesson } from "@/types/lesson";

const CATEGORY_ID = "endgames";
const base = { categoryId: CATEGORY_ID, difficulty: "Intermediate+" as const, xpReward: 10 };

const ROOK_BEHIND = "r5k1/8/8/1P6/8/8/5K2/7R w - - 0 1";
const WRONG_BISHOP = "7k/8/8/7P/6K1/8/4B3/8 w - - 0 1";
const CONVERT = "3qk3/8/8/8/8/8/8/R2QK3 w - - 0 1";
const CAUGHT = "8/8/8/P7/2k5/8/8/K7 b - - 0 1";
const OPP = "8/8/4k3/8/8/3K4/8/8 w - - 0 1";
const KEY = "8/3k4/8/5K2/4P3/8/8/8 w - - 0 1";
const LUCENA = "1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1";
const OUTSIDE = "8/5pp1/8/4k3/P7/4K3/5PP1/8 w - - 0 1";
const CUT_OFF = "7r/8/5k2/8/3P4/8/3K4/R7 w - - 0 1";
const PHILIDOR = "8/4k3/8/3KP3/8/8/R7/7r b - - 0 1";

/* ------------------------------------------------------------------ */
/* 6.9 — Active Rooks                                                  */
/* ------------------------------------------------------------------ */

const activeRooks: Lesson = {
  ...base,
  id: "c6-10-rook-activity",
  title: "Active Rooks",
  description: "Put your rook behind your passed pawn.",
  objective: "Activate your rook behind a passed pawn.",
  estimatedMinutes: 4,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Behind the pawn",
      body: [
        "Tarrasch's famous rule: rooks belong behind passed pawns. From behind, the rook supports the pawn all the way and gains squares as the pawn advances.",
        "A rook in front of its own pawn just gets in the way.",
      ],
      board: { fen: ROOK_BEHIND, mode: "game", highlights: [{ squares: ["b5"], tone: "focus" }, { squares: ["b1"], tone: "target" }] },
    },
    {
      type: "move",
      id: "behind",
      title: "Activate the rook",
      body: ["Your b-pawn is passed."],
      prompt: "Put your rook behind the passed pawn.",
      board: { fen: ROOK_BEHIND, mode: "game" },
      solutions: [{ from: "h1", to: "b1" }],
      showLegalMoves: true,
      hints: ["Slide the rook along the first rank to the b-file."],
      legalButWrong: "That's legal, but the rook belongs on the b-file, behind the pawn.",
      feedback: { correct: "Rook behind the passer: every pawn step makes it stronger.", incorrect: "Rook to b1." },
    },
    {
      type: "complete",
      id: "done",
      title: "Active rooks",
      body: ["Your rooks will support your passed pawns."],
      recap: ["Rooks belong behind passed pawns.", "Active rooks beat passive rooks.", "From behind, the rook gains scope as the pawn advances."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 6.10 — Minor Piece Endings                                          */
/* ------------------------------------------------------------------ */

const minorPieces: Lesson = {
  ...base,
  id: "c6-11-minor-piece-endings",
  title: "Minor Piece Endings: The Wrong Bishop",
  description: "Why a bishop and rook pawn can fail to win.",
  objective: "Recognise the wrong-coloured bishop draw.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "An extra bishop that doesn't win",
      body: [
        "You have a bishop and an h-pawn against a lone king. Surprisingly, this is a draw when the bishop can't control the promotion square and the defending king reaches the corner.",
        "Your pawn promotes on h8, a dark square. Your bishop moves on light squares, so it can never drive the king out of h8.",
      ],
      board: { fen: WRONG_BISHOP, mode: "game", highlights: [{ squares: ["h8"], tone: "dark" }, { squares: ["e2"], tone: "focus" }] },
    },
    {
      type: "select-square",
      id: "promotion-square",
      title: "Find the promotion square",
      body: ["Where would the h-pawn promote?"],
      prompt: "Click the h-pawn's promotion square.",
      board: { fen: WRONG_BISHOP, mode: "game" },
      answers: ["h8"],
      hints: ["White pawns promote on the 8th rank."],
      feedback: { correct: "Right: h8, a dark square.", incorrect: "{square} isn't it. White's h-pawn promotes at the far end of the h-file." },
    },
    {
      type: "quiz",
      id: "draw",
      title: "Win or draw?",
      body: ["Black's king sits on h8, and your bishop is light-squared."],
      board: { fen: WRONG_BISHOP, mode: "game" },
      question: "Can White force a win here?",
      options: [
        { id: "draw", label: "No: the bishop can't control h8, so Black holds the corner" },
        { id: "win", label: "Yes, an extra bishop always wins" },
      ],
      correctOptionId: "draw",
      hints: ["Which squares can a light-squared bishop attack?"],
      feedback: { correct: "Right, it's a famous draw. With a dark-squared bishop, White would win.", incorrect: "Not here: the bishop can never attack h8, so the king can't be driven out." },
    },
    {
      type: "complete",
      id: "done",
      title: "Wrong bishop",
      body: ["You know one of the endgame's great traps."],
      recap: ["Rook pawn + bishop of the wrong colour can be a draw.", "Check the colour of the promotion square.", "As the defender, run your king to that corner."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 6.11 — Converting Material                                          */
/* ------------------------------------------------------------------ */

const converting: Lesson = {
  ...base,
  id: "c6-13-converting",
  title: "Converting Material Advantages",
  description: "Turn an extra piece into a simple win.",
  objective: "Trade into an easily winning ending.",
  estimatedMinutes: 4,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Simplify to win",
      body: [
        "You're a whole rook up. Black's only hope is the queen. Trade queens and you're left with king and rook against a lone king, a win you already know how to finish.",
      ],
      board: { fen: CONVERT, mode: "game", highlights: [{ squares: ["d1", "d8"], tone: "focus" }] },
    },
    {
      type: "move",
      id: "trade",
      title: "Trade queens",
      body: ["Black's queen on d8 is defended only by the king."],
      prompt: "Force the queen trade.",
      board: { fen: CONVERT, mode: "game" },
      solutions: [{ from: "d1", to: "d8" }],
      showLegalMoves: true,
      hints: ["Capture on d8. The king must recapture."],
      legalButWrong: "That's legal, but trading queens removes Black's only counterplay.",
      feedback: { correct: "Queens off! Rook and king against king is a textbook win.", incorrect: "Trade queens." },
    },
    {
      type: "complete",
      id: "done",
      title: "Converting",
      body: ["You turn advantages into wins without drama."],
      recap: ["When ahead, trade the opponent's active pieces.", "Aim for endings you know how to win.", "Keep your king safe while simplifying."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 6.12 — Endgame Review                                               */
/* ------------------------------------------------------------------ */

const review: Lesson = {
  ...base,
  id: "c6-15-endgame-review",
  title: "Endgame Review",
  description: "Squares, opposition, key squares and the Lucena.",
  objective: "Review the core endgame techniques.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "Endgame review",
      body: ["Four core techniques, one position each."],
      board: { fen: KEY, mode: "game" },
    },
    {
      type: "quiz",
      id: "square",
      title: "1. Rule of the square",
      body: ["Black to move."],
      board: { fen: CAUGHT, mode: "game" },
      question: "Can the black king catch the a-pawn?",
      options: [
        { id: "yes", label: "Yes" },
        { id: "no", label: "No" },
      ],
      correctOptionId: "yes",
      hints: ["Can the king step into the square a5-d8?"],
      feedback: { correct: "Yes: Kb5 steps into the square.", incorrect: "Kb5 is inside the square, so the king catches it." },
    },
    {
      type: "move",
      id: "opposition",
      title: "2. Opposition",
      body: ["Face the black king with one square between."],
      prompt: "Take the opposition.",
      board: { fen: OPP, mode: "game" },
      solutions: [{ from: "d3", to: "e4" }],
      showLegalMoves: true,
      hints: ["e4."],
      legalButWrong: "That's legal, but it isn't the opposition.",
      feedback: { correct: "Opposition taken.", incorrect: "Take the opposition." },
    },
    {
      type: "select-square",
      id: "key",
      title: "3. Key squares",
      body: ["For a pawn on e4: two ranks ahead."],
      prompt: "Click a key square.",
      board: { fen: KEY, mode: "game" },
      answers: ["d6", "e6", "f6"],
      hints: ["d6, e6 or f6."],
      feedback: { correct: "Key square found.", incorrect: "{square} isn't a key square." },
    },
    {
      type: "move",
      id: "lucena",
      title: "4. Lucena",
      body: ["Start building the bridge."],
      prompt: "Play the first move of the bridge method.",
      board: { fen: LUCENA, mode: "game" },
      solutions: [{ from: "c1", to: "d1" }],
      showLegalMoves: true,
      hints: ["Cut the king off with a check on the d-file."],
      legalButWrong: "That's legal, but the bridge starts with a check that cuts off the black king.",
      feedback: { correct: "Rd1+ cuts the king off. Next comes Rd4.", incorrect: "Start with Rd1+." },
    },
    {
      type: "complete",
      id: "done",
      title: "Review complete",
      body: ["Your endgame foundations are solid."],
      recap: ["Square rule for pawn races.", "Opposition and key squares in king and pawn endings.", "Lucena: build a bridge."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 6.13 — Endgame Challenge                                            */
/* ------------------------------------------------------------------ */

const challenge: Lesson = {
  ...base,
  id: "c6-16-endgame-challenge",
  title: "Endgame Challenge",
  description: "Four endgame decisions.",
  objective: "Prove your endgame technique.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "The Endgame Challenge",
      body: ["Decoy pawns, cut-offs, defence and rook placement."],
      board: { fen: OUTSIDE, mode: "game" },
    },
    {
      type: "move",
      id: "outside",
      title: "1. Decoy",
      body: ["Use your outside passed pawn."],
      prompt: "Push the outside passed pawn.",
      board: { fen: OUTSIDE, mode: "game" },
      solutions: [{ from: "a4", to: "a5" }],
      showLegalMoves: true,
      hints: ["a5."],
      legalButWrong: "That's legal, but the a-pawn is your trump.",
      feedback: { correct: "The black king must chase it.", incorrect: "Push the a-pawn." },
    },
    {
      type: "move",
      id: "cut",
      title: "2. Cut off",
      body: ["Keep the black king away from your d-pawn."],
      prompt: "Cut the king off along the e-file.",
      board: { fen: CUT_OFF, mode: "game" },
      solutions: [{ from: "a1", to: "e1" }],
      showLegalMoves: true,
      hints: ["Re1."],
      legalButWrong: "That's legal, but it doesn't cut the king off.",
      feedback: { correct: "King cut off.", incorrect: "Cut the king off." },
    },
    {
      type: "move",
      id: "philidor",
      title: "3. Defend",
      body: ["You're Black, a pawn down."],
      prompt: "Set up the Philidor defence.",
      board: { fen: PHILIDOR, mode: "game", orientation: "black" },
      solutions: [{ from: "h1", to: "h6" }],
      showLegalMoves: true,
      hints: ["Rook to your third rank: h6."],
      legalButWrong: "That's legal, but the Philidor defence puts the rook on the 6th rank.",
      feedback: { correct: "Philidor position: a draw.", incorrect: "Rook to h6." },
    },
    {
      type: "move",
      id: "behind",
      title: "4. Rook placement",
      body: ["Your b-pawn is passed."],
      prompt: "Put your rook in the best place.",
      board: { fen: ROOK_BEHIND, mode: "game" },
      solutions: [{ from: "h1", to: "b1" }],
      showLegalMoves: true,
      hints: ["Behind the passed pawn."],
      legalButWrong: "That's legal, but rooks belong behind passed pawns.",
      feedback: { correct: "Challenge passed! The rook belongs behind the passed pawn.", incorrect: "Behind the pawn." },
    },
    {
      type: "complete",
      id: "done",
      title: "Endgame Challenge passed!",
      body: ["You've mastered the essential endgames. Three expert lessons remain in this category."],
      recap: ["Outside passed pawns decoy the king.", "Cut off the king with your rook.", "Philidor to defend, Lucena to win."],
    },
  ],
};

export const CATEGORY_6_PART_3: Lesson[] = [activeRooks, minorPieces, converting, review, challenge];
