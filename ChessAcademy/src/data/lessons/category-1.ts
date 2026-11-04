import type { Lesson } from "@/types/lesson";
import type { LessonSlot } from "@/types/curriculum";
import { EMPTY_FEN, START_FEN } from "@/lib/chess/rules";
import { fileSquares, rankSquares, shadeSquares } from "@/lib/chess/squares";
import { CATEGORY_1_PART_2 } from "./category-1-part2";
import { CATEGORY_1_PART_3 } from "./category-1-part3";

const CATEGORY_ID = "first-steps";

/**
 * Every roadmap slot in Category 1, in order. Ids are stable: saved progress
 * refers to them. A slot is "playable" only when matching lesson content exists below.
 */
export const CATEGORY_1_SLOTS: LessonSlot[] = [
  ["c1-01-chessboard", "Welcome to the Chessboard", "playable"],
  ["c1-02-pieces", "Meet the Chess Pieces", "playable"],
  ["c1-03-pawns", "How Pawns Move", "playable"],
  ["c1-04-rooks", "How Rooks Move", "playable"],
  ["c1-05-bishops", "How Bishops Move", "playable"],
  ["c1-06-knights", "How Knights Move", "playable"],
  ["c1-07-queens", "How Queens Move", "playable"],
  ["c1-08-kings", "How Kings Move", "playable"],
  ["c1-09-capturing", "Capturing Pieces", "playable"],
  ["c1-10-attacked-squares", "Attacked Squares", "playable"],
  ["c1-11-check", "Understanding Check", "playable"],
  ["c1-12-escaping-check", "Escaping Check", "playable"],
  ["c1-13-checkmate", "Checkmate Basics", "playable"],
  ["c1-14-stalemate", "Stalemate", "playable"],
  ["c1-15-castling", "Castling", "playable"],
  ["c1-16-promotion", "Pawn Promotion", "playable"],
  ["c1-17-en-passant", "En Passant", "playable"],
  ["c1-18-files-ranks-review", "Board Vision Review", "playable"],
  ["c1-19-rules-review", "Rules Review", "playable"],
  ["c1-20-final-challenge", "Final Beginner Challenge", "playable"],
].map(([id, title, status], i) => ({
  id,
  categoryId: CATEGORY_ID,
  order: i + 1,
  title,
  status: status as LessonSlot["status"],
}));

/* ------------------------------------------------------------------ */
/* Lesson 1 — Welcome to the Chessboard                                */
/* ------------------------------------------------------------------ */

const lesson1: Lesson = {
  id: "c1-01-chessboard",
  categoryId: CATEGORY_ID,
  title: "Welcome to the Chessboard",
  description: "Learn how the board is laid out and how to name every square.",
  objective: "Understand the 64 squares, files, ranks and coordinates.",
  difficulty: "Complete Beginner",
  xpReward: 10,
  estimatedMinutes: 4,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "This is a chessboard",
      body: [
        "Chess is played on a square board made of 64 small squares: 8 across and 8 up.",
        "Every game you'll ever play starts here, so let's get to know it.",
      ],
      board: { fen: EMPTY_FEN, mode: "display", orientation: "white", forceCoordinates: true },
    },
    {
      type: "quiz",
      id: "count",
      title: "Quick check",
      body: ["The board has 8 rows and 8 columns."],
      question: "How many squares are on a chessboard?",
      options: [
        { id: "32", label: "32" },
        { id: "64", label: "64" },
        { id: "100", label: "100" },
      ],
      correctOptionId: "64",
      hints: ["Multiply the 8 columns by the 8 rows."],
      feedback: {
        correct: "Exactly! 8 × 8 = 64 squares.",
        incorrect: "Not quite. Count 8 squares across and 8 squares up: 8 × 8.",
        byOption: { "32": "32 is the number of light squares (or dark squares). Together there are 64." },
      },
      board: { fen: EMPTY_FEN, mode: "display", orientation: "white", forceCoordinates: true },
    },
    {
      type: "info",
      id: "colors",
      title: "Light and dark squares",
      body: [
        "The squares alternate between light and dark, like a checkerboard. There are 32 of each.",
        "The board is always placed so that each player has a light square in their bottom-right corner. Remember: “light on the right”.",
      ],
      examples: [{ label: "Bottom-right corner", text: "h1 is always a light square." }],
      board: {
        fen: EMPTY_FEN,
        mode: "display",
        orientation: "white",
        forceCoordinates: true,
        highlights: [{ squares: ["h1"], tone: "focus" }],
      },
    },
    {
      type: "info",
      id: "files",
      title: "Files are the columns",
      body: [
        "The up-and-down columns are called files. Each file has a letter, from a on the left to h on the right.",
        "The highlighted column is the e-file.",
      ],
      examples: [{ label: "Letters", text: "a  b  c  d  e  f  g  h" }],
      board: {
        fen: EMPTY_FEN,
        mode: "display",
        orientation: "white",
        forceCoordinates: true,
        highlights: [{ squares: fileSquares("e"), tone: "path" }],
      },
    },
    {
      type: "info",
      id: "ranks",
      title: "Ranks are the rows",
      body: [
        "The side-to-side rows are called ranks. They are numbered 1 to 8, starting from White's side of the board.",
        "The highlighted row is rank 4.",
      ],
      examples: [{ label: "Numbers", text: "Rank 1 is closest to White. Rank 8 is closest to Black." }],
      board: {
        fen: EMPTY_FEN,
        mode: "display",
        orientation: "white",
        forceCoordinates: true,
        highlights: [{ squares: rankSquares("4"), tone: "path" }],
      },
    },
    {
      type: "info",
      id: "coordinates",
      title: "Every square has a name",
      body: [
        "To name a square, take its file letter and then its rank number. This name is called a coordinate.",
        "Where the e-file meets rank 4, you find the square e4.",
      ],
      examples: [{ label: "Formula", text: "letter + number → e + 4 = e4" }],
      board: {
        fen: EMPTY_FEN,
        mode: "display",
        orientation: "white",
        forceCoordinates: true,
        highlights: [
          { squares: fileSquares("e").filter((s) => s !== "e4"), tone: "path" },
          { squares: rankSquares("4").filter((s) => s !== "e4"), tone: "path" },
          { squares: ["e4"], tone: "target" },
        ],
      },
    },
    {
      type: "select-square",
      id: "find-e4",
      title: "Find e4",
      body: ["Use the letters along the bottom and the numbers along the side."],
      prompt: "Click the square e4.",
      board: { fen: EMPTY_FEN, mode: "display", orientation: "white", forceCoordinates: true },
      answers: ["e4"],
      coordinateFeedback: true,
      hints: ["Find the letter e along the bottom edge, then move up until you reach the number 4."],
      feedback: {
        correct: "Excellent! e4 is where the e-file and rank 4 meet.",
        incorrect: "That's {square}. Find the e-file first, then go up to rank 4.",
      },
    },
    {
      type: "select-square",
      id: "find-a1",
      title: "Find a1",
      body: ["Corners are a great way to get your bearings."],
      prompt: "Click the square a1.",
      board: { fen: EMPTY_FEN, mode: "display", orientation: "white", forceCoordinates: true },
      answers: ["a1"],
      coordinateFeedback: true,
      hints: ["a is the leftmost file and 1 is the bottom rank (White's side)."],
      feedback: {
        correct: "Perfect! a1 is White's bottom-left corner. It's a dark square.",
        incorrect: "That's {square}. a1 is in a corner: the far-left file and the bottom rank.",
      },
    },
    {
      type: "select-square",
      id: "find-h8",
      title: "Find h8",
      body: ["One more corner."],
      prompt: "Click the square h8.",
      board: { fen: EMPTY_FEN, mode: "display", orientation: "white", forceCoordinates: true },
      answers: ["h8"],
      coordinateFeedback: true,
      hints: ["h is the rightmost file and 8 is the top rank (Black's side)."],
      feedback: {
        correct: "Great job! h8 is the top-right corner, on Black's side of the board.",
        incorrect: "That's {square}. h8 is in a corner: the far-right file and the top rank.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "You know your way around the board",
      body: ["You can now find any square on the board by its name."],
      recap: [
        "A chessboard has 64 squares.",
        "Files are columns, lettered a to h.",
        "Ranks are rows, numbered 1 to 8 from White's side.",
        "A coordinate is a file letter plus a rank number, like e4.",
      ],
      board: { fen: EMPTY_FEN, mode: "display", orientation: "white", forceCoordinates: true },
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Lesson 2 — Meet the Chess Pieces                                    */
/* ------------------------------------------------------------------ */

const lesson2: Lesson = {
  id: "c1-02-pieces",
  categoryId: CATEGORY_ID,
  title: "Meet the Chess Pieces",
  description: "Recognise the six kinds of pieces and the starting position.",
  objective: "Identify the king, queen, rook, bishop, knight and pawn.",
  difficulty: "Complete Beginner",
  xpReward: 10,
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "king",
      title: "The king",
      body: [
        "The king is the most important piece. Each player has exactly one.",
        "The whole game is about the kings: if your king is attacked and has no way to escape, that's checkmate and the game is over.",
      ],
      examples: [{ label: "Look for", text: "The tallest piece, with a cross on top." }],
      board: {
        fen: "8/8/4k3/8/8/3K4/8/8 w - - 0 1",
        mode: "display",
        highlights: [{ squares: ["d3", "e6"], tone: "focus" }],
      },
    },
    {
      type: "info",
      id: "queen",
      title: "The queen",
      body: [
        "The queen is the most powerful piece. She can travel far in many directions.",
        "Each player starts with one queen.",
      ],
      examples: [{ label: "Look for", text: "A tall piece wearing a crown with points." }],
      board: {
        fen: "8/8/4q3/8/8/3Q4/8/8 w - - 0 1",
        mode: "display",
        highlights: [{ squares: ["d3", "e6"], tone: "focus" }],
      },
    },
    {
      type: "info",
      id: "rook",
      title: "The rook",
      body: ["The rook looks like a castle tower. It is strong and likes open lines.", "Each player starts with two rooks, one in each corner."],
      examples: [{ label: "Look for", text: "A tower with a flat, notched top." }],
      board: {
        fen: "8/8/4r3/8/8/3R4/8/8 w - - 0 1",
        mode: "display",
        highlights: [{ squares: ["d3", "e6"], tone: "focus" }],
      },
    },
    {
      type: "info",
      id: "bishop",
      title: "The bishop",
      body: ["The bishop has a rounded top with a slit in it.", "Each player starts with two bishops."],
      examples: [{ label: "Look for", text: "A rounded head with a small cut." }],
      board: {
        fen: "8/8/4b3/8/8/3B4/8/8 w - - 0 1",
        mode: "display",
        highlights: [{ squares: ["d3", "e6"], tone: "focus" }],
      },
    },
    {
      type: "info",
      id: "knight",
      title: "The knight",
      body: ["The knight is shaped like a horse's head. It has a very special way of moving that you'll learn soon.", "Each player starts with two knights."],
      examples: [{ label: "Look for", text: "A horse's head." }],
      board: {
        fen: "8/8/4n3/8/8/3N4/8/8 w - - 0 1",
        mode: "display",
        highlights: [{ squares: ["d3", "e6"], tone: "focus" }],
      },
    },
    {
      type: "info",
      id: "pawn",
      title: "The pawn",
      body: ["Pawns are the smallest pieces, and there are lots of them: each player starts with eight.", "Don't underestimate them. A pawn that reaches the far side of the board can become a queen!"],
      examples: [{ label: "Look for", text: "The shortest piece, with a round head." }],
      board: {
        fen: "8/8/4p3/8/8/3P4/8/8 w - - 0 1",
        mode: "display",
        highlights: [{ squares: ["d3", "e6"], tone: "focus" }],
      },
    },
    {
      type: "info",
      id: "sixteen",
      title: "16 pieces each",
      body: [
        "Each player starts with 16 pieces: 8 pawns, 2 rooks, 2 knights, 2 bishops, 1 queen and 1 king.",
        "White's pieces start on ranks 1 and 2. Black's pieces start on ranks 7 and 8.",
      ],
      board: {
        fen: START_FEN,
        mode: "display",
        highlights: [{ squares: [...rankSquares("1"), ...rankSquares("2")], tone: "path" }],
      },
    },
    {
      type: "info",
      id: "setup",
      title: "The starting position",
      body: [
        "The pawns form a wall on the second rank. Behind them, from the corners inwards: rook, knight, bishop.",
        "The queen goes on the square of her own colour: the white queen on light d1, the black queen on dark d8. The king stands next to her.",
      ],
      examples: [{ label: "Memory trick", text: "“Queen on her colour.”" }],
      board: {
        fen: START_FEN,
        mode: "display",
        highlights: [
          { squares: ["d1", "d8"], tone: "focus" },
          { squares: ["e1", "e8"], tone: "target" },
        ],
      },
    },
    {
      type: "identify-piece",
      id: "find-white-king",
      title: "Find the white king",
      body: ["White's pieces are the light-coloured ones at the bottom."],
      prompt: "Click the white king.",
      board: { fen: START_FEN, mode: "display" },
      answer: { color: "w", piece: "k" },
      hints: ["The king is the tallest piece with a cross on top. White's king stands next to the queen, on e1."],
      feedback: {
        correct: "That's the white king on e1. Keep it safe!",
        incorrect: "Look on White's back rank for the tallest piece, topped with a cross.",
      },
    },
    {
      type: "identify-piece",
      id: "find-black-knight",
      title: "Find a black knight",
      body: ["Black's pieces are the dark ones at the top. There are two knights, either one counts."],
      prompt: "Click a black knight.",
      board: { fen: START_FEN, mode: "display" },
      answer: { color: "b", piece: "n" },
      hints: ["Knights look like a horse's head. On Black's back rank, they stand next to the rooks."],
      feedback: {
        correct: "Yes! That's a black knight.",
        incorrect: "Look at the top of the board for a horse's head.",
      },
    },
    {
      type: "identify-piece",
      id: "find-white-pawn",
      title: "Find a white pawn",
      body: ["Any of White's eight pawns is a correct answer."],
      prompt: "Click a white pawn.",
      board: { fen: START_FEN, mode: "display" },
      answer: { color: "w", piece: "p" },
      hints: ["White's pawns form a row on rank 2, right in front of White's other pieces."],
      feedback: {
        correct: "Well spotted! That's one of White's eight pawns.",
        incorrect: "White's pawns are the small light pieces lined up on rank 2.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "You've met the whole team",
      body: ["You can now recognise every piece on the board."],
      recap: [
        "There are six kinds of pieces: king, queen, rook, bishop, knight and pawn.",
        "Each player starts with 16 pieces.",
        "The queen starts on her own colour, next to the king.",
      ],
      board: { fen: START_FEN, mode: "display" },
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Lesson 3 — How Pawns Move                                           */
/* ------------------------------------------------------------------ */

const PAWN_E2 = "6k1/8/8/8/8/8/4P3/6K1 w - - 0 1";
const PAWN_D4 = "6k1/8/8/8/3P4/8/8/6K1 w - - 0 1";
const PAWN_BLOCKED = "6k1/8/8/4p3/4P3/8/8/6K1 w - - 0 1";
const PAWN_CAPTURE_DEMO = "6k1/8/8/1n6/2P5/8/8/6K1 w - - 0 1";
const PAWN_CAPTURE = "6k1/8/8/3np3/4P3/8/8/6K1 w - - 0 1";

const lesson3: Lesson = {
  id: "c1-03-pawns",
  categoryId: CATEGORY_ID,
  title: "How Pawns Move",
  description: "Step forward, use the first-move jump and capture diagonally.",
  objective: "Move pawns forward and capture diagonally.",
  difficulty: "Complete Beginner",
  xpReward: 10,
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "meet",
      title: "A pawn on e2",
      body: [
        "Here is a white pawn on its starting square, e2.",
        "You'll also see the two kings. Every real chess position has one king of each colour, so they'll appear in all our exercises from now on. You can ignore them for now.",
      ],
      board: { fen: PAWN_E2, mode: "game", highlights: [{ squares: ["e2"], tone: "focus" }] },
    },
    {
      type: "info",
      id: "one-step",
      title: "One step forward",
      body: [
        "Pawns move straight forward, one square at a time. White pawns move up the board, towards rank 8.",
        "Pawns can never move backwards or sideways.",
      ],
      board: {
        fen: PAWN_E2,
        mode: "game",
        highlights: [
          { squares: ["e2"], tone: "focus" },
          { squares: ["e3"], tone: "target" },
        ],
        arrows: [{ from: "e2", to: "e3" }],
      },
    },
    {
      type: "info",
      id: "two-step",
      title: "The first-move jump",
      body: [
        "On its very first move, a pawn may move two squares forward instead of one, as long as both squares are empty.",
        "So this pawn can go to e3 or e4.",
      ],
      board: {
        fen: PAWN_E2,
        mode: "game",
        highlights: [{ squares: ["e2"], tone: "focus" }],
        showMovesFrom: "e2",
      },
    },
    {
      type: "move",
      id: "e2-e4",
      title: "Your turn",
      body: ["Click the pawn, then click where it should go. You can also drag it."],
      prompt: "Move the pawn two squares forward, from e2 to e4.",
      board: { fen: PAWN_E2, mode: "game", highlights: [{ squares: ["e4"], tone: "target" }] },
      solutions: [{ from: "e2", to: "e4" }],
      movableSquares: ["e2"],
      showLegalMoves: true,
      hints: ["Pick up the pawn on e2 and put it on the highlighted square, e4."],
      legalButWrong: "That's a legal pawn move: one square forward. This time use the first-move jump and go two squares, to e4.",
      illegalByTarget: {
        d3: "Pawns only move diagonally when they capture an enemy piece. There's nothing to capture here.",
        f3: "Pawns only move diagonally when they capture an enemy piece. There's nothing to capture here.",
      },
      feedback: {
        correct: "Excellent! Your pawn jumped two squares on its first move.",
        incorrect: "Try moving the pawn straight up the e-file to e4.",
      },
    },
    {
      type: "info",
      id: "moved-pawn",
      title: "After the first move",
      body: [
        "This pawn on d4 has already left its starting square.",
        "The two-square jump is only for a pawn's very first move, so from now on it moves one square at a time.",
      ],
      board: { fen: PAWN_D4, mode: "game", highlights: [{ squares: ["d4"], tone: "focus" }], showMovesFrom: "d4" },
    },
    {
      type: "move",
      id: "d4-d5",
      title: "One square at a time",
      body: ["Remember: this pawn has already moved."],
      prompt: "Move the pawn from d4 to d5.",
      board: { fen: PAWN_D4, mode: "game", highlights: [{ squares: ["d5"], tone: "target" }] },
      solutions: [{ from: "d4", to: "d5" }],
      movableSquares: ["d4"],
      showLegalMoves: true,
      hints: ["The pawn can only go one square straight ahead: d5."],
      illegalByTarget: {
        d6: "This pawn has already left its starting square, so it can only move one square at a time.",
      },
      feedback: {
        correct: "Nice! One step forward to d5.",
        incorrect: "Move the pawn one square straight up the d-file.",
      },
    },
    {
      type: "quiz",
      id: "blocked",
      title: "A blocked pawn",
      body: ["Look closely: the white pawn on e4 and the black pawn on e5 are face to face."],
      board: {
        fen: PAWN_BLOCKED,
        mode: "game",
        highlights: [
          { squares: ["e4"], tone: "focus" },
          { squares: ["e5"], tone: "blocked" },
        ],
      },
      question: "Can the white pawn on e4 move forward?",
      options: [
        { id: "yes-move", label: "Yes, it can move to e5" },
        { id: "yes-capture", label: "Yes, it can capture the black pawn" },
        { id: "no", label: "No, it is blocked" },
      ],
      correctOptionId: "no",
      hints: ["Pawns can only move forward onto an empty square, and they never capture straight ahead."],
      feedback: {
        correct: "Correct. A pawn can't move onto an occupied square in front of it, and it can't capture straight ahead. Both pawns are stuck.",
        incorrect: "Not quite. The square in front of the pawn is occupied.",
        byOption: {
          "yes-move": "e5 is occupied by the black pawn. A pawn can only move forward onto an empty square.",
          "yes-capture": "Careful! Pawns capture diagonally, never straight ahead. The black pawn simply blocks the way.",
        },
      },
    },
    {
      type: "info",
      id: "capture-rule",
      title: "Pawns capture diagonally",
      body: [
        "Pawns move straight, but they capture differently: one square diagonally forward.",
        "To capture, the pawn moves onto the enemy piece's square and removes it from the board.",
      ],
      examples: [{ label: "Remember", text: "Move straight, capture diagonally." }],
      board: {
        fen: PAWN_CAPTURE_DEMO,
        mode: "game",
        highlights: [
          { squares: ["c4"], tone: "focus" },
          { squares: ["b5"], tone: "capture" },
          { squares: ["d5"], tone: "path" },
        ],
      },
    },
    {
      type: "demo",
      id: "capture-demo",
      title: "Watch a capture",
      body: ["The pawn on c4 captures the black knight on b5, one square diagonally forward."],
      caption: "Pawn c4 takes the knight on b5",
      board: { fen: PAWN_CAPTURE_DEMO, mode: "game", highlights: [{ squares: ["b5"], tone: "capture" }] },
      moves: [{ from: "c4", to: "b5" }],
    },
    {
      type: "move",
      id: "capture",
      title: "Make a capture",
      body: ["The pawn on e4 is blocked straight ahead, but there's a black knight diagonally in front of it."],
      prompt: "Capture the black knight with your pawn.",
      board: { fen: PAWN_CAPTURE, mode: "game", highlights: [{ squares: ["d5"], tone: "capture" }] },
      solutions: [{ from: "e4", to: "d5" }],
      movableSquares: ["e4"],
      showLegalMoves: true,
      hints: ["The knight is on d5: one square diagonally forward and to the left of your pawn."],
      illegalByTarget: {
        e5: "The black pawn on e5 blocks the way, and pawns never capture straight ahead.",
        f5: "f5 is empty. A pawn only moves diagonally when it captures an enemy piece.",
      },
      feedback: {
        correct: "Great capture! Your pawn took the knight diagonally.",
        incorrect: "Capture the knight on d5 by moving diagonally forward.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Pawn moves mastered",
      body: ["You know how pawns move and capture."],
      recap: [
        "Pawns move straight forward, one square at a time.",
        "On its first move, a pawn may move two squares if the way is clear.",
        "A pawn blocked by a piece in front of it cannot move forward.",
        "Pawns capture one square diagonally forward.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Lesson 4 — How Rooks Move                                           */
/* ------------------------------------------------------------------ */

const ROOK_D4 = "6k1/8/8/8/3R4/8/8/6K1 w - - 0 1";
const ROOK_BLOCKED = "6k1/8/3P4/8/1P1R4/8/8/6K1 w - - 0 1";
const ROOK_CAPTURE = "6k1/8/3b4/8/3R4/8/8/6K1 w - - 0 1";

const lesson4: Lesson = {
  id: "c1-04-rooks",
  categoryId: CATEGORY_ID,
  title: "How Rooks Move",
  description: "Slide along ranks and files, and learn what blocks the way.",
  objective: "Move a rook horizontally and vertically, and capture with it.",
  difficulty: "Complete Beginner",
  xpReward: 10,
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "meet",
      title: "Meet the rook",
      body: ["Here is a white rook on d4, near the middle of the board.", "Rooks move in straight lines, as far as they like."],
      board: { fen: ROOK_D4, mode: "game", highlights: [{ squares: ["d4"], tone: "focus" }] },
    },
    {
      type: "info",
      id: "all-moves",
      title: "Everywhere it can go",
      body: ["The dots show every square this rook can move to right now. That's 14 squares!"],
      board: { fen: ROOK_D4, mode: "game", highlights: [{ squares: ["d4"], tone: "focus" }], showMovesFrom: "d4" },
    },
    {
      type: "info",
      id: "horizontal",
      title: "Side to side",
      body: ["A rook can slide left or right along its rank. From d4 it can reach any square on rank 4."],
      board: {
        fen: ROOK_D4,
        mode: "game",
        highlights: [
          { squares: ["d4"], tone: "focus" },
          { squares: rankSquares("4").filter((s) => s !== "d4"), tone: "path" },
        ],
        arrows: [
          { from: "d4", to: "a4" },
          { from: "d4", to: "h4" },
        ],
      },
    },
    {
      type: "info",
      id: "vertical",
      title: "Up and down",
      body: ["A rook can also slide up or down along its file. From d4 it can reach any square on the d-file."],
      board: {
        fen: ROOK_D4,
        mode: "game",
        highlights: [
          { squares: ["d4"], tone: "focus" },
          { squares: fileSquares("d").filter((s) => s !== "d4"), tone: "path" },
        ],
        arrows: [
          { from: "d4", to: "d8" },
          { from: "d4", to: "d1" },
        ],
      },
    },
    {
      type: "demo",
      id: "slide-demo",
      title: "Watch the rook slide",
      body: ["The rook glides along rank 4 all the way to the edge of the board."],
      caption: "Rook d4 to h4",
      board: { fen: ROOK_D4, mode: "game" },
      moves: [{ from: "d4", to: "h4" }],
    },
    {
      type: "move",
      id: "to-d7",
      title: "Your turn",
      body: ["Slide the rook straight up its file."],
      prompt: "Move the rook to the highlighted square, d7.",
      board: { fen: ROOK_D4, mode: "game", highlights: [{ squares: ["d7"], tone: "target" }] },
      solutions: [{ from: "d4", to: "d7" }],
      movableSquares: ["d4"],
      showLegalMoves: true,
      hints: ["d7 is straight up the d-file from your rook."],
      legalButWrong: "That's a legal rook move, but the goal is d7: straight up the d-file.",
      illegal: "Almost! Rooks move only in straight lines: along a rank (side to side) or a file (up and down).",
      feedback: {
        correct: "Excellent! You moved your rook along a file.",
        incorrect: "Move the rook up the d-file to d7.",
      },
    },
    {
      type: "info",
      id: "blocking",
      title: "Rooks can't jump",
      body: [
        "Rooks cannot jump over other pieces. A piece in the way blocks the line.",
        "Your own pawns on d6 and b4 stop the rook. It can't land on them or pass them. That's why some squares have no dots.",
      ],
      board: {
        fen: ROOK_BLOCKED,
        mode: "game",
        highlights: [
          { squares: ["d4"], tone: "focus" },
          { squares: ["d7", "d8", "a4"], tone: "blocked" },
        ],
        showMovesFrom: "d4",
      },
    },
    {
      type: "move",
      id: "blocked-up",
      title: "As far as it can go",
      body: ["The pawn on d6 is in the way."],
      prompt: "Move the rook as far up the d-file as it can go.",
      board: { fen: ROOK_BLOCKED, mode: "game" },
      solutions: [{ from: "d4", to: "d5" }],
      movableSquares: ["d4"],
      showLegalMoves: true,
      hints: ["The rook can't land on its own pawn on d6, so the farthest it can go is the square just before it."],
      legalButWrong: "That's a legal move, but the task was to go as far up the d-file as possible.",
      illegalByTarget: {
        d6: "You can't land on your own piece. The square before it is as far as the rook can go.",
        d7: "The pawn on d6 is in the way. Rooks can't jump over pieces.",
        d8: "The pawn on d6 is in the way. Rooks can't jump over pieces.",
      },
      illegal: "Rooks move in straight lines along ranks and files.",
      feedback: {
        correct: "Right! d5 is as far as the rook can go. The pawn on d6 blocks the rest of the file.",
        incorrect: "Go up the d-file and stop before your pawn.",
      },
    },
    {
      type: "move",
      id: "capture",
      title: "Capture with the rook",
      body: [
        "Rooks capture the same way they move. Slide onto an enemy piece's square to take it off the board.",
      ],
      prompt: "Capture the black bishop with your rook.",
      board: { fen: ROOK_CAPTURE, mode: "game", highlights: [{ squares: ["d6"], tone: "capture" }] },
      solutions: [{ from: "d4", to: "d6" }],
      movableSquares: ["d4"],
      showLegalMoves: true,
      hints: ["The bishop is on d6, on the same file as your rook. Nothing is in between."],
      legalButWrong: "That was a legal rook move, but it didn't capture anything. Slide up the d-file onto the bishop.",
      illegal: "Rooks move only along ranks and files. The bishop is straight up the d-file.",
      feedback: {
        correct: "Great capture! The rook slid up the file and took the bishop.",
        incorrect: "Capture the bishop on d6.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Rook moves mastered",
      body: ["You know how rooks move and capture."],
      recap: [
        "Rooks move any distance along a rank or a file.",
        "They cannot jump over pieces.",
        "They capture by landing on an enemy piece's square.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Lesson 5 — How Bishops Move                                         */
/* ------------------------------------------------------------------ */

const BISHOP_D4 = "6k1/8/8/8/3B4/8/8/6K1 w - - 0 1";
const BISHOP_BLOCKED = "6k1/8/8/8/8/8/3P4/2B3K1 w - - 0 1";
const BISHOP_CAPTURE = "6k1/8/5r2/8/8/8/1B6/6K1 w - - 0 1";

const lesson5: Lesson = {
  id: "c1-05-bishops",
  categoryId: CATEGORY_ID,
  title: "How Bishops Move",
  description: "Travel along diagonals and stay on one colour forever.",
  objective: "Move a bishop diagonally and capture with it.",
  difficulty: "Complete Beginner",
  xpReward: 10,
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "meet",
      title: "Meet the bishop",
      body: ["Here is a white bishop on d4.", "Bishops move diagonally, as far as they like."],
      board: { fen: BISHOP_D4, mode: "game", highlights: [{ squares: ["d4"], tone: "focus" }] },
    },
    {
      type: "info",
      id: "diagonals",
      title: "Along the diagonals",
      body: [
        "The dots show every square this bishop can reach. They form an X shape through d4.",
        "The diagonal towards g1 stops at f2 because your own king is in the way.",
      ],
      board: { fen: BISHOP_D4, mode: "game", highlights: [{ squares: ["d4"], tone: "focus" }], showMovesFrom: "d4" },
    },
    {
      type: "info",
      id: "same-colour",
      title: "Always the same colour",
      body: [
        "This bishop stands on a dark square. Moving diagonally always keeps it on dark squares.",
        "A bishop that starts on a light square stays on light squares for the whole game. That's why each player has one light-squared and one dark-squared bishop.",
      ],
      board: {
        fen: BISHOP_D4,
        mode: "game",
        highlights: [{ squares: shadeSquares("dark"), tone: "dark" }],
      },
    },
    {
      type: "quiz",
      id: "colour-quiz",
      title: "Quick check",
      body: ["Think about the X shape of a bishop's moves."],
      question: "A bishop starts on a light square. Which squares can it ever visit?",
      options: [
        { id: "light", label: "Only light squares" },
        { id: "dark", label: "Only dark squares" },
        { id: "both", label: "Both light and dark squares" },
      ],
      correctOptionId: "light",
      hints: ["Moving one square diagonally never changes the square's colour."],
      feedback: {
        correct: "Exactly. A bishop never changes colour.",
        incorrect: "Not quite. Diagonal moves always keep a bishop on the same colour it started on.",
      },
    },
    {
      type: "move",
      id: "to-f6",
      title: "Your turn",
      body: ["Move the bishop along a diagonal."],
      prompt: "Move the bishop to the highlighted square, f6.",
      board: { fen: BISHOP_D4, mode: "game", highlights: [{ squares: ["f6"], tone: "target" }] },
      solutions: [{ from: "d4", to: "f6" }],
      movableSquares: ["d4"],
      showLegalMoves: true,
      hints: ["Follow the diagonal up and to the right: d4, e5, f6."],
      legalButWrong: "Nice diagonal move! But the target is f6: follow the diagonal up and to the right.",
      illegal: "Almost! Bishops move diagonally, so try a square along one of the diagonal lines.",
      feedback: {
        correct: "Excellent! Your bishop moved two squares along the diagonal.",
        incorrect: "Move the bishop diagonally to f6.",
      },
    },
    {
      type: "info",
      id: "blocking",
      title: "Bishops can't jump",
      body: [
        "Like rooks, bishops cannot jump over pieces.",
        "The pawn on d2 blocks this bishop's diagonal to the right, so only b2 and a3 are open.",
      ],
      board: {
        fen: BISHOP_BLOCKED,
        mode: "game",
        highlights: [
          { squares: ["c1"], tone: "focus" },
          { squares: ["e3", "f4", "g5", "h6"], tone: "blocked" },
        ],
        showMovesFrom: "c1",
      },
    },
    {
      type: "move",
      id: "blocked-move",
      title: "Find the open diagonal",
      body: ["The way to the right is blocked."],
      prompt: "Move the bishop as far as it can go.",
      board: { fen: BISHOP_BLOCKED, mode: "game" },
      solutions: [{ from: "c1", to: "a3" }],
      movableSquares: ["c1"],
      showLegalMoves: true,
      hints: ["The open diagonal goes up and to the left. Go all the way to the edge."],
      legalButWrong: "Good move, but the bishop can go one square farther along that diagonal.",
      illegalByTarget: {
        d2: "You can't land on your own pawn.",
        e3: "The pawn on d2 is in the way. Bishops can't jump over pieces.",
        f4: "The pawn on d2 is in the way. Bishops can't jump over pieces.",
        g5: "The pawn on d2 is in the way. Bishops can't jump over pieces.",
        h6: "The pawn on d2 is in the way. Bishops can't jump over pieces.",
      },
      illegal: "Bishops move only diagonally.",
      feedback: {
        correct: "Right! a3 is as far as the bishop can go on its open diagonal.",
        incorrect: "Use the open diagonal and go to the edge of the board.",
      },
    },
    {
      type: "move",
      id: "capture",
      title: "Capture with the bishop",
      body: ["Bishops capture by landing on an enemy piece along a diagonal."],
      prompt: "Capture the black rook with your bishop.",
      board: { fen: BISHOP_CAPTURE, mode: "game", highlights: [{ squares: ["f6"], tone: "capture" }] },
      solutions: [{ from: "b2", to: "f6" }],
      movableSquares: ["b2"],
      showLegalMoves: true,
      hints: ["The rook on f6 is on the long diagonal that starts at your bishop: b2, c3, d4, e5, f6."],
      legalButWrong: "That was a legal bishop move, but it didn't capture the rook. Follow the long diagonal up to f6.",
      illegal: "Bishops move only diagonally. The rook is on the long diagonal from b2.",
      feedback: {
        correct: "Superb! Your bishop raced along the diagonal and captured the rook.",
        incorrect: "Capture the rook on f6.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Bishop moves mastered",
      body: ["You know how bishops move and capture."],
      recap: [
        "Bishops move any distance diagonally.",
        "A bishop always stays on the same colour square.",
        "Bishops cannot jump over pieces.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Lesson 6 — How Knights Move                                         */
/* ------------------------------------------------------------------ */

const KNIGHT_D4 = "6k1/8/8/8/3N4/8/8/6K1 w - - 0 1";
const KNIGHT_JUMP_DEMO = "6k1/8/8/8/8/8/PPP5/1N4K1 w - - 0 1";
const KNIGHT_SURROUNDED = "6k1/8/8/2PPP3/2PNP3/2PPP3/8/6K1 w - - 0 1";

const lesson6: Lesson = {
  id: "c1-06-knights",
  categoryId: CATEGORY_ID,
  title: "How Knights Move",
  description: "Master the L-shaped jump, the trickiest move in chess.",
  objective: "Move a knight in an L-shape and jump over pieces.",
  difficulty: "Complete Beginner",
  xpReward: 10,
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "meet",
      title: "Meet the knight",
      body: ["Here is a white knight on d4.", "The knight moves differently from every other piece. Let's see how."],
      board: { fen: KNIGHT_D4, mode: "game", highlights: [{ squares: ["d4"], tone: "focus" }] },
    },
    {
      type: "info",
      id: "l-shape",
      title: "The L-shape",
      body: [
        "A knight moves two squares in a straight line, then one square to the side. Together that makes the shape of a letter L.",
        "For example: two squares to the right (e4, f4), then one up, landing on f5.",
      ],
      board: {
        fen: KNIGHT_D4,
        mode: "game",
        highlights: [
          { squares: ["d4"], tone: "focus" },
          { squares: ["e4", "f4"], tone: "path" },
          { squares: ["f5"], tone: "target" },
        ],
      },
    },
    {
      type: "info",
      id: "all-moves",
      title: "Eight possible jumps",
      body: [
        "From the middle of the board a knight has eight possible moves, shown by the dots.",
        "Notice that the knight always lands on a square of the opposite colour.",
      ],
      board: { fen: KNIGHT_D4, mode: "game", highlights: [{ squares: ["d4"], tone: "focus" }], showMovesFrom: "d4" },
    },
    {
      type: "demo",
      id: "demo",
      title: "Watch a knight move",
      body: ["The knight goes two squares right and one up: from d4 to f5."],
      caption: "Knight d4 to f5",
      board: { fen: KNIGHT_D4, mode: "game" },
      moves: [{ from: "d4", to: "f5" }],
    },
    {
      type: "move",
      id: "any-move",
      title: "Your turn",
      body: ["Any correct L-shaped jump counts."],
      prompt: "Make any valid knight move.",
      board: { fen: KNIGHT_D4, mode: "game", highlights: [{ squares: ["d4"], tone: "focus" }] },
      solutions: "any-legal",
      movableSquares: ["d4"],
      showLegalMoves: false,
      hints: [
        "Count two squares up, down, left or right, then one square to the side.",
        "Click the knight to see its possible squares if you're stuck. Try f5, e6 or c2.",
      ],
      illegal: "Not quite an L. A knight moves two squares in a straight line, then one square to the side.",
      feedback: {
        correct: "That's a perfect L-shape!",
        incorrect: "Try an L-shape: two squares, then one to the side.",
      },
    },
    {
      type: "info",
      id: "jumping",
      title: "Knights can jump",
      body: [
        "The knight is the only piece that can jump over other pieces. Pieces in between don't block it.",
        "Here the knight on b1 is surrounded by pawns, but it can still jump out.",
      ],
      board: {
        fen: KNIGHT_JUMP_DEMO,
        mode: "game",
        highlights: [{ squares: ["b1"], tone: "focus" }],
        showMovesFrom: "b1",
      },
    },
    {
      type: "demo",
      id: "jump-demo",
      title: "Watch it jump",
      body: ["The knight hops right over the pawns to c3."],
      caption: "Knight b1 to c3",
      board: { fen: KNIGHT_JUMP_DEMO, mode: "game" },
      moves: [{ from: "b1", to: "c3" }],
    },
    {
      type: "move",
      id: "surrounded",
      title: "Jump to freedom",
      body: ["Your knight is completely surrounded by your own pawns. No problem for a knight!"],
      prompt: "Jump the knight to the highlighted square, f5.",
      board: { fen: KNIGHT_SURROUNDED, mode: "game", highlights: [{ squares: ["f5"], tone: "target" }] },
      solutions: [{ from: "d4", to: "f5" }],
      movableSquares: ["d4"],
      showLegalMoves: true,
      hints: ["f5 is two squares to the right and one square up. The pawns in between don't matter."],
      legalButWrong: "That's a legal jump, but the target is f5: two squares right, one up.",
      illegal: "That's not an L-shape. Go two squares in one direction, then one to the side.",
      feedback: {
        correct: "Brilliant! The knight jumped right over the pawns.",
        incorrect: "Jump the knight to f5.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Knight moves mastered",
      body: ["You've learned the trickiest move in chess."],
      recap: [
        "Knights move in an L: two squares in a line, then one to the side.",
        "A knight always lands on the opposite colour.",
        "Knights are the only pieces that can jump over others.",
      ],
    },
  ],
};

export const CATEGORY_1_LESSONS: Lesson[] = [lesson1, lesson2, lesson3, lesson4, lesson5, lesson6, ...CATEGORY_1_PART_2, ...CATEGORY_1_PART_3];
