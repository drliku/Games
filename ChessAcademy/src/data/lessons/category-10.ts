import type { Lesson } from "@/types/lesson";
import type { LessonSlot } from "@/types/curriculum";
import { CATEGORY_10_PART_2 } from "./category-10-part2";
import { CATEGORY_10_PART_3 } from "./category-10-part3";

const CATEGORY_ID = "master-challenge";
const base = { categoryId: CATEGORY_ID, difficulty: "Master Curriculum" as const, xpReward: 10 };

export const CATEGORY_10_SLOTS: LessonSlot[] = [
  ["c10-01-quiet-moves", "Quiet Moves in the Attack", "playable"],
  ["c10-02-forcing-combinations", "Forcing Combinations", "playable"],
  ["c10-03-chess-problem", "The Art of the Chess Problem", "playable"],
  ["c10-04-saavedra", "The Saavedra Position", "playable"],
  ["c10-05-botvinnik-capablanca", "Botvinnik's Bishop Sacrifice", "playable"],
  ["c10-06-kasparov-topalov", "Kasparov's Rook Sacrifice", "playable"],
  ["c10-07-opening-depth", "Advanced Opening Variations", "playable"],
  ["c10-08-king-march", "Strategic Planning: The King March", "playable"],
  ["c10-09-long-calculation", "Long Calculation Sequences", "playable"],
  ["c10-10-nezhmetdinov-king-hunt", "Full-Game Decisions: Nezhmetdinov's King Hunt", "playable"],
  ["c10-11-kasparov-octopus", "Kasparov's Octopus Knight", "playable"],
  ["c10-12-final-challenge", "The Final Master Challenge", "playable"],
].map(([id, title, status], i) => ({ id, categoryId: CATEGORY_ID, order: i + 1, title, status: status as LessonSlot["status"] }));

/** Mate in 3: 1.Qf6! threatens Rd8 mate. */
export const QUIET_QUEEN = "6k1/5p1p/b1Q3p1/3R4/8/8/5PPP/7K w - - 0 1";
/** Mate in 3: 1.Rd7! takes the seventh rank before Rb8+. */
export const QUIET_ROOK = "7k/7p/4B1p1/b7/8/8/1R3PPP/3R3K w - - 0 1";
/** A composed mate in three: the key is 1.Rd3. */
export const PROBLEM = "2n3R1/8/K2R4/8/k7/8/8/8 w - - 0 1";
/** The Saavedra position (1895): White to move and win. */
export const SAAVEDRA = "8/8/1KP5/3r4/8/8/8/k7 w - - 0 1";
/** The Saavedra position after 1.c7 Rd6+ 2.Kb5 Rd5+ 3.Kb4 Rd4+ 4.Kb3 Rd3+ 5.Kc2 Rd4. */
export const SAAVEDRA_TRAP = "8/2P5/8/8/3r4/8/2K5/k7 w - - 10 6";
/** Mate in 3: 1.Ng6+ uncovers a check from the queen. */
export const DISCOVERY = "3Q1Nk1/6pp/8/5q1R/8/8/5P2/7K w - - 0 1";
/** Mate in 3 while Black threatens your own king: 1.Rc8+. */
export const BACK_RANK_RACE = "6k1/5p2/1R4p1/4Q2p/8/1qR5/3r1PPP/1n5K w - - 0 1";

/* ------------------------------------------------------------------ */
/* 10.1 — Quiet Moves in the Attack                                    */
/* ------------------------------------------------------------------ */

const quietMoves: Lesson = {
  ...base,
  id: "c10-01-quiet-moves",
  title: "Quiet Moves in the Attack",
  description: "The hardest attacking moves don't check or capture.",
  objective: "Find quiet first moves that force checkmate in three.",
  estimatedMinutes: 8,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Welcome to the Master Challenge",
      body: [
        "This is the final stage of the Chess Academy curriculum. The puzzles are harder, the lines are longer, and the best move is often hidden.",
        "Most players look at checks and captures first. That's a good habit, but sometimes the winning move is quiet: it creates a threat the opponent can't meet.",
      ],
    },
    {
      type: "info",
      id: "queen-idea",
      title: "A threat with no check",
      body: [
        "Rd8+ right away achieves nothing: Black's king simply steps to g7.",
        "So first take g7 and h8 away from the king, and make Rd8 a mating threat.",
      ],
      board: { fen: QUIET_QUEEN, mode: "game", highlights: [{ squares: ["g7", "h8"], tone: "target" }, { squares: ["d8"], tone: "path" }] },
    },
    {
      type: "move",
      id: "queen",
      title: "The quiet queen",
      body: ["White to move. Checkmate in three."],
      prompt: "Find the quiet move that makes Rd8 unstoppable.",
      board: { fen: QUIET_QUEEN, mode: "game" },
      solutions: [{ from: "c6", to: "f6" }],
      then: [
        { reply: { from: "h7", to: "h6" }, solutions: [{ from: "d5", to: "d8" }], prompt: "Black made an escape square on h7. Check on the back rank." },
        { reply: { from: "g8", to: "h7" }, solutions: { goal: "checkmate" }, prompt: "The king ran to h7. Deliver checkmate." },
      ],
      showLegalMoves: true,
      hints: ["Put the queen where it guards g7 and h8.", "From f6, the queen also supports a rook on h8 later."],
      legalButWrong: "That doesn't force mate. Find a quiet move that makes Rd8 a deadly threat.",
      feedback: { correct: "Qf6, Rd8+ and mate. A quiet move set it all up.", incorrect: "Look for a quiet move." },
    },
    {
      type: "info",
      id: "rook-idea",
      title: "Control the seventh",
      body: [
        "Next, White wants Rb8+. Right now Black would block with the bishop on d8 and then run to g7.",
        "A rook on the seventh rank would shut that door first.",
      ],
      board: { fen: QUIET_ROOK, mode: "game", highlights: [{ squares: ["g7"], tone: "target" }, { squares: ["b8"], tone: "path" }] },
    },
    {
      type: "move",
      id: "rook",
      title: "The quiet rook",
      body: ["White to move. Checkmate in three."],
      prompt: "Find the quiet rook move.",
      board: { fen: QUIET_ROOK, mode: "game" },
      solutions: [{ from: "d1", to: "d7" }],
      then: [
        { reply: { from: "h7", to: "h6" }, solutions: [{ from: "b2", to: "b8" }], prompt: "Black made room on h7, but your rook covers it. Check on the back rank." },
        { reply: { from: "a5", to: "d8" }, solutions: { goal: "checkmate" }, prompt: "The bishop blocked on d8. Deliver checkmate." },
      ],
      showLegalMoves: true,
      hints: ["Which rook can reach the seventh rank?", "Rd7 covers g7 and h7, then Rb8+ follows."],
      legalButWrong: "That doesn't force mate. Take the seventh rank first.",
      feedback: { correct: "Rd7, Rb8+ and mate. The quiet move cut off the king's escape.", incorrect: "Take the seventh rank." },
    },
    {
      type: "quiz",
      id: "lesson",
      title: "Thinking like a master",
      body: ["In both puzzles the first move was not a check or a capture."],
      question: "What did both quiet moves have in common?",
      options: [
        { id: "threat", label: "They created a mating threat and took away the king's escape squares" },
        { id: "defence", label: "They defended White's own king" },
        { id: "trade", label: "They offered a trade of pieces" },
      ],
      correctOptionId: "threat",
      hints: ["Ask what each move threatened."],
      feedback: {
        correct: "Exactly. A quiet move is strong when it creates a threat the opponent can't meet.",
        incorrect: "Both moves set up an unstoppable mating threat while cutting off the king.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Quiet killers",
      body: ["You can find the quiet moves that strong players look for."],
      recap: [
        "If no check works yet, look for a quiet move that creates a threat.",
        "Take away escape squares before you check.",
        "Calculate the opponent's best defence, not just the obvious one.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 10.2 — Forcing Combinations                                         */
/* ------------------------------------------------------------------ */

const forcing: Lesson = {
  ...base,
  id: "c10-02-forcing-combinations",
  title: "Forcing Combinations",
  description: "Checks and captures that leave the opponent no choice.",
  objective: "Calculate forcing lines of checks to the end.",
  estimatedMinutes: 8,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Narrow the tree",
      body: [
        "A check leaves the opponent only a few legal replies. A string of checks keeps it that way, so you can calculate further than usual.",
        "Masters still check every reply. A forcing line is only good if it works against all of them.",
      ],
    },
    {
      type: "info",
      id: "discovery-idea",
      title: "A hidden check",
      body: [
        "Your knight on f8 stands between your queen on d8 and Black's king on g8.",
        "If the knight moves, the queen gives check. And Black's queen on f5 is loose.",
      ],
      board: { fen: DISCOVERY, mode: "game", highlights: [{ squares: ["f8"], tone: "focus" }, { squares: ["d8", "g8"], tone: "path" }, { squares: ["f5"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "discovery",
      title: "Discovered check",
      body: ["White to move. Checkmate in three."],
      prompt: "Move the knight to uncover a check.",
      board: { fen: DISCOVERY, mode: "game" },
      solutions: [{ from: "f8", to: "g6" }],
      then: [
        { reply: { from: "g8", to: "f7" }, solutions: [{ from: "h5", to: "f5" }], prompt: "The king went to f7 (blocking with Qf8 allows mate at once). Win the queen with check." },
        { reply: { from: "f7", to: "g6" }, solutions: { goal: "checkmate" }, prompt: "The king took the knight. Deliver checkmate." },
      ],
      showLegalMoves: true,
      hints: ["Ng6+ uncovers a check from the queen on d8.", "After Kf7, the rook takes the queen with check."],
      legalButWrong: "That gives Black time. Use the knight to uncover a check.",
      feedback: { correct: "Ng6+, Rxf5+ and Qg5#. Every move was a check.", incorrect: "Uncover the check." },
    },
    {
      type: "info",
      id: "race-idea",
      title: "Your king is in danger too",
      body: [
        "Black's queen, rook and knight are close to your king. Given a free move, Black could start a mating attack of its own.",
        "So you must keep checking until it's mate.",
      ],
      board: { fen: BACK_RANK_RACE, mode: "game", highlights: [{ squares: ["h1"], tone: "focus" }, { squares: ["c8"], tone: "target" }] },
    },
    {
      type: "move",
      id: "race",
      title: "Win the race",
      body: ["White to move. Checkmate in three."],
      prompt: "Start with a check on the back rank.",
      board: { fen: BACK_RANK_RACE, mode: "game", highlights: [{ squares: ["c8"], tone: "target" }] },
      solutions: [{ from: "c3", to: "c8" }],
      then: [
        { reply: { from: "d2", to: "d8" }, solutions: [{ from: "c8", to: "d8" }], prompt: "Black blocked with the rook (Kh7 allows mate at once). Take it with check." },
        { reply: { from: "g8", to: "h7" }, solutions: { goal: "checkmate" }, prompt: "Deliver checkmate." },
      ],
      showLegalMoves: true,
      hints: ["Rc8+ is check. What can Black do?", "If the rook blocks on d8, take it and keep checking."],
      legalButWrong: "That doesn't force mate, and Black's own attack is waiting. Check on the back rank.",
      feedback: { correct: "Rc8+, Rxd8+ and mate on h8. You won the race.", incorrect: "Check on c8." },
    },
    {
      type: "quiz",
      id: "why",
      title: "Why forcing moves first",
      body: ["In both puzzles, every move you played was a check."],
      question: "Why do strong players look at forcing moves first?",
      options: [
        { id: "replies", label: "They limit the opponent's replies, so the line can be calculated to the end" },
        { id: "always", label: "Checks always win" },
        { id: "rules", label: "You must give check whenever you can" },
      ],
      correctOptionId: "replies",
      hints: ["How many replies did Black have after each check?"],
      feedback: {
        correct: "Exactly. Fewer replies means a smaller tree, and you can see all the way to mate.",
        incorrect: "Checks don't always win, and you never have to give check. They are useful because they limit the replies.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Forcing lines",
      body: ["You can calculate forcing combinations to the end."],
      recap: [
        "Checks, captures and threats: look at them first.",
        "A discovered check lets one piece move while another checks.",
        "When your own king is in danger, only forcing moves will do.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 10.3 — The Art of the Chess Problem                                 */
/* ------------------------------------------------------------------ */

const problem: Lesson = {
  ...base,
  id: "c10-03-chess-problem",
  title: "The Art of the Chess Problem",
  description: "Composed positions with one hidden key move.",
  objective: "Solve a composed mate in three and see why the obvious try fails.",
  estimatedMinutes: 8,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "Composed chess",
      body: [
        "Problems and studies are composed positions. They aren't from real games: they're built so that there is exactly one solution.",
        "The first move of a problem is called the key. A tempting first move that almost works is called a try.",
      ],
      board: { fen: PROBLEM, mode: "game", highlights: [{ squares: ["a4"], tone: "focus" }] },
    },
    {
      type: "quiz",
      id: "try",
      title: "The obvious try",
      body: ["White to move and mate in three. The black knight on c8 attacks your rook on d6, and Rg8 can take it."],
      board: { fen: PROBLEM, mode: "game", highlights: [{ squares: ["c8"], tone: "capture" }] },
      question: "Why doesn't 1.Rxc8 solve the problem?",
      options: [
        { id: "escape", label: "Black's king escapes to a3 or b3, and mate then takes longer than three moves" },
        { id: "stalemate", label: "It is stalemate" },
        { id: "illegal", label: "The rook can't reach c8" },
      ],
      correctOptionId: "escape",
      hints: ["After Rxc8, which squares can Black's king go to?"],
      feedback: {
        correct: "Right. Grabbing the knight lets the king out. That's the try.",
        incorrect: "Rxc8 is legal and not stalemate, but Black's king slips out to a3 or b3, and there's no mate in three after that.",
      },
    },
    {
      type: "move",
      id: "key",
      title: "Find the key",
      body: ["White to move. Checkmate in three. The key is a quiet move."],
      prompt: "Find the quiet rook move that cages the king.",
      board: { fen: PROBLEM, mode: "game" },
      solutions: [{ from: "d6", to: "d3" }],
      then: [
        { reply: { from: "a4", to: "b4" }, solutions: [{ from: "g8", to: "c8" }], prompt: "The king stepped to b4. Now take the knight." },
        { reply: { from: "b4", to: "a4" }, solutions: { goal: "checkmate" }, prompt: "The king had to go back. Deliver checkmate." },
      ],
      showLegalMoves: true,
      hints: ["Take the third rank away from Black's king.", "Rd3 also threatens Rg4 mate."],
      legalButWrong: "That's not the key. Find a quiet move that cuts the king off.",
      feedback: { correct: "1.Rd3! Kb4 2.Rxc8 Ka4 3.Rc4#. The key cut off the king first.", incorrect: "Find the key." },
    },
    {
      type: "quiz",
      id: "why",
      title: "What the key does",
      body: ["After 1.Rd3, the knight can no longer take on d6, and a3 and b3 are covered."],
      board: { fen: PROBLEM, mode: "game", arrows: [{ from: "d6", to: "d3", tone: "gold" }] },
      question: "What does 1.Rd3 threaten?",
      options: [
        { id: "rg4", label: "Rg4, checkmate" },
        { id: "rxc8", label: "Rxc8, winning the knight" },
        { id: "nothing", label: "Nothing, it only defends" },
      ],
      correctOptionId: "rg4",
      hints: ["With the third rank covered, a check on the fourth rank would be mate."],
      feedback: {
        correct: "Exactly. The key takes away squares and sets up a mating threat.",
        incorrect: "With a3 and b3 covered, Rg4 would be checkmate.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Problem solved",
      body: ["You've solved a composed problem and seen the difference between a try and a key."],
      recap: [
        "A problem has exactly one key move.",
        "A try looks right but fails to one defence.",
        "Quiet keys often take squares away before the checks begin.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 10.4 — The Saavedra Position                                        */
/* ------------------------------------------------------------------ */

const saavedra: Lesson = {
  ...base,
  id: "c10-04-saavedra",
  title: "The Saavedra Position",
  description: "Promote to a rook, not a queen, and win.",
  objective: "Avoid a stalemate trap and win with an underpromotion.",
  estimatedMinutes: 9,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "A famous discovery",
      body: [
        "This position was published in 1895 as a draw. Then a Spanish priest, Fernando Saavedra, found a win nobody had seen.",
        "White to move and win. The c-pawn is one step from the seventh rank, but Black's rook is ready to check.",
      ],
      board: { fen: SAAVEDRA, mode: "game", highlights: [{ squares: ["c6"], tone: "focus" }, { squares: ["d5"], tone: "capture" }] },
    },
    {
      type: "demo",
      id: "walk",
      title: "Walking away from the checks",
      body: [
        "White pushes the pawn, and the king walks down the board towards the rook. Soon Black's checks run out: Rd2+ or Rc3+ would just lose the rook.",
        "Then Black finds a sneaky defence: 5...Rd4!",
      ],
      board: { fen: SAAVEDRA, mode: "game" },
      moves: [
        { from: "c6", to: "c7" },
        { from: "d5", to: "d6" },
        { from: "b6", to: "b5" },
        { from: "d6", to: "d5" },
        { from: "b5", to: "b4" },
        { from: "d5", to: "d4" },
        { from: "b4", to: "b3" },
        { from: "d4", to: "d3" },
        { from: "b3", to: "c2" },
        { from: "d3", to: "d4" },
      ],
      caption: "1.c7 Rd6+ 2.Kb5 Rd5+ 3.Kb4 Rd4+ 4.Kb3 Rd3+ 5.Kc2 Rd4",
    },
    {
      type: "quiz",
      id: "trap",
      title: "Black's trap",
      body: ["Black's king is in the corner with almost no moves. Think about what happens if White makes a queen."],
      board: { fen: SAAVEDRA_TRAP, mode: "game", highlights: [{ squares: ["a1"], tone: "focus" }, { squares: ["c4"], tone: "target" }] },
      question: "What is Black planning against 6.c8=Q?",
      options: [
        { id: "stalemate", label: "6...Rc4+, and if 7.Qxc4 it is stalemate" },
        { id: "mate", label: "6...Rd2+, with checkmate" },
        { id: "pawn", label: "Nothing, the new queen wins easily" },
      ],
      correctOptionId: "stalemate",
      hints: ["Look at the c-file. What if the rook checks from c4?"],
      feedback: {
        correct: "Right. If the queen takes the rook, Black has no legal move: stalemate. If the king moves, the rook takes the queen.",
        incorrect: "Look at c4. After 6...Rc4+, Qxc4 is stalemate, and any king move lets the rook take the queen.",
      },
    },
    {
      type: "demo",
      id: "queen-fails",
      title: "The queen walks into stalemate",
      body: ["Here is the trap in action. The queen takes the rook, and Black has no legal moves."],
      board: { fen: SAAVEDRA_TRAP, mode: "game" },
      moves: [
        { from: "c7", to: "c8", promotion: "q" },
        { from: "d4", to: "c4" },
        { from: "c8", to: "c4" },
      ],
      caption: "6.c8=Q? Rc4+ 7.Qxc4. Stalemate.",
    },
    {
      type: "move",
      id: "rook",
      title: "Saavedra's solution",
      body: [
        "White to move and win. When the promotion menu appears, choose carefully.",
        "With a rook, Rc4+ is harmless: after Rxc4, Black's king still has a2.",
      ],
      prompt: "Promote to the piece that avoids stalemate and still threatens mate.",
      board: { fen: SAAVEDRA_TRAP, mode: "game", highlights: [{ squares: ["c8"], tone: "target" }] },
      solutions: [{ from: "c7", to: "c8", promotion: "r" }],
      then: [
        {
          reply: { from: "d4", to: "a4" },
          solutions: [{ from: "c2", to: "b3" }],
          prompt: "Black's best defence was Ra4, guarding the a-file against Ra8+. Now attack the rook and threaten mate on c1.",
        },
      ],
      showLegalMoves: true,
      hints: ["Promote to a rook. It threatens Ra8+ along the a-file.", "After Ra4, the king attacks the rook and Rc1 mate is threatened."],
      legalButWrong: "That lets Black escape. Remember the stalemate trap: a queen is too strong here!",
      feedback: {
        correct: "6.c8=R! Ra4 7.Kb3! Black must lose the rook or be mated on c1. Saavedra's win!",
        incorrect: "Promote to a rook.",
      },
    },
    {
      type: "quiz",
      id: "why",
      title: "Less is more",
      body: ["A rook is weaker than a queen, yet only the rook wins here."],
      question: "Why does the rook win when the queen doesn't?",
      options: [
        { id: "stalemate", label: "The rook doesn't cover the squares that would stalemate Black's king" },
        { id: "faster", label: "Rooks move faster than queens" },
        { id: "rule", label: "A promoted queen can't give check" },
      ],
      correctOptionId: "stalemate",
      hints: ["After Rc4+ and Rxc4, which square is left for Black's king?"],
      feedback: {
        correct: "Exactly. The queen controls too much. The rook leaves the king a move, so there's no stalemate.",
        incorrect: "The point is stalemate. A queen on c4 covers a2; a rook on c4 doesn't, so Black's king still has a move.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Underpromotion",
      body: ["You've solved one of the most famous studies ever composed."],
      recap: [
        "Watch for stalemate tricks when the enemy king has no moves.",
        "Consider every promotion piece, not only the queen.",
        "The best piece is the one that does the job, not the strongest one.",
      ],
    },
  ],
};

export const CATEGORY_10_LESSONS: Lesson[] = [quietMoves, forcing, problem, saavedra, ...CATEGORY_10_PART_2, ...CATEGORY_10_PART_3];
