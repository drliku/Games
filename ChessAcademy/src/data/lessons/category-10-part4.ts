import type { Lesson } from "@/types/lesson";

const CATEGORY_ID = "master-challenge";
const base = { categoryId: CATEGORY_ID, difficulty: "Master Curriculum" as const, xpReward: 10 };

/** Mate in 4, every Black reply forced. Black threatens Qd1 mate. */
export const LADDER = "3N3k/2R4p/6p1/7R/8/8/n1q3PP/7K w - - 0 1";
/** Mate in 3. Black threatens Qxb2 mate. */
export const ROOK_LIFT = "6k1/5p1p/3Q4/8/8/b2R4/PP2q3/1K6 w - - 0 1";
/** Final exam: mate in 3 with a quiet queen move. */
export const EXAM_QUIET = "5bk1/6pp/4Np2/7Q/8/8/1PP5/1K6 w - - 0 1";
/** Final exam: mate in 3 by force. */
export const EXAM_INVASION = "6k1/2b2p2/5Rp1/q2Q3p/8/8/7P/6K1 w - - 0 1";
/** Final exam: mate in 3, quiet first move against a defended back rank. */
export const EXAM_BACK_RANK = "6k1/5ppp/4bP2/8/7Q/8/6PP/7K w - - 0 1";

/* ------------------------------------------------------------------ */
/* 10.9 — Long Calculation Sequences                                   */
/* ------------------------------------------------------------------ */

export const CALCULATION: Lesson = {
  ...base,
  id: "c10-09-long-calculation",
  title: "Long Calculation Sequences",
  description: "See four moves ahead, all the way to mate.",
  objective: "Calculate long forcing lines and check every defence.",
  estimatedMinutes: 9,
  steps: [
    {
      type: "info",
      id: "method",
      title: "How masters calculate",
      body: [
        "Calculating means playing moves in your head without touching the pieces. Masters do it in a fixed order.",
        "First list the forcing moves. Then, for each one, find the opponent's best reply, not the one you hope for. Keep going until the position is clear.",
      ],
    },
    {
      type: "info",
      id: "ladder-idea",
      title: "No time to lose",
      body: [
        "Black threatens Qd1, checkmate. You have one free move at most, and you don't want to spend it on defence.",
        "Your two rooks and knight are close to Black's king. Can you find a line of checks that never lets go?",
      ],
      board: { fen: LADDER, mode: "game", highlights: [{ squares: ["d1"], tone: "capture" }, { squares: ["h8"], tone: "focus" }] },
    },
    {
      type: "move",
      id: "ladder",
      title: "The rook ladder",
      body: ["White to move. Checkmate in four. Calculate the whole line before you move."],
      prompt: "Start with a rook sacrifice on h7.",
      board: { fen: LADDER, mode: "game", highlights: [{ squares: ["h7"], tone: "capture" }] },
      solutions: [{ from: "h5", to: "h7" }],
      then: [
        { reply: { from: "h8", to: "g8" }, solutions: [{ from: "c7", to: "g7" }], prompt: "The king's only move was g8. Check again with the other rook." },
        { reply: { from: "g8", to: "f8" }, solutions: [{ from: "d8", to: "e6" }], prompt: "The king's only move was f8. Bring in the knight with check." },
        {
          reply: { from: "f8", to: "e8" },
          solutions: [
            { from: "g7", to: "g8" },
            { from: "g7", to: "e7" },
            { from: "h7", to: "h8" },
          ],
          prompt: "The king's only move was e8. Deliver checkmate.",
        },
      ],
      showLegalMoves: true,
      hints: ["Rxh7+ can't be taken: the other rook guards h7 along the seventh rank.", "Then Rcg7+, Ne6+ and mate."],
      legalButWrong: "That gives Black time for Qd1 mate. Keep checking.",
      feedback: { correct: "Rxh7+, Rcg7+, Ne6+ and mate. Black never had a choice.", incorrect: "Keep checking." },
    },
    {
      type: "info",
      id: "lift-idea",
      title: "Find the best defence",
      body: [
        "Here Black threatens Qxb2, checkmate. You have a forcing line, but this time Black has a choice at the first move.",
        "Calculate both replies before you start.",
      ],
      board: { fen: ROOK_LIFT, mode: "game", highlights: [{ squares: ["b2"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "lift",
      title: "Two defences, one answer",
      body: ["White to move. Checkmate in three."],
      prompt: "Check along the g-file.",
      board: { fen: ROOK_LIFT, mode: "game" },
      solutions: [{ from: "d3", to: "g3" }],
      then: [
        { reply: { from: "e2", to: "g4" }, solutions: [{ from: "g3", to: "g4" }], prompt: "Black blocked with the queen, the toughest defence (Kh8 allows Qf6 mate). Take it with check." },
        { reply: { from: "g8", to: "h8" }, solutions: { goal: "checkmate" }, prompt: "Deliver checkmate." },
      ],
      showLegalMoves: true,
      hints: ["Rg3+ checks the king. If Black blocks with the queen, take it.", "With the king on h8, the queen mates on f6."],
      legalButWrong: "That doesn't force mate, and Black threatens Qxb2 mate. Use a check.",
      feedback: { correct: "Rg3+, Rxg4+ and Qf6#. You calculated both defences.", incorrect: "Check on the g-file." },
    },
    {
      type: "quiz",
      id: "discipline",
      title: "Calculation discipline",
      body: ["In the second puzzle, Black had two ways to meet the first check."],
      question: "What must you do before playing the first move of a long combination?",
      options: [
        { id: "all", label: "Check that it works against every reasonable defence" },
        { id: "main", label: "Check only the reply you expect" },
        { id: "hope", label: "Play it and hope" },
      ],
      correctOptionId: "all",
      hints: ["Your opponent will choose the reply that is best for them."],
      feedback: {
        correct: "Right. A combination is only as good as its answer to the best defence.",
        incorrect: "Your opponent picks the best defence, not the one you hope for. Check every reply.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Long lines",
      body: ["You can calculate four moves deep, all the way to mate."],
      recap: [
        "List forcing moves first.",
        "Always assume the opponent's best reply.",
        "When every reply is forced, you can see very far ahead.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 10.12 — The Final Master Challenge                                  */
/* ------------------------------------------------------------------ */

export const FINAL_CHALLENGE: Lesson = {
  ...base,
  id: "c10-12-final-challenge",
  title: "The Final Master Challenge",
  description: "A mixed exam of everything in the Master Challenge.",
  objective: "Pass the final exam of the Chess Academy curriculum.",
  estimatedMinutes: 12,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "The final exam",
      body: [
        "This is the last lesson of the Chess Academy curriculum. It mixes everything: quiet moves, forcing lines, problems, studies and the lessons of great games.",
        "Take your time. Calculate before you move.",
      ],
    },
    {
      type: "move",
      id: "quiet",
      title: "Exam 1: the quiet move",
      body: ["White to move. Checkmate in three. The first move is not a check."],
      prompt: "Find the quiet queen move.",
      board: { fen: EXAM_QUIET, mode: "game" },
      solutions: [{ from: "h5", to: "e8" }],
      then: [
        { reply: { from: "h7", to: "h6" }, solutions: [{ from: "e8", to: "f8" }], prompt: "Black made an escape square. Take the bishop with check." },
        { reply: { from: "g8", to: "h7" }, solutions: { goal: "checkmate" }, prompt: "Deliver checkmate." },
      ],
      showLegalMoves: true,
      hints: ["The bishop on f8 is guarded only by the king, and your knight also hits f8.", "Qe8 threatens Qxf8 mate."],
      legalButWrong: "That doesn't force mate. Look for a quiet move that attacks f8.",
      feedback: { correct: "Qe8, Qxf8+ and Qxg7#. Quiet, then crushing.", incorrect: "Attack f8 quietly." },
    },
    {
      type: "move",
      id: "invasion",
      title: "Exam 2: the invasion",
      body: ["White to move. Checkmate in three. Every move must be forcing."],
      prompt: "Break in on f7.",
      board: { fen: EXAM_INVASION, mode: "game" },
      solutions: [{ from: "d5", to: "f7" }],
      then: [
        { reply: { from: "g8", to: "h8" }, solutions: [{ from: "f7", to: "f8" }], prompt: "The king's only move was h8. Check again." },
        { reply: { from: "h8", to: "h7" }, solutions: [{ from: "f6", to: "f7" }], prompt: "The king's only move was h7. Deliver checkmate." },
      ],
      showLegalMoves: true,
      hints: ["The rook on f6 protects the queen on f7.", "Qxf7+, Qf8+ and Rf7#."],
      legalButWrong: "That doesn't force mate. Capture on f7 with check.",
      feedback: { correct: "Qxf7+, Qf8+ and Rf7#. The queen and rook worked as a team.", incorrect: "Capture on f7." },
    },
    {
      type: "quiz",
      id: "study",
      title: "Exam 3: studies",
      body: ["Think back to the Saavedra position."],
      question: "When can promoting to a rook be better than promoting to a queen?",
      options: [
        { id: "stalemate", label: "When a queen would stalemate the enemy king" },
        { id: "never", label: "Never: the queen is always best" },
        { id: "cheaper", label: "When you want to save the queen for later" },
      ],
      correctOptionId: "stalemate",
      hints: ["Remember the trap 6...Rc4+."],
      feedback: {
        correct: "Right. A queen can take away the king's last squares and give stalemate. A rook may not.",
        incorrect: "Remember Saavedra: the queen allowed a stalemate trick, the rook won.",
      },
    },
    {
      type: "quiz",
      id: "problem",
      title: "Exam 4: keys and tries",
      body: ["Think back to the composed problem with the two rooks."],
      question: "In a chess problem, what is a try?",
      options: [
        { id: "try", label: "A tempting first move that fails to one defence" },
        { id: "key", label: "The one first move that solves the problem" },
        { id: "check", label: "Any first move that gives check" },
      ],
      correctOptionId: "try",
      hints: ["Remember 1.Rxc8, which grabbed the knight but let the king out."],
      feedback: {
        correct: "Right. The key solves it; a try almost does.",
        incorrect: "The key is the solution. A try is a tempting move that almost works, like 1.Rxc8.",
      },
    },
    {
      type: "move",
      id: "back-rank",
      title: "Exam 5: the last puzzle",
      body: ["White to move. Checkmate in three. There's no useful check yet, and Black's bishop can block on the back rank."],
      prompt: "Find the quiet move that creates a threat.",
      board: { fen: EXAM_BACK_RANK, mode: "game" },
      solutions: [{ from: "h4", to: "g3" }],
      then: [
        { reply: { from: "g7", to: "g6" }, solutions: [{ from: "g3", to: "b8" }], prompt: "Black stopped Qxg7 mate. Now check on the back rank." },
        { reply: { from: "e6", to: "c8" }, solutions: { goal: "checkmate" }, prompt: "The bishop had to block. Deliver checkmate." },
      ],
      showLegalMoves: true,
      hints: ["Your pawn on f6 helps the queen attack g7.", "Qg3 threatens Qxg7 mate. If g6, the back rank is weak."],
      legalButWrong: "That doesn't force mate. Find a quiet move that threatens g7.",
      feedback: { correct: "Qg3, Qb8+ and Qxc8#. Two threats, one queen.", incorrect: "Threaten g7." },
    },
    {
      type: "quiz",
      id: "games",
      title: "Exam 6: lessons of the masters",
      body: ["Think back to Botvinnik's 30.Ba3, Nezhmetdinov's 24...Rxf4 and Kasparov's 24.Rxd4."],
      question: "What did all three attacks have in common?",
      options: [
        { id: "king", label: "The attacker gave up material to reach the enemy king" },
        { id: "endgame", label: "They were won in long endgames" },
        { id: "material", label: "The attacker was always ahead in material" },
      ],
      correctOptionId: "king",
      hints: ["Think about the sacrifices: a bishop, a queen, a whole rook."],
      feedback: {
        correct: "Exactly. The safety of the king can matter more than any amount of material.",
        incorrect: "In each game the attacker gave up material, because the enemy king was the real target.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Master Challenge complete",
      body: [
        "Congratulations! You've completed the Chess Academy curriculum. This is curriculum mastery, not a FIDE title, but it shows you've worked through the whole course.",
        "Keep playing, keep analysing your games, and keep solving puzzles.",
      ],
      recap: [
        "Quiet moves and forcing lines both win games.",
        "Studies and problems teach precise ideas like underpromotion and quiet keys.",
        "Great games show that the king's safety comes first.",
      ],
    },
  ],
};
