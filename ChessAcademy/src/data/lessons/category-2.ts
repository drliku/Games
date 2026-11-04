import type { Lesson } from "@/types/lesson";
import type { LessonSlot } from "@/types/curriculum";
import { START_FEN } from "@/lib/chess/rules";
import { CATEGORY_2_PART_2 } from "./category-2-part2";

const CATEGORY_ID = "first-victories";
const base = { categoryId: CATEGORY_ID, difficulty: "Beginner" as const, xpReward: 10 };

/** Roadmap for Category 2. Playable slots must come first (lessons unlock in order). */
export const CATEGORY_2_SLOTS: LessonSlot[] = [
  ["c2-01-mate-in-one", "Checkmate in One", "playable"],
  ["c2-02-back-rank", "Back-Rank Checkmates", "playable"],
  ["c2-03-mate-in-two", "Checkmate in Two", "playable"],
  ["c2-04-ladder", "The Ladder Checkmate", "playable"],
  ["c2-05-queen-king", "Queen and King Checkmate", "playable"],
  ["c2-06-opening-principles", "Opening Principles", "playable"],
  ["c2-07-center", "Controlling the Center", "playable"],
  ["c2-08-development", "Developing Your Pieces", "playable"],
  ["c2-09-king-safety", "Protecting Your King", "playable"],
  ["c2-10-scholars-mate", "Scholar's Mate and How to Stop It", "playable"],
  ["c2-11-hanging-pieces", "Avoiding Hanging Pieces", "playable"],
  ["c2-12-simple-tactics", "Simple Tactical Puzzles", "playable"],
  ["c2-13-mate-in-three", "Checkmate in Three", "playable"],
  ["c2-14-rook-king", "Rook and King Checkmate", "playable"],
  ["c2-15-mate-in-four", "Simple Mate-in-Four Exercises", "playable"],
  ["c2-16-tactics-practice", "Tactics Practice", "playable"],
  ["c2-17-checkmate-review", "Checkmate Patterns Review", "playable"],
  ["c2-18-victory-challenge", "Victory Challenge", "playable"],
].map(([id, title, status], i) => ({
  id,
  categoryId: CATEGORY_ID,
  order: i + 1,
  title,
  status: status as LessonSlot["status"],
}));

/* ------------------------------------------------------------------ */
/* 2.1 — Checkmate in One                                              */
/* ------------------------------------------------------------------ */

const lessonMateInOne: Lesson = {
  ...base,
  id: "c2-01-mate-in-one",
  title: "Checkmate in One",
  description: "Spot the single move that ends the game.",
  objective: "Find checkmate in one move with different pieces.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "method",
      title: "How to find checkmate",
      body: [
        "Checkmate puzzles get much easier with a routine. Look at every check you can give, then ask: can the king escape, can the check be blocked, can the checking piece be captured?",
        "If the answer to all three is no, you've found checkmate.",
      ],
      examples: [{ label: "Checks first", text: "Always look at every check before any other move." }],
      board: { fen: "6k1/5ppp/8/8/8/8/8/2Q3K1 w - - 0 1", mode: "game" },
    },
    {
      type: "move",
      id: "queen-back-rank",
      title: "Puzzle 1",
      body: ["White to move."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: "6k1/5ppp/8/8/8/8/8/2Q3K1 w - - 0 1", mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Black's king is walled in by its own pawns. Attack it along the 8th rank."],
      feedback: { correct: "Checkmate! The pawns trap their own king.", incorrect: "Find the checkmate." },
    },
    {
      type: "move",
      id: "queen-and-king",
      title: "Puzzle 2",
      body: ["Your king and queen work together."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: "7k/8/7K/8/8/8/8/1Q6 w - - 0 1", mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Your king already covers g7 and h7. Take away g8 with a check."],
      feedback: { correct: "Checkmate! Queen and king together leave no escape.", incorrect: "Find the checkmate." },
    },
    {
      type: "move",
      id: "smothered",
      title: "Puzzle 3",
      body: ["Black's king is surrounded by its own pieces. A knight's check can't be blocked."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: "6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1", mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Which knight jump attacks h8?"],
      feedback: {
        correct: "Smothered mate! The king is trapped by its own pieces and the knight's check can't be blocked.",
        incorrect: "Find the checkmate.",
      },
    },
    {
      type: "move",
      id: "rook-support",
      title: "Puzzle 4",
      body: ["Your king on g6 is part of the net."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: "7k/8/6K1/8/8/8/8/R7 w - - 0 1", mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Give check along the 8th rank."],
      feedback: { correct: "Checkmate! Rook on the edge, king guarding the escape squares.", incorrect: "Find the checkmate." },
    },
    {
      type: "complete",
      id: "done",
      title: "Mate-in-one finder",
      body: ["You have a routine for spotting checkmate."],
      recap: ["Look at every check first.", "For each check: can the king move, can it be blocked, can the attacker be taken?", "Pieces working together create mating nets."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 2.2 — Back-Rank Checkmates                                          */
/* ------------------------------------------------------------------ */

const lessonBackRank: Lesson = {
  ...base,
  id: "c2-02-back-rank",
  title: "Back-Rank Checkmates",
  description: "The most common checkmate in beginner games, and how to avoid it.",
  objective: "Deliver and prevent back-rank checkmates.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "pattern",
      title: "Trapped on the back rank",
      body: [
        "After castling, a king often sits behind a wall of three pawns. That wall protects it, but it also traps it.",
        "A rook or queen that checks along the back rank can deliver checkmate, because the king can't step forward.",
      ],
      board: {
        fen: "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
        mode: "game",
        highlights: [
          { squares: ["g8"], tone: "focus" },
          { squares: ["f7", "g7", "h7"], tone: "blocked" },
        ],
      },
    },
    {
      type: "move",
      id: "rook-mate",
      title: "Use the open file",
      body: ["Nothing guards Black's back rank."],
      prompt: "Deliver a back-rank checkmate.",
      board: { fen: "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1", mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Slide the rook all the way up the e-file."],
      feedback: { correct: "Back-rank mate!", incorrect: "Find the back-rank checkmate." },
    },
    {
      type: "move",
      id: "capture-mate",
      title: "Remove the defender",
      body: ["Black's rook guards the back rank, but your rook can capture it, with check."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: "3r2k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1", mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Capture on d8."],
      feedback: { correct: "Checkmate! You captured the only defender and mated at the same time.", incorrect: "Find the checkmate." },
    },
    {
      type: "quiz",
      id: "luft",
      title: "How to stay safe",
      body: ["Strong players give their king an escape square before trouble starts. This is called making “luft”, German for air."],
      board: { fen: "6k1/5ppp/8/8/8/8/5PPP/4R1K1 b - - 0 1", mode: "game" },
      question: "Which move gives Black's king an escape square?",
      options: [
        { id: "h6", label: "Push a pawn: h7 to h6" },
        { id: "kh8", label: "Move the king to h8" },
        { id: "nothing", label: "Nothing is needed" },
      ],
      correctOptionId: "h6",
      hints: ["The king needs a square on the 7th rank to step to."],
      feedback: {
        correct: "Exactly. After h6, the king can escape to h7 if a rook checks on the back rank.",
        incorrect: "That doesn't help. The king needs an empty square in front of it, and pushing a pawn creates one.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Back rank mastered",
      body: ["You can deliver and prevent the most common checkmate."],
      recap: ["A king behind unmoved pawns can be mated on the back rank.", "Capture the defenders of the back rank.", "Make luft (an escape square) to stay safe."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 2.3 — Checkmate in Two                                              */
/* ------------------------------------------------------------------ */

const lessonMateInTwo: Lesson = {
  ...base,
  id: "c2-03-mate-in-two",
  title: "Checkmate in Two",
  description: "Sacrifice, force the reply, then finish the game.",
  objective: "Play forcing two-move checkmates.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Thinking two moves ahead",
      body: [
        "In a mate-in-two, your first move forces your opponent's answer, and your second move is checkmate.",
        "Checks are the most forcing moves, because your opponent must respond to them.",
      ],
      board: { fen: "1r4k1/5ppp/8/8/8/3R4/5PPP/3R2K1 w - - 0 1", mode: "game" },
    },
    {
      type: "move",
      id: "rooks",
      title: "Doubled rooks",
      body: ["Black's rook on b8 guards the back rank. Your two rooks are stronger than its one."],
      prompt: "Give check on the back rank.",
      board: { fen: "1r4k1/5ppp/8/8/8/3R4/5PPP/3R2K1 w - - 0 1", mode: "game" },
      solutions: [{ from: "d3", to: "d8" }],
      then: [{ reply: { from: "b8", to: "d8" }, solutions: { goal: "checkmate" }, prompt: "Now deliver checkmate." }],
      showLegalMoves: true,
      hints: ["Rook to d8 is check, and Black's only answer is to capture it. Then your second rook recaptures."],
      legalButWrong: "That's legal, but it isn't forcing. Start with a check on the back rank.",
      feedback: { correct: "Checkmate in two! The first rook drew the defender away.", incorrect: "Start with a check." },
    },
    {
      type: "move",
      id: "queen-sac",
      title: "Queen sacrifice",
      body: ["Sometimes even the queen is worth giving up, if it leads to checkmate."],
      prompt: "Give check on the back rank with your queen.",
      board: { fen: "1r4k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w - - 0 1", mode: "game" },
      solutions: [{ from: "d2", to: "d8" }],
      then: [{ reply: { from: "b8", to: "d8" }, solutions: { goal: "checkmate" }, prompt: "Now deliver checkmate." }],
      showLegalMoves: true,
      hints: ["Queen to d8 forces the rook to capture. Then the rook on d1 finishes the job."],
      legalButWrong: "That's legal, but it isn't forcing. Sacrifice your queen on the back rank.",
      feedback: { correct: "A brilliant queen sacrifice! Checkmate in two.", incorrect: "Start with the queen check." },
    },
    {
      type: "complete",
      id: "done",
      title: "Two moves deep",
      body: ["You can see two moves ahead."],
      recap: ["Forcing moves (checks) limit your opponent's choices.", "Lure a defender away, then strike.", "Material doesn't matter when you deliver checkmate."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 2.4 — The Ladder Checkmate                                          */
/* ------------------------------------------------------------------ */

const LADDER = "8/8/8/4k3/R7/1R6/8/6K1 w - - 0 1";

const lessonLadder: Lesson = {
  ...base,
  id: "c2-04-ladder",
  title: "The Ladder Checkmate",
  description: "Two rooks walk the king to the edge, one rank at a time.",
  objective: "Checkmate a lone king with two rooks.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Climbing the ladder",
      body: [
        "Two rooks can checkmate a king without any help. One rook guards a rank while the other gives check on the next one.",
        "Then they swap roles, pushing the king back one rank at a time, like climbing a ladder, until it reaches the edge.",
      ],
      board: {
        fen: LADDER,
        mode: "game",
        highlights: [
          { squares: ["a4", "b4", "c4", "d4", "e4", "f4", "g4", "h4"], tone: "blocked" },
          { squares: ["e5"], tone: "focus" },
        ],
      },
    },
    {
      type: "move",
      id: "ladder",
      title: "Push the king back",
      body: ["Your rook on a4 already guards the 4th rank, so the king can't come down."],
      prompt: "Check the king on the 5th rank with your b3 rook.",
      board: { fen: LADDER, mode: "game" },
      solutions: [{ from: "b3", to: "b5" }],
      then: [
        { reply: { from: "e5", to: "e6" }, solutions: [{ from: "a4", to: "a6" }], prompt: "Now check on the 6th rank with the other rook." },
        { reply: { from: "e6", to: "e7" }, solutions: [{ from: "b5", to: "b7" }], prompt: "Keep climbing: check on the 7th rank." },
        { reply: { from: "e7", to: "e8" }, solutions: [{ from: "a6", to: "a8" }], prompt: "The king is on the edge. Deliver checkmate!" },
      ],
      showLegalMoves: true,
      hints: ["Each move, the rook that is further back jumps one rank past the other one and gives check."],
      legalButWrong: "That's legal, but it breaks the ladder. Move the rook that's further back, one rank past the other rook, with check.",
      feedback: { correct: "Checkmate! The rooks climbed the ladder to the edge.", incorrect: "Follow the ladder pattern." },
    },
    {
      type: "complete",
      id: "done",
      title: "Ladder mastered",
      body: ["Two rooks against a lone king is now an easy win for you."],
      recap: ["One rook guards a rank; the other checks on the next rank.", "Alternate the rooks to push the king to the edge.", "Keep the rooks far from the king so it can't attack them."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 2.5 — Queen and King Checkmate                                      */
/* ------------------------------------------------------------------ */

const lessonQueenKing: Lesson = {
  ...base,
  id: "c2-05-queen-king",
  title: "Queen and King Checkmate",
  description: "The queen pins the king to the edge; your king walks up to help.",
  objective: "Finish a queen-and-king checkmate without stalemating.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Teamwork",
      body: [
        "A queen alone can't checkmate a king: your own king has to help.",
        "The plan: use the queen to push the enemy king to the edge, bring your king close, then deliver mate with a protected queen or a check along the edge.",
      ],
      board: { fen: "4k3/8/4K3/8/8/8/8/7Q w - - 0 1", mode: "game" },
    },
    {
      type: "move",
      id: "edge-mate",
      title: "Mate on the edge",
      body: ["Your king faces the black king, covering d7, e7 and f7."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: "4k3/8/4K3/8/8/8/8/7Q w - - 0 1", mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Check along the 8th rank."],
      feedback: { correct: "Checkmate on the edge of the board!", incorrect: "Find the checkmate." },
    },
    {
      type: "move",
      id: "corner",
      title: "Mate in the corner",
      body: ["The black king is in the corner."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: "k7/8/1K6/8/8/8/8/2Q5 w - - 0 1", mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Your king covers a7 and b7. Check along the back rank."],
      feedback: { correct: "Checkmate in the corner!", incorrect: "Find the checkmate." },
    },
    {
      type: "move",
      id: "no-stalemate",
      title: "Careful: don't stalemate",
      body: ["With a queen, it's easy to take away every square without giving check. That's stalemate, a draw."],
      prompt: "Deliver checkmate, not stalemate.",
      board: { fen: "7k/8/6K1/8/8/8/8/5Q2 w - - 0 1", mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Make sure your move gives check. Try the 8th rank."],
      feedback: { correct: "Checkmate! You avoided the stalemate trap.", incorrect: "Find the checkmate." },
    },
    {
      type: "complete",
      id: "done",
      title: "Queen mate mastered",
      body: ["You can convert the most common winning endgame."],
      recap: ["Push the king to the edge with your queen.", "Bring your king close to help.", "Always check that your final move gives check, or it may be stalemate."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 2.6 — Opening Principles                                            */
/* ------------------------------------------------------------------ */

const AFTER_E4_E5 = "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2";
const READY_TO_CASTLE = "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5";

const lessonOpening: Lesson = {
  ...base,
  id: "c2-06-opening-principles",
  title: "Opening Principles",
  description: "Three simple rules for the first moves of every game.",
  objective: "Start games with central pawns, developed pieces and a safe king.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "rules",
      title: "Three rules for the opening",
      body: ["You don't need to memorise openings to play them well. Follow these principles:"],
      examples: [
        { label: "1. Center", text: "Put a pawn or two in the center." },
        { label: "2. Develop", text: "Bring out your knights and bishops." },
        { label: "3. Castle", text: "Get your king to safety early." },
      ],
      board: { fen: START_FEN, mode: "game", highlights: [{ squares: ["d4", "e4", "d5", "e5"], tone: "path" }] },
    },
    {
      type: "move",
      id: "first-move",
      title: "A strong first move",
      body: ["Start by claiming the center with a pawn."],
      prompt: "Move a center pawn two squares forward.",
      board: { fen: START_FEN, mode: "game" },
      solutions: [
        { from: "e2", to: "e4" },
        { from: "d2", to: "d4" },
      ],
      showLegalMoves: true,
      hints: ["The center pawns are the d-pawn and the e-pawn."],
      legalButWrong: "That move is legal, but it doesn't put a pawn in the center. Try the e-pawn or the d-pawn.",
      feedback: { correct: "Great start! Your pawn controls the center and opens lines for your pieces.", incorrect: "Push a center pawn." },
    },
    {
      type: "move",
      id: "develop",
      title: "Develop a knight",
      body: ["Both sides have a pawn in the center. Now bring out a piece."],
      prompt: "Develop a knight towards the center.",
      board: { fen: AFTER_E4_E5, mode: "game" },
      solutions: [
        { from: "g1", to: "f3" },
        { from: "b1", to: "c3" },
      ],
      showLegalMoves: true,
      hints: ["Knights belong on f3 and c3, where they reach the center."],
      legalButWrong: "That's legal, but the knights want to go towards the center: f3 or c3.",
      feedback: { correct: "Well developed! Your knight eyes the center.", incorrect: "Develop a knight to f3 or c3." },
    },
    {
      type: "quiz",
      id: "queen-early",
      title: "A common mistake",
      body: ["Many beginners love to bring out the queen right away."],
      question: "Why is moving your queen out early usually a bad idea?",
      options: [
        { id: "chased", label: "Enemy pieces can attack it, gaining time while developing" },
        { id: "illegal", label: "It's against the rules" },
        { id: "weak", label: "The queen is a weak piece" },
      ],
      correctOptionId: "chased",
      hints: ["What happens when a minor piece attacks your queen?"],
      feedback: {
        correct: "Right. Your opponent develops with tempo while your queen runs away.",
        incorrect: "It's legal and the queen is very strong, which is exactly why she gets chased around.",
      },
    },
    {
      type: "move",
      id: "castle",
      title: "Castle early",
      body: ["Your knight and bishop are out. Time to make your king safe."],
      prompt: "Castle kingside.",
      board: { fen: READY_TO_CASTLE, mode: "game" },
      solutions: [{ from: "e1", to: "g1" }],
      showLegalMoves: true,
      hints: ["Move the king two squares towards the h1 rook."],
      legalButWrong: "That's a reasonable move, but castling now makes your king safe and connects your rooks.",
      feedback: { correct: "Castled! Center, development, king safety: all three principles done.", incorrect: "Castle kingside." },
    },
    {
      type: "complete",
      id: "done",
      title: "Opening principles",
      body: ["You can start any game with confidence."],
      recap: ["Occupy the center with pawns.", "Develop knights and bishops quickly.", "Castle early; don't rush the queen out."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 2.7 — Controlling the Center                                        */
/* ------------------------------------------------------------------ */

const lessonCenter: Lesson = {
  ...base,
  id: "c2-07-center",
  title: "Controlling the Center",
  description: "Why the four middle squares matter so much.",
  objective: "Occupy and attack the center.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "why",
      title: "The most important squares",
      body: [
        "The center is d4, e4, d5 and e5. Pieces in the center reach more squares and can quickly switch to either side of the board.",
        "A knight in the center attacks 8 squares; in a corner it attacks only 2.",
      ],
      board: { fen: "8/8/8/8/8/8/8/8 w - - 0 1", mode: "display", forceCoordinates: true, highlights: [{ squares: ["d4", "e4", "d5", "e5"], tone: "target" }] },
    },
    {
      type: "select-square",
      id: "find-center",
      title: "Find the center",
      body: ["There are four center squares."],
      prompt: "Click a center square.",
      board: { fen: "8/8/8/8/8/8/8/8 w - - 0 1", mode: "display", forceCoordinates: true },
      answers: ["d4", "e4", "d5", "e5"],
      hints: ["The center squares are on the d- and e-files, ranks 4 and 5."],
      feedback: { correct: "Yes, that's one of the four center squares.", incorrect: "{square} isn't in the center. Try d4, e4, d5 or e5." },
    },
    {
      type: "move",
      id: "attack-pawn",
      title: "Attack the center",
      body: ["Black's pawn on e5 sits in the center. Develop a piece that attacks it."],
      prompt: "Develop your knight so it attacks the e5 pawn.",
      board: { fen: AFTER_E4_E5, mode: "game", highlights: [{ squares: ["e5"], tone: "focus" }] },
      solutions: [{ from: "g1", to: "f3" }],
      showLegalMoves: true,
      hints: ["Which knight square attacks e5? Count the L-shape back from e5."],
      legalButWrong: "That's legal, but it doesn't attack the e5 pawn. Find a knight move that does.",
      feedback: { correct: "Excellent! Your knight develops and attacks the e5 pawn at the same time.", incorrect: "Attack e5 with a knight." },
    },
    {
      type: "quiz",
      id: "edge",
      title: "Knights on the rim",
      body: ["Chess players say: “A knight on the rim is dim.”"],
      question: "Why is a knight on the edge of the board weaker?",
      options: [
        { id: "fewer", label: "It attacks fewer squares" },
        { id: "slower", label: "It moves fewer squares at a time" },
        { id: "capture", label: "It can't capture" },
      ],
      correctOptionId: "fewer",
      hints: ["Count a knight's moves from a4 compared with d4."],
      feedback: { correct: "Right. On the edge, half its jumps go off the board.", incorrect: "Not quite. The knight still jumps the same way, but many of its jumps would land off the board." },
    },
    {
      type: "complete",
      id: "done",
      title: "Central control",
      body: ["You know where the battle of the opening is fought."],
      recap: ["The center is d4, e4, d5, e5.", "Occupy it with pawns and attack it with pieces.", "Pieces are stronger in the center than on the edge."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 2.8 — Developing Your Pieces                                        */
/* ------------------------------------------------------------------ */

const AFTER_NC6 = "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3";

const lessonDevelopment: Lesson = {
  ...base,
  id: "c2-08-development",
  title: "Developing Your Pieces",
  description: "Get every piece into the game before starting an attack.",
  objective: "Develop bishops and knights to active squares.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "what",
      title: "What is development?",
      body: [
        "Developing means moving your knights and bishops off the back rank to squares where they're useful.",
        "The side with more pieces in play usually has the advantage. Try to move each piece once before moving any piece twice.",
      ],
      board: { fen: AFTER_NC6, mode: "game", highlights: [{ squares: ["f3", "c6"], tone: "focus" }] },
    },
    {
      type: "move",
      id: "bishop",
      title: "Develop the bishop",
      body: ["Your knight is out. The bishop on f1 is next."],
      prompt: "Develop your f1 bishop to an active square.",
      board: { fen: AFTER_NC6, mode: "game" },
      solutions: [
        { from: "f1", to: "c4" },
        { from: "f1", to: "b5" },
      ],
      showLegalMoves: true,
      hints: ["c4 aims at Black's weak f7 square; b5 pressures the knight on c6."],
      legalButWrong: "That's legal, but the bishop is more active on c4 or b5.",
      feedback: { correct: "Nice development! Your bishop now joins the fight.", incorrect: "Develop the bishop to c4 or b5." },
    },
    {
      type: "quiz",
      id: "twice",
      title: "Quick check",
      body: ["Think about time in the opening."],
      question: "In the opening, which is usually better?",
      options: [
        { id: "new", label: "Moving a new piece" },
        { id: "same", label: "Moving the same piece several times" },
      ],
      correctOptionId: "new",
      hints: ["Every move spent on one piece is a move not spent bringing out the others."],
      feedback: { correct: "Correct. Develop each piece once before moving any of them twice.", incorrect: "Moving the same piece again leaves your other pieces asleep on the back rank." },
    },
    {
      type: "complete",
      id: "done",
      title: "Development",
      body: ["Your pieces are ready for action."],
      recap: ["Bring knights and bishops off the back rank.", "Aim them at the center or at weak squares.", "Move each piece once before moving one twice."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 2.9 — Protecting Your King                                          */
/* ------------------------------------------------------------------ */

const lessonKingSafety: Lesson = {
  ...base,
  id: "c2-09-king-safety",
  title: "Protecting Your King",
  description: "Castle, keep a pawn shield and avoid early king walks.",
  objective: "Keep your king safe in the opening and beyond.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "shield",
      title: "The pawn shield",
      body: [
        "After castling, the three pawns in front of your king form a shield. Moving them creates holes that enemy pieces can use.",
        "Try to leave those pawns alone unless you have a good reason.",
      ],
      board: {
        fen: "r1bq1rk1/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQ1RK1 w - - 2 6",
        mode: "game",
        highlights: [
          { squares: ["g1"], tone: "focus" },
          { squares: ["f2", "g2", "h2"], tone: "path" },
        ],
      },
    },
    {
      type: "move",
      id: "castle",
      title: "Castle now",
      body: ["Both sides have developed. Your king is still in the center, where lines can open."],
      prompt: "Make your king safe by castling.",
      board: { fen: READY_TO_CASTLE, mode: "game" },
      solutions: [{ from: "e1", to: "g1" }],
      showLegalMoves: true,
      hints: ["Castle kingside: king from e1 to g1."],
      legalButWrong: "That's playable, but your king would still be in the center. Castle first.",
      feedback: { correct: "Your king is safe behind its pawn shield.", incorrect: "Castle kingside." },
    },
    {
      type: "quiz",
      id: "king-walk",
      title: "King walks",
      body: ["In the opening and middlegame, the board is full of enemy pieces."],
      question: "Where is your king usually safest in the middlegame?",
      options: [
        { id: "castled", label: "Castled, behind its pawns" },
        { id: "center", label: "In the center of the board" },
        { id: "forward", label: "Leading the attack" },
      ],
      correctOptionId: "castled",
      hints: ["The king becomes an active piece only in the endgame."],
      feedback: { correct: "Right. Save king walks for the endgame, when few pieces remain.", incorrect: "With queens and rooks on the board, an exposed king is easy to attack." },
    },
    {
      type: "complete",
      id: "done",
      title: "Safe king",
      body: ["Your king will thank you."],
      recap: ["Castle early.", "Keep the pawn shield intact.", "Activate your king only in the endgame."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 2.10 — Scholar's Mate and How to Stop It                            */
/* ------------------------------------------------------------------ */

const SCHOLAR_START = START_FEN;
const SCHOLAR_MATE_NOW = "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4";
const SCHOLAR_DEFEND = "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3";

const lessonScholar: Lesson = {
  ...base,
  id: "c2-10-scholars-mate",
  title: "Scholar's Mate and How to Stop It",
  description: "The famous four-move checkmate, and the easy defence.",
  objective: "Recognise the Scholar's Mate threat and defend against it.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "weak-f7",
      title: "The weak f7 square",
      body: [
        "At the start of the game, f7 is Black's weakest point: only the king defends it.",
        "Scholar's Mate attacks f7 with the queen and a bishop together.",
      ],
      board: { fen: SCHOLAR_START, mode: "game", highlights: [{ squares: ["f7"], tone: "capture" }] },
    },
    {
      type: "demo",
      id: "demo",
      title: "Watch Scholar's Mate",
      body: ["White brings the bishop to c4 and the queen to h5. Black doesn't notice the threat on f7."],
      caption: "1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6?? 4.Qxf7#",
      board: { fen: SCHOLAR_START, mode: "game" },
      moves: [
        { from: "e2", to: "e4" },
        { from: "e7", to: "e5" },
        { from: "f1", to: "c4" },
        { from: "b8", to: "c6" },
        { from: "d1", to: "h5" },
        { from: "g8", to: "f6" },
        { from: "h5", to: "f7" },
      ],
    },
    {
      type: "move",
      id: "deliver",
      title: "Deliver it yourself",
      body: ["Black has just played Nf6, attacking your queen but ignoring f7."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: SCHOLAR_MATE_NOW, mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Capture on f7. Your bishop on c4 protects the queen there."],
      feedback: { correct: "Checkmate! The bishop protects the queen, so the king can't capture it.", incorrect: "Capture on f7 with checkmate." },
    },
    {
      type: "move",
      id: "defend",
      title: "Now defend as Black",
      body: ["You're Black. White's queen and bishop both aim at f7, threatening Qxf7 checkmate."],
      prompt: "Stop the checkmate threat.",
      board: { fen: SCHOLAR_DEFEND, mode: "game", orientation: "black", highlights: [{ squares: ["f7"], tone: "capture" }] },
      solutions: { goal: "stop-mate" },
      showLegalMoves: true,
      hints: ["Pawn to g6 blocks the queen's diagonal and attacks her. Queen to e7 or f6 defends f7 too."],
      feedback: {
        correct: "Well defended! White's attack has run out of steam, and an early queen can now be chased.",
        incorrect: "Stop the threat on f7.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Scholar's Mate solved",
      body: ["You can win with it, and you'll never lose to it."],
      recap: ["f7 (and f2 for White) is weak at the start.", "Queen plus bishop on f7 can be checkmate.", "Defend with g6, Qe7 or Qf6, then chase the queen."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 2.11 — Avoiding Hanging Pieces                                      */
/* ------------------------------------------------------------------ */

const lessonHanging: Lesson = {
  ...base,
  id: "c2-11-hanging-pieces",
  title: "Avoiding Hanging Pieces",
  description: "Don't give pieces away, and take the ones your opponent leaves.",
  objective: "Spot undefended pieces on both sides.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "what",
      title: "Hanging pieces",
      body: [
        "A piece is hanging when it's attacked and not defended. It can be captured for free.",
        "Most beginner games are decided by hanging pieces, so before every move ask: what does my opponent attack, and what did my last move leave undefended?",
      ],
      board: { fen: "6k1/8/8/1q6/8/3B4/8/6K1 w - - 0 1", mode: "game", highlights: [{ squares: ["b5"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "take",
      title: "Take the free piece",
      body: ["Black has left something hanging."],
      prompt: "Capture the hanging piece.",
      board: { fen: "6k1/8/4p3/3n3b/8/8/8/3Q2K1 w - - 0 1", mode: "game" },
      solutions: [{ from: "d1", to: "h5" }],
      showLegalMoves: true,
      hints: ["The knight on d5 is protected by a pawn. What about the bishop?"],
      legalButWrong: "That's legal, but it doesn't win anything for free. Find the undefended black piece.",
      feedback: { correct: "Free bishop! Always check what your opponent left undefended.", incorrect: "Capture the undefended bishop." },
    },
    {
      type: "move",
      id: "save",
      title: "Save your own piece",
      body: ["Black's pawn attacks your knight."],
      prompt: "Move your knight to a safe square.",
      board: { fen: "6k1/8/3p4/4N3/8/8/8/6K1 w - - 0 1", mode: "game" },
      solutions: { goal: "safe" },
      movableSquares: ["e5"],
      showLegalMoves: true,
      hints: ["Avoid the squares next to the black king."],
      illegal: "Knights move in an L-shape.",
      feedback: { correct: "Safe! Nothing can capture your knight there.", incorrect: "Find a safe square." },
    },
    {
      type: "quiz",
      id: "habit",
      title: "The blunder check",
      body: ["Good habits prevent most mistakes."],
      question: "What should you ask yourself before every move?",
      options: [
        { id: "threats", label: "What is my opponent attacking, and is my move safe?" },
        { id: "fast", label: "How fast can I make my move?" },
        { id: "queen", label: "How can I move my queen?" },
      ],
      correctOptionId: "threats",
      hints: ["Think about safety first."],
      feedback: { correct: "Exactly. This simple check prevents most lost pieces.", incorrect: "Speed and queen moves won't save your pieces. Check for threats first." },
    },
    {
      type: "complete",
      id: "done",
      title: "No more free pieces",
      body: ["You'll keep your pieces and collect your opponent's."],
      recap: ["A hanging piece is attacked and undefended.", "Capture your opponent's hanging pieces.", "Before each move, check what your opponent attacks."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 2.12 — Simple Tactical Puzzles                                      */
/* ------------------------------------------------------------------ */

const lessonTactics: Lesson = {
  ...base,
  id: "c2-12-simple-tactics",
  title: "Simple Tactical Puzzles",
  description: "Forks, free pieces and quick mates.",
  objective: "Solve your first tactics.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "fork",
      title: "The fork",
      body: [
        "A fork is one piece attacking two enemy pieces at once. Your opponent can only save one of them.",
        "Knights are excellent at forking, especially with check.",
      ],
      board: { fen: "2r3k1/8/8/3N4/8/8/8/6K1 w - - 0 1", mode: "game", highlights: [{ squares: ["c8", "g8"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "knight-fork",
      title: "Royal fork",
      body: ["Find a knight move that attacks the king and the rook together."],
      prompt: "Fork the king and rook with your knight.",
      board: { fen: "2r3k1/8/8/3N4/8/8/8/6K1 w - - 0 1", mode: "game" },
      solutions: [{ from: "d5", to: "e7" }],
      then: [{ reply: { from: "g8", to: "f8" }, solutions: [{ from: "e7", to: "c8" }], prompt: "The king had to move. Now collect the rook." }],
      showLegalMoves: true,
      hints: ["From e7, a knight attacks both g8 and c8."],
      legalButWrong: "That's legal, but it doesn't attack both pieces. Look for a square that hits the king and the rook.",
      feedback: { correct: "Fork! You won the rook.", incorrect: "Fork the king and rook." },
    },
    {
      type: "move",
      id: "free-rook",
      title: "Free material",
      body: ["Look for anything left undefended."],
      prompt: "Win material.",
      board: { fen: "6k1/8/8/2r5/4N3/8/8/6K1 w - - 0 1", mode: "game" },
      solutions: [{ from: "e4", to: "c5" }],
      showLegalMoves: true,
      hints: ["Your knight can reach c5."],
      legalButWrong: "That's legal, but the black rook is still there for the taking.",
      feedback: { correct: "Rook captured!", incorrect: "Capture the rook." },
    },
    {
      type: "move",
      id: "mate",
      title: "Finish with mate",
      body: ["Checks first!"],
      prompt: "Deliver checkmate in one move.",
      board: { fen: "6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1", mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["A knight check can't be blocked."],
      feedback: { correct: "Smothered mate!", incorrect: "Find the checkmate." },
    },
    {
      type: "complete",
      id: "done",
      title: "Tactician in training",
      body: ["You've solved your first real tactics."],
      recap: ["A fork attacks two pieces at once.", "Look for undefended pieces every move.", "Checks first: they're the most forcing moves."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 2.13 — Checkmate in Three                                           */
/* ------------------------------------------------------------------ */

const TRIPLE_ROOKS = "1rr3k1/5ppp/8/8/8/3R4/3R1PPP/3R2K1 w - - 0 1";

const lessonMateInThree: Lesson = {
  ...base,
  id: "c2-13-mate-in-three",
  title: "Checkmate in Three",
  description: "Keep forcing your opponent until checkmate.",
  objective: "Play a forcing three-move checkmate.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Count the attackers",
      body: [
        "Black's back rank is guarded by two rooks. You have three rooks lined up on the d-file.",
        "Three attackers beat two defenders: each check forces a capture, until the last rook delivers mate.",
      ],
      board: {
        fen: TRIPLE_ROOKS,
        mode: "game",
        highlights: [
          { squares: ["d1", "d2", "d3"], tone: "focus" },
          { squares: ["b8", "c8"], tone: "capture" },
        ],
      },
    },
    {
      type: "move",
      id: "line",
      title: "Three checks",
      body: ["Every move must be check, so Black never gets a free move."],
      prompt: "Start with a check on d8.",
      board: { fen: TRIPLE_ROOKS, mode: "game" },
      solutions: [{ from: "d3", to: "d8" }],
      then: [
        { reply: { from: "c8", to: "d8" }, solutions: [{ from: "d2", to: "d8" }], prompt: "Black captured. Check again on d8." },
        { reply: { from: "b8", to: "d8" }, solutions: { goal: "checkmate" }, prompt: "Black's last defender captured. Deliver checkmate!" },
      ],
      showLegalMoves: true,
      hints: ["Always check on d8 with the front rook. Black must capture each time."],
      legalButWrong: "That's legal, but it isn't check, so Black gets time to defend. Check on d8.",
      feedback: { correct: "Checkmate in three! Three attackers overwhelmed two defenders.", incorrect: "Check on d8." },
    },
    {
      type: "quiz",
      id: "why",
      title: "Why did it work?",
      body: ["Think about the count."],
      question: "Why did White's attack succeed?",
      options: [
        { id: "count", label: "White had more attackers on d8 than Black had defenders" },
        { id: "queen", label: "White had a queen" },
        { id: "luck", label: "Black made a mistake on the last move" },
      ],
      correctOptionId: "count",
      hints: ["Count the rooks on each side."],
      feedback: { correct: "Exactly. Three attackers against two defenders: the last attacker wins.", incorrect: "Every Black move was forced. The count of attackers versus defenders decided it." },
    },
    {
      type: "complete",
      id: "done",
      title: "Three moves deep",
      body: ["You can calculate a forcing line three moves long."],
      recap: ["Checks keep your opponent's replies forced.", "Count attackers against defenders.", "The last attacker standing delivers mate."],
    },
  ],
};

export const CATEGORY_2_LESSONS: Lesson[] = [
  lessonMateInOne,
  lessonBackRank,
  lessonMateInTwo,
  lessonLadder,
  lessonQueenKing,
  lessonOpening,
  lessonCenter,
  lessonDevelopment,
  lessonKingSafety,
  lessonScholar,
  lessonHanging,
  lessonTactics,
  lessonMateInThree,
  ...CATEGORY_2_PART_2,
];
