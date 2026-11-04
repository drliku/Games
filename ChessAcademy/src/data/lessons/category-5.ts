import type { Lesson } from "@/types/lesson";
import type { LessonSlot } from "@/types/curriculum";
import { fileSquares } from "@/lib/chess/squares";
import { CATEGORY_5_PART_2 } from "./category-5-part2";
import { CATEGORY_5_PART_3 } from "./category-5-part3";

const CATEGORY_ID = "middlegame";
const base = { categoryId: CATEGORY_ID, difficulty: "Intermediate" as const, xpReward: 10 };

export const CATEGORY_5_SLOTS: LessonSlot[] = [
  ["c5-01-open-files", "Open Files", "playable"],
  ["c5-02-outposts", "Outposts", "playable"],
  ["c5-03-weak-squares", "Weak Squares", "playable"],
  ["c5-04-coordination", "Piece Coordination", "playable"],
  ["c5-05-attacking-the-king", "Attacking the King", "playable"],
  ["c5-06-pawn-breaks", "Pawn Breaks", "playable"],
  ["c5-07-king-safety", "King Safety in the Middlegame", "playable"],
  ["c5-08-attacking-plans", "Attacking Plans", "playable"],
  ["c5-09-defensive-strategies", "Defensive Strategies", "playable"],
  ["c5-10-good-bad-bishops", "Good and Bad Bishops", "playable"],
  ["c5-11-seventh-rank", "Rooks on the Seventh Rank", "playable"],
  ["c5-12-space", "Space Advantage", "playable"],
  ["c5-13-trading", "When to Trade Pieces", "playable"],
  ["c5-14-positional-advantages", "Positional Advantages", "playable"],
  ["c5-15-middlegame-review", "Middlegame Review", "playable"],
  ["c5-16-middlegame-challenge", "Middlegame Challenge", "playable"],
].map(([id, title, status], i) => ({ id, categoryId: CATEGORY_ID, order: i + 1, title, status: status as LessonSlot["status"] }));

/* ------------------------------------------------------------------ */
/* 5.1 — Open Files                                                    */
/* ------------------------------------------------------------------ */

const OPEN_FILE = "r4rk1/pp3ppp/2p1p3/8/8/2P1P3/PP3PPP/R4RK1 w - - 0 1";
const DOUBLE_ROOKS = "r4rk1/pp3ppp/2p1p3/8/8/2P1P3/R4PPP/3R2K1 w - - 0 1";

const openFiles: Lesson = {
  ...base,
  id: "c5-01-open-files",
  title: "Open Files",
  description: "Rooks need open lines to come alive.",
  objective: "Occupy and double on an open file.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Highways for rooks",
      body: [
        "An open file has no pawns of either colour on it. A rook there can travel all the way into the enemy camp.",
        "Here the d-file is completely open. Whoever controls it first gains an advantage.",
      ],
      board: { fen: OPEN_FILE, mode: "game", highlights: [{ squares: fileSquares("d"), tone: "path" }] },
    },
    {
      type: "move",
      id: "occupy",
      title: "Take the file",
      body: ["Either rook can do it."],
      prompt: "Put a rook on the open d-file.",
      board: { fen: OPEN_FILE, mode: "game" },
      solutions: [
        { from: "a1", to: "d1" },
        { from: "f1", to: "d1" },
      ],
      showLegalMoves: true,
      hints: ["Slide a rook along the first rank to d1."],
      legalButWrong: "That's legal, but your rook should claim the open d-file.",
      feedback: { correct: "Your rook controls the open file.", incorrect: "Put a rook on the d-file." },
    },
    {
      type: "move",
      id: "double",
      title: "Double your rooks",
      body: ["Two rooks on the same file support each other and are very hard to challenge."],
      prompt: "Double your rooks on the d-file.",
      board: { fen: DOUBLE_ROOKS, mode: "game" },
      solutions: [{ from: "a2", to: "d2" }],
      showLegalMoves: true,
      hints: ["Bring the a2 rook across to d2."],
      legalButWrong: "That's legal, but it doesn't put both rooks on the d-file.",
      feedback: { correct: "Doubled rooks: a powerful battery on the open file.", incorrect: "Double the rooks." },
    },
    {
      type: "complete",
      id: "done",
      title: "Open files",
      body: ["Your rooks know where to go."],
      recap: ["Open file: no pawns on it.", "Rooks belong on open files.", "Doubling rooks makes the file yours."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 5.2 — Outposts                                                      */
/* ------------------------------------------------------------------ */

const OUTPOST = "6k1/pp2bppp/3p4/4p3/4P3/2N5/PP3PPP/6K1 w - - 0 1";

const outposts: Lesson = {
  ...base,
  id: "c5-02-outposts",
  title: "Outposts",
  description: "A square where your piece can never be chased away by a pawn.",
  objective: "Find outposts and plant a knight on one.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "A safe home",
      body: [
        "An outpost is a square in the enemy half that no enemy pawn can ever attack, ideally supported by one of your pawns.",
        "Black has no c-pawn and the e-pawn has already passed e6, so no black pawn can ever attack d5. Your e4 pawn supports it.",
      ],
      board: { fen: OUTPOST, mode: "game", highlights: [{ squares: ["d5"], tone: "target" }, { squares: ["e4"], tone: "focus" }] },
    },
    {
      type: "move",
      id: "plant",
      title: "Plant the knight",
      body: ["Knights love outposts: from d5 the knight reaches deep into Black's position."],
      prompt: "Put your knight on the outpost.",
      board: { fen: OUTPOST, mode: "game" },
      solutions: [{ from: "c3", to: "d5" }],
      showLegalMoves: true,
      hints: ["The outpost is d5, supported by your e4 pawn."],
      legalButWrong: "That's legal, but the knight belongs on the d5 outpost.",
      feedback: { correct: "A knight on an outpost: strong, safe and permanent.", incorrect: "Plant the knight on d5." },
    },
    {
      type: "quiz",
      id: "why",
      title: "Why is it so strong?",
      body: ["Think about how Black could remove the knight."],
      question: "Why is a knight on an outpost so hard to dislodge?",
      options: [
        { id: "pawns", label: "No enemy pawn can ever attack it" },
        { id: "jump", label: "Knights can't be captured" },
        { id: "center", label: "Pieces in the center can't be attacked" },
      ],
      correctOptionId: "pawns",
      hints: ["Pawns are the cheapest pieces to chase a knight away with."],
      feedback: { correct: "Exactly. Black would have to give up a piece to remove it.", incorrect: "Pieces can attack it, but without a pawn to chase it, Black must trade a piece for it." },
    },
    {
      type: "complete",
      id: "done",
      title: "Outposts",
      body: ["You can find permanent homes for your pieces."],
      recap: ["An outpost can never be attacked by enemy pawns.", "Support it with your own pawn.", "Knights are the best outpost pieces."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 5.3 — Weak Squares                                                  */
/* ------------------------------------------------------------------ */

const WEAK = "5rk1/pp3p1p/2p1p1p1/3p4/3P4/8/PPP2PPP/2B2RK1 w - - 0 1";

const weakSquares: Lesson = {
  ...base,
  id: "c5-03-weak-squares",
  title: "Weak Squares",
  description: "Pawn moves leave holes that can never be repaired.",
  objective: "Spot weak squares and occupy them.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Holes in the camp",
      body: [
        "Black's pawn on g6 has left g7. Now no black pawn can ever defend f6 or h6. These squares are weak, or “holes”.",
        "Pawns can't move backwards, so weak squares stay weak for the rest of the game.",
      ],
      board: { fen: WEAK, mode: "game", highlights: [{ squares: ["f6", "h6"], tone: "target" }, { squares: ["g6"], tone: "focus" }] },
    },
    {
      type: "select-square",
      id: "spot",
      title: "Find a hole",
      body: ["Which squares next to Black's king can no black pawn ever defend?"],
      prompt: "Click one of the weak squares around Black's king.",
      board: { fen: WEAK, mode: "game" },
      answers: ["f6", "h6"],
      hints: ["The pawn that used to defend them is gone from g7."],
      feedback: {
        correct: "Right. No black pawn can ever cover that square.",
        incorrect: "{square} isn't one of the holes. Look for the squares the g7 pawn used to guard: f6 and h6.",
      },
    },
    {
      type: "move",
      id: "occupy",
      title: "Use the hole",
      body: ["Your bishop can reach one of the holes, and hit the rook on f8 at the same time."],
      prompt: "Put your bishop on the weak h6 square.",
      board: { fen: WEAK, mode: "game" },
      solutions: [{ from: "c1", to: "h6" }],
      showLegalMoves: true,
      hints: ["The diagonal c1, d2, e3, f4, g5, h6 is open."],
      legalButWrong: "That's legal, but the bishop belongs on the hole at h6.",
      feedback: { correct: "Your bishop sits on the hole and attacks the rook.", incorrect: "Occupy h6." },
    },
    {
      type: "complete",
      id: "done",
      title: "Weak squares",
      body: ["You can see holes in your opponent's position."],
      recap: ["A weak square can't be defended by a pawn.", "Pawn moves create weaknesses permanently.", "Occupy weak squares with your pieces."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 5.4 — Piece Coordination                                            */
/* ------------------------------------------------------------------ */

const BATTERY_SETUP = "5rk1/5pp1/8/8/8/8/2B2PPP/3Q2K1 w - - 0 1";

const coordination: Lesson = {
  ...base,
  id: "c5-04-coordination",
  title: "Piece Coordination",
  description: "Pieces working together are stronger than the sum of their parts.",
  objective: "Build a queen-and-bishop battery.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Batteries",
      body: [
        "A battery is two pieces lined up on the same line, like a queen in front of a bishop on a diagonal.",
        "The front piece attacks with the back piece's support. Here the h7 square is the target: Black's h-pawn is gone.",
      ],
      board: { fen: BATTERY_SETUP, mode: "game", highlights: [{ squares: ["c2", "d1"], tone: "focus" }, { squares: ["h7"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "build",
      title: "Build the battery",
      body: ["Line your queen up in front of the bishop on the b1-h7 diagonal."],
      prompt: "Form a queen-and-bishop battery aimed at h7.",
      board: { fen: BATTERY_SETUP, mode: "game" },
      solutions: [{ from: "d1", to: "d3" }],
      showLegalMoves: true,
      hints: ["The bishop on c2 looks along c2, d3, e4, f5, g6, h7. Put the queen on d3."],
      legalButWrong: "That's legal, but the queen isn't lined up with the bishop on the diagonal to h7.",
      feedback: { correct: "Battery built! You now threaten Qh7 checkmate.", incorrect: "Build the battery." },
    },
    {
      type: "complete",
      id: "done",
      title: "Coordination",
      body: ["Your pieces work as a team."],
      recap: ["A battery lines up two pieces on one line.", "The back piece supports the front piece's attack.", "Aim batteries at weak squares near the king."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 5.5 — Attacking the King                                            */
/* ------------------------------------------------------------------ */

const BATTERY_MATE = "5rk1/5pp1/8/8/8/3Q4/2B2PPP/6K1 w - - 0 1";

const attack: Lesson = {
  ...base,
  id: "c5-05-attacking-the-king",
  title: "Attacking the King",
  description: "Bring more attackers than your opponent has defenders.",
  objective: "Finish an attack with a supported queen.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Count attackers and defenders",
      body: [
        "An attack on the king succeeds when you bring more pieces to a square than your opponent can defend it with.",
        "Here your queen and bishop both hit h7. Only the black king defends it.",
      ],
      board: { fen: BATTERY_MATE, mode: "game", highlights: [{ squares: ["d3", "c2"], tone: "focus" }, { squares: ["h7"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "mate",
      title: "Strike",
      body: ["Two attackers against one defender."],
      prompt: "Deliver checkmate.",
      board: { fen: BATTERY_MATE, mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Qh7 is protected by the bishop, so the king can't capture."],
      feedback: { correct: "Checkmate! The bishop's support made the queen untouchable.", incorrect: "Find the checkmate." },
    },
    {
      type: "quiz",
      id: "principle",
      title: "Attacking principle",
      body: ["Think about the count you just used."],
      question: "When does an attack on a square usually succeed?",
      options: [
        { id: "more", label: "When you have more attackers than the opponent has defenders" },
        { id: "queen", label: "Whenever the queen joins" },
        { id: "fast", label: "When you attack as early as possible" },
      ],
      correctOptionId: "more",
      hints: ["Count both sides."],
      feedback: { correct: "Right. Count attackers and defenders before you strike.", incorrect: "A lone queen is easily repelled. The count of attackers versus defenders decides." },
    },
    {
      type: "complete",
      id: "done",
      title: "King hunter",
      body: ["You know how to finish an attack."],
      recap: ["Count attackers versus defenders.", "Supported queens next to the king often mate.", "Line up pieces before striking."],
    },
  ],
};

export const CATEGORY_5_LESSONS: Lesson[] = [openFiles, outposts, weakSquares, coordination, attack, ...CATEGORY_5_PART_2, ...CATEGORY_5_PART_3];
