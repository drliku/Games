import type { Lesson } from "@/types/lesson";
import type { LessonSlot } from "@/types/curriculum";
import { CATEGORY_9_PART_2 } from "./category-9-part2";
import { CATEGORY_9_PART_3 } from "./category-9-part3";

const CATEGORY_ID = "tournament";
const base = { categoryId: CATEGORY_ID, difficulty: "Expert+" as const, xpReward: 10 };

export const CATEGORY_9_SLOTS: LessonSlot[] = [
  ["c9-01-tournament-preparation", "Tournament Preparation", "playable"],
  ["c9-02-opening-knowledge", "Advanced Opening Knowledge", "playable"],
  ["c9-03-deep-calculation", "Deep Calculation", "playable"],
  ["c9-04-perpetual-check", "Defensive Resources: Perpetual Check", "playable"],
  ["c9-05-stalemate-tricks", "Defensive Resources: Stalemate Tricks", "playable"],
  ["c9-06-counterattack", "Defensive Resources: Counterattack", "playable"],
  ["c9-07-practical-decisions", "Practical Decision-Making", "playable"],
  ["c9-08-time-management", "Time Management", "playable"],
  ["c9-09-complex-endgames", "Complex Endgames: The Breakthrough", "playable"],
  ["c9-10-anderssen", "Master Games: Anderssen's Immortal and Evergreen", "playable"],
  ["c9-11-game-of-the-century", "Master Games: The Game of the Century", "playable"],
  ["c9-12-tournament-challenge", "Tournament Challenge", "playable"],
].map(([id, title, status], i) => ({ id, categoryId: CATEGORY_ID, order: i + 1, title, status: status as LessonSlot["status"] }));

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
/** Queen's Gambit Declined after 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5. */
const QGD = "rnbqkb1r/ppp2ppp/4pn2/3p2B1/2PP4/2N5/PP2PPPP/R2QKBNR b KQkq - 3 4";
/** Elephant Trap, after 6.Nxd5?? */
const ELEPHANT = "r1bqkb1r/pppn1ppp/5n2/3N2B1/3P4/8/PP2PPPP/R2QKBNR b KQkq - 0 6";
/** Elephant Trap, after 6...Nxd5 7.Bxd8. */
const ELEPHANT_7 = "r1bBkb1r/pppn1ppp/8/3n4/3P4/8/PP2PPPP/R2QKBNR b KQkq - 0 7";
/** Réti–Tartakower, Vienna 1910, before 9.Qd8+. */
const RETI = "rnb1kb1r/pp3ppp/2p5/4q3/4n3/3Q4/PPPB1PPP/2KR1BNR w kq - 0 9";
/** Réti–Tartakower after 9.Qd8+ Kxd8 10.Bg5+. */
const RETI_10 = "rnbk1b1r/pp3ppp/2p5/4q1B1/4n3/8/PPP2PPP/2KR1BNR b - - 1 10";
const PERPETUAL = "8/p5pk/1p3p2/4p3/8/2qP4/1r3PPP/3Q2K1 w - - 0 1";
const PERPETUAL_E8 = "4Q1k1/p5p1/1p3p2/4p3/8/2qP4/1r3PPP/6K1 b - - 3 2";

/* ------------------------------------------------------------------ */
/* 9.1 — Tournament Preparation                                        */
/* ------------------------------------------------------------------ */

const preparation: Lesson = {
  ...base,
  id: "c9-01-tournament-preparation",
  title: "Tournament Preparation",
  description: "Arrive at the board ready: openings, opponents, body and mind.",
  objective: "Build a simple, repeatable routine for tournament days.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Games are won before they start",
      body: [
        "At tournament level, everyone knows the tactics. The player who is better prepared, rested and focused usually wins.",
        "Preparation has three parts: your openings, your opponent, and yourself.",
      ],
      board: { fen: START, mode: "game" },
    },
    {
      type: "info",
      id: "repertoire",
      title: "A repertoire you understand",
      body: [
        "Play openings you understand, not just openings you memorised. If you know the plans, a surprise move won't throw you.",
        "Here is a solid choice for White: the Queen's Gambit. You should know why each move is played, not just the order.",
      ],
      examples: [
        { label: "1.d4 d5 2.c4", text: "Challenge Black's centre pawn." },
        { label: "3.Nc3 Nf6 4.Bg5", text: "Develop and pin the knight that defends d5." },
      ],
      board: { fen: QGD, mode: "game", highlights: [{ squares: ["g5", "f6"], tone: "focus" }] },
    },
    {
      type: "demo",
      id: "line",
      title: "Replay the main line",
      body: ["Watch the opening once more. Say the idea behind each move out loud."],
      board: { fen: START, mode: "game" },
      moves: [
        { from: "d2", to: "d4" },
        { from: "d7", to: "d5" },
        { from: "c2", to: "c4" },
        { from: "e7", to: "e6" },
        { from: "b1", to: "c3" },
        { from: "g8", to: "f6" },
        { from: "c1", to: "g5" },
      ],
      caption: "1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5: the Queen's Gambit Declined.",
    },
    {
      type: "quiz",
      id: "opponent",
      title: "Know your opponent",
      body: ["You find out your next opponent always plays the French Defence."],
      question: "What is the most useful preparation tonight?",
      options: [
        { id: "review", label: "Review the main ideas of your line against the French" },
        { id: "new", label: "Learn a brand-new, sharp opening you have never played" },
        { id: "nothing", label: "Nothing: preparation never helps" },
        { id: "all", label: "Stay up late memorising every French variation" },
      ],
      correctOptionId: "review",
      hints: ["Refresh what you already know. Don't start from scratch the night before."],
      feedback: {
        correct: "Right. Refresh your own line and its plans. Then rest.",
        incorrect: "The night before is for refreshing what you know, not for learning something new.",
        byOption: {
          new: "A new opening the night before is risky: you won't understand it yet.",
          all: "Memorising all night leaves you tired. Sleep matters more.",
        },
      },
    },
    {
      type: "quiz",
      id: "body",
      title: "Body and mind",
      body: ["A long game can last four or five hours."],
      question: "Which habit helps most on a tournament day?",
      options: [
        { id: "routine", label: "Sleep well, eat a light meal, and bring water and a snack" },
        { id: "coffee", label: "Skip breakfast and drink lots of coffee" },
        { id: "blitz", label: "Play blitz online until the round starts" },
      ],
      correctOptionId: "routine",
      hints: ["Your brain needs energy for five hours."],
      feedback: {
        correct: "Exactly. Steady energy keeps your calculation sharp in the fifth hour.",
        incorrect: "Think about the fifth hour of a long game. What keeps you sharp?",
      },
    },
    {
      type: "quiz",
      id: "after",
      title: "After the game",
      body: ["You lost a long game today. There is another round tomorrow."],
      question: "What should you do this evening?",
      options: [
        { id: "short", label: "Look briefly at the key moment, then relax and reset" },
        { id: "hours", label: "Analyse for hours until midnight" },
        { id: "quit", label: "Withdraw from the tournament" },
      ],
      correctOptionId: "short",
      hints: ["Learn the lesson, then protect tomorrow's game."],
      feedback: {
        correct: "Yes. Note the lesson, then let it go. Tomorrow's game needs a fresh mind.",
        incorrect: "Deep analysis can wait until the tournament ends. Tonight, recover.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Ready to compete",
      body: ["You have a routine for tournament days."],
      recap: [
        "Play openings whose plans you understand.",
        "Refresh your lines against your opponent; don't learn new ones overnight.",
        "Sleep, eat and drink well: long games test stamina.",
        "After a loss, take the lesson and reset.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 9.2 — Advanced Opening Knowledge: the Elephant Trap                 */
/* ------------------------------------------------------------------ */

const openingKnowledge: Lesson = {
  ...base,
  id: "c9-02-opening-knowledge",
  title: "Advanced Opening Knowledge",
  description: "Know the tricks hidden inside your opening: the Elephant Trap.",
  objective: "Punish a natural-looking mistake in the Queen's Gambit Declined.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Pins that aren't really pins",
      body: [
        "Strong players know the tactical tricks of their openings. One famous example is the Elephant Trap in the Queen's Gambit Declined.",
        "White's bishop on g5 seems to pin the knight on f6 to the queen. But that pin has a hole in it.",
      ],
      board: { fen: QGD, mode: "game", highlights: [{ squares: ["g5", "f6", "d8"], tone: "focus" }] },
    },
    {
      type: "demo",
      id: "setup",
      title: "How the trap appears",
      body: ["After 5.cxd5 exd5, White grabs the d5-pawn, thinking the f6-knight is pinned."],
      board: { fen: START, mode: "game" },
      moves: [
        { from: "d2", to: "d4" },
        { from: "d7", to: "d5" },
        { from: "c2", to: "c4" },
        { from: "e7", to: "e6" },
        { from: "b1", to: "c3" },
        { from: "g8", to: "f6" },
        { from: "c1", to: "g5" },
        { from: "b8", to: "d7" },
        { from: "c4", to: "d5" },
        { from: "e6", to: "d5" },
        { from: "c3", to: "d5" },
      ],
      caption: "1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Nbd7 5.cxd5 exd5 6.Nxd5??",
    },
    {
      type: "move",
      id: "spring",
      title: "Spring the trap",
      body: ["You are Black. White's knight just took on d5. Your queen on d8 is \"pinned\" behind the f6-knight."],
      prompt: "Black to move. Win material.",
      board: { fen: ELEPHANT, mode: "game", orientation: "black" },
      solutions: [{ from: "f6", to: "d5" }],
      then: [
        {
          reply: { from: "g5", to: "d8" },
          solutions: [{ from: "f8", to: "b4" }],
          prompt: "White took your queen. Now find the check that wins it back.",
          correct: "Bb4+! White's only move is Qd2, and you take the queen back.",
        },
      ],
      showLegalMoves: true,
      hints: ["Ignore the pin. If White takes your queen, which bishop check is waiting?", "After ...Nxd5 Bxd8, the check ...Bb4+ forces White's queen to block on d2."],
      legalButWrong: "That's legal, but White's knight on d5 goes unpunished. Capture it: the pin isn't real.",
      feedback: { correct: "Bb4+! White's only move is Qd2, and you take the queen back.", incorrect: "Take the knight on d5." },
    },
    {
      type: "demo",
      id: "finish",
      title: "Counting the result",
      body: ["White must block with the queen. Then you take it, and take the bishop on d8 too."],
      board: { fen: ELEPHANT_7, mode: "game", orientation: "black" },
      moves: [
        { from: "f8", to: "b4" },
        { from: "d1", to: "d2" },
        { from: "b4", to: "d2" },
        { from: "e1", to: "d2" },
        { from: "e8", to: "d8" },
      ],
      caption: "7...Bb4+ 8.Qd2 Bxd2+ 9.Kxd2 Kxd8: Black is a piece up for a pawn.",
    },
    {
      type: "quiz",
      id: "why",
      title: "Why the pin failed",
      body: ["White believed the knight on f6 could not move."],
      question: "Why could Black ignore the pin on f6?",
      options: [
        { id: "check", label: "After Bxd8, the check Bb4+ wins White's queen back, leaving Black a piece up" },
        { id: "illegal", label: "Bxd8 was an illegal move" },
        { id: "absolute", label: "Pins on the queen are always absolute" },
      ],
      correctOptionId: "check",
      hints: ["A pin against the queen is only relative. What happens after White takes the queen?"],
      feedback: {
        correct: "Right. The pin was only relative, and a check let Black win the queen straight back.",
        incorrect: "Pins against a queen are relative: moving is legal. Follow the line to the end: ...Bb4+ wins White's queen back.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Opening tricks",
      body: ["You know a trap from one of the most popular openings."],
      recap: [
        "Know the tactical tricks of your own openings.",
        "A pin against the queen is only relative.",
        "Calculate to the end: a check can win back what you gave.",
        "In the Elephant Trap, 6.Nxd5?? Nxd5! wins a piece.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 9.3 — Deep Calculation                                              */
/* ------------------------------------------------------------------ */

const deepCalculation: Lesson = {
  ...base,
  id: "c9-03-deep-calculation",
  title: "Deep Calculation",
  description: "Calculate a forcing line to the end, including every defence.",
  objective: "Find and calculate Réti's famous queen sacrifice.",
  estimatedMinutes: 8,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Forcing moves first",
      body: [
        "Deep calculation is easiest when the moves are forcing. Checks leave your opponent few replies, so the tree stays small.",
        "Look at checks, then captures, then threats. Follow each line until the position is clear.",
      ],
    },
    {
      type: "demo",
      id: "game",
      title: "Réti vs Tartakower, Vienna 1910",
      body: ["A famous short game. White castles queenside, putting a rook on the d-file. Black grabs a knight."],
      board: { fen: START, mode: "game" },
      moves: [
        { from: "e2", to: "e4" },
        { from: "c7", to: "c6" },
        { from: "d2", to: "d4" },
        { from: "d7", to: "d5" },
        { from: "b1", to: "c3" },
        { from: "d5", to: "e4" },
        { from: "c3", to: "e4" },
        { from: "g8", to: "f6" },
        { from: "d1", to: "d3" },
        { from: "e7", to: "e5" },
        { from: "d4", to: "e5" },
        { from: "d8", to: "a5" },
        { from: "c1", to: "d2" },
        { from: "a5", to: "e5" },
        { from: "e1", to: "c1" },
        { from: "f6", to: "e4" },
      ],
      caption: "1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Qd3 e5 6.dxe5 Qa5+ 7.Bd2 Qxe5 8.O-O-O Nxe4",
    },
    {
      type: "info",
      id: "look",
      title: "What do you see?",
      body: [
        "Black just won a knight. But Black's king is still in the centre on e8, right next to the open d-file.",
        "White's queen on d3 and rook on d1 are lined up on that file. What is the most forcing move on the board?",
      ],
      board: { fen: RETI, mode: "game", highlights: [{ squares: ["d1", "d3"], tone: "focus" }, { squares: ["e8"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "combo",
      title: "Calculate it to mate",
      body: ["White to move. Checkmate in three. Black's king will have two choices, so calculate both."],
      prompt: "Find Réti's queen sacrifice.",
      board: { fen: RETI, mode: "game" },
      solutions: [{ from: "d3", to: "d8" }],
      then: [
        {
          reply: { from: "e8", to: "d8" },
          solutions: [{ from: "d2", to: "g5" }],
          prompt: "Black had to take. Now give a double check.",
          correct: "Double check! The bishop and the rook on d1 both attack the king.",
        },
        {
          reply: { from: "d8", to: "c7" },
          solutions: { goal: "checkmate" },
          prompt: "The king ran to c7. Deliver checkmate.",
        },
      ],
      showLegalMoves: true,
      hints: ["Queen to d8 is check, and only the king can take.", "After Kxd8, a bishop move uncovers the rook on d1."],
      legalButWrong: "That's legal, but there is a forced mate. Start with the most forcing move: a queen sacrifice with check.",
      feedback: { correct: "Bd8 is mate, just as Réti played it. A queen sacrifice calculated to the end.", incorrect: "Start with Qd8+." },
    },
    {
      type: "quiz",
      id: "branch",
      title: "The other branch",
      body: ["After 9.Qd8+ Kxd8 10.Bg5+, the king could also go to e8 instead of c7."],
      board: { fen: RETI_10, mode: "game", highlights: [{ squares: ["d8"], tone: "focus" }, { squares: ["e8", "c7"], tone: "path" }] },
      question: "If Black plays 10...Ke8, how does White mate?",
      options: [
        { id: "rd8", label: "11.Rd8#" },
        { id: "bd8", label: "11.Bd8#" },
        { id: "none", label: "There is no mate" },
      ],
      correctOptionId: "rd8",
      hints: ["With the king on e8, the d8-square is free for the rook."],
      feedback: {
        correct: "Right. The rook lands on d8, protected by the bishop on g5. Every branch ends in mate.",
        incorrect: "Look at the rook on d1. With the king on e8, Rd8 is checkmate, guarded by the bishop.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Calculated to the end",
      body: ["You calculated a forcing line with two branches."],
      recap: [
        "Start with forcing moves: checks, captures, threats.",
        "Calculate every reply, not just the one you hope for.",
        "Double checks are the most forcing moves of all.",
        "A sacrifice is only correct if every branch works.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 9.4 — Defensive Resources: Perpetual Check                          */
/* ------------------------------------------------------------------ */

const perpetual: Lesson = {
  ...base,
  id: "c9-04-perpetual-check",
  title: "Defensive Resources: Perpetual Check",
  description: "Save a lost position by checking forever.",
  objective: "Recognise and force a perpetual check.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Never resign too early",
      body: [
        "White is a rook down, and Black's queen and rook are ready to attack White's king. Quiet moves won't save White.",
        "But look at Black's king. If White can give check on every move and Black can never escape, the game is a draw by repetition. That is perpetual check.",
      ],
      board: { fen: PERPETUAL, mode: "game", highlights: [{ squares: ["h7"], tone: "focus" }, { squares: ["h5", "e8"], tone: "path" }] },
    },
    {
      type: "move",
      id: "checks",
      title: "Check, check, check",
      body: ["White to move. Find the checks that Black can never escape."],
      prompt: "Give perpetual check.",
      board: { fen: PERPETUAL, mode: "game" },
      solutions: [{ from: "d1", to: "h5" }],
      then: [
        {
          reply: { from: "h7", to: "g8" },
          solutions: [{ from: "h5", to: "e8" }],
          prompt: "Black's only move was Kg8. Check again.",
          legalButWrong: "That lets the king escape. Find the check that leaves Black just one move.",
        },
        {
          reply: { from: "g8", to: "h7" },
          solutions: [{ from: "e8", to: "h5" }],
          prompt: "Black's only move was Kh7. Keep going.",
          legalButWrong: "Go back to the square where the king had only one reply.",
        },
      ],
      showLegalMoves: true,
      hints: ["Queen to h5 is check down the h-file.", "Then the queen checks from e8 along the back rank."],
      legalButWrong: "You're a rook down, so a quiet move gives Black time to win. Keep checking.",
      feedback: { correct: "Black can never escape: Qh5+ Kg8, Qe8+ Kh7 repeats forever. It's a draw.", incorrect: "Check the king." },
    },
    {
      type: "quiz",
      id: "only-move",
      title: "Why can't Black escape?",
      body: ["After Qe8+, Black's king is on g8."],
      board: { fen: PERPETUAL_E8, mode: "game", highlights: [{ squares: ["g8"], tone: "focus" }, { squares: ["h7"], tone: "path" }] },
      question: "How many legal moves does Black have here?",
      options: [
        { id: "one", label: "Just one: Kh7" },
        { id: "two", label: "Two: Kh7 and Kf7" },
        { id: "block", label: "Several, because Black can block on f8" },
      ],
      correctOptionId: "one",
      hints: ["The queen covers f7 and f8, and h8 is still on the queen's line. Can any black piece reach f8?"],
      feedback: {
        correct: "Right. Kh7 is forced, and then Qh5+ forces Kg8 again. The same position keeps returning.",
        incorrect: "The queen covers f7 and f8, h8 stays on the queen's line, and no black piece can reach f8 to block. Only Kh7 is legal.",
      },
    },
    {
      type: "quiz",
      id: "when",
      title: "When to look for perpetual",
      body: ["Perpetual check is a resource for the side that is behind."],
      question: "When should you look for a perpetual check?",
      options: [
        { id: "behind", label: "When you are losing and the enemy king is exposed" },
        { id: "ahead", label: "When you are winning easily" },
        { id: "never", label: "Never: it's against the rules" },
      ],
      correctOptionId: "behind",
      hints: ["A draw is a great result from a lost position."],
      feedback: {
        correct: "Yes. An exposed king plus an active queen often means a perpetual is close.",
        incorrect: "When you're winning you want more than a draw. Perpetual check saves lost positions.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Perpetual check",
      body: ["You saved a position that was a rook down."],
      recap: [
        "Perpetual check: endless checks the king can't escape.",
        "The game ends in a draw by repetition.",
        "Look for it whenever you're losing and the enemy king is open.",
        "Check that every king move runs into another check.",
      ],
    },
  ],
};

export const CATEGORY_9_LESSONS: Lesson[] = [preparation, openingKnowledge, deepCalculation, perpetual, ...CATEGORY_9_PART_2, ...CATEGORY_9_PART_3];
