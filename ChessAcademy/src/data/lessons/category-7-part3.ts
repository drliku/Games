import type { Lesson } from "@/types/lesson";

const CATEGORY_ID = "advanced-tactics";
const base = { categoryId: CATEGORY_ID, difficulty: "Advanced" as const, xpReward: 10 };

const INTERFERE = "1r6/3P4/B5k1/8/8/8/5PKP/8 w - - 0 1";
const XRAY = "3q2k1/3r1pp1/1Q5p/8/8/8/5PPP/3R2K1 w - - 0 1";
const XRAY_MATE = "3q2k1/3r1ppp/1Q6/8/8/8/5PPP/3R2K1 w - - 0 1";
const DESPERADO = "Nk6/ppr2ppp/8/8/8/8/5PPP/6K1 w - - 0 1";
const EXAM_INTERFERE = "8/5pk1/8/8/7K/4n3/4p3/1R6 b - - 0 1";
const EXAM_XRAY = "4r1k1/5ppp/8/8/8/2q5/4RPPP/4Q1K1 b - - 0 1";
const EXAM_DESPERADO = "6k1/5ppp/8/8/8/8/5RPP/6Kn b - - 0 1";
const EXAM_FORK = "4k3/pp3ppp/8/8/7b/8/PP3PPP/3Q2K1 w - - 0 1";

/* ------------------------------------------------------------------ */
/* 7.11 — Interference                                                 */
/* ------------------------------------------------------------------ */

const interference: Lesson = {
  ...base,
  id: "c7-11-interference",
  title: "Interference",
  description: "Cut the line between a defender and what it guards.",
  objective: "Block a defender's line with a piece it can't safely take.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Cut the line",
      body: [
        "Your d-pawn wants to queen on d8. Black's rook on b8 guards that square along the back rank.",
        "Put a piece in the way on c8, and the rook no longer sees d8. If the rook takes it, your pawn captures on c8 and queens anyway.",
      ],
      board: { fen: INTERFERE, mode: "game", highlights: [{ squares: ["b8"], tone: "focus" }, { squares: ["c8"], tone: "target" }, { squares: ["d8"], tone: "path" }] },
    },
    {
      type: "move",
      id: "interfere",
      title: "Block the defender",
      body: ["White to move."],
      prompt: "Cut the rook off from the promotion square.",
      board: { fen: INTERFERE, mode: "game" },
      solutions: [{ from: "a6", to: "c8" }],
      then: [{ reply: { from: "b8", to: "c8" }, solutions: [{ from: "d7", to: "c8", promotion: "q" }], prompt: "The rook took the bishop. Capture it and queen." }],
      showLegalMoves: true,
      hints: ["Your bishop can reach c8, between the rook and d8."],
      legalButWrong: "That's legal, but the rook still guards d8. Put a piece between them.",
      feedback: { correct: "Interference! The rook took the bait and your pawn queened anyway.", incorrect: "Block the back rank on c8." },
    },
    {
      type: "quiz",
      id: "why",
      title: "Why it works",
      body: ["After Bc8, Black has nothing better than taking the bishop."],
      question: "Why couldn't Black just leave the bishop alone?",
      options: [
        { id: "queen", label: "With the rook's line blocked, d8=Q comes next" },
        { id: "mate", label: "Bc8 threatens checkmate" },
        { id: "rook", label: "The bishop attacks the rook" },
      ],
      correctOptionId: "queen",
      hints: ["What does the rook on b8 no longer guard?"],
      feedback: { correct: "Right. Take it or not, the pawn queens.", incorrect: "Look at d8: the rook can't see it anymore, so the pawn simply queens." },
    },
    {
      type: "complete",
      id: "done",
      title: "Interference",
      body: ["You can cut a defender off from its job."],
      recap: ["Find the line a defender relies on.", "Put a piece on that line.", "Best of all: a square where capturing doesn't help either."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 7.12 — X-Ray Attacks                                                */
/* ------------------------------------------------------------------ */

const xRay: Lesson = {
  ...base,
  id: "c7-12-x-ray",
  title: "X-Ray Attacks",
  description: "A piece that works through an enemy piece.",
  objective: "Use a line piece that sees through an enemy piece.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Seeing through",
      body: [
        "Black's queen on d8 is attacked by your queen and defended by the rook on d7. It looks safe.",
        "But your rook on d1 looks through the black rook. Once that rook recaptures on d8, your rook takes on d8 too. That's an x-ray.",
      ],
      board: { fen: XRAY, mode: "game", highlights: [{ squares: ["d1"], tone: "focus" }, { squares: ["d7", "d8"], tone: "path" }] },
    },
    {
      type: "move",
      id: "win",
      title: "X-ray for material",
      body: ["White to move. Black's king has an escape square on h7."],
      prompt: "Win material with the x-ray.",
      board: { fen: XRAY, mode: "game" },
      solutions: [{ from: "b6", to: "d8" }],
      then: [{ reply: { from: "d7", to: "d8" }, solutions: [{ from: "d1", to: "d8" }], prompt: "The rook recaptured. Now your rook sees d8." }],
      showLegalMoves: true,
      hints: ["Trade queens on d8 first. Who recaptures, and who takes back?"],
      legalButWrong: "That's legal, but your rook on d1 is ready to x-ray through to d8.",
      feedback: { correct: "Queen for queen, plus a whole rook. Your rook saw straight through.", incorrect: "Take on d8." },
    },
    {
      type: "move",
      id: "mate",
      title: "X-ray for mate",
      body: ["Same idea, but now the black king has no escape square."],
      prompt: "Checkmate in two.",
      board: { fen: XRAY_MATE, mode: "game" },
      solutions: [{ from: "b6", to: "d8" }],
      then: [{ reply: { from: "d7", to: "d8" }, solutions: { goal: "checkmate" }, prompt: "Finish it." }],
      showLegalMoves: true,
      hints: ["Qxd8+ forces the rook to take. Then the back rank is yours."],
      legalButWrong: "That's legal, but there's a forced mate in two.",
      feedback: { correct: "Back-rank mate through the x-ray!", incorrect: "Find the mate." },
    },
    {
      type: "complete",
      id: "done",
      title: "X-rays",
      body: ["You see through enemy pieces."],
      recap: ["Line pieces can support a square through an enemy piece.", "Trade first, then the piece behind takes over.", "Count defenders along the whole line."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 7.13 — Desperado Pieces                                             */
/* ------------------------------------------------------------------ */

const desperado: Lesson = {
  ...base,
  id: "c7-13-desperado",
  title: "Desperado Pieces",
  description: "A doomed piece should go down fighting.",
  objective: "Sell a lost piece for as much as possible.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Lost anyway",
      body: [
        "Your knight on a8 is trapped. Black's king attacks it, and the a7 pawn covers b6, its only empty square.",
        "A piece that is lost anyway is a desperado. Before it goes, make it take something with it.",
      ],
      board: { fen: DESPERADO, mode: "game", highlights: [{ squares: ["a8"], tone: "focus" }, { squares: ["b8"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "desperado",
      title: "Go down fighting",
      body: ["White to move."],
      prompt: "Get the most for your doomed knight.",
      board: { fen: DESPERADO, mode: "game" },
      solutions: [{ from: "a8", to: "c7" }],
      showLegalMoves: true,
      hints: ["The knight can still capture something on its way out."],
      legalButWrong: "That's legal, but Black will just take the knight for free. Make it capture first.",
      feedback: { correct: "Desperado! Black takes the knight, but you've won a rook for it.", incorrect: "Take the rook on c7." },
    },
    {
      type: "quiz",
      id: "when",
      title: "When to look",
      body: ["Desperado chances appear in messy positions."],
      question: "When should you look for a desperado move?",
      options: [
        { id: "doomed", label: "When one of your pieces will be lost whatever you do" },
        { id: "ahead", label: "Only when you're already winning" },
        { id: "queen", label: "Only with the queen" },
      ],
      correctOptionId: "doomed",
      hints: ["What does “lost anyway” mean?"],
      feedback: { correct: "Right. If it's lost anyway, let it capture first.", incorrect: "It's about a piece that can't be saved: use its last move well." },
    },
    {
      type: "complete",
      id: "done",
      title: "Desperado",
      body: ["You never let a piece die for nothing."],
      recap: ["Spot pieces that can't be saved.", "Capture the most valuable thing they can reach.", "Then let it go."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 7.14 — Advanced Tactics Exam                                        */
/* ------------------------------------------------------------------ */

const exam: Lesson = {
  ...base,
  id: "c7-14-tactics-exam",
  title: "Advanced Tactics Exam",
  description: "Four positions, no theme given.",
  objective: "Solve advanced tactics without knowing the theme.",
  estimatedMinutes: 9,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "The Advanced Tactics Exam",
      body: ["Four new positions. Sometimes you're White, sometimes Black. Look at every check, capture and threat, and calculate to the end."],
      board: { fen: EXAM_FORK, mode: "game" },
    },
    {
      type: "move",
      id: "promotion",
      title: "1",
      body: ["Black to move."],
      prompt: "Win material.",
      board: { fen: EXAM_INTERFERE, mode: "game", orientation: "black" },
      solutions: [{ from: "e3", to: "d1" }],
      showLegalMoves: true,
      hints: ["White's rook guards e1 along the first rank. Can a piece block that rank?"],
      legalButWrong: "That's legal, but there's a way to make the pawn's promotion unstoppable.",
      feedback: { correct: "Interference! If Rxd1, exd1=Q. Otherwise e1=Q comes next.", incorrect: "Win material." },
    },
    {
      type: "move",
      id: "back-rank",
      title: "2",
      body: ["Black to move."],
      prompt: "Checkmate in two.",
      board: { fen: EXAM_XRAY, mode: "game", orientation: "black" },
      solutions: [{ from: "c3", to: "e1" }],
      then: [{ reply: { from: "e2", to: "e1" }, solutions: { goal: "checkmate" }, prompt: "Finish it." }],
      showLegalMoves: true,
      hints: ["Your rook on e8 sees through White's rook."],
      legalButWrong: "That's legal, but there's a forced mate in two.",
      feedback: { correct: "X-ray mate!", incorrect: "Find the mate." },
    },
    {
      type: "move",
      id: "trapped",
      title: "3",
      body: ["Black to move. Your knight on h1 is attacked by the king and has nowhere safe to go."],
      prompt: "Make the best of it.",
      board: { fen: EXAM_DESPERADO, mode: "game", orientation: "black" },
      solutions: [{ from: "h1", to: "f2" }],
      showLegalMoves: true,
      hints: ["What can the knight capture before it's taken?"],
      legalButWrong: "That's legal, but the king will take your knight for free.",
      feedback: { correct: "Desperado: a knight for a rook.", incorrect: "Make the best of it." },
    },
    {
      type: "move",
      id: "fork",
      title: "4",
      body: ["White to move."],
      prompt: "Win material.",
      board: { fen: EXAM_FORK, mode: "game" },
      solutions: [{ from: "d1", to: "a4" }],
      then: [{ reply: { from: "e8", to: "f8" }, solutions: [{ from: "a4", to: "h4" }], prompt: "Collect the prize." }],
      showLegalMoves: true,
      hints: ["The black bishop on h4 is undefended. Find a check that also attacks it."],
      legalButWrong: "That's legal, but a queen check can attack two things at once.",
      feedback: { correct: "Fork with check: bishop won.", incorrect: "Win material." },
    },
    {
      type: "complete",
      id: "done",
      title: "Exam passed!",
      body: ["You solved advanced tactics with no clues. Category 7 complete!"],
      recap: ["Block a defender's line: interference.", "See through enemy pieces: x-rays.", "Never let a doomed piece die for nothing."],
    },
  ],
};

export const CATEGORY_7_PART_3: Lesson[] = [interference, xRay, desperado, exam];
