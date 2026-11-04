import type { Lesson } from "@/types/lesson";

const CATEGORY_ID = "advanced-tactics";
const base = { categoryId: CATEGORY_ID, difficulty: "Advanced" as const, xpReward: 10 };

const OVERLOADED = "2r3k1/5ppp/8/2b5/1Q6/8/5PPP/3R2K1 w - - 0 1";
const ZWISCHEN = "3q1rk1/5pp1/7p/8/8/5b2/5PPP/3Q2K1 w - - 0 1";
const UNDERPROMO = "8/2k1P1q1/8/8/8/8/8/7K w - - 0 1";
const FAMILY_FORK = "3q3k/6pp/8/6N1/8/8/8/6K1 w - - 0 1";
const HEAVY_SAC = "r5k1/5ppp/8/8/8/8/1Q3PPP/1R4K1 w - - 0 1";
const DANCE = "r6k/6pp/4Q3/6N1/8/8/8/6K1 w - - 0 1";
const CORNER_SKEWER = "q3k3/8/8/8/8/8/8/4K2R w - - 0 1";
const BODEN = "2kr4/pp1n4/2n5/8/5B2/5Q2/5PPP/5BK1 w - - 0 1";

/* ------------------------------------------------------------------ */
/* 7.6 — Overloaded Defenders                                          */
/* ------------------------------------------------------------------ */

const overloaded: Lesson = {
  ...base,
  id: "c7-06-overloaded",
  title: "Overloaded Defenders",
  description: "A piece with two jobs can't do both.",
  objective: "Exploit a defender that guards two things at once.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Two jobs, one piece",
      body: [
        "Black's rook on c8 has two jobs: it defends the bishop on c5 and it guards the back rank against Rd8.",
        "Attack the bishop. If the rook takes back, it abandons the back rank. If it doesn't, the bishop is simply lost.",
      ],
      board: { fen: OVERLOADED, mode: "game", highlights: [{ squares: ["c8"], tone: "focus" }, { squares: ["c5"], tone: "capture" }, { squares: ["d8"], tone: "target" }] },
    },
    {
      type: "move",
      id: "exploit",
      title: "Overload the rook",
      body: ["White to move."],
      prompt: "Win material by exploiting the overloaded rook.",
      board: { fen: OVERLOADED, mode: "game" },
      solutions: [{ from: "b4", to: "c5" }],
      showLegalMoves: true,
      hints: ["Capture the bishop. If Black recaptures with the rook, what does Rd8 do?"],
      legalButWrong: "That's legal, but it doesn't exploit the rook's two jobs. Capture what it defends.",
      feedback: { correct: "Black can't recapture: Rxc5 would allow Rd8 checkmate. You've won a bishop.", incorrect: "Exploit the overload." },
    },
    {
      type: "quiz",
      id: "spot",
      title: "Spotting overload",
      body: ["Overloaded pieces are everywhere once you look for them."],
      question: "How do you spot an overloaded defender?",
      options: [
        { id: "jobs", label: "Find a piece that is the only guard of two different things" },
        { id: "attacked", label: "Find a piece that is attacked twice" },
        { id: "queen", label: "It's always the queen" },
      ],
      correctOptionId: "jobs",
      hints: ["List what each enemy piece is defending."],
      feedback: { correct: "Right. Then attack one of its duties.", incorrect: "It's about duties: one defender, two things to protect." },
    },
    {
      type: "complete",
      id: "done",
      title: "Overload",
      body: ["You can stretch a defender past breaking point."],
      recap: ["List each defender's jobs.", "A piece with two jobs is overloaded.", "Attack one job; the other collapses."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 7.7 — Zwischenzugs                                                  */
/* ------------------------------------------------------------------ */

const zwischenzug: Lesson = {
  ...base,
  id: "c7-07-zwischenzug",
  title: "Zwischenzugs",
  description: "The in-between move: don't recapture on autopilot.",
  objective: "Find the stronger in-between move before recapturing.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Stop and think",
      body: [
        "Zwischenzug is German for “in-between move”. When your opponent captures, the natural reflex is to recapture at once. Sometimes there's a stronger move first.",
        "Here Black's bishop has just taken your knight on f3, and it also attacks your queen. If you play gxf3 automatically, Black's queen takes yours on d1.",
      ],
      board: { fen: ZWISCHEN, mode: "game", highlights: [{ squares: ["f3"], tone: "capture" }, { squares: ["d1", "d8"], tone: "focus" }] },
    },
    {
      type: "move",
      id: "line",
      title: "In-between move",
      body: ["White to move."],
      prompt: "Deal with the queens first, then recapture.",
      board: { fen: ZWISCHEN, mode: "game" },
      solutions: [{ from: "d1", to: "d8" }],
      then: [{ reply: { from: "f8", to: "d8" }, solutions: [{ from: "g2", to: "f3" }], prompt: "Queens are off. Now recapture the bishop." }],
      showLegalMoves: true,
      hints: ["Your queen and Black's queen attack each other. Capture first."],
      legalButWrong: "That's legal, but Black's queen on d8 still attacks yours. Deal with the queens first.",
      feedback: { correct: "In-between move found: queens traded, bishop won.", incorrect: "Capture the queen first." },
    },
    {
      type: "complete",
      id: "done",
      title: "Zwischenzug",
      body: ["You no longer recapture on autopilot."],
      recap: ["Before recapturing, check every forcing move.", "An in-between check or capture can change everything.", "Your opponent's last move may have created new threats."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 7.8 — Advanced Forks                                                */
/* ------------------------------------------------------------------ */

const advancedForks: Lesson = {
  ...base,
  id: "c7-08-advanced-forks",
  title: "Advanced Forks",
  description: "Forks hidden in promotions and forcing lines.",
  objective: "Find forks that need an extra idea.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "The knight promotion",
      body: [
        "Promoting to a queen is usually right, but not always. Here a new queen on e8 would achieve little.",
        "A knight on e8, though, gives check to the king on c7 and attacks the queen on g7 at the same time.",
      ],
      board: { fen: UNDERPROMO, mode: "game", highlights: [{ squares: ["e8"], tone: "target" }, { squares: ["c7", "g7"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "underpromotion",
      title: "Underpromote",
      body: ["When the promotion menu appears, choose the knight."],
      prompt: "Promote with a fork.",
      board: { fen: UNDERPROMO, mode: "game" },
      solutions: [{ from: "e7", to: "e8", promotion: "n" }],
      then: [{ reply: { from: "c7", to: "b7" }, solutions: [{ from: "e8", to: "g7" }], prompt: "Take the queen." }],
      showLegalMoves: true,
      hints: ["Move the pawn to e8 and pick the knight."],
      legalButWrong: "That's legal, but promoting to a knight wins the black queen.",
      feedback: { correct: "Underpromotion fork! One of the rarest and most beautiful tactics.", incorrect: "Promote to a knight." },
    },
    {
      type: "move",
      id: "family",
      title: "The family fork",
      body: ["A knight check that also attacks the queen."],
      prompt: "Win the queen with a knight fork.",
      board: { fen: FAMILY_FORK, mode: "game" },
      solutions: [{ from: "g5", to: "f7" }],
      then: [{ reply: { from: "h8", to: "g8" }, solutions: [{ from: "f7", to: "d8" }], prompt: "Take the queen." }],
      showLegalMoves: true,
      hints: ["f7 attacks both h8 and d8."],
      legalButWrong: "That's legal, but it misses the fork.",
      feedback: { correct: "Fork with check: queen won.", incorrect: "Find the fork." },
    },
    {
      type: "complete",
      id: "done",
      title: "Advanced forks",
      body: ["You see forks others miss."],
      recap: ["Consider every promotion piece, not just the queen.", "Forks with check force the opponent's reply.", "Knights are the masters of the fork."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 7.9 — Multi-Move Combinations                                       */
/* ------------------------------------------------------------------ */

const multiMove: Lesson = {
  ...base,
  id: "c7-09-multi-move",
  title: "Multi-Move Combinations",
  description: "Calculate forcing sequences two and three moves deep.",
  objective: "Play forcing combinations to the end.",
  estimatedMinutes: 8,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Seeing the end",
      body: [
        "A combination is only as good as its final position. Before your first move, picture the position after the last one.",
        "Forcing moves (checks and captures that demand a reply) make long calculation possible, because the opponent's options shrink at every step.",
      ],
      board: { fen: HEAVY_SAC, mode: "game" },
    },
    {
      type: "move",
      id: "heavy",
      title: "Two moves",
      body: ["White to move. Checkmate in two."],
      prompt: "Start the combination.",
      board: { fen: HEAVY_SAC, mode: "game" },
      solutions: [{ from: "b2", to: "b8" }],
      then: [{ reply: { from: "a8", to: "b8" }, solutions: { goal: "checkmate" }, prompt: "Finish it." }],
      showLegalMoves: true,
      hints: ["Queen to b8 is check. After the rook takes, your rook recaptures with mate."],
      legalButWrong: "That's legal, but there's a forced mate in two.",
      feedback: { correct: "Mate in two!", incorrect: "Find the forcing line." },
    },
    {
      type: "move",
      id: "dance",
      title: "Three moves",
      body: ["White to move. Checkmate in three, using a discovered check."],
      prompt: "Start the combination.",
      board: { fen: DANCE, mode: "game" },
      solutions: [{ from: "g5", to: "f7" }],
      then: [
        { reply: { from: "h8", to: "g8" }, solutions: [{ from: "f7", to: "d8" }], prompt: "Uncover the queen's check." },
        { reply: { from: "g8", to: "h8" }, solutions: { goal: "checkmate" }, prompt: "Deliver checkmate." },
      ],
      showLegalMoves: true,
      hints: ["Nf7+, then Nd8+ with discovered check, then the queen mates."],
      legalButWrong: "That's legal, but it isn't forcing enough.",
      feedback: { correct: "Mate in three!", incorrect: "Keep it forcing." },
    },
    {
      type: "complete",
      id: "done",
      title: "Combinations",
      body: ["You can calculate forcing lines to the end."],
      recap: ["Picture the final position first.", "Use forcing moves to limit replies.", "Check every defence before you start."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 7.10 — Calculation Practice                                         */
/* ------------------------------------------------------------------ */

const practice: Lesson = {
  ...base,
  id: "c7-10-calculation-practice",
  title: "Calculation Practice",
  description: "Mixed advanced tactics. No theme given.",
  objective: "Solve advanced tactics without knowing the theme.",
  estimatedMinutes: 8,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "No hints about the theme",
      body: ["Three positions, three different ideas. Start with checks, captures and threats, and calculate to the end."],
      board: { fen: CORNER_SKEWER, mode: "game" },
    },
    {
      type: "move",
      id: "skewer",
      title: "1",
      body: ["White to move."],
      prompt: "Win material.",
      board: { fen: CORNER_SKEWER, mode: "game" },
      solutions: [{ from: "h1", to: "h8" }],
      then: [{ reply: { from: "e8", to: "d7" }, solutions: [{ from: "h8", to: "a8" }], prompt: "Collect the prize." }],
      showLegalMoves: true,
      hints: ["The king and queen share a rank."],
      legalButWrong: "That's legal, but there's a way to win the queen.",
      feedback: { correct: "Skewer!", incorrect: "Win material." },
    },
    {
      type: "move",
      id: "zwischen",
      title: "2",
      body: ["Black has just played ...Bxf3. White to move."],
      prompt: "Win material.",
      board: { fen: ZWISCHEN, mode: "game" },
      solutions: [{ from: "d1", to: "d8" }],
      then: [{ reply: { from: "f8", to: "d8" }, solutions: [{ from: "g2", to: "f3" }], prompt: "Now recapture." }],
      showLegalMoves: true,
      hints: ["Don't recapture on autopilot."],
      legalButWrong: "That's legal, but Black's queen still attacks yours.",
      feedback: { correct: "In-between move!", incorrect: "Win material." },
    },
    {
      type: "move",
      id: "boden",
      title: "3",
      body: ["White to move."],
      prompt: "Checkmate in two.",
      board: { fen: BODEN, mode: "game" },
      solutions: [{ from: "f3", to: "c6" }],
      then: [{ reply: { from: "b7", to: "c6" }, solutions: { goal: "checkmate" }, prompt: "Finish it." }],
      showLegalMoves: true,
      hints: ["A capture with check opens a diagonal."],
      legalButWrong: "That's legal, but there's a forced mate.",
      feedback: { correct: "Boden's mate!", incorrect: "Find the mate." },
    },
    {
      type: "complete",
      id: "done",
      title: "Calculator",
      body: ["You solved advanced tactics with no clues."],
      recap: ["Checks, captures, threats.", "Calculate every forcing line to the end.", "Don't recapture on autopilot."],
    },
  ],
};

export const CATEGORY_7_PART_2: Lesson[] = [overloaded, zwischenzug, advancedForks, multiMove, practice];
