import type { Lesson } from "@/types/lesson";
import type { LessonSlot } from "@/types/curriculum";
import { START_FEN } from "@/lib/chess/rules";
import { CATEGORY_4_PART_2 } from "./category-4-part2";

const CATEGORY_ID = "openings";
const base = { categoryId: CATEGORY_ID, difficulty: "Improving Player" as const, xpReward: 10 };

export const CATEGORY_4_SLOTS: LessonSlot[] = [
  ["c4-01-italian", "Italian Game", "playable"],
  ["c4-02-ruy-lopez", "Ruy Lopez", "playable"],
  ["c4-03-queens-gambit", "Queen's Gambit", "playable"],
  ["c4-04-london", "London System", "playable"],
  ["c4-05-sicilian", "Sicilian Defense", "playable"],
  ["c4-06-french", "French Defense", "playable"],
  ["c4-07-opening-traps", "Common Opening Traps", "playable"],
  ["c4-08-opening-mistakes", "Opening Mistakes", "playable"],
  ["c4-09-pawn-structures", "Pawn Structures", "playable"],
  ["c4-10-development-tempo", "Piece Development and Tempo", "playable"],
  ["c4-11-caro-kann", "Caro-Kann Defense", "playable"],
  ["c4-12-kings-indian", "King's Indian Setup", "playable"],
  ["c4-13-gambits", "Gambits", "playable"],
  ["c4-14-repertoire", "Building a Repertoire", "playable"],
  ["c4-15-openings-review", "Openings Review", "playable"],
  ["c4-16-openings-challenge", "Openings Challenge", "playable"],
].map(([id, title, status], i) => ({ id, categoryId: CATEGORY_ID, order: i + 1, title, status: status as LessonSlot["status"] }));

const AFTER_E4 = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";

/* ------------------------------------------------------------------ */
/* 4.1 — Italian Game                                                  */
/* ------------------------------------------------------------------ */

const italian: Lesson = {
  ...base,
  id: "c4-01-italian",
  title: "Italian Game",
  description: "One of the oldest openings: quick development aimed at f7.",
  objective: "Play the Italian Game and understand its ideas.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "The Italian Game",
      body: [
        "The Italian Game starts 1.e4 e5 2.Nf3 Nc6 3.Bc4. White takes the center, develops a knight that attacks e5, and points the bishop at f7, Black's weakest square.",
        "It follows every opening principle, which is why it's a favourite for players of all levels.",
      ],
      examples: [{ label: "Moves", text: "1.e4 e5 2.Nf3 Nc6 3.Bc4" }],
      board: { fen: "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3", mode: "game", highlights: [{ squares: ["c4"], tone: "focus" }, { squares: ["f7"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "line",
      title: "Play the Italian",
      body: ["You're White. Black will answer each move."],
      prompt: "Start with the king's pawn: e2 to e4.",
      board: { fen: START_FEN, mode: "game" },
      solutions: [{ from: "e2", to: "e4" }],
      then: [
        { reply: { from: "e7", to: "e5" }, solutions: [{ from: "g1", to: "f3" }], prompt: "Develop the knight that attacks e5." },
        { reply: { from: "b8", to: "c6" }, solutions: [{ from: "f1", to: "c4" }], prompt: "Bring the bishop to c4, aiming at f7." },
      ],
      showLegalMoves: true,
      hints: ["The Italian Game: e4, Nf3, Bc4."],
      legalButWrong: "That's a legal move, but it isn't the Italian Game. Follow the prompt.",
      feedback: { correct: "That's the Italian Game! Next you'll usually castle and play c3 and d4.", incorrect: "Follow the Italian Game moves." },
    },
    {
      type: "quiz",
      id: "target",
      title: "What's the bishop doing?",
      body: ["Look at the diagonal from c4."],
      board: { fen: "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3", mode: "game" },
      question: "Which black square does the bishop on c4 target?",
      options: [
        { id: "f7", label: "f7, defended only by the king" },
        { id: "e5", label: "e5, the center pawn" },
        { id: "a6", label: "a6" },
      ],
      correctOptionId: "f7",
      hints: ["Follow the diagonal c4, d5, e6, f7."],
      feedback: { correct: "Right. f7 is Black's weak spot early on.", incorrect: "Follow the diagonal from c4: d5, e6, f7." },
    },
    {
      type: "complete",
      id: "done",
      title: "Italian Game",
      body: ["You know your first named opening."],
      recap: ["1.e4 e5 2.Nf3 Nc6 3.Bc4.", "Fast development and pressure on f7.", "Usually followed by castling, c3 and d4."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 4.2 — Ruy Lopez                                                     */
/* ------------------------------------------------------------------ */

const ruy: Lesson = {
  ...base,
  id: "c4-02-ruy-lopez",
  title: "Ruy Lopez",
  description: "The Spanish Opening: long-term pressure on Black's center.",
  objective: "Play the main line of the Ruy Lopez.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "The Spanish Opening",
      body: [
        "The Ruy Lopez starts 1.e4 e5 2.Nf3 Nc6 3.Bb5. The bishop attacks the knight that defends e5, building slow but lasting pressure.",
        "It's been a top-level favourite for centuries.",
      ],
      examples: [{ label: "Moves", text: "1.e4 e5 2.Nf3 Nc6 3.Bb5" }],
      board: { fen: "r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3", mode: "game", highlights: [{ squares: ["b5"], tone: "focus" }, { squares: ["c6"], tone: "capture" }, { squares: ["e5"], tone: "path" }] },
    },
    {
      type: "move",
      id: "line",
      title: "Play the main line",
      body: ["You're White. After 3.Bb5 a6, the bishop usually retreats to a4 and White castles."],
      prompt: "Start with e2 to e4.",
      board: { fen: START_FEN, mode: "game" },
      solutions: [{ from: "e2", to: "e4" }],
      then: [
        { reply: { from: "e7", to: "e5" }, solutions: [{ from: "g1", to: "f3" }], prompt: "Develop the king's knight." },
        { reply: { from: "b8", to: "c6" }, solutions: [{ from: "f1", to: "b5" }], prompt: "Pin pressure: bishop to b5." },
        { reply: { from: "a7", to: "a6" }, solutions: [{ from: "b5", to: "a4" }], prompt: "Black asks the bishop. Retreat it to a4, keeping the pressure." },
        { reply: { from: "g8", to: "f6" }, solutions: [{ from: "e1", to: "g1" }], prompt: "Castle kingside." },
      ],
      showLegalMoves: true,
      hints: ["The line is e4, Nf3, Bb5, Ba4, castle."],
      legalButWrong: "That's legal, but it leaves the main line. Follow the prompt.",
      feedback: { correct: "That's the Ruy Lopez main line. Well played!", incorrect: "Follow the Ruy Lopez moves." },
    },
    {
      type: "quiz",
      id: "why",
      title: "Why Bb5?",
      body: ["Think about what the knight on c6 does."],
      question: "Why does the bishop go to b5?",
      options: [
        { id: "defender", label: "It attacks the knight that defends e5" },
        { id: "check", label: "It gives check" },
        { id: "trap", label: "It traps the queen" },
      ],
      correctOptionId: "defender",
      hints: ["What does the knight on c6 protect?"],
      feedback: { correct: "Exactly. Pressure on the defender means pressure on e5.", incorrect: "It isn't check. The bishop pressures the knight that guards e5." },
    },
    {
      type: "complete",
      id: "done",
      title: "Ruy Lopez",
      body: ["You've played the Spanish main line."],
      recap: ["1.e4 e5 2.Nf3 Nc6 3.Bb5.", "Pressure on the c6 knight, which guards e5.", "After 3...a6, retreat to a4 and castle."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 4.3 — Queen's Gambit                                                */
/* ------------------------------------------------------------------ */

const qg: Lesson = {
  ...base,
  id: "c4-03-queens-gambit",
  title: "Queen's Gambit",
  description: "Offer a wing pawn to win the center.",
  objective: "Play the Queen's Gambit Declined.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "A pawn for the center",
      body: [
        "After 1.d4 d5 2.c4, White offers the c-pawn. If Black takes it, White gets a big center with e4. It's not a real sacrifice: White can usually win the pawn back.",
        "Most often Black declines with 2...e6, keeping a solid center.",
      ],
      examples: [{ label: "Moves", text: "1.d4 d5 2.c4" }],
      board: { fen: "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2", mode: "game", highlights: [{ squares: ["c4"], tone: "focus" }, { squares: ["d5"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "line",
      title: "Play the Queen's Gambit",
      body: ["You're White."],
      prompt: "Start with the queen's pawn: d2 to d4.",
      board: { fen: START_FEN, mode: "game" },
      solutions: [{ from: "d2", to: "d4" }],
      then: [
        { reply: { from: "d7", to: "d5" }, solutions: [{ from: "c2", to: "c4" }], prompt: "Offer the gambit: c2 to c4." },
        { reply: { from: "e7", to: "e6" }, solutions: [{ from: "b1", to: "c3" }], prompt: "Black declines. Develop the queen's knight." },
        { reply: { from: "g8", to: "f6" }, solutions: [{ from: "c1", to: "g5" }], prompt: "Pin the f6 knight: bishop to g5." },
      ],
      showLegalMoves: true,
      hints: ["The line is d4, c4, Nc3, Bg5."],
      legalButWrong: "That's legal, but it leaves the Queen's Gambit line. Follow the prompt.",
      feedback: { correct: "That's the classical Queen's Gambit Declined!", incorrect: "Follow the Queen's Gambit moves." },
    },
    {
      type: "quiz",
      id: "real-sac",
      title: "Is it a real sacrifice?",
      body: ["Think about what happens if Black takes on c4."],
      question: "Why is the Queen's Gambit not a true pawn sacrifice?",
      options: [
        { id: "back", label: "White can usually win the pawn back" },
        { id: "illegal", label: "Black isn't allowed to take it" },
        { id: "worthless", label: "Pawns have no value" },
      ],
      correctOptionId: "back",
      hints: ["Moves like e3 and Bxc4 often regain the pawn."],
      feedback: { correct: "Correct. White usually regains it while building a strong center.", incorrect: "Black may take it, but White usually wins the pawn back." },
    },
    {
      type: "complete",
      id: "done",
      title: "Queen's Gambit",
      body: ["You can open with the queen's pawn."],
      recap: ["1.d4 d5 2.c4 offers a pawn for central control.", "2...e6 declines it solidly.", "Typical plan: Nc3, Bg5 and quick development."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 4.4 — London System                                                 */
/* ------------------------------------------------------------------ */

const london: Lesson = {
  ...base,
  id: "c4-04-london",
  title: "London System",
  description: "A solid setup you can play against almost anything.",
  objective: "Build the London System setup.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "A system, not a line",
      body: [
        "The London System is a set-up: pawns on d4, e3 and c3, the bishop on f4 and a knight on f3. You can aim for it against most Black replies.",
        "The key detail: develop the dark-squared bishop to f4 before playing e3, or it gets locked in.",
      ],
      board: { fen: "rnbqkb1r/pp3ppp/4pn2/2pp4/3P1B2/2P1PN2/PP3PPP/RN1QKB1R b KQkq - 0 5", mode: "game", highlights: [{ squares: ["d4", "e3", "c3", "f4", "f3"], tone: "focus" }] },
    },
    {
      type: "move",
      id: "line",
      title: "Build the London",
      body: ["You're White."],
      prompt: "Start with d2 to d4.",
      board: { fen: START_FEN, mode: "game" },
      solutions: [{ from: "d2", to: "d4" }],
      then: [
        { reply: { from: "d7", to: "d5" }, solutions: [{ from: "c1", to: "f4" }], prompt: "Bishop out first: c1 to f4." },
        { reply: { from: "g8", to: "f6" }, solutions: [{ from: "e2", to: "e3" }], prompt: "Now support the center: e2 to e3." },
        { reply: { from: "e7", to: "e6" }, solutions: [{ from: "g1", to: "f3" }], prompt: "Develop the knight to f3." },
        { reply: { from: "c7", to: "c5" }, solutions: [{ from: "c2", to: "c3" }], prompt: "Black hits d4. Support it with c3." },
      ],
      showLegalMoves: true,
      hints: ["d4, Bf4, e3, Nf3, c3."],
      legalButWrong: "That's legal, but it isn't part of the London setup. Follow the prompt.",
      feedback: { correct: "Your London System is complete: a rock-solid center.", incorrect: "Follow the London setup." },
    },
    {
      type: "quiz",
      id: "order",
      title: "Move order",
      body: ["One detail matters a lot in the London."],
      question: "Why does the bishop go to f4 before e3?",
      options: [
        { id: "locked", label: "After e3, the pawn would block the bishop in" },
        { id: "rule", label: "It's a rule of the opening" },
        { id: "queen", label: "To protect the queen" },
      ],
      correctOptionId: "locked",
      hints: ["Look at the diagonal from c1 to f4."],
      feedback: { correct: "Right. e3 would close the bishop's diagonal.", incorrect: "It's about the diagonal: e3 would lock the c1 bishop behind its own pawn." },
    },
    {
      type: "complete",
      id: "done",
      title: "London System",
      body: ["You have a reliable setup for every game with 1.d4."],
      recap: ["Pawns d4, e3, c3; bishop f4; knight f3.", "Bishop out before e3.", "Solid and easy to learn."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 4.5 — Sicilian Defense                                              */
/* ------------------------------------------------------------------ */

const sicilian: Lesson = {
  ...base,
  id: "c4-05-sicilian",
  title: "Sicilian Defense",
  description: "Black's fighting answer to 1.e4.",
  objective: "Play the Open Sicilian as Black, up to the Najdorf.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Fighting for d4",
      body: [
        "Against 1.e4, Black plays 1...c5. Instead of copying White, Black fights for the d4 square from the side.",
        "The positions are unbalanced, which gives Black real winning chances. It's the most popular reply to 1.e4.",
      ],
      board: { fen: "rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2", mode: "game", orientation: "black", highlights: [{ squares: ["c5"], tone: "focus" }, { squares: ["d4"], tone: "target" }] },
    },
    {
      type: "move",
      id: "line",
      title: "Play the Sicilian",
      body: ["You're Black. White has opened with 1.e4."],
      prompt: "Answer with c7 to c5.",
      board: { fen: AFTER_E4, mode: "game", orientation: "black" },
      solutions: [{ from: "c7", to: "c5" }],
      then: [
        { reply: { from: "g1", to: "f3" }, solutions: [{ from: "d7", to: "d6" }], prompt: "Play d7 to d6, controlling e5." },
        { reply: { from: "d2", to: "d4" }, solutions: [{ from: "c5", to: "d4" }], prompt: "White opens the center. Capture on d4." },
        { reply: { from: "f3", to: "d4" }, solutions: [{ from: "g8", to: "f6" }], prompt: "Develop with tempo: knight to f6 attacks e4." },
        { reply: { from: "b1", to: "c3" }, solutions: [{ from: "a7", to: "a6" }], prompt: "Play a6, the famous Najdorf move." },
      ],
      showLegalMoves: true,
      hints: ["c5, d6, cxd4, Nf6, a6."],
      legalButWrong: "That's legal, but it leaves the main line. Follow the prompt.",
      feedback: { correct: "That's the Najdorf Sicilian, a favourite of world champions.", incorrect: "Follow the Sicilian moves." },
    },
    {
      type: "quiz",
      id: "trade",
      title: "The pawn trade",
      body: ["After 3.d4 cxd4 4.Nxd4, Black traded a c-pawn for White's d-pawn."],
      question: "What does Black gain from trading the c-pawn for White's d-pawn?",
      options: [
        { id: "center", label: "An extra center pawn and a half-open c-file" },
        { id: "material", label: "A pawn" },
        { id: "nothing", label: "Nothing" },
      ],
      correctOptionId: "center",
      hints: ["Count central pawns: Black still has d- and e-pawns."],
      feedback: { correct: "Exactly. Two center pawns against one, plus the c-file for the rooks.", incorrect: "Material is equal. Black's gain is structural: more central pawns and the open c-file." },
    },
    {
      type: "complete",
      id: "done",
      title: "Sicilian Defense",
      body: ["You have a sharp answer to 1.e4."],
      recap: ["1.e4 c5 fights for d4 from the side.", "The Open Sicilian: 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3.", "5...a6 is the Najdorf."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 4.6 — French Defense                                                */
/* ------------------------------------------------------------------ */

const french: Lesson = {
  ...base,
  id: "c4-06-french",
  title: "French Defense",
  description: "A solid defence that challenges White's center with ...d5.",
  objective: "Play the French Defense as Black.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Prepare, then strike",
      body: [
        "The French starts 1.e4 e6. Black prepares ...d5, attacking e4 with a pawn that's already supported.",
        "Its main drawback: the light-squared bishop on c8 can get stuck behind the e6 pawn.",
      ],
      board: { fen: "rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3", mode: "game", orientation: "black", highlights: [{ squares: ["e6", "d5"], tone: "focus" }, { squares: ["c8"], tone: "blocked" }] },
    },
    {
      type: "move",
      id: "line",
      title: "Play the French",
      body: ["You're Black."],
      prompt: "Answer 1.e4 with e7 to e6.",
      board: { fen: AFTER_E4, mode: "game", orientation: "black" },
      solutions: [{ from: "e7", to: "e6" }],
      then: [
        { reply: { from: "d2", to: "d4" }, solutions: [{ from: "d7", to: "d5" }], prompt: "Strike at the center: d7 to d5." },
        { reply: { from: "e4", to: "e5" }, solutions: [{ from: "c7", to: "c5" }], prompt: "White advances. Attack the base of the chain with c5." },
      ],
      showLegalMoves: true,
      hints: ["e6, d5, then c5 against the advance."],
      legalButWrong: "That's legal, but it isn't the French plan. Follow the prompt.",
      feedback: { correct: "That's the Advance French with Black's key ...c5 break.", incorrect: "Follow the French moves." },
    },
    {
      type: "quiz",
      id: "bishop",
      title: "The problem piece",
      body: ["Look at Black's pawns on e6 and d5."],
      board: { fen: "rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3", mode: "game", orientation: "black" },
      question: "Which Black piece is often a problem in the French?",
      options: [
        { id: "c8", label: "The light-squared bishop on c8" },
        { id: "queen", label: "The queen" },
        { id: "g8", label: "The knight on g8" },
      ],
      correctOptionId: "c8",
      hints: ["Which bishop's diagonal is blocked by e6?"],
      feedback: { correct: "Right. Black often plays ...b6 and ...Ba6 or trades it off.", incorrect: "Look at c8: the e6 pawn blocks its diagonal." },
    },
    {
      type: "complete",
      id: "done",
      title: "French Defense",
      body: ["You have a solid answer to 1.e4."],
      recap: ["1.e4 e6 2.d4 d5 challenges the center.", "Against e5, strike with ...c5.", "Watch out for the c8 bishop."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 4.7 — Common Opening Traps                                          */
/* ------------------------------------------------------------------ */

const LEGAL_START = "rn1qkbnr/ppp2p1p/3p2p1/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5";

const traps: Lesson = {
  ...base,
  id: "c4-07-opening-traps",
  title: "Common Opening Traps",
  description: "Legal's Mate: a queen sacrifice that punishes a careless pin.",
  objective: "Spot and play a classic opening trap.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Legal's Mate",
      body: [
        "Black's bishop on g4 pins your knight to your queen. Black assumes the knight can't move.",
        "But it's only a relative pin. If the knight moves, Black can take your queen, and then walk into checkmate.",
      ],
      board: { fen: LEGAL_START, mode: "game", highlights: [{ squares: ["g4"], tone: "focus" }, { squares: ["f3"], tone: "blocked" }, { squares: ["d1"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "line",
      title: "Spring the trap",
      body: ["Ignore the pin and capture the e5 pawn. If Black grabs your queen, you have mate."],
      prompt: "Capture on e5 with the knight.",
      board: { fen: LEGAL_START, mode: "game" },
      solutions: [{ from: "f3", to: "e5" }],
      then: [
        { reply: { from: "g4", to: "d1" }, solutions: [{ from: "c4", to: "f7" }], prompt: "Black took the queen! Check with the bishop on f7." },
        { reply: { from: "e8", to: "e7" }, solutions: { goal: "checkmate" }, prompt: "The king has one square. Deliver checkmate with a knight." },
      ],
      showLegalMoves: true,
      hints: ["After Bxf7+ Ke7, the knight from c3 can jump to d5."],
      legalButWrong: "That's legal, but it misses the trap. Take on e5 with the pinned knight.",
      feedback: { correct: "Legal's Mate! Three minor pieces checkmated the king after Black grabbed your queen.", incorrect: "Follow the trap." },
    },
    {
      type: "quiz",
      id: "lesson",
      title: "The real lesson",
      body: ["What should Black have learned?"],
      question: "What was Black's mistake?",
      options: [
        { id: "greed", label: "Grabbing the queen without checking White's forcing replies" },
        { id: "pin", label: "Pinning the knight at all" },
        { id: "castle", label: "Not castling on move 1" },
      ],
      correctOptionId: "greed",
      hints: ["Before taking material, look at your opponent's checks."],
      feedback: { correct: "Exactly. Always check your opponent's forcing moves before you grab.", incorrect: "Pinning was fine. Taking the queen without seeing Bxf7+ was the problem." },
    },
    {
      type: "complete",
      id: "done",
      title: "Trap set",
      body: ["You know your first opening trap, and how not to fall into it."],
      recap: ["A relative pin can be broken.", "Before grabbing material, check every forcing reply.", "Bishop and knights can mate together."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 4.8 — Opening Mistakes                                              */
/* ------------------------------------------------------------------ */

const FOOL = "rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2";
const EARLY_QUEEN = "rnbqkbnr/pppp1ppp/8/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 1 2";

const mistakes: Lesson = {
  ...base,
  id: "c4-08-opening-mistakes",
  title: "Opening Mistakes",
  description: "Weakening the king and rushing the queen out.",
  objective: "Punish weakened kings and early queen attacks.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "fools-mate",
      title: "Fool's Mate",
      body: [
        "The fastest checkmate in chess takes just two White mistakes: 1.f3 and 2.g4 open the diagonal from h4 to the king.",
        "Lesson: in the opening, leave the pawns in front of your king alone.",
      ],
      board: { fen: FOOL, mode: "game", orientation: "black", highlights: [{ squares: ["f3", "g4"], tone: "blocked" }, { squares: ["e1"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "punish",
      title: "Punish it",
      body: ["You're Black. White has weakened the king's diagonal."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: FOOL, mode: "game", orientation: "black" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Your queen can reach h4."],
      feedback: { correct: "Fool's Mate in two moves!", incorrect: "Find the checkmate." },
    },
    {
      type: "move",
      id: "early-queen",
      title: "Early queen attacks",
      body: ["You're Black. White's queen has come out early and attacks your e5 pawn."],
      prompt: "Defend e5 while developing a piece.",
      board: { fen: EARLY_QUEEN, mode: "game", orientation: "black" },
      solutions: [{ from: "b8", to: "c6" }],
      then: [{ reply: { from: "f1", to: "c4" }, solutions: { goal: "stop-mate" }, prompt: "White threatens Qxf7 mate. Stop the threat." }],
      showLegalMoves: true,
      hints: ["Knight to c6 defends e5 and develops. Then g6, Qe7 or Qf6 deals with the mate threat."],
      legalButWrong: "That's legal, but it doesn't defend e5 while developing. Try the queen's knight.",
      feedback: { correct: "Well defended! Soon you can gain time by attacking the queen.", incorrect: "Defend and develop." },
    },
    {
      type: "quiz",
      id: "summary",
      title: "Avoid these",
      body: ["Pick the habit that wastes the most time."],
      question: "Which is an opening mistake?",
      options: [
        { id: "same-piece", label: "Moving the same piece many times" },
        { id: "castle", label: "Castling early" },
        { id: "center", label: "Placing a pawn in the center" },
      ],
      correctOptionId: "same-piece",
      hints: ["The other two are opening principles."],
      feedback: { correct: "Right. Every extra move with one piece leaves others undeveloped.", incorrect: "That's actually a good opening habit." },
    },
    {
      type: "complete",
      id: "done",
      title: "Mistake-proof",
      body: ["You can spot and punish typical opening mistakes."],
      recap: ["Don't weaken the pawns in front of your king.", "Meet early queen attacks by defending and developing.", "Gain time by attacking an exposed queen."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 4.9 — Pawn Structures                                               */
/* ------------------------------------------------------------------ */

const ISOLATED = "8/8/8/8/3P4/8/PP3PPP/8 w - - 0 1";
const DOUBLED = "8/8/8/8/8/2P5/PPP2PPP/8 w - - 0 1";
const PASSED = "8/pp3ppp/8/3P4/8/8/PP4PP/8 w - - 0 1";

const structures: Lesson = {
  ...base,
  id: "c4-09-pawn-structures",
  title: "Pawn Structures",
  description: "Isolated, doubled and passed pawns.",
  objective: "Recognise the most important pawn features.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Pawns shape the game",
      body: [
        "Pawns can't move backwards, so the structure you choose in the opening stays for a long time.",
        "These diagrams show pawns only, so you can focus on the structure.",
      ],
      board: { fen: ISOLATED, mode: "display" },
    },
    {
      type: "select-square",
      id: "isolated",
      title: "Isolated pawn",
      body: ["An isolated pawn has no friendly pawns on the files next to it, so no pawn can ever defend it."],
      prompt: "Click the isolated pawn.",
      board: { fen: ISOLATED, mode: "display" },
      answers: ["d4"],
      hints: ["Look for a pawn with empty files on both sides."],
      feedback: { correct: "Yes: the d4 pawn has no pawns on the c- or e-file.", incorrect: "{square} isn't the isolated pawn. Look for a pawn with no friendly pawns on the files beside it." },
    },
    {
      type: "select-square",
      id: "doubled",
      title: "Doubled pawns",
      body: ["Doubled pawns are two pawns of the same colour on the same file. They can't protect each other."],
      prompt: "Click one of the doubled pawns.",
      board: { fen: DOUBLED, mode: "display" },
      answers: ["c2", "c3"],
      hints: ["Find a file with two white pawns."],
      feedback: { correct: "Right: c2 and c3 are doubled.", incorrect: "{square} isn't part of a doubled pair." },
    },
    {
      type: "select-square",
      id: "passed",
      title: "Passed pawn",
      body: ["A passed pawn has no enemy pawns in front of it on its own file or the files next to it. Nothing can stop it but pieces, so it may run to promotion."],
      prompt: "Click White's passed pawn.",
      board: { fen: PASSED, mode: "display" },
      answers: ["d5"],
      hints: ["Which white pawn has no black pawns ahead on its file or the neighbouring files?"],
      feedback: { correct: "Yes! No black pawn on the c-, d- or e-file can stop d5.", incorrect: "{square} isn't a passed pawn. Find the white pawn with no black pawns ahead of it on its own or neighbouring files." },
    },
    {
      type: "complete",
      id: "done",
      title: "Structure spotter",
      body: ["You can read a pawn structure."],
      recap: ["Isolated pawns can't be defended by pawns.", "Doubled pawns can't protect each other.", "Passed pawns are valuable: push them!"],
    },
  ],
};

export const CATEGORY_4_LESSONS: Lesson[] = [italian, ruy, qg, london, sicilian, french, traps, mistakes, structures, ...CATEGORY_4_PART_2];
