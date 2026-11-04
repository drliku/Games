import type { Lesson } from "@/types/lesson";

const CATEGORY_ID = "middlegame";
const base = { categoryId: CATEGORY_ID, difficulty: "Intermediate" as const, xpReward: 10 };

const FRENCH_TWO = "rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3";
const TRADE_ROOKS = "3rk3/pp6/8/8/8/2N5/PP6/3R2K1 w - - 0 1";
const OPEN_FILE = "r4rk1/pp3ppp/2p1p3/8/8/2P1P3/PP3PPP/R4RK1 w - - 0 1";
const OUTPOST = "6k1/pp2bppp/3p4/4p3/4P3/2N5/PP3PPP/6K1 w - - 0 1";
const BISHOPS = "6k1/8/8/3P2B1/2P1P3/8/4B3/6K1 w - - 0 1";
const SEVENTH = "6k1/ppp2pp1/7p/8/8/8/5PPP/3R2K1 w - - 0 1";
const BATTERY_DEFENCE = "5rk1/5pp1/8/8/8/3Q4/2B2PPP/6K1 b - - 0 1";
const FRENCH_ADVANCE = "rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3";
const BATTERY_MATE = "5rk1/5pp1/8/8/8/3Q4/2B2PPP/6K1 w - - 0 1";

/* ------------------------------------------------------------------ */
/* 5.12 — Space Advantage                                              */
/* ------------------------------------------------------------------ */

const space: Lesson = {
  ...base,
  id: "c5-12-space",
  title: "Space Advantage",
  description: "Advanced pawns give your pieces more room.",
  objective: "Gain space with a pawn advance.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Room to manoeuvre",
      body: [
        "Space means how much of the board you control. Pawns that have advanced further take squares away from the opponent and give your pieces room behind them.",
        "The side with less space often finds its pieces getting in each other's way.",
      ],
      board: { fen: FRENCH_TWO, mode: "game", highlights: [{ squares: ["e5"], tone: "target" }] },
    },
    {
      type: "move",
      id: "advance",
      title: "Gain space",
      body: ["Black's e6-d5 chain challenges your center. Advancing past it grabs space on the kingside."],
      prompt: "Advance your e-pawn to gain space.",
      board: { fen: FRENCH_TWO, mode: "game" },
      solutions: [{ from: "e4", to: "e5" }],
      showLegalMoves: true,
      hints: ["Push the e-pawn one square."],
      legalButWrong: "That's legal, but this task is about gaining space with the e-pawn.",
      feedback: { correct: "Your pawn on e5 takes d6 and f6 away from Black's pieces. That's the Advance French.", incorrect: "Push e4 to e5." },
    },
    {
      type: "quiz",
      id: "cramped",
      title: "The cramped side",
      body: ["Think about Black's knight on g8 after e5."],
      question: "Which is a typical problem for the side with less space?",
      options: [
        { id: "room", label: "Its pieces have fewer good squares and get in each other's way" },
        { id: "illegal", label: "It can't castle" },
        { id: "nothing", label: "Nothing: space doesn't matter" },
      ],
      correctOptionId: "room",
      hints: ["f6 is no longer available for the knight."],
      feedback: { correct: "Right. Cramped sides often free themselves with pawn breaks or trades.", incorrect: "Space matters: less room means fewer good squares for your pieces." },
    },
    {
      type: "complete",
      id: "done",
      title: "Space",
      body: ["You know how to grab room on the board."],
      recap: ["Advanced pawns control more squares.", "More space gives your pieces room.", "The cramped side should trade pieces or break with pawns."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 5.13 — When to Trade                                                */
/* ------------------------------------------------------------------ */

const trading: Lesson = {
  ...base,
  id: "c5-13-trading",
  title: "When to Trade Pieces",
  description: "Ahead in material? Trade pieces.",
  objective: "Simplify into a winning position when you're ahead.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Simplify when ahead",
      body: [
        "When you're ahead in material, trading pieces makes your advantage bigger in relative terms and removes your opponent's counterplay.",
        "When you're behind, avoid trades and keep pieces on to create chances.",
      ],
      examples: [
        { label: "Ahead", text: "Trade pieces (not pawns)." },
        { label: "Behind", text: "Avoid trades; look for activity." },
      ],
      board: { fen: TRADE_ROOKS, mode: "game", highlights: [{ squares: ["d1", "d8"], tone: "focus" }, { squares: ["c3"], tone: "path" }] },
    },
    {
      type: "move",
      id: "trade",
      title: "Trade rooks",
      body: ["You're a knight up. Black's only active piece is the rook on d8."],
      prompt: "Offer the rook trade.",
      board: { fen: TRADE_ROOKS, mode: "game" },
      solutions: [{ from: "d1", to: "d8" }],
      showLegalMoves: true,
      hints: ["Capture on d8. The king will recapture, leaving you a knight up with no rooks."],
      legalButWrong: "That's legal, but trading the rooks is the cleanest way to convert your extra knight.",
      feedback: { correct: "Rooks traded. A knight-up ending with no counterplay is easy to win.", incorrect: "Trade rooks." },
    },
    {
      type: "complete",
      id: "done",
      title: "Trading",
      body: ["You know when to simplify."],
      recap: ["Ahead: trade pieces.", "Behind: keep pieces on.", "Don't trade your active pieces for passive ones."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 5.14 — Positional Advantages                                        */
/* ------------------------------------------------------------------ */

const positional: Lesson = {
  ...base,
  id: "c5-14-positional-advantages",
  title: "Positional Advantages",
  description: "The small edges that add up to a win.",
  objective: "Recognise the main positional advantages.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Beyond material",
      body: ["Material isn't everything. These advantages often decide games between players of equal material:"],
      examples: [
        { label: "Space", text: "More room for your pieces." },
        { label: "Piece quality", text: "Outposts, good bishops, active rooks." },
        { label: "Pawn structure", text: "Fewer weaknesses, passed pawns." },
        { label: "King safety", text: "Your king safer than theirs." },
      ],
      board: { fen: OUTPOST, mode: "game", highlights: [{ squares: ["d5"], tone: "target" }] },
    },
    {
      type: "select-square",
      id: "outpost",
      title: "Find the strong square",
      body: ["No black pawn can ever attack one central square here."],
      prompt: "Click the outpost for your knight.",
      board: { fen: OUTPOST, mode: "game" },
      answers: ["d5"],
      hints: ["Supported by your e4 pawn, and Black has no c-pawn."],
      feedback: { correct: "Yes, d5 is a permanent outpost.", incorrect: "{square} isn't the outpost. Look for the central square supported by e4." },
    },
    {
      type: "quiz",
      id: "combine",
      title: "Adding them up",
      body: ["Strong players collect small advantages."],
      question: "How do positional advantages usually win games?",
      options: [
        { id: "accumulate", label: "They add up until a tactic or a winning ending appears" },
        { id: "instant", label: "They win material immediately" },
        { id: "never", label: "They don't; only material matters" },
      ],
      correctOptionId: "accumulate",
      hints: ["Think long term."],
      feedback: { correct: "Exactly. Positional pressure creates the tactics that finish the game.", incorrect: "They rarely win at once, but they build pressure that eventually wins material." },
    },
    {
      type: "complete",
      id: "done",
      title: "Positional play",
      body: ["You see more than just material."],
      recap: ["Space, piece quality, structure and king safety.", "Small advantages accumulate.", "Pressure creates tactics."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 5.15 — Middlegame Review                                            */
/* ------------------------------------------------------------------ */

const review: Lesson = {
  ...base,
  id: "c5-15-middlegame-review",
  title: "Middlegame Review",
  description: "Open files, outposts, bishops and the seventh rank.",
  objective: "Review the key middlegame ideas.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "Middlegame review",
      body: ["Four positions, four ideas from this category."],
      board: { fen: OPEN_FILE, mode: "game" },
    },
    {
      type: "move",
      id: "file",
      title: "1. Open file",
      body: ["The d-file is open."],
      prompt: "Put a rook on the open file.",
      board: { fen: OPEN_FILE, mode: "game" },
      solutions: [
        { from: "a1", to: "d1" },
        { from: "f1", to: "d1" },
      ],
      showLegalMoves: true,
      hints: ["Either rook to d1."],
      legalButWrong: "That's legal, but your rook belongs on the open file.",
      feedback: { correct: "Open file claimed.", incorrect: "Use the open file." },
    },
    {
      type: "move",
      id: "outpost",
      title: "2. Outpost",
      body: ["Black can never chase a knight from d5 with a pawn."],
      prompt: "Plant your knight on the outpost.",
      board: { fen: OUTPOST, mode: "game" },
      solutions: [{ from: "c3", to: "d5" }],
      showLegalMoves: true,
      hints: ["d5."],
      legalButWrong: "That's legal, but the knight belongs on d5.",
      feedback: { correct: "Knight on the outpost.", incorrect: "Use the outpost." },
    },
    {
      type: "select-square",
      id: "bishop",
      title: "3. Bad bishop",
      body: ["White's pawns are on light squares."],
      prompt: "Click White's bad bishop.",
      board: { fen: BISHOPS, mode: "game" },
      answers: ["e2"],
      hints: ["The bishop on the same colour as the pawns."],
      feedback: { correct: "Right, the e2 bishop.", incorrect: "{square} isn't the bad bishop." },
    },
    {
      type: "move",
      id: "seventh",
      title: "4. Seventh rank",
      body: ["The d-file leads straight to Black's 7th rank."],
      prompt: "Invade the seventh rank.",
      board: { fen: SEVENTH, mode: "game" },
      solutions: [{ from: "d1", to: "d7" }],
      showLegalMoves: true,
      hints: ["d7."],
      legalButWrong: "That's legal, but the rook is strongest on the 7th rank.",
      feedback: { correct: "Rook on the seventh, eyeing c7 and f7.", incorrect: "Invade on d7." },
    },
    {
      type: "complete",
      id: "done",
      title: "Review complete",
      body: ["Your middlegame toolkit is in good shape."],
      recap: ["Rooks on open files and the 7th rank.", "Knights on outposts.", "Watch out for bad bishops."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 5.16 — Middlegame Challenge                                         */
/* ------------------------------------------------------------------ */

const challenge: Lesson = {
  ...base,
  id: "c5-16-middlegame-challenge",
  title: "Middlegame Challenge",
  description: "Attack, defend and break.",
  objective: "Solve three middlegame tasks.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "Middlegame Challenge",
      body: ["A pawn break, a defence and a finishing blow."],
      board: { fen: FRENCH_ADVANCE, mode: "game", orientation: "black" },
    },
    {
      type: "move",
      id: "break",
      title: "1. Break",
      body: ["You're Black against White's d4-e5 chain."],
      prompt: "Play a pawn break.",
      board: { fen: FRENCH_ADVANCE, mode: "game", orientation: "black" },
      solutions: [
        { from: "c7", to: "c5" },
        { from: "f7", to: "f6" },
      ],
      showLegalMoves: true,
      hints: ["...c5 or ...f6."],
      legalButWrong: "That's legal, but it doesn't challenge White's chain.",
      feedback: { correct: "Pawn break!", incorrect: "Find a pawn break." },
    },
    {
      type: "move",
      id: "defend",
      title: "2. Defend",
      body: ["You're Black. White threatens Qh7 mate."],
      prompt: "Stop the checkmate threat.",
      board: { fen: BATTERY_DEFENCE, mode: "game", orientation: "black" },
      solutions: { goal: "stop-mate" },
      showLegalMoves: true,
      hints: ["Block the diagonal or give your king room."],
      feedback: { correct: "Defended!", incorrect: "Stop the mate." },
    },
    {
      type: "move",
      id: "attack",
      title: "3. Attack",
      body: ["Now you're White with the same battery."],
      prompt: "Deliver checkmate.",
      board: { fen: BATTERY_MATE, mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["The bishop supports the queen on h7."],
      feedback: { correct: "Checkmate! Category 5 complete.", incorrect: "Find the mate." },
    },
    {
      type: "complete",
      id: "done",
      title: "Category 5 complete!",
      body: ["You can plan, attack and defend in the middlegame."],
      recap: ["Break pawn chains at the right moment.", "Defend calmly against batteries.", "Line up pieces before striking."],
    },
  ],
};

export const CATEGORY_5_PART_3: Lesson[] = [space, trading, positional, review, challenge];
