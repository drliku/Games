import type { Lesson } from "@/types/lesson";

const CATEGORY_ID = "first-victories";
const base = { categoryId: CATEGORY_ID, difficulty: "Beginner" as const, xpReward: 10 };

/* ------------------------------------------------------------------ */
/* 2.14 — Rook and King Checkmate                                      */
/* ------------------------------------------------------------------ */

const RK_EDGE = "4k3/8/4K3/8/8/8/8/7R w - - 0 1";
const RK_CORNER = "k7/2K5/8/8/8/8/8/1R6 w - - 0 1";

const rookKing: Lesson = {
  ...base,
  id: "c2-14-rook-king",
  title: "Rook and King Checkmate",
  description: "One rook and your king are enough to win.",
  objective: "Recognise and deliver the rook-and-king mating patterns.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Rook and king together",
      body: [
        "A single rook can't checkmate on its own, but with your king's help it can. The enemy king must be on the edge of the board.",
        "The classic pattern: your king stands directly opposite the enemy king, covering its escape squares, and the rook checks along the edge.",
      ],
      board: { fen: RK_EDGE, mode: "game", highlights: [{ squares: ["e6", "e8"], tone: "focus" }, { squares: ["d7", "e7", "f7"], tone: "blocked" }] },
    },
    {
      type: "move",
      id: "edge",
      title: "Mate on the edge",
      body: ["Your king faces the black king. Now the rook finishes it."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: RK_EDGE, mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Check along the 8th rank."],
      feedback: { correct: "Checkmate! The king covers the 7th rank and the rook the 8th.", incorrect: "Find the checkmate." },
    },
    {
      type: "move",
      id: "corner",
      title: "Mate in the corner",
      body: ["The black king is in the corner and your king guards b7 and b8."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: RK_CORNER, mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Check along the a-file."],
      feedback: { correct: "Checkmate in the corner!", incorrect: "Find the checkmate." },
    },
    {
      type: "quiz",
      id: "plan",
      title: "The plan",
      body: ["Think about how you'd get there from the middle of the board."],
      question: "What's the plan for checkmating with king and rook?",
      options: [
        { id: "edge", label: "Use the rook to shrink the king's space, bring your king close, and mate on the edge" },
        { id: "chase", label: "Give as many checks as possible" },
        { id: "rook-only", label: "Use only the rook; keep your king at home" },
      ],
      correctOptionId: "edge",
      hints: ["Random checks just chase the king around."],
      feedback: { correct: "Exactly. Box the king in, bring your king up, and finish on the edge.", incorrect: "Random checks don't work. You need your king's help and a shrinking box." },
    },
    {
      type: "complete",
      id: "done",
      title: "Rook mate",
      body: ["You can win with just a rook."],
      recap: ["The enemy king must be on the edge.", "Your king stands opposite to cover the escape squares.", "The rook checks along the edge."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 2.15 — Simple Mate-in-Four                                          */
/* ------------------------------------------------------------------ */

const MATE_FOUR = "rrr3k1/5ppp/8/8/3R4/3R4/3R1PPP/3Q2K1 w - - 0 1";

const mateInFour: Lesson = {
  ...base,
  id: "c2-15-mate-in-four",
  title: "Simple Mate-in-Four Exercises",
  description: "Four checks in a row, every reply forced.",
  objective: "Calculate a forcing four-move checkmate.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Four attackers, three defenders",
      body: [
        "Black guards the back rank with three rooks. You have three rooks and a queen lined up on the d-file: four attackers.",
        "Each check on d8 forces a capture. After three trades, Black has no defenders left, and your queen delivers mate.",
      ],
      board: { fen: MATE_FOUR, mode: "game", highlights: [{ squares: ["d1", "d2", "d3", "d4"], tone: "focus" }, { squares: ["a8", "b8", "c8"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "line",
      title: "Four forcing moves",
      body: ["Always check on d8 with the front piece."],
      prompt: "Start with a check on d8.",
      board: { fen: MATE_FOUR, mode: "game" },
      solutions: [{ from: "d4", to: "d8" }],
      then: [
        { reply: { from: "c8", to: "d8" }, solutions: [{ from: "d3", to: "d8" }], prompt: "Captured. Check again on d8." },
        { reply: { from: "b8", to: "d8" }, solutions: [{ from: "d2", to: "d8" }], prompt: "Once more: check on d8." },
        { reply: { from: "a8", to: "d8" }, solutions: { goal: "checkmate" }, prompt: "Black's last defender is gone. Checkmate with the queen!" },
      ],
      showLegalMoves: true,
      hints: ["Use the front piece on the d-file each time."],
      legalButWrong: "That's legal, but it isn't check, so Black gets time to defend. Check on d8.",
      feedback: { correct: "Mate in four! Every Black move was forced.", incorrect: "Check on d8." },
    },
    {
      type: "complete",
      id: "done",
      title: "Four moves deep",
      body: ["Long combinations are just short ones strung together."],
      recap: ["Checks keep every reply forced.", "Count attackers and defenders on the key square.", "The last attacker delivers mate."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 2.16 — Tactics Practice                                             */
/* ------------------------------------------------------------------ */

const tacticsPractice: Lesson = {
  ...base,
  id: "c2-16-tactics-practice",
  title: "Tactics Practice",
  description: "Forks, skewers and back-rank mates in new positions.",
  objective: "Spot simple tactics on your own.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "Your turn to find them",
      body: ["No hints about which tactic this time: look at checks, captures and attacks, then pick the move that wins."],
      board: { fen: "r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1", mode: "game" },
    },
    {
      type: "move",
      id: "fork",
      title: "Puzzle 1",
      body: ["White to move and win material."],
      prompt: "Find the winning move.",
      board: { fen: "r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1", mode: "game" },
      solutions: [{ from: "d5", to: "c7" }],
      then: [{ reply: { from: "e8", to: "e7" }, solutions: [{ from: "c7", to: "a8" }], prompt: "Now collect the rook." }],
      showLegalMoves: true,
      hints: ["A knight check can attack two pieces at once.", "Try c7."],
      legalButWrong: "That's legal, but there's a move that wins a whole rook.",
      feedback: { correct: "Fork! You won the rook.", incorrect: "Find the fork." },
    },
    {
      type: "move",
      id: "skewer",
      title: "Puzzle 2",
      body: ["White to move and win material."],
      prompt: "Find the winning move.",
      board: { fen: "7R/8/2k5/8/8/8/2q5/6K1 w - - 0 1", mode: "game" },
      solutions: [{ from: "h8", to: "c8" }],
      then: [{ reply: { from: "c6", to: "b6" }, solutions: [{ from: "c8", to: "c2" }], prompt: "The king moved off the file. Take the queen." }],
      showLegalMoves: true,
      hints: ["The king and queen share the c-file."],
      legalButWrong: "That's legal, but you can win the queen with a skewer.",
      feedback: { correct: "Skewer! The queen is yours.", incorrect: "Find the skewer." },
    },
    {
      type: "move",
      id: "back-rank",
      title: "Puzzle 3",
      body: ["White to move."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: "2r3k1/5ppp/8/8/8/8/5PPP/2R1R1K1 w - - 0 1", mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Black's rook is the only back-rank defender. You have two rooks."],
      feedback: { correct: "Back-rank mate!", incorrect: "Find the checkmate." },
    },
    {
      type: "complete",
      id: "done",
      title: "Tactics practice",
      body: ["You found every tactic without being told which one to look for."],
      recap: ["Look at checks, captures and attacks first.", "Forks and skewers win material.", "Count back-rank defenders."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 2.17 — Checkmate Patterns Review                                    */
/* ------------------------------------------------------------------ */

const patterns: Lesson = {
  ...base,
  id: "c2-17-checkmate-review",
  title: "Checkmate Patterns Review",
  description: "Five famous mating patterns, one move each.",
  objective: "Recognise the classic checkmate patterns.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "Patterns, not calculation",
      body: ["Strong players recognise mating patterns at a glance instead of calculating them from scratch. Here are five of the most common."],
      board: { fen: "6k1/5ppp/8/8/8/8/5PPP/Q5K1 w - - 0 1", mode: "game" },
    },
    {
      type: "move",
      id: "back-rank",
      title: "Back-rank mate",
      body: ["The king is trapped behind its own pawns."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: "6k1/5ppp/8/8/8/8/5PPP/Q5K1 w - - 0 1", mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Use the a-file to reach the 8th rank."],
      feedback: { correct: "Back-rank mate.", incorrect: "Find the checkmate." },
    },
    {
      type: "move",
      id: "smothered",
      title: "Smothered mate",
      body: ["The king is surrounded by its own pieces."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: "6rk/6pp/7N/8/8/8/8/6K1 w - - 0 1", mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Which knight square attacks h8?"],
      feedback: { correct: "Smothered mate.", incorrect: "Find the checkmate." },
    },
    {
      type: "move",
      id: "anastasia",
      title: "Anastasia's mate",
      body: ["The knight on e7 covers g8 and g6. The king is stuck on the h-file."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: "5r2/4Nppk/8/R7/8/8/8/6K1 w - - 0 1", mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Bring the rook to the h-file."],
      feedback: { correct: "Anastasia's mate: knight and rook together.", incorrect: "Find the checkmate." },
    },
    {
      type: "move",
      id: "arabian",
      title: "Arabian mate",
      body: ["One of the oldest known patterns: knight and rook against a cornered king."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: "7k/7p/5N2/8/8/8/8/6RK w - - 0 1", mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["The knight on f6 guards g8."],
      feedback: { correct: "Arabian mate.", incorrect: "Find the checkmate." },
    },
    {
      type: "move",
      id: "queen-edge",
      title: "Queen and king",
      body: ["Your king guards g7 and h7."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: "7k/8/6K1/8/8/8/Q7/8 w - - 0 1", mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Check along the 8th rank."],
      feedback: { correct: "Checkmate with queen and king.", incorrect: "Find the checkmate." },
    },
    {
      type: "complete",
      id: "done",
      title: "Pattern library",
      body: ["You've built a mental library of mates."],
      recap: ["Back-rank and smothered mates punish trapped kings.", "Anastasia's and the Arabian mate use a knight with a rook.", "Queen and king mate on the edge."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 2.18 — Victory Challenge                                            */
/* ------------------------------------------------------------------ */

const challenge: Lesson = {
  ...base,
  id: "c2-18-victory-challenge",
  title: "Victory Challenge",
  description: "Prove you can finish a game.",
  objective: "Solve mixed challenges from Category 2.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "The Victory Challenge",
      body: ["Four challenges: an opening move, a tactic, a forced mate and a defence. Good luck!"],
      board: { fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", mode: "game" },
    },
    {
      type: "move",
      id: "opening",
      title: "1. Open well",
      body: ["The game begins."],
      prompt: "Play a good opening move: a center pawn two squares, or a knight towards the center.",
      board: { fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", mode: "game" },
      solutions: [
        { from: "e2", to: "e4" },
        { from: "d2", to: "d4" },
        { from: "g1", to: "f3" },
        { from: "b1", to: "c3" },
      ],
      showLegalMoves: true,
      hints: ["e4, d4, Nf3 or Nc3."],
      legalButWrong: "That's legal, but this task asks for a center pawn (e4 or d4) or a knight towards the center (Nf3 or Nc3).",
      feedback: { correct: "A principled start.", incorrect: "Follow the opening principles." },
    },
    {
      type: "move",
      id: "fork",
      title: "2. Win material",
      body: ["White to move."],
      prompt: "Find the move that wins material.",
      board: { fen: "3q3k/6pp/8/6N1/8/8/8/6K1 w - - 0 1", mode: "game" },
      solutions: [{ from: "g5", to: "f7" }],
      then: [{ reply: { from: "h8", to: "g8" }, solutions: [{ from: "f7", to: "d8" }], prompt: "Take the queen." }],
      showLegalMoves: true,
      hints: ["A knight on f7 attacks h8 and d8."],
      legalButWrong: "That's legal, but a knight fork wins the queen.",
      feedback: { correct: "Family fork! Queen won.", incorrect: "Find the fork." },
    },
    {
      type: "move",
      id: "mate-two",
      title: "3. Mate in two",
      body: ["White to move. Black's back rank is weak."],
      prompt: "Start a forced two-move checkmate.",
      board: { fen: "1r4k1/5ppp/8/8/8/3R4/5PPP/3R2K1 w - - 0 1", mode: "game" },
      solutions: [{ from: "d3", to: "d8" }],
      then: [{ reply: { from: "b8", to: "d8" }, solutions: { goal: "checkmate" }, prompt: "Now finish it." }],
      showLegalMoves: true,
      hints: ["Check on d8 with the front rook."],
      legalButWrong: "That's legal, but it isn't forcing. Check on the back rank.",
      feedback: { correct: "Mate in two!", incorrect: "Start with the check." },
    },
    {
      type: "move",
      id: "defend",
      title: "4. Defend",
      body: ["You're Black. White threatens Qxf7 checkmate."],
      prompt: "Stop the checkmate threat.",
      board: { fen: "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3", mode: "game", orientation: "black" },
      solutions: { goal: "stop-mate" },
      showLegalMoves: true,
      hints: ["g6, Qe7 and Qf6 all work."],
      feedback: { correct: "Defended! Category 2 complete.", incorrect: "Stop the mate threat." },
    },
    {
      type: "complete",
      id: "done",
      title: "Category 2 complete!",
      body: ["You can open well, win material, calculate a mate and defend."],
      recap: ["Follow opening principles.", "Forks and forcing checks win games.", "Always check your opponent's threats."],
    },
  ],
};

export const CATEGORY_2_PART_2: Lesson[] = [rookKing, mateInFour, tacticsPractice, patterns, challenge];
