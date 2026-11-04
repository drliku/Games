import type { Lesson } from "@/types/lesson";
import { fileSquares, rankSquares } from "@/lib/chess/squares";

const CATEGORY_ID = "first-steps";
const base = { categoryId: CATEGORY_ID, difficulty: "Complete Beginner" as const, xpReward: 10 };

/* ------------------------------------------------------------------ */
/* Lesson 7 — How Queens Move                                          */
/* ------------------------------------------------------------------ */

const QUEEN_D4 = "6k1/8/8/8/3Q4/8/8/6K1 w - - 0 1";
const QUEEN_BLOCKED = "6k1/8/8/2P1P3/3Q4/2P1P3/8/6K1 w - - 0 1";
const QUEEN_CAPTURE = "6k1/8/1r6/8/3Q4/8/8/6K1 w - - 0 1";

const lesson7: Lesson = {
  ...base,
  id: "c1-07-queens",
  title: "How Queens Move",
  description: "Meet the most powerful piece: straight lines and diagonals.",
  objective: "Move the queen like a rook and like a bishop.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "meet",
      title: "Meet the queen",
      body: ["Here is a white queen on d4.", "The queen is the most powerful piece on the board, and now you'll see why."],
      board: { fen: QUEEN_D4, mode: "game", highlights: [{ squares: ["d4"], tone: "focus" }] },
    },
    {
      type: "info",
      id: "rook-plus-bishop",
      title: "A rook and a bishop in one",
      body: [
        "The queen moves like a rook and like a bishop combined: any distance in a straight line along a rank or file, or along a diagonal.",
        "The dots show every square she can reach from d4.",
      ],
      examples: [{ label: "Remember", text: "Queen = rook moves + bishop moves" }],
      board: { fen: QUEEN_D4, mode: "game", highlights: [{ squares: ["d4"], tone: "focus" }], showMovesFrom: "d4" },
    },
    {
      type: "demo",
      id: "demo",
      title: "Watch the queen",
      body: ["Here the queen glides along a diagonal, just like a bishop would."],
      caption: "Queen d4 to a7",
      board: { fen: QUEEN_D4, mode: "game" },
      moves: [{ from: "d4", to: "a7" }],
    },
    {
      type: "move",
      id: "diagonal",
      title: "Move like a bishop",
      body: ["Use one of the queen's diagonals."],
      prompt: "Move the queen diagonally to b6.",
      board: { fen: QUEEN_D4, mode: "game", highlights: [{ squares: ["b6"], tone: "target" }] },
      solutions: [{ from: "d4", to: "b6" }],
      movableSquares: ["d4"],
      showLegalMoves: true,
      hints: ["Follow the diagonal up and to the left: d4, c5, b6."],
      legalButWrong: "That's a legal queen move, but the target is b6, up and to the left along the diagonal.",
      illegal: "Queens move in straight lines or along diagonals, never in an L-shape or a crooked path.",
      feedback: { correct: "Excellent! The queen moved like a bishop.", incorrect: "Move the queen to b6." },
    },
    {
      type: "move",
      id: "straight",
      title: "Move like a rook",
      body: ["Now use a straight line."],
      prompt: "Move the queen along the rank to h4.",
      board: { fen: QUEEN_D4, mode: "game", highlights: [{ squares: ["h4"], tone: "target" }] },
      solutions: [{ from: "d4", to: "h4" }],
      movableSquares: ["d4"],
      showLegalMoves: true,
      hints: ["h4 is on the same rank as your queen, all the way to the right."],
      legalButWrong: "That's a legal queen move, but the target is h4, straight to the right along rank 4.",
      illegal: "Queens move in straight lines or along diagonals.",
      feedback: { correct: "Great! The queen moved like a rook.", incorrect: "Move the queen to h4." },
    },
    {
      type: "info",
      id: "blocked",
      title: "Queens can't jump",
      body: [
        "Powerful as she is, the queen cannot jump over pieces.",
        "Here your own pawns block every diagonal, so the queen can only use the straight lines.",
      ],
      board: { fen: QUEEN_BLOCKED, mode: "game", highlights: [{ squares: ["d4"], tone: "focus" }], showMovesFrom: "d4" },
    },
    {
      type: "move",
      id: "capture",
      title: "Capture with the queen",
      body: ["The queen captures the same way she moves."],
      prompt: "Capture the black rook.",
      board: { fen: QUEEN_CAPTURE, mode: "game", highlights: [{ squares: ["b6"], tone: "capture" }] },
      solutions: [{ from: "d4", to: "b6" }],
      movableSquares: ["d4"],
      showLegalMoves: true,
      hints: ["The rook is on the same diagonal as your queen: d4, c5, b6."],
      legalButWrong: "That's a legal move, but it doesn't capture the rook. Look along the diagonals.",
      illegal: "Queens move in straight lines or along diagonals.",
      feedback: { correct: "Superb! The queen captured the rook along the diagonal.", incorrect: "Capture the rook on b6." },
    },
    {
      type: "complete",
      id: "done",
      title: "Queen moves mastered",
      body: ["You know how the most powerful piece moves."],
      recap: [
        "The queen moves any distance along ranks, files and diagonals.",
        "She combines the moves of a rook and a bishop.",
        "She cannot jump over pieces.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Lesson 8 — How Kings Move                                           */
/* ------------------------------------------------------------------ */

const KING_E4 = "6k1/8/8/8/4K3/8/8/8 w - - 0 1";
const KING_VS_ROOK = "3r2k1/8/8/8/4K3/8/8/8 w - - 0 1";
const KINGS_FACING = "8/8/4k3/8/4K3/8/8/8 w - - 0 1";
const KING_CAPTURE = "6k1/8/8/3n4/4K3/8/8/8 w - - 0 1";

const lesson8: Lesson = {
  ...base,
  id: "c1-08-kings",
  title: "How Kings Move",
  description: "One square at a time, and never into danger.",
  objective: "Move the king safely and learn the squares it can never enter.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "meet",
      title: "The king moves one square",
      body: [
        "The king can move one square in any direction: forwards, backwards, sideways or diagonally.",
        "From the middle of the board that gives up to 8 squares.",
      ],
      board: { fen: KING_E4, mode: "game", highlights: [{ squares: ["e4"], tone: "focus" }], showMovesFrom: "e4" },
    },
    {
      type: "move",
      id: "any-step",
      title: "Your turn",
      body: ["Any single step counts."],
      prompt: "Move your king one square in any direction.",
      board: { fen: KING_E4, mode: "game" },
      solutions: "any-legal",
      movableSquares: ["e4"],
      showLegalMoves: true,
      hints: ["Pick any square right next to the king."],
      illegal: "Kings move only one square at a time.",
      feedback: { correct: "Nice! One careful step.", incorrect: "Move the king one square." },
    },
    {
      type: "info",
      id: "never-into-check",
      title: "Never into danger",
      body: [
        "A king may never move to a square where it could be captured. Moving into an attack like that is against the rules.",
        "The black rook on d8 attacks every square on the d-file, so d3, d4 and d5 are off-limits for the white king.",
      ],
      board: {
        fen: KING_VS_ROOK,
        mode: "game",
        highlights: [
          { squares: ["e4"], tone: "focus" },
          { squares: ["d3", "d4", "d5"], tone: "blocked" },
        ],
        showMovesFrom: "e4",
      },
    },
    {
      type: "move",
      id: "safe-step",
      title: "Stay safe",
      body: ["The rook controls the d-file."],
      prompt: "Move your king to a square the rook does not attack.",
      board: { fen: KING_VS_ROOK, mode: "game" },
      solutions: "any-legal",
      movableSquares: ["e4"],
      showLegalMoves: false,
      hints: ["Stay off the d-file. The e-file and f-file are safe."],
      illegalByTarget: {
        d3: "The rook on d8 attacks the whole d-file. A king may never move where it can be captured.",
        d4: "The rook on d8 attacks the whole d-file. A king may never move where it can be captured.",
        d5: "The rook on d8 attacks the whole d-file. A king may never move where it can be captured.",
      },
      illegal: "Kings move only one square at a time.",
      feedback: { correct: "Well done! Your king stepped to a safe square.", incorrect: "Pick a square the rook doesn't attack." },
    },
    {
      type: "quiz",
      id: "kings-apart",
      title: "Kings keep their distance",
      body: ["The two kings are two squares apart, with e5 between them."],
      board: { fen: KINGS_FACING, mode: "game", highlights: [{ squares: ["e5"], tone: "blocked" }] },
      question: "Can the white king move to e5?",
      options: [
        { id: "yes", label: "Yes, the square is empty" },
        { id: "no", label: "No, it would be next to the black king" },
      ],
      correctOptionId: "no",
      hints: ["Which squares does the black king attack?"],
      feedback: {
        correct: "Right. The black king attacks e5, so the white king can't go there. Two kings can never stand side by side.",
        incorrect: "Not quite. e5 is empty, but the black king attacks it, and a king may never move where it can be captured.",
      },
    },
    {
      type: "move",
      id: "capture",
      title: "The king can capture",
      body: ["The king captures like it moves: one square in any direction. It can only take a piece that nothing defends."],
      prompt: "Capture the black knight with your king.",
      board: { fen: KING_CAPTURE, mode: "game", highlights: [{ squares: ["d5"], tone: "capture" }] },
      solutions: [{ from: "e4", to: "d5" }],
      movableSquares: ["e4"],
      showLegalMoves: true,
      hints: ["The knight is diagonally next to your king, and nothing protects it."],
      legalButWrong: "That's a legal king move, but the undefended knight on d5 is right next to you. Take it!",
      illegal: "Kings move only one square at a time.",
      feedback: { correct: "Great! The king captured an undefended knight.", incorrect: "Capture the knight on d5." },
    },
    {
      type: "complete",
      id: "done",
      title: "King moves mastered",
      body: ["You know how to move the most important piece."],
      recap: [
        "The king moves one square in any direction.",
        "It can never move to a square where it could be captured.",
        "The two kings can never stand next to each other.",
        "The king can capture an undefended piece next to it.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Lesson 9 — Capturing Pieces                                         */
/* ------------------------------------------------------------------ */

const CAPTURE_CHOICE = "6k1/8/3r4/6p1/4N3/8/8/6K1 w - - 0 1";
const OWN_PIECE = "6k1/8/8/8/3R1P2/8/8/6K1 w - - 0 1";
const WIN_QUEEN = "6k1/8/8/1q6/8/3B4/8/6K1 w - - 0 1";

const lesson9: Lesson = {
  ...base,
  id: "c1-09-capturing",
  title: "Capturing Pieces",
  description: "Take enemy pieces and learn what each piece is worth.",
  objective: "Capture pieces and compare their values.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "how",
      title: "How capturing works",
      body: [
        "To capture, move your piece onto a square occupied by an enemy piece. The enemy piece is removed from the board.",
        "Every piece captures the way it moves, except the pawn, which captures diagonally.",
      ],
      board: {
        fen: CAPTURE_CHOICE,
        mode: "game",
        highlights: [
          { squares: ["e4"], tone: "focus" },
          { squares: ["d6", "g5"], tone: "capture" },
        ],
      },
    },
    {
      type: "info",
      id: "values",
      title: "What pieces are worth",
      body: [
        "Players count pieces in points to decide which captures are good.",
        "The king has no points: it can never be captured, because the game ends with checkmate first.",
      ],
      examples: [
        { label: "Pawn", text: "1 point" },
        { label: "Knight and bishop", text: "3 points each" },
        { label: "Rook", text: "5 points" },
        { label: "Queen", text: "9 points" },
      ],
      board: { fen: "8/8/8/8/2PNBRQ1/8/8/8 w - - 0 1", mode: "display" },
    },
    {
      type: "quiz",
      id: "value-quiz",
      title: "Quick check",
      body: ["Use the point values you just learned."],
      question: "Which is worth more?",
      options: [
        { id: "rook", label: "A rook" },
        { id: "bishop", label: "A bishop" },
        { id: "same", label: "They're worth the same" },
      ],
      correctOptionId: "rook",
      hints: ["A rook is worth 5 points. A bishop is worth 3."],
      feedback: { correct: "Correct! A rook (5) is worth more than a bishop (3).", incorrect: "Not quite. A rook is worth 5 points and a bishop only 3." },
    },
    {
      type: "move",
      id: "best-capture",
      title: "Choose the best capture",
      body: ["Your knight can capture two different pieces."],
      prompt: "Capture the most valuable piece you can.",
      board: { fen: CAPTURE_CHOICE, mode: "game" },
      solutions: [{ from: "e4", to: "d6" }],
      movableSquares: ["e4"],
      showLegalMoves: true,
      hints: ["The knight can take a pawn (1 point) or a rook (5 points)."],
      legalButWrong: "That's legal, but it doesn't win the most valuable piece. A rook (5) is worth much more than a pawn (1).",
      illegal: "Knights move in an L-shape: two squares one way, then one to the side.",
      feedback: { correct: "Excellent! You won a rook, worth 5 points.", incorrect: "Capture the rook." },
    },
    {
      type: "info",
      id: "own-pieces",
      title: "Never your own pieces",
      body: ["You can't capture your own pieces, and you can't land on a square one of them occupies.", "This rook can go to e4, but not to f4 or beyond."],
      board: {
        fen: OWN_PIECE,
        mode: "game",
        highlights: [
          { squares: ["d4"], tone: "focus" },
          { squares: ["f4", "g4", "h4"], tone: "blocked" },
        ],
        showMovesFrom: "d4",
      },
    },
    {
      type: "move",
      id: "win-queen",
      title: "Win the queen",
      body: ["Black's queen is standing on one of your bishop's diagonals."],
      prompt: "Capture the black queen.",
      board: { fen: WIN_QUEEN, mode: "game", highlights: [{ squares: ["b5"], tone: "capture" }] },
      solutions: [{ from: "d3", to: "b5" }],
      movableSquares: ["d3"],
      showLegalMoves: true,
      hints: ["Follow the diagonal from d3 up and to the left: c4, b5."],
      legalButWrong: "That's a legal bishop move, but the queen is still there. Follow the diagonal to b5.",
      illegal: "Bishops move diagonally.",
      feedback: { correct: "Brilliant! You won the queen, worth 9 points.", incorrect: "Capture the queen on b5." },
    },
    {
      type: "complete",
      id: "done",
      title: "Capturing mastered",
      body: ["You know how to capture and how to judge a capture."],
      recap: [
        "Capture by moving onto an enemy piece's square.",
        "Pawn 1, knight 3, bishop 3, rook 5, queen 9.",
        "You can never capture your own pieces.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Lesson 10 — Attacked Squares                                        */
/* ------------------------------------------------------------------ */

const ROOK_ATTACKS = "6k1/8/8/8/3r4/8/8/6K1 w - - 0 1";
const KNIGHT_ATTACKS = "6k1/8/8/8/3n4/8/8/6K1 w - - 0 1";
const PAWN_ATTACKS = "6k1/8/8/8/4p3/8/8/6K1 w - - 0 1";
const KNIGHT_THREATENED = "6k1/8/3p4/4N3/8/8/8/6K1 w - - 0 1";
const HANGING_BISHOP = "6k1/8/4p3/3n3b/8/8/8/3Q2K1 w - - 0 1";

const lesson10: Lesson = {
  ...base,
  id: "c1-10-attacked-squares",
  title: "Attacked Squares",
  description: "See which squares the enemy controls and keep your pieces safe.",
  objective: "Spot attacked squares, defended pieces and safe squares.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "what",
      title: "What is an attacked square?",
      body: [
        "A piece attacks every square it could capture on. If one of your pieces stands on an attacked square, it can be taken.",
        "This black rook attacks the whole d-file and the whole 4th rank.",
      ],
      board: {
        fen: ROOK_ATTACKS,
        mode: "game",
        highlights: [
          { squares: ["d4"], tone: "focus" },
          { squares: [...fileSquares("d"), ...rankSquares("4")].filter((s) => s !== "d4"), tone: "blocked" },
        ],
      },
    },
    {
      type: "select-square",
      id: "knight-attacks",
      title: "Find an attacked square",
      body: ["Knights attack the squares they could jump to."],
      prompt: "Click any square the black knight attacks.",
      board: { fen: KNIGHT_ATTACKS, mode: "game", highlights: [{ squares: ["d4"], tone: "focus" }] },
      answers: ["b3", "b5", "c2", "c6", "e2", "e6", "f3", "f5"],
      hints: ["Count an L-shape from d4: two squares in one direction, then one to the side."],
      feedback: {
        correct: "Correct! The knight attacks that square.",
        incorrect: "The knight doesn't attack {square}. Think of its L-shaped jumps from d4.",
      },
    },
    {
      type: "info",
      id: "pawn-attacks",
      title: "Pawns attack diagonally",
      body: [
        "Pawns attack differently from how they move. This black pawn attacks d3 and f3, the squares diagonally in front of it.",
        "It does not attack e3, the square straight ahead.",
      ],
      board: {
        fen: PAWN_ATTACKS,
        mode: "game",
        highlights: [
          { squares: ["e4"], tone: "focus" },
          { squares: ["d3", "f3"], tone: "blocked" },
        ],
      },
    },
    {
      type: "quiz",
      id: "is-it-safe",
      title: "Is your knight safe?",
      body: ["Look at the black pawn on d6."],
      board: { fen: KNIGHT_THREATENED, mode: "game", highlights: [{ squares: ["e5"], tone: "focus" }] },
      question: "Can Black capture your knight on e5?",
      options: [
        { id: "yes", label: "Yes, the pawn attacks it" },
        { id: "no", label: "No, it's safe" },
      ],
      correctOptionId: "yes",
      hints: ["Black pawns capture diagonally downwards: from d6 to c5 or e5."],
      feedback: {
        correct: "Exactly. The pawn on d6 attacks e5, so your knight is in danger.",
        incorrect: "Look again. A black pawn on d6 captures diagonally, and e5 is one of those squares.",
      },
    },
    {
      type: "move",
      id: "to-safety",
      title: "Move to safety",
      body: ["Your knight is attacked. Save it by moving to a square no black piece attacks."],
      prompt: "Move your knight to a safe square.",
      board: { fen: KNIGHT_THREATENED, mode: "game" },
      solutions: { goal: "safe" },
      movableSquares: ["e5"],
      showLegalMoves: true,
      hints: ["Watch out for the black king: it attacks every square next to it."],
      illegal: "Knights move in an L-shape: two squares one way, then one to the side.",
      feedback: { correct: "Safe! No black piece attacks your knight there.", incorrect: "Find a square nothing attacks." },
    },
    {
      type: "move",
      id: "undefended",
      title: "Take the free piece",
      body: [
        "A piece is defended when another piece could capture back. The black knight is defended by the pawn on e6. The bishop on h5 has no defender.",
      ],
      prompt: "Capture the piece that nothing defends.",
      board: { fen: HANGING_BISHOP, mode: "game" },
      solutions: [{ from: "d1", to: "h5" }],
      movableSquares: ["d1"],
      showLegalMoves: true,
      hints: ["If you take the knight, the pawn on e6 takes your queen back. Look at the bishop instead."],
      legalButWrong: "That's legal, but it doesn't win anything for free. Look for the black piece nothing defends.",
      illegal: "Queens move in straight lines or along diagonals.",
      feedback: { correct: "Well spotted! You won a bishop for free.", incorrect: "Capture the undefended bishop." },
    },
    {
      type: "complete",
      id: "done",
      title: "Board vision unlocked",
      body: ["You can now see danger before it happens."],
      recap: [
        "A piece attacks every square it could capture on.",
        "Pawns attack the two squares diagonally in front of them.",
        "Move threatened pieces to safe squares.",
        "Undefended pieces can be captured for free.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Lesson 11 — Understanding Check                                     */
/* ------------------------------------------------------------------ */

const IN_CHECK = "4r1k1/8/8/8/8/8/8/4K3 w - - 0 1";
const BISHOP_CHECK = "6k1/8/8/8/1b6/8/8/4K3 w - - 0 1";
const ROOK_GIVES_CHECK = "4k3/8/8/8/8/8/8/R5K1 w - - 0 1";
const KNIGHT_GIVES_CHECK = "6k1/8/8/8/4N3/8/8/6K1 w - - 0 1";

const lesson11: Lesson = {
  ...base,
  id: "c1-11-check",
  title: "Understanding Check",
  description: "Learn what it means when a king is attacked.",
  objective: "Recognise check and give check.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "what",
      title: "What is check?",
      body: [
        "When a king is attacked, it is in check.",
        "Here the black rook on e8 attacks the white king straight down the e-file. White is in check.",
      ],
      board: {
        fen: IN_CHECK,
        mode: "game",
        highlights: [
          { squares: ["e1"], tone: "capture" },
          { squares: ["e2", "e3", "e4", "e5", "e6", "e7"], tone: "path" },
        ],
      },
    },
    {
      type: "info",
      id: "rule",
      title: "Check must be answered",
      body: [
        "A player in check must get out of check on their very next move. Every other move is illegal.",
        "You'll learn the three ways to escape check in the next lesson.",
      ],
      board: { fen: IN_CHECK, mode: "game", highlights: [{ squares: ["e1"], tone: "capture" }] },
    },
    {
      type: "quiz",
      id: "spot-check",
      title: "Spot the check",
      body: ["Look at the black bishop on b4."],
      board: { fen: BISHOP_CHECK, mode: "game", highlights: [{ squares: ["b4"], tone: "focus" }] },
      question: "Is the white king in check?",
      options: [
        { id: "yes", label: "Yes" },
        { id: "no", label: "No" },
      ],
      correctOptionId: "yes",
      hints: ["Follow the bishop's diagonal from b4: c3, d2, e1."],
      feedback: {
        correct: "Correct. The bishop attacks e1 along the diagonal b4, c3, d2, e1.",
        incorrect: "Look again. The bishop's diagonal runs b4, c3, d2, e1, right to the king.",
      },
    },
    {
      type: "demo",
      id: "demo",
      title: "Giving check",
      body: ["Now it's White who attacks. The rook moves to a8 and attacks the black king along the 8th rank."],
      caption: "Rook a1 to a8, check",
      board: { fen: ROOK_GIVES_CHECK, mode: "game" },
      moves: [{ from: "a1", to: "a8" }],
    },
    {
      type: "move",
      id: "rook-check",
      title: "Your turn",
      body: ["There's more than one way to do it."],
      prompt: "Give check with your rook.",
      board: { fen: ROOK_GIVES_CHECK, mode: "game" },
      solutions: { goal: "check" },
      movableSquares: ["a1"],
      showLegalMoves: true,
      hints: ["The black king is on e8. Put the rook on the same rank or file as the king, with nothing in between."],
      illegal: "Rooks move in straight lines along ranks and files.",
      feedback: { correct: "Check! Your rook attacks the black king.", incorrect: "Attack the black king with your rook." },
    },
    {
      type: "move",
      id: "knight-check",
      title: "Check with a knight",
      body: ["Knights give check with their L-shaped jump, and nothing can block it."],
      prompt: "Give check with your knight.",
      board: { fen: KNIGHT_GIVES_CHECK, mode: "game" },
      solutions: { goal: "check" },
      movableSquares: ["e4"],
      showLegalMoves: true,
      hints: ["Which square would let the knight jump onto g8 next move?", "Try f6."],
      illegal: "Knights move in an L-shape: two squares one way, then one to the side.",
      feedback: { correct: "Check! The knight attacks the king, and a knight's check can't be blocked.", incorrect: "Give check with the knight." },
    },
    {
      type: "complete",
      id: "done",
      title: "You understand check",
      body: ["You can recognise check and give it."],
      recap: [
        "A king that is attacked is in check.",
        "A player in check must get out of check immediately.",
        "Any piece can give check, and a knight's check can't be blocked.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Lesson 12 — Escaping Check                                          */
/* ------------------------------------------------------------------ */

const ESCAPE_MOVE = "4r1k1/8/8/8/8/8/8/4K3 w - - 0 1";
const ESCAPE_BLOCK = "6k1/8/8/8/8/8/4BPPP/1r4K1 w - - 0 1";
const ESCAPE_CAPTURE = "6k1/8/8/8/8/8/5q2/6K1 w - - 0 1";
const ESCAPE_ANY = "6k1/8/8/8/4r3/2N5/8/4KB2 w - - 0 1";

const lesson12: Lesson = {
  ...base,
  id: "c1-12-escaping-check",
  title: "Escaping Check",
  description: "Three ways out of check: move, block or capture.",
  objective: "Get out of check in every possible way.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "three-ways",
      title: "Three ways out",
      body: ["When your king is in check, you have exactly three ways to escape:"],
      examples: [
        { label: "1. Move", text: "Move the king to a safe square." },
        { label: "2. Block", text: "Put a piece between the king and the attacker." },
        { label: "3. Capture", text: "Capture the piece giving check." },
      ],
      board: { fen: ESCAPE_ANY, mode: "game", highlights: [{ squares: ["e1"], tone: "capture" }, { squares: ["e4"], tone: "focus" }] },
    },
    {
      type: "move",
      id: "move-away",
      title: "1. Move the king",
      body: ["The rook on e8 checks your king along the e-file."],
      prompt: "Move your king out of check.",
      board: { fen: ESCAPE_MOVE, mode: "game", highlights: [{ squares: ["e1"], tone: "capture" }] },
      solutions: "any-legal",
      movableSquares: ["e1"],
      showLegalMoves: true,
      hints: ["Step off the e-file."],
      illegalByTarget: { e2: "e2 is still on the rook's file, so your king would still be in check." },
      illegal: "Kings move one square at a time.",
      feedback: { correct: "Safe! Your king stepped out of the rook's line.", incorrect: "Move the king off the e-file." },
    },
    {
      type: "move",
      id: "block",
      title: "2. Block the check",
      body: ["The rook on b1 checks along the first rank. Your king has no safe square, but your bishop can step in the way."],
      prompt: "Block the check with your bishop.",
      board: { fen: ESCAPE_BLOCK, mode: "game", highlights: [{ squares: ["g1"], tone: "capture" }] },
      solutions: "any-legal",
      showLegalMoves: true,
      hints: ["The bishop can reach a square between b1 and g1: try f1 or d1."],
      illegal: "That doesn't stop the check. Put a piece between the rook and your king.",
      feedback: { correct: "Blocked! Your bishop shields the king.", incorrect: "Block the rook's line with the bishop." },
    },
    {
      type: "move",
      id: "capture",
      title: "3. Capture the attacker",
      body: ["The black queen is giving check right next to your king, and nothing protects her."],
      prompt: "Escape check by capturing the queen.",
      board: { fen: ESCAPE_CAPTURE, mode: "game", highlights: [{ squares: ["f2"], tone: "capture" }] },
      solutions: [{ from: "g1", to: "f2" }],
      showLegalMoves: true,
      hints: ["Your king can capture any undefended piece next to it."],
      legalButWrong: "Moving away works too, but here you can simply capture the queen!",
      feedback: { correct: "Excellent! You escaped check and won the queen.", incorrect: "Capture the queen with your king." },
    },
    {
      type: "move",
      id: "any-way",
      title: "Your choice",
      body: ["This time you have all three options: move the king, block with the bishop, or capture with the knight."],
      prompt: "Get out of check any way you like.",
      board: { fen: ESCAPE_ANY, mode: "game", highlights: [{ squares: ["e1"], tone: "capture" }] },
      solutions: "any-legal",
      showLegalMoves: true,
      hints: ["The knight on c3 can capture the rook. That's usually the best choice, since you win material."],
      illegal: "That doesn't get your king out of check.",
      feedback: { correct: "You escaped check. Capturing the rook would also win 5 points!", incorrect: "Get out of check." },
    },
    {
      type: "quiz",
      id: "quiz",
      title: "Quick check",
      body: ["Think about the three ways out."],
      question: "Which of these does NOT get you out of check?",
      options: [
        { id: "move", label: "Moving the king to a safe square" },
        { id: "block", label: "Blocking the attack" },
        { id: "attack", label: "Attacking the enemy queen instead" },
        { id: "capture", label: "Capturing the checking piece" },
      ],
      correctOptionId: "attack",
      hints: ["Only three things stop a check. Attacking something else isn't one of them."],
      feedback: {
        correct: "Correct. You must deal with the check first. Any other move is illegal.",
        incorrect: "That one does work. Look for the move that ignores the check.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Out of trouble",
      body: ["You can escape any check."],
      recap: ["Move the king to a safe square.", "Block the line of attack.", "Capture the attacking piece."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Lesson 13 — Checkmate Basics                                        */
/* ------------------------------------------------------------------ */

const MATED = "R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1";
const NOT_MATED = "R5k1/6pp/8/8/8/8/8/6K1 b - - 0 1";
const BACK_RANK = "6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1";
const ROOK_MATE = "7k/8/6K1/8/8/8/8/R7 w - - 0 1";
const QUEEN_MATE = "7k/8/5K2/8/8/8/8/6Q1 w - - 0 1";

const lesson13: Lesson = {
  ...base,
  id: "c1-13-checkmate",
  title: "Checkmate Basics",
  description: "Learn how chess games are won.",
  objective: "Recognise and deliver checkmate.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "what",
      title: "Checkmate wins the game",
      body: [
        "Checkmate happens when a king is in check and has no way to escape: it can't move, the check can't be blocked, and the attacker can't be captured.",
        "Here Black's king is attacked by the rook on a8 and its own pawns trap it. That's checkmate: White wins.",
      ],
      board: {
        fen: MATED,
        mode: "game",
        highlights: [
          { squares: ["g8"], tone: "capture" },
          { squares: ["a8"], tone: "focus" },
        ],
      },
    },
    {
      type: "quiz",
      id: "is-it-mate",
      title: "Is it checkmate?",
      body: ["The rook gives check again, but one pawn is missing."],
      board: { fen: NOT_MATED, mode: "game", highlights: [{ squares: ["g8"], tone: "capture" }] },
      question: "Is Black checkmated?",
      options: [
        { id: "yes", label: "Yes, it's checkmate" },
        { id: "no", label: "No, the king can escape to f7" },
      ],
      correctOptionId: "no",
      hints: ["Check every square next to the black king. Is any of them safe?"],
      feedback: {
        correct: "Right. f7 is empty and safe, so the king escapes. It's only check.",
        incorrect: "Look at f7. It's empty and nothing attacks it, so the king can escape.",
      },
    },
    {
      type: "demo",
      id: "demo",
      title: "Watch a checkmate",
      body: ["Black's king is trapped behind its own pawns. One rook move finishes the game."],
      caption: "Rook a1 to a8, checkmate",
      board: { fen: BACK_RANK, mode: "game" },
      moves: [{ from: "a1", to: "a8" }],
    },
    {
      type: "move",
      id: "rook-mate",
      title: "Checkmate with the rook",
      body: ["Your king already guards g7 and h7."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: ROOK_MATE, mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Give check along the 8th rank, so the king can't use g8 either."],
      feedback: { correct: "Checkmate! The king is in check and every escape square is covered.", incorrect: "Find a check with no escape." },
    },
    {
      type: "move",
      id: "queen-mate",
      title: "Checkmate with the queen",
      body: ["The queen and king work together here."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: QUEEN_MATE, mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Put the queen right next to the black king, on a square your own king protects."],
      feedback: { correct: "Checkmate! The queen is protected by your king, so it can't be captured.", incorrect: "Find a check with no escape." },
    },
    {
      type: "complete",
      id: "done",
      title: "You can checkmate",
      body: ["You know how chess games are won."],
      recap: [
        "Checkmate is check with no way to escape.",
        "Checkmate ends the game immediately.",
        "A protected queen next to the enemy king is a common mating pattern.",
      ],
    },
  ],
};

export const CATEGORY_1_PART_2: Lesson[] = [lesson7, lesson8, lesson9, lesson10, lesson11, lesson12, lesson13];
