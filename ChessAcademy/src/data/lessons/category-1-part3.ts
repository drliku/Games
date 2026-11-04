import type { Lesson } from "@/types/lesson";
import { START_FEN } from "@/lib/chess/rules";
import { fileSquares, rankSquares } from "@/lib/chess/squares";

const CATEGORY_ID = "first-steps";
const base = { categoryId: CATEGORY_ID, difficulty: "Complete Beginner" as const, xpReward: 10 };

/* ------------------------------------------------------------------ */
/* Lesson 14 — Stalemate                                               */
/* ------------------------------------------------------------------ */

const STALEMATE_A = "k7/8/1Q6/8/8/8/8/6K1 b - - 0 1";
const STALEMATE_B = "7k/5Q2/6K1/8/8/8/8/8 b - - 0 1";
const AVOID_STALEMATE = "k7/8/2K5/8/8/8/8/1Q6 w - - 0 1";

const lesson14: Lesson = {
  ...base,
  id: "c1-14-stalemate",
  title: "Stalemate",
  description: "When the player to move has no legal move, the game is drawn.",
  objective: "Recognise stalemate and avoid it when you're winning.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "what",
      title: "No legal moves, no check",
      body: [
        "Stalemate happens when the player whose turn it is has no legal move, but their king is not in check.",
        "It's Black's turn here. The king on a8 isn't attacked, but every square around it is. Black can't move, so the game is a draw.",
      ],
      board: {
        fen: STALEMATE_A,
        mode: "game",
        highlights: [
          { squares: ["a8"], tone: "focus" },
          { squares: ["a7", "b7", "b8"], tone: "blocked" },
        ],
      },
    },
    {
      type: "info",
      id: "difference",
      title: "Checkmate or stalemate?",
      body: ["Both positions leave the king with nowhere to go. The difference is whether the king is attacked right now."],
      examples: [
        { label: "Checkmate", text: "In check, no way out. The attacker wins." },
        { label: "Stalemate", text: "Not in check, no legal moves. Draw: nobody wins." },
      ],
      board: { fen: STALEMATE_A, mode: "game", highlights: [{ squares: ["a8"], tone: "focus" }] },
    },
    {
      type: "quiz",
      id: "which",
      title: "Name the result",
      body: ["It's Black's turn."],
      board: { fen: STALEMATE_B, mode: "game", highlights: [{ squares: ["h8"], tone: "focus" }] },
      question: "What is the result of this position?",
      options: [
        { id: "mate", label: "Checkmate, White wins" },
        { id: "stalemate", label: "Stalemate, a draw" },
        { id: "continue", label: "The game continues" },
      ],
      correctOptionId: "stalemate",
      hints: ["Is the black king attacked on h8? Can it move anywhere?"],
      feedback: {
        correct: "Correct. The king isn't in check, but g8, g7 and h7 are all covered. Black has no legal move: stalemate.",
        incorrect: "Check carefully: h8 isn't attacked, so it isn't checkmate, and the king has no safe square to move to.",
        byOption: { mate: "The king on h8 isn't attacked, so it can't be checkmate." },
      },
    },
    {
      type: "move",
      id: "avoid",
      title: "Win, don't draw",
      body: ["You're a queen up, so a draw would be a disappointment. One careless queen move gives stalemate."],
      prompt: "Deliver checkmate, not stalemate.",
      board: { fen: AVOID_STALEMATE, mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Your king on c6 protects b7. Can the queen go there?"],
      feedback: { correct: "Checkmate! You won instead of letting the game slip into a draw.", incorrect: "Find the checkmate." },
    },
    {
      type: "complete",
      id: "done",
      title: "Stalemate understood",
      body: ["You can tell a win from a draw."],
      recap: [
        "Stalemate: no legal moves and not in check.",
        "Stalemate is a draw, even if one side has far more pieces.",
        "When winning, always leave the enemy king a move unless you're giving checkmate.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Lesson 15 — Castling                                                */
/* ------------------------------------------------------------------ */

const CASTLE_SHORT = "4k3/8/8/8/8/8/8/4K2R w K - 0 1";
const CASTLE_LONG = "4k3/8/8/8/8/8/8/R3K3 w Q - 0 1";
const CASTLE_THROUGH_ATTACK = "4kr2/8/8/8/8/8/8/4K2R w K - 0 1";

const lesson15: Lesson = {
  ...base,
  id: "c1-15-castling",
  title: "Castling",
  description: "The special move that tucks your king away and wakes up a rook.",
  objective: "Castle on both sides and know when castling is allowed.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "what",
      title: "A move for two pieces",
      body: [
        "Castling is the only move where two of your pieces move at once: the king and a rook.",
        "The king moves two squares towards the rook, and the rook jumps over to the square on the king's other side.",
      ],
      examples: [{ label: "Why castle?", text: "It moves your king to safety and brings a rook towards the centre." }],
      board: {
        fen: CASTLE_SHORT,
        mode: "game",
        highlights: [
          { squares: ["e1", "h1"], tone: "focus" },
          { squares: ["g1", "f1"], tone: "path" },
        ],
      },
    },
    {
      type: "demo",
      id: "demo",
      title: "Watch kingside castling",
      body: ["The king goes from e1 to g1, and the rook from h1 to f1."],
      caption: "Castling kingside",
      board: { fen: CASTLE_SHORT, mode: "game" },
      moves: [{ from: "e1", to: "g1" }],
    },
    {
      type: "move",
      id: "short",
      title: "Castle kingside",
      body: ["To castle, move the king two squares towards the rook. The rook follows automatically."],
      prompt: "Castle kingside: move your king from e1 to g1.",
      board: { fen: CASTLE_SHORT, mode: "game", highlights: [{ squares: ["g1"], tone: "target" }] },
      solutions: [{ from: "e1", to: "g1" }],
      movableSquares: ["e1"],
      showLegalMoves: true,
      hints: ["Click the king, then click g1, two squares to the right."],
      legalButWrong: "That's a normal king move. To castle, move the king two squares towards the rook, to g1.",
      illegal: "To castle, move the king exactly two squares towards the rook.",
      feedback: { correct: "You castled! Your king is tucked away and the rook has come out.", incorrect: "Move the king to g1." },
    },
    {
      type: "move",
      id: "long",
      title: "Castle queenside",
      body: ["Castling works towards the other rook too. It's called queenside castling, and the king still moves exactly two squares."],
      prompt: "Castle queenside: move your king from e1 to c1.",
      board: { fen: CASTLE_LONG, mode: "game", highlights: [{ squares: ["c1"], tone: "target" }] },
      solutions: [{ from: "e1", to: "c1" }],
      movableSquares: ["e1"],
      showLegalMoves: true,
      hints: ["Click the king, then c1, two squares to the left. The rook lands on d1."],
      legalButWrong: "That's a normal king move. To castle queenside, move the king two squares to c1.",
      illegal: "To castle, move the king exactly two squares towards the rook.",
      feedback: { correct: "Queenside castling done! The rook jumped over to d1.", incorrect: "Move the king to c1." },
    },
    {
      type: "info",
      id: "rules",
      title: "When you may castle",
      body: ["Castling is allowed only when all of these are true:"],
      examples: [
        { label: "1", text: "Neither the king nor that rook has moved yet in the game." },
        { label: "2", text: "There are no pieces between the king and the rook." },
        { label: "3", text: "The king is not in check." },
        { label: "4", text: "The king doesn't pass through or land on an attacked square." },
      ],
      board: { fen: CASTLE_SHORT, mode: "game", highlights: [{ squares: ["e1", "h1"], tone: "focus" }] },
    },
    {
      type: "quiz",
      id: "through-attack",
      title: "Can White castle?",
      body: ["Look at the black rook on f8."],
      board: {
        fen: CASTLE_THROUGH_ATTACK,
        mode: "game",
        highlights: [
          { squares: ["f8"], tone: "focus" },
          { squares: ["f1"], tone: "blocked" },
        ],
      },
      question: "Can White castle kingside here?",
      options: [
        { id: "yes", label: "Yes, nothing is in the way" },
        { id: "no", label: "No, the king would pass through an attacked square" },
      ],
      correctOptionId: "no",
      hints: ["On its way to g1, the king crosses f1. Who attacks f1?"],
      feedback: {
        correct: "Right. The rook on f8 attacks f1, and the king may not pass through an attacked square.",
        incorrect: "The path is empty, but the black rook attacks f1, a square the king must cross. Castling isn't allowed.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Castling mastered",
      body: ["You know chess's most special move."],
      recap: [
        "The king moves two squares towards a rook; the rook jumps to its other side.",
        "Neither piece may have moved before, and the squares between must be empty.",
        "You can't castle out of, through or into check.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Lesson 16 — Pawn Promotion                                          */
/* ------------------------------------------------------------------ */

const PROMOTE = "k7/4P3/8/8/8/8/8/4K3 w - - 0 1";
const PROMOTE_CAPTURE = "k5r1/7P/8/8/8/8/8/4K3 w - - 0 1";

const lesson16: Lesson = {
  ...base,
  id: "c1-16-promotion",
  title: "Pawn Promotion",
  description: "A pawn that reaches the far side becomes a new piece.",
  objective: "Promote a pawn and choose the right piece.",
  estimatedMinutes: 4,
  steps: [
    {
      type: "info",
      id: "what",
      title: "From pawn to queen",
      body: [
        "When a pawn reaches the last rank, it must be promoted: you swap it for a queen, rook, bishop or knight of your colour.",
        "Most players choose a queen, the strongest piece. You can promote even if you still have your original queen.",
      ],
      board: {
        fen: PROMOTE,
        mode: "game",
        highlights: [
          { squares: ["e7"], tone: "focus" },
          { squares: ["e8"], tone: "target" },
        ],
      },
    },
    {
      type: "move",
      id: "promote",
      title: "Promote your pawn",
      body: ["After you move the pawn, a menu appears so you can choose the new piece."],
      prompt: "Move the pawn to e8 and promote it to a queen.",
      board: { fen: PROMOTE, mode: "game", highlights: [{ squares: ["e8"], tone: "target" }] },
      solutions: [{ from: "e7", to: "e8", promotion: "q" }],
      movableSquares: ["e7"],
      showLegalMoves: true,
      hints: ["Move the pawn one square forward, then pick the queen in the menu."],
      legalButWrong: "That promotion is legal, but a queen is the strongest choice here.",
      feedback: { correct: "Promoted! You have a brand-new queen.", incorrect: "Promote to a queen on e8." },
    },
    {
      type: "move",
      id: "capture-promote",
      title: "Capture and promote",
      body: ["A pawn can also promote by capturing diagonally onto the last rank.", "If you push straight to h8, the rook on g8 can capture your new piece."],
      prompt: "Capture the rook and promote to a queen.",
      board: { fen: PROMOTE_CAPTURE, mode: "game", highlights: [{ squares: ["g8"], tone: "capture" }] },
      solutions: [{ from: "h7", to: "g8", promotion: "q" }],
      movableSquares: ["h7"],
      showLegalMoves: true,
      hints: ["Pawns capture diagonally: from h7 to g8."],
      legalButWrong: "That's legal, but capturing the rook on g8 while promoting is much better.",
      feedback: { correct: "Double win! You captured a rook and got a new queen.", incorrect: "Capture on g8 and promote." },
    },
    {
      type: "quiz",
      id: "options",
      title: "Quick check",
      body: ["Think about which pieces a pawn can turn into."],
      question: "Which piece can a pawn NOT become?",
      options: [
        { id: "queen", label: "Queen" },
        { id: "knight", label: "Knight" },
        { id: "king", label: "King" },
        { id: "rook", label: "Rook" },
      ],
      correctOptionId: "king",
      hints: ["Each side has exactly one king for the whole game."],
      feedback: {
        correct: "Correct. A pawn can become a queen, rook, bishop or knight, but never a king.",
        incorrect: "That one is allowed. A pawn can't become a king (or stay a pawn).",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Promotion mastered",
      body: ["Every pawn is a potential queen."],
      recap: [
        "A pawn reaching the last rank must be promoted.",
        "Choose a queen, rook, bishop or knight; usually a queen.",
        "You can promote by moving forward or by capturing.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Lesson 17 — En Passant                                              */
/* ------------------------------------------------------------------ */

const EP_SETUP = "4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1";
const EP_NOW = "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2";

const lesson17: Lesson = {
  ...base,
  id: "c1-17-en-passant",
  title: "En Passant",
  description: "The rare pawn capture that surprises beginners.",
  objective: "Capture en passant at the right moment.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "what",
      title: "Capturing in passing",
      body: [
        "En passant is French for “in passing”. It's a special pawn capture.",
        "If an enemy pawn moves two squares forward and lands right beside your pawn, you may capture it as if it had moved only one square.",
      ],
      board: {
        fen: EP_SETUP,
        mode: "game",
        highlights: [
          { squares: ["e5"], tone: "focus" },
          { squares: ["d7"], tone: "path" },
        ],
      },
    },
    {
      type: "demo",
      id: "demo",
      title: "Watch en passant",
      body: [
        "Black's pawn jumps from d7 to d5, landing beside White's pawn. White captures it by moving diagonally to d6, the square the black pawn skipped.",
      ],
      caption: "d7 to d5, then e5 takes on d6",
      board: { fen: EP_SETUP, mode: "game" },
      moves: [
        { from: "d7", to: "d5" },
        { from: "e5", to: "d6" },
      ],
    },
    {
      type: "move",
      id: "capture",
      title: "Your turn",
      body: ["Black just moved a pawn from d7 to d5."],
      prompt: "Capture the d5 pawn en passant.",
      board: {
        fen: EP_NOW,
        mode: "game",
        highlights: [
          { squares: ["d5"], tone: "focus" },
          { squares: ["d6"], tone: "target" },
        ],
      },
      solutions: [{ from: "e5", to: "d6" }],
      movableSquares: ["e5"],
      showLegalMoves: true,
      hints: ["Move your pawn diagonally to d6, the square behind the black pawn."],
      legalButWrong: "That's legal, but en passant is only possible right now, on the very next move. Capture on d6!",
      feedback: { correct: "En passant! The black pawn on d5 disappears even though you landed on d6.", incorrect: "Capture en passant on d6." },
    },
    {
      type: "quiz",
      id: "timing",
      title: "Timing matters",
      body: ["En passant has one important condition."],
      question: "When can you capture en passant?",
      options: [
        { id: "now", label: "Only on the move right after the enemy pawn's two-square jump" },
        { id: "any", label: "Any time later in the game" },
        { id: "pieces", label: "Against any piece that moves beside your pawn" },
      ],
      correctOptionId: "now",
      hints: ["If you wait even one move, the chance is gone."],
      feedback: {
        correct: "Exactly. It's now or never, and it only works against pawns.",
        incorrect: "Not quite. En passant only captures a pawn, and only on the very next move.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "En passant mastered",
      body: ["You know the rule many casual players have never heard of."],
      recap: [
        "If an enemy pawn jumps two squares and lands beside your pawn, you may capture it en passant.",
        "Your pawn moves diagonally to the square the enemy pawn skipped.",
        "You must do it immediately, or the chance is gone.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Lesson 18 — Board Vision Review                                     */
/* ------------------------------------------------------------------ */

const ROOK_C3 = "6k1/8/8/8/8/2R5/8/6K1 w - - 0 1";

const lesson18: Lesson = {
  ...base,
  id: "c1-18-files-ranks-review",
  title: "Board Vision Review",
  description: "Practise finding squares and pieces quickly.",
  objective: "Find squares, pieces and attacked squares at a glance.",
  estimatedMinutes: 4,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "Sharpen your eyes",
      body: ["Strong players find squares and pieces instantly. Let's practise what you've learned so far."],
      board: { fen: START_FEN, mode: "display", forceCoordinates: true },
    },
    {
      type: "select-square",
      id: "f3",
      title: "Find f3",
      body: ["Letter first, then number."],
      prompt: "Click the square f3.",
      board: { fen: "8/8/8/8/8/8/8/8 w - - 0 1", mode: "display", forceCoordinates: true },
      answers: ["f3"],
      coordinateFeedback: true,
      hints: ["Find the f-file, then go up to rank 3."],
      feedback: { correct: "Spot on!", incorrect: "That's {square}. Find the f-file, then rank 3." },
    },
    {
      type: "select-square",
      id: "c6",
      title: "Find c6",
      body: ["This one is on Black's half of the board."],
      prompt: "Click the square c6.",
      board: { fen: "8/8/8/8/8/8/8/8 w - - 0 1", mode: "display", forceCoordinates: true },
      answers: ["c6"],
      coordinateFeedback: true,
      hints: ["Find the c-file, then count up to rank 6."],
      feedback: { correct: "Perfect!", incorrect: "That's {square}. Find the c-file, then rank 6." },
    },
    {
      type: "select-square",
      id: "black-king-start",
      title: "Where does the black king start?",
      body: ["Look at the starting position."],
      prompt: "Click the square where the black king starts.",
      board: { fen: START_FEN, mode: "display", forceCoordinates: true },
      answers: ["e8"],
      hints: ["The kings start on the e-file, each on its own back rank."],
      feedback: { correct: "Yes, e8. Both kings start on the e-file.", incorrect: "That's {square}. The black king starts on Black's back rank, on the e-file." },
    },
    {
      type: "identify-piece",
      id: "white-bishop",
      title: "Find a white bishop",
      body: ["Either one counts."],
      prompt: "Click a white bishop.",
      board: { fen: START_FEN, mode: "display" },
      answer: { color: "w", piece: "b" },
      hints: ["The bishops stand between the knights and the king and queen: c1 and f1."],
      feedback: { correct: "Well spotted!", incorrect: "Look for the piece with the rounded, slit top on White's back rank." },
    },
    {
      type: "select-square",
      id: "rook-attacks",
      title: "Rook vision",
      body: ["Remember: a rook attacks along its rank and its file."],
      prompt: "Click any square the white rook attacks.",
      board: { fen: ROOK_C3, mode: "game", highlights: [{ squares: ["c3"], tone: "focus" }] },
      answers: [...fileSquares("c"), ...rankSquares("3")].filter((s) => s !== "c3"),
      hints: ["Any square on the c-file or the 3rd rank."],
      feedback: { correct: "Correct! That square is on the rook's line.", incorrect: "{square} isn't on the rook's rank or file." },
    },
    {
      type: "quiz",
      id: "pawn-rank",
      title: "Quick check",
      body: ["Picture the starting position."],
      board: { fen: START_FEN, mode: "display" },
      question: "On which rank do Black's pawns start?",
      options: [
        { id: "2", label: "Rank 2" },
        { id: "7", label: "Rank 7" },
        { id: "8", label: "Rank 8" },
      ],
      correctOptionId: "7",
      hints: ["Black's pieces are on ranks 7 and 8."],
      feedback: { correct: "Right. Black's pawns start on rank 7, White's on rank 2.", incorrect: "Not quite. Black's pawns start on rank 7, in front of the pieces on rank 8." },
    },
    {
      type: "complete",
      id: "done",
      title: "Sharp eyes",
      body: ["Your board vision is getting stronger."],
      recap: ["Coordinates: file letter, then rank number.", "Kings start on e1 and e8.", "Rooks attack their whole rank and file."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Lesson 19 — Rules Review                                            */
/* ------------------------------------------------------------------ */

const BISHOP_CHECK_TASK = "6k1/8/8/8/8/8/8/1B4K1 w - - 0 1";
const BACK_RANK_TASK = "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1";

const lesson19: Lesson = {
  ...base,
  id: "c1-19-rules-review",
  title: "Rules Review",
  description: "Check what you remember about the rules of chess.",
  objective: "Review movement, check, checkmate, stalemate and special moves.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "Rules review",
      body: ["You've learned every rule of chess. Let's make sure they've stuck."],
      board: { fen: START_FEN, mode: "display" },
    },
    {
      type: "quiz",
      id: "jumper",
      title: "Jumping pieces",
      body: ["Only one piece can leap over others."],
      question: "Which piece can jump over other pieces?",
      options: [
        { id: "queen", label: "Queen" },
        { id: "knight", label: "Knight" },
        { id: "rook", label: "Rook" },
      ],
      correctOptionId: "knight",
      hints: ["Think of the L-shaped move."],
      feedback: { correct: "Correct. Only the knight jumps.", incorrect: "That piece is blocked by anything in its way. Only the knight jumps." },
    },
    {
      type: "quiz",
      id: "pawn-capture",
      title: "Pawn captures",
      body: ["Remember how pawns take pieces."],
      question: "How does a pawn capture?",
      options: [
        { id: "forward", label: "Straight forward" },
        { id: "diagonal", label: "One square diagonally forward" },
        { id: "sideways", label: "Sideways" },
      ],
      correctOptionId: "diagonal",
      hints: ["Pawns move straight but capture differently."],
      feedback: { correct: "Right: move straight, capture diagonally.", incorrect: "Pawns move straight forward but capture one square diagonally forward." },
    },
    {
      type: "move",
      id: "bishop-check",
      title: "Give check",
      body: ["Your bishop has two ways to attack the black king."],
      prompt: "Give check with your bishop.",
      board: { fen: BISHOP_CHECK_TASK, mode: "game" },
      solutions: { goal: "check" },
      movableSquares: ["b1"],
      showLegalMoves: true,
      hints: ["The king on g8 sits on the diagonal a2 to g8, and next to h7."],
      illegal: "Bishops move diagonally.",
      feedback: { correct: "Check! The bishop attacks the king.", incorrect: "Give check with the bishop." },
    },
    {
      type: "move",
      id: "mate",
      title: "Finish the game",
      body: ["Black's king is stuck behind its pawns."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: BACK_RANK_TASK, mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Use your rook on the open d-file."],
      feedback: { correct: "Checkmate on the back rank!", incorrect: "Find the checkmate." },
    },
    {
      type: "quiz",
      id: "stalemate",
      title: "Draw or win?",
      body: ["Think about the difference between checkmate and stalemate."],
      question: "A player has no legal moves but is not in check. What is the result?",
      options: [
        { id: "win", label: "The other player wins" },
        { id: "draw", label: "It's a draw (stalemate)" },
        { id: "pass", label: "The player skips a turn" },
      ],
      correctOptionId: "draw",
      hints: ["You can never pass a turn in chess."],
      feedback: { correct: "Correct, that's stalemate: a draw.", incorrect: "No legal moves and no check is stalemate, which is a draw." },
    },
    {
      type: "quiz",
      id: "castle-check",
      title: "Castling rules",
      body: ["One more special-move question."],
      question: "Can you castle to escape a check?",
      options: [
        { id: "yes", label: "Yes, castling is a great way out" },
        { id: "no", label: "No, you can't castle while in check" },
      ],
      correctOptionId: "no",
      hints: ["Remember the four castling conditions."],
      feedback: { correct: "Right. You can't castle out of, through or into check.", incorrect: "Castling is not allowed while your king is in check." },
    },
    {
      type: "complete",
      id: "done",
      title: "Rules locked in",
      body: ["You know the rules of chess."],
      recap: [
        "Only knights jump; pawns capture diagonally.",
        "Checkmate wins; stalemate draws.",
        "No castling out of, through or into check.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Lesson 20 — Final Beginner Challenge                                */
/* ------------------------------------------------------------------ */

const FINAL_CAPTURE = "6k1/8/8/2r5/4N3/8/8/6K1 w - - 0 1";
const FINAL_CHECK = "6k1/8/8/8/4r3/2N5/8/4KB2 w - - 0 1";
const FINAL_CASTLE = "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1";
const FINAL_PROMOTE = "k7/6P1/8/8/8/8/8/4K3 w - - 0 1";
const FINAL_EP = "4k3/8/8/1pP5/8/8/8/4K3 w - b6 0 2";
const FINAL_MATE = "6k1/5ppp/8/8/8/8/8/4R1K1 w - - 0 1";

const lesson20: Lesson = {
  ...base,
  id: "c1-20-final-challenge",
  title: "Final Beginner Challenge",
  description: "Six positions that test everything from Category 1.",
  objective: "Use every rule you've learned to solve six challenges.",
  xpReward: 10,
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "The final challenge",
      body: [
        "Six positions stand between you and the end of Category 1. Each one uses something you've learned.",
        "Take your time, and use a hint if you need one.",
      ],
      board: { fen: START_FEN, mode: "display" },
    },
    {
      type: "move",
      id: "capture",
      title: "1. Win material",
      body: ["Black left a rook where your knight can reach it."],
      prompt: "Capture the rook.",
      board: { fen: FINAL_CAPTURE, mode: "game" },
      solutions: [{ from: "e4", to: "c5" }],
      showLegalMoves: true,
      hints: ["Knights move in an L. From e4, one jump lands on c5."],
      legalButWrong: "That's legal, but the rook on c5 is still waiting to be captured.",
      feedback: { correct: "Rook captured: +5 points!", incorrect: "Capture the rook." },
    },
    {
      type: "move",
      id: "check",
      title: "2. Escape check",
      body: ["You're in check. There are several ways out, but one wins material."],
      prompt: "Escape check in the way that wins the rook.",
      board: { fen: FINAL_CHECK, mode: "game" },
      solutions: [{ from: "c3", to: "e4" }],
      showLegalMoves: true,
      hints: ["Capture the piece giving check."],
      legalButWrong: "That escapes check, but you can capture the rook instead.",
      feedback: { correct: "You escaped check and won a rook!", incorrect: "Capture the checking rook." },
    },
    {
      type: "move",
      id: "castle",
      title: "3. King safety",
      body: ["The path to both rooks is clear."],
      prompt: "Castle, on either side.",
      board: { fen: FINAL_CASTLE, mode: "game" },
      solutions: [
        { from: "e1", to: "g1" },
        { from: "e1", to: "c1" },
      ],
      movableSquares: ["e1"],
      showLegalMoves: true,
      hints: ["Move the king two squares towards a rook."],
      legalButWrong: "That's a normal king move. Castle by moving the king two squares.",
      feedback: { correct: "Castled! Your king is safe.", incorrect: "Castle." },
    },
    {
      type: "move",
      id: "promote",
      title: "4. New queen",
      body: ["Your pawn is one step from the last rank."],
      prompt: "Promote your pawn to a queen.",
      board: { fen: FINAL_PROMOTE, mode: "game" },
      solutions: [{ from: "g7", to: "g8", promotion: "q" }],
      movableSquares: ["g7"],
      showLegalMoves: true,
      hints: ["Move to g8 and choose the queen."],
      legalButWrong: "Legal, but a queen is the strongest choice.",
      feedback: { correct: "A new queen joins the game!", incorrect: "Promote to a queen." },
    },
    {
      type: "move",
      id: "en-passant",
      title: "5. In passing",
      body: ["Black just moved a pawn from b7 to b5."],
      prompt: "Capture it en passant.",
      board: { fen: FINAL_EP, mode: "game" },
      solutions: [{ from: "c5", to: "b6" }],
      movableSquares: ["c5"],
      showLegalMoves: true,
      hints: ["Move diagonally to b6, the square the black pawn skipped."],
      legalButWrong: "Legal, but the en passant chance disappears after this move.",
      feedback: { correct: "En passant, perfectly done!", incorrect: "Capture en passant on b6." },
    },
    {
      type: "move",
      id: "mate",
      title: "6. Checkmate",
      body: ["Finish the game."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: FINAL_MATE, mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["The black king is trapped on the back rank."],
      feedback: { correct: "Checkmate! You've completed the Final Beginner Challenge.", incorrect: "Find the checkmate." },
    },
    {
      type: "complete",
      id: "done",
      title: "Category 1 complete!",
      body: ["You've learned all the rules of chess. You're ready to play real games."],
      recap: [
        "You can move every piece and capture wisely.",
        "You can give, escape and recognise check and checkmate.",
        "You know castling, promotion and en passant.",
      ],
    },
  ],
};

export const CATEGORY_1_PART_3: Lesson[] = [lesson14, lesson15, lesson16, lesson17, lesson18, lesson19, lesson20];
