import type { Lesson } from "@/types/lesson";

const CATEGORY_ID = "tactical-foundations";
const base = { categoryId: CATEGORY_ID, difficulty: "Developing Player" as const, xpReward: 10 };

/* ------------------------------------------------------------------ */
/* 3.10 — Fork Practice                                                */
/* ------------------------------------------------------------------ */

const forkPractice: Lesson = {
  ...base,
  id: "c3-10-fork-practice",
  title: "Fork Practice",
  description: "Find the fork in three new positions.",
  objective: "Spot knight and queen forks quickly.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "Fork radar",
      body: ["Look for two loose or valuable enemy pieces, then ask: which square attacks both? Checks make forks even stronger."],
      board: { fen: "3q3k/6pp/8/6N1/8/8/8/6K1 w - - 0 1", mode: "game" },
    },
    {
      type: "move",
      id: "family",
      title: "Puzzle 1",
      body: ["Black's king and queen are both within a knight's reach."],
      prompt: "Fork the king and queen.",
      board: { fen: "3q3k/6pp/8/6N1/8/8/8/6K1 w - - 0 1", mode: "game" },
      solutions: [{ from: "g5", to: "f7" }],
      then: [{ reply: { from: "h8", to: "g8" }, solutions: [{ from: "f7", to: "d8" }], prompt: "Take the queen." }],
      showLegalMoves: true,
      hints: ["A knight on f7 attacks both h8 and d8."],
      legalButWrong: "That's legal, but it misses the fork.",
      feedback: { correct: "Fork! Queen won.", incorrect: "Find the fork." },
    },
    {
      type: "move",
      id: "queen",
      title: "Puzzle 2",
      body: ["Black's knight on b7 is undefended and the diagonal to g8 is open."],
      prompt: "Fork the king and the knight with your queen.",
      board: { fen: "6k1/1n4pp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", mode: "game" },
      solutions: [{ from: "d1", to: "d5" }],
      then: [{ reply: { from: "g8", to: "h8" }, solutions: [{ from: "d5", to: "b7" }], prompt: "Take the knight." }],
      showLegalMoves: true,
      hints: ["From d5 the queen sees g8 and b7."],
      legalButWrong: "That's legal, but it doesn't attack both the king and the knight.",
      feedback: { correct: "Queen fork with check: knight won.", incorrect: "Find the queen fork." },
    },
    {
      type: "move",
      id: "king-queen",
      title: "Puzzle 3",
      body: ["King on g8, queen on e8."],
      prompt: "Fork the king and queen.",
      board: { fen: "4q1k1/8/8/3N4/8/8/8/6K1 w - - 0 1", mode: "game" },
      solutions: [{ from: "d5", to: "f6" }],
      then: [{ reply: { from: "g8", to: "h8" }, solutions: [{ from: "f6", to: "e8" }], prompt: "Take the queen." }],
      showLegalMoves: true,
      hints: ["A knight on f6 attacks g8 and e8."],
      legalButWrong: "That's legal, but it misses the fork.",
      feedback: { correct: "Another royal fork!", incorrect: "Find the fork." },
    },
    {
      type: "complete",
      id: "done",
      title: "Fork radar on",
      body: ["You can find forks on your own."],
      recap: ["Look for two targets a single piece can hit.", "Knight forks with check are the deadliest.", "Queens fork along lines and diagonals."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 3.11 — Pin and Skewer Practice                                      */
/* ------------------------------------------------------------------ */

const pinSkewerPractice: Lesson = {
  ...base,
  id: "c3-11-pin-skewer-practice",
  title: "Pin and Skewer Practice",
  description: "Attack along lines to freeze or skewer enemy pieces.",
  objective: "Use pins and skewers in new positions.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "Lines of attack",
      body: [
        "Pins and skewers both use a line with two enemy pieces on it.",
        "Pin: the less valuable piece is in front and can't move safely. Skewer: the more valuable piece is in front and has to move.",
      ],
      board: { fen: "3k4/6p1/5n2/6B1/4P3/8/8/4K3 w - - 0 1", mode: "game", highlights: [{ squares: ["g5"], tone: "focus" }, { squares: ["f6"], tone: "blocked" }, { squares: ["d8"], tone: "focus" }] },
    },
    {
      type: "move",
      id: "pin",
      title: "Attack the pinned knight",
      body: ["The knight on f6 is pinned to the king on d8, so it can't move at all. It's defended by the g7 pawn, so taking it with your bishop would only trade."],
      prompt: "Attack the pinned knight with a pawn.",
      board: { fen: "3k4/6p1/5n2/6B1/4P3/8/8/4K3 w - - 0 1", mode: "game" },
      solutions: [{ from: "e4", to: "e5" }],
      showLegalMoves: true,
      hints: ["Your e-pawn can attack f6 from e5."],
      legalButWrong: "That's legal, but it misses the chance to attack the pinned knight.",
      feedback: { correct: "The pinned knight can't escape. You'll win it for a pawn.", incorrect: "Attack the knight with the pawn." },
    },
    {
      type: "move",
      id: "skewer",
      title: "Bishop skewer",
      body: ["Black's king and queen share a long diagonal."],
      prompt: "Skewer the king and queen with your bishop.",
      board: { fen: "8/6q1/8/4k3/8/8/8/2B4K w - - 0 1", mode: "game" },
      solutions: [{ from: "c1", to: "b2" }],
      then: [{ reply: { from: "e5", to: "f5" }, solutions: [{ from: "b2", to: "g7" }], prompt: "The king stepped aside. Take the queen." }],
      showLegalMoves: true,
      hints: ["From b2 the bishop sees e5, and g7 behind it."],
      legalButWrong: "That's legal, but it doesn't skewer the king and queen.",
      feedback: { correct: "Skewer! The queen falls.", incorrect: "Find the skewer." },
    },
    {
      type: "move",
      id: "rook-skewer",
      title: "Rook skewer",
      body: ["King and queen on the c-file."],
      prompt: "Skewer the king and queen with your rook.",
      board: { fen: "7R/8/2k5/8/8/8/2q5/6K1 w - - 0 1", mode: "game" },
      solutions: [{ from: "h8", to: "c8" }],
      then: [{ reply: { from: "c6", to: "b6" }, solutions: [{ from: "c8", to: "c2" }], prompt: "Take the queen." }],
      showLegalMoves: true,
      hints: ["Check the king along the c-file from above."],
      legalButWrong: "That's legal, but it doesn't skewer the king and queen.",
      feedback: { correct: "Rook skewer: queen won.", incorrect: "Find the skewer." },
    },
    {
      type: "complete",
      id: "done",
      title: "Line tactics",
      body: ["You see pins and skewers in new positions."],
      recap: ["Pins freeze the front piece.", "Skewers force the front piece to move.", "Attack pinned pieces with pawns."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 3.12 — Discovered Attack Practice                                   */
/* ------------------------------------------------------------------ */

const discoveryPractice: Lesson = {
  ...base,
  id: "c3-12-discovery-practice",
  title: "Discovered Attack Practice",
  description: "Two attacks for the price of one move.",
  objective: "Use discovered attacks to win material.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "Make the moving piece count",
      body: ["In a discovered attack, the piece that moves should do something useful too: capture, check or attack."],
      board: { fen: "7k/8/2q5/8/3N4/8/1B6/6K1 w - - 0 1", mode: "game", highlights: [{ squares: ["b2"], tone: "focus" }, { squares: ["d4"], tone: "path" }, { squares: ["h8"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "capture-check",
      title: "Puzzle 1",
      body: ["Your knight blocks the bishop's diagonal to the black king."],
      prompt: "Capture the queen with discovered check.",
      board: { fen: "7k/8/2q5/8/3N4/8/1B6/6K1 w - - 0 1", mode: "game" },
      solutions: [{ from: "d4", to: "c6" }],
      showLegalMoves: true,
      hints: ["The knight can jump to c6, and the bishop then checks h8."],
      legalButWrong: "That's discovered check, but the knight could have captured the queen at the same time.",
      feedback: { correct: "Queen captured with check!", incorrect: "Capture the queen with discovered check." },
    },
    {
      type: "move",
      id: "rook",
      title: "Puzzle 2",
      body: ["Your knight blocks your rook's attack on the black queen."],
      prompt: "Win material with a discovered attack.",
      board: { fen: "3q2k1/8/8/8/1r6/3N4/8/3RK3 w - - 0 1", mode: "game" },
      solutions: [{ from: "d3", to: "b4" }],
      showLegalMoves: true,
      hints: ["Move the knight with a capture: it uncovers the rook's attack on d8."],
      legalButWrong: "That uncovers the rook, but the knight could have captured something at the same time.",
      feedback: { correct: "You captured a rook, and Black can't take your rook on d1 because your king guards it.", incorrect: "Capture with the knight." },
    },
    {
      type: "complete",
      id: "done",
      title: "Discovery practice",
      body: ["You make both pieces work in one move."],
      recap: ["The moving piece should capture, check or attack.", "The uncovered piece makes the second threat.", "Your opponent can't answer both."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 3.13 — Counting Attackers and Defenders                             */
/* ------------------------------------------------------------------ */

const COUNT = "6k1/5ppp/4p3/3b4/8/2N5/5PPP/3R2K1 w - - 0 1";

const counting: Lesson = {
  ...base,
  id: "c3-13-counting",
  title: "Counting Attackers and Defenders",
  description: "Before capturing, count who can recapture.",
  objective: "Win material by counting exchanges correctly.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Count before you capture",
      body: [
        "Black's bishop on d5 is attacked twice (knight and rook) and defended once (the e6 pawn).",
        "When you have more attackers than they have defenders, the last capture is yours.",
      ],
      board: { fen: COUNT, mode: "game", highlights: [{ squares: ["d5"], tone: "capture" }, { squares: ["c3", "d1"], tone: "focus" }, { squares: ["e6"], tone: "blocked" }] },
    },
    {
      type: "move",
      id: "exchange",
      title: "Win the exchange sequence",
      body: ["Capture first with the cheaper piece."],
      prompt: "Start the exchange on d5.",
      board: { fen: COUNT, mode: "game" },
      solutions: [{ from: "c3", to: "d5" }],
      then: [{ reply: { from: "e6", to: "d5" }, solutions: [{ from: "d1", to: "d5" }], prompt: "Black recaptured. Take back with the rook." }],
      showLegalMoves: true,
      hints: ["Capture with the knight first, then the rook."],
      legalButWrong: "That's legal, but it doesn't start the winning exchange on d5.",
      feedback: { correct: "You traded a knight for a bishop and a pawn: a net gain.", incorrect: "Capture on d5." },
    },
    {
      type: "quiz",
      id: "when-not",
      title: "When not to capture",
      body: ["Now imagine the bishop had two defenders and you only one attacker."],
      question: "A piece is attacked once and defended twice. Should you capture it with your queen?",
      options: [
        { id: "no", label: "No, you'd lose your queen for it" },
        { id: "yes", label: "Yes, captures are always good" },
      ],
      correctOptionId: "no",
      hints: ["Count who makes the last capture."],
      feedback: { correct: "Right. With fewer attackers than defenders, you lose the exchange.", incorrect: "Count again: they recapture and you have nothing left to take back with." },
    },
    {
      type: "complete",
      id: "done",
      title: "Counting",
      body: ["You can evaluate exchanges before you start them."],
      recap: ["Count attackers and defenders.", "More attackers: the last capture is yours.", "Capture with the cheapest piece first."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 3.14 — Trapped Pieces                                               */
/* ------------------------------------------------------------------ */

const TRAP = "6k1/5pp1/7p/8/8/8/bPP2PPP/3R2K1 w - - 0 1";

const trapped: Lesson = {
  ...base,
  id: "c3-14-trapped-pieces",
  title: "Trapped Pieces",
  description: "A piece with no safe squares can be won.",
  objective: "Trap a piece and collect it.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Nowhere to go",
      body: [
        "Black's bishop grabbed a pawn on a2. Its only escape route is the b3-c4 diagonal, and your rook on d1 already covers b1.",
        "Close the escape route, and the bishop is trapped.",
      ],
      board: { fen: TRAP, mode: "game", highlights: [{ squares: ["a2"], tone: "capture" }, { squares: ["b3"], tone: "target" }, { squares: ["b1"], tone: "blocked" }] },
    },
    {
      type: "move",
      id: "trap",
      title: "Shut the door",
      body: ["One pawn move traps the bishop."],
      prompt: "Trap the bishop.",
      board: { fen: TRAP, mode: "game" },
      solutions: [{ from: "b2", to: "b3" }],
      then: [{ reply: { from: "g8", to: "h7" }, solutions: [{ from: "d1", to: "a1" }], prompt: "The bishop can't escape. Attack it with your rook." }],
      showLegalMoves: true,
      hints: ["Push the b-pawn one square to block the diagonal."],
      legalButWrong: "That's legal, but the bishop can still escape along the diagonal.",
      feedback: { correct: "Trapped! The bishop can only give itself up for a pawn.", incorrect: "Trap the bishop." },
    },
    {
      type: "quiz",
      id: "lesson",
      title: "The lesson",
      body: ["Black's bishop went pawn-grabbing."],
      question: "What's the lesson for Black?",
      options: [
        { id: "escape", label: "Before grabbing material, check that the piece can get back out" },
        { id: "never", label: "Never capture pawns" },
        { id: "bishop", label: "Bishops are weak pieces" },
      ],
      correctOptionId: "escape",
      hints: ["The capture itself was fine; the bishop's exit wasn't."],
      feedback: { correct: "Exactly. Greedy pieces on the edge get trapped.", incorrect: "Capturing pawns is fine, as long as your piece can escape afterwards." },
    },
    {
      type: "complete",
      id: "done",
      title: "Trapper",
      body: ["You can catch pieces that stray too far."],
      recap: ["Pieces on the edge have few escape squares.", "Block the escape routes to trap them.", "Check your own pieces can get back out."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 3.15 — Combination Practice                                         */
/* ------------------------------------------------------------------ */

const COMBO = "3q2k1/6p1/8/6N1/8/8/5PP1/6KR w - - 0 1";

const comboPractice: Lesson = {
  ...base,
  id: "c3-15-combination-practice",
  title: "Combination Practice",
  description: "Sacrifice to set up a fork.",
  objective: "Lure the king onto a fork square.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Decoy and fork",
      body: [
        "Your knight would love to fork the king and queen from f7, but the black king is on g8 and the queen on d8.",
        "A rook sacrifice on h8 drags the king onto h8, where Nf7 forks it with the queen.",
      ],
      board: { fen: COMBO, mode: "game", highlights: [{ squares: ["h8"], tone: "target" }, { squares: ["f7"], tone: "path" }, { squares: ["d8"], tone: "focus" }] },
    },
    {
      type: "move",
      id: "line",
      title: "Play the combination",
      body: ["Three moves: sacrifice, fork, collect."],
      prompt: "Sacrifice your rook with check on h8.",
      board: { fen: COMBO, mode: "game" },
      solutions: [{ from: "h1", to: "h8" }],
      then: [
        { reply: { from: "g8", to: "h8" }, solutions: [{ from: "g5", to: "f7" }], prompt: "The king had to take. Now fork king and queen." },
        { reply: { from: "h8", to: "g8" }, solutions: [{ from: "f7", to: "d8" }], prompt: "Take the queen." },
      ],
      showLegalMoves: true,
      hints: ["Rh8+ is check and the king's only move is to capture."],
      legalButWrong: "That's legal, but it doesn't start the combination. Sacrifice on h8.",
      feedback: { correct: "Rook for queen: a winning combination.", incorrect: "Sacrifice on h8." },
    },
    {
      type: "complete",
      id: "done",
      title: "Combination practice",
      body: ["You can lure pieces onto the squares you want them on."],
      recap: ["A decoy sacrifice drags a piece to a bad square.", "Then a fork, pin or skewer wins it back with interest.", "Check that every reply is forced."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 3.16 — Tactics Challenge                                            */
/* ------------------------------------------------------------------ */

const tacticsChallenge: Lesson = {
  ...base,
  id: "c3-16-tactics-challenge",
  title: "Tactics Challenge",
  description: "Four positions. Find the tactic in each.",
  objective: "Solve mixed tactics without being told the theme.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "The Tactics Challenge",
      body: ["Each position hides one tactic: a fork, a skewer, a discovery or a mate. Checks first, then captures, then threats."],
      board: { fen: "6rk/6pp/7N/8/8/8/8/6K1 w - - 0 1", mode: "game" },
    },
    {
      type: "move",
      id: "mate",
      title: "1",
      body: ["White to move."],
      prompt: "Find the best move.",
      board: { fen: "6rk/6pp/7N/8/8/8/8/6K1 w - - 0 1", mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["The king is boxed in by its own pieces."],
      feedback: { correct: "Smothered mate!", incorrect: "Look for checkmate." },
    },
    {
      type: "move",
      id: "skewer",
      title: "2",
      body: ["White to move."],
      prompt: "Find the move that wins material.",
      board: { fen: "8/6q1/8/4k3/8/8/8/2B4K w - - 0 1", mode: "game" },
      solutions: [{ from: "c1", to: "b2" }],
      then: [{ reply: { from: "e5", to: "e6" }, solutions: [{ from: "b2", to: "g7" }], prompt: "Collect the prize." }],
      showLegalMoves: true,
      hints: ["The king and queen are on one diagonal."],
      legalButWrong: "That's legal, but a skewer wins the queen.",
      feedback: { correct: "Skewer!", incorrect: "Find the skewer." },
    },
    {
      type: "move",
      id: "discovery",
      title: "3",
      body: ["White to move."],
      prompt: "Find the move that wins material.",
      board: { fen: "7k/8/2q5/8/3N4/8/1B6/6K1 w - - 0 1", mode: "game" },
      solutions: [{ from: "d4", to: "c6" }],
      showLegalMoves: true,
      hints: ["Your knight is blocking your bishop."],
      legalButWrong: "That's discovered check, but you can capture the queen at the same time.",
      feedback: { correct: "Discovered check while capturing the queen!", incorrect: "Find the discovery." },
    },
    {
      type: "move",
      id: "fork",
      title: "4",
      body: ["White to move."],
      prompt: "Find the move that wins material.",
      board: { fen: "4q1k1/8/8/3N4/8/8/8/6K1 w - - 0 1", mode: "game" },
      solutions: [{ from: "d5", to: "f6" }],
      then: [{ reply: { from: "g8", to: "f7" }, solutions: [{ from: "f6", to: "e8" }], prompt: "Take the queen." }],
      showLegalMoves: true,
      hints: ["A knight check that hits two targets."],
      legalButWrong: "That's legal, but a knight fork wins the queen.",
      feedback: { correct: "Fork! Category 3 complete.", incorrect: "Find the fork." },
    },
    {
      type: "complete",
      id: "done",
      title: "Category 3 complete!",
      body: ["You've mastered the tactical foundations."],
      recap: ["Forks, pins, skewers and discoveries win material.", "Sacrifices and combinations chain them together.", "Checks first, then captures, then threats."],
    },
  ],
};

export const CATEGORY_3_PART_2: Lesson[] = [forkPractice, pinSkewerPractice, discoveryPractice, counting, trapped, comboPractice, tacticsChallenge];
