import type { Lesson, QuizStep } from "@/types/lesson";
import { START_FEN } from "@/lib/chess/rules";

const CATEGORY_ID = "openings";
const base = { categoryId: CATEGORY_ID, difficulty: "Improving Player" as const, xpReward: 10 };

const AFTER_E4 = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";
const AFTER_D4 = "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1";
const SCANDI = "rnb1kbnr/ppp1pppp/8/3q4/8/8/PPPP1PPP/RNBQKBNR w KQkq - 0 3";
const ITALIAN = "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3";
const RUY = "r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3";
const QG = "rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2";
const SICILIAN = "rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2";
const FRENCH = "rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3";
const CARO = "rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3";
const QGA = "rnbqkbnr/ppp1pppp/8/8/2pP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3";

/* ------------------------------------------------------------------ */
/* 4.10 — Development and Tempo                                        */
/* ------------------------------------------------------------------ */

const tempo: Lesson = {
  ...base,
  id: "c4-10-development-tempo",
  title: "Piece Development and Tempo",
  description: "Develop while attacking, so your opponent wastes moves.",
  objective: "Gain time by developing with threats.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "What is a tempo?",
      body: [
        "A tempo is one move's worth of time. If you develop a piece and attack something at the same time, your opponent must spend a move responding: you gain a tempo.",
        "In the Scandinavian Defence, Black's queen comes out early on d5. White can develop with tempo by attacking it.",
      ],
      board: { fen: SCANDI, mode: "game", highlights: [{ squares: ["d5"], tone: "capture" }, { squares: ["c3"], tone: "target" }] },
    },
    {
      type: "move",
      id: "line",
      title: "Develop with tempo",
      body: ["You're White."],
      prompt: "Start with e2 to e4.",
      board: { fen: START_FEN, mode: "game" },
      solutions: [{ from: "e2", to: "e4" }],
      then: [
        { reply: { from: "d7", to: "d5" }, solutions: [{ from: "e4", to: "d5" }], prompt: "Black attacks e4. Capture on d5." },
        { reply: { from: "d8", to: "d5" }, solutions: [{ from: "b1", to: "c3" }], prompt: "The queen recaptured. Develop a knight that attacks her." },
        { reply: { from: "d5", to: "a5" }, solutions: [{ from: "d2", to: "d4" }], prompt: "The queen had to move. Take the center with d4." },
        { reply: { from: "g8", to: "f6" }, solutions: [{ from: "g1", to: "f3" }], prompt: "Develop the other knight." },
      ],
      showLegalMoves: true,
      hints: ["e4, exd5, Nc3 (attacking the queen), d4, Nf3."],
      legalButWrong: "That's legal, but it doesn't follow the plan. Follow the prompt.",
      feedback: { correct: "You developed three pieces while Black's queen wandered: a lead in development.", incorrect: "Follow the prompt." },
    },
    {
      type: "quiz",
      id: "why",
      title: "What did you gain?",
      body: ["Count the moves each side spent on development."],
      question: "Why was Nc3 especially good?",
      options: [
        { id: "tempo", label: "It developed a piece and forced the queen to move again" },
        { id: "capture", label: "It captured a pawn" },
        { id: "check", label: "It gave check" },
      ],
      correctOptionId: "tempo",
      hints: ["The queen had to spend another move."],
      feedback: { correct: "Exactly: development with tempo.", incorrect: "It didn't capture or check. It developed and forced Black's queen to waste time." },
    },
    {
      type: "complete",
      id: "done",
      title: "Tempo",
      body: ["You can turn your opponent's early queen moves into your development lead."],
      recap: ["A tempo is one move of time.", "Develop with threats to gain tempi.", "Early queen moves often lose time."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 4.11 — Caro-Kann Defense                                            */
/* ------------------------------------------------------------------ */

const caro: Lesson = {
  ...base,
  id: "c4-11-caro-kann",
  title: "Caro-Kann Defense",
  description: "A rock-solid answer to 1.e4 with a free light-squared bishop.",
  objective: "Play the Caro-Kann main line as Black.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Solid and sound",
      body: [
        "The Caro-Kann starts 1.e4 c6, preparing ...d5 just like the French.",
        "The difference: Black's e-pawn stays home, so the light-squared bishop can come out to f5 before ...e6. That fixes the French's problem piece.",
      ],
      board: { fen: CARO, mode: "game", orientation: "black", highlights: [{ squares: ["c6", "d5"], tone: "focus" }, { squares: ["c8"], tone: "path" }] },
    },
    {
      type: "move",
      id: "line",
      title: "Play the Caro-Kann",
      body: ["You're Black. White opened with 1.e4."],
      prompt: "Answer with c7 to c6.",
      board: { fen: AFTER_E4, mode: "game", orientation: "black" },
      solutions: [{ from: "c7", to: "c6" }],
      then: [
        { reply: { from: "d2", to: "d4" }, solutions: [{ from: "d7", to: "d5" }], prompt: "Challenge the center: d7 to d5." },
        { reply: { from: "b1", to: "c3" }, solutions: [{ from: "d5", to: "e4" }], prompt: "Capture on e4." },
        { reply: { from: "c3", to: "e4" }, solutions: [{ from: "c8", to: "f5" }], prompt: "Develop the light-squared bishop with tempo: f5 attacks the knight." },
      ],
      showLegalMoves: true,
      hints: ["c6, d5, dxe4, Bf5."],
      legalButWrong: "That's legal, but it leaves the Caro-Kann main line. Follow the prompt.",
      feedback: { correct: "The Classical Caro-Kann: solid, with your bishop outside the pawn chain.", incorrect: "Follow the Caro-Kann moves." },
    },
    {
      type: "complete",
      id: "done",
      title: "Caro-Kann",
      body: ["You have a reliable second defence against 1.e4."],
      recap: ["1.e4 c6 2.d4 d5.", "After 3.Nc3 dxe4 4.Nxe4, play 4...Bf5.", "The light-squared bishop gets out before ...e6."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 4.12 — King's Indian Setup                                          */
/* ------------------------------------------------------------------ */

const kid: Lesson = {
  ...base,
  id: "c4-12-kings-indian",
  title: "King's Indian Setup",
  description: "Let White build a center, then attack it.",
  objective: "Build the King's Indian setup as Black.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Control the center from a distance",
      body: [
        "The King's Indian is a hypermodern setup: Black doesn't occupy the center at first. Instead, the bishop on g7 aims at it, and Black strikes later with ...e5 or ...c5.",
        "The setup: Nf6, g6, Bg7, d6 and castling.",
      ],
      board: { fen: "rnbq1rk1/ppp1ppbp/3p1np1/8/2PPP3/2N2N2/PP3PPP/R1BQKB1R w KQ - 2 6", mode: "game", orientation: "black", highlights: [{ squares: ["g7"], tone: "focus" }, { squares: ["d4", "e5"], tone: "path" }] },
    },
    {
      type: "move",
      id: "line",
      title: "Build the setup",
      body: ["You're Black. White opened with 1.d4."],
      prompt: "Start with knight to f6.",
      board: { fen: AFTER_D4, mode: "game", orientation: "black" },
      solutions: [{ from: "g8", to: "f6" }],
      then: [
        { reply: { from: "c2", to: "c4" }, solutions: [{ from: "g7", to: "g6" }], prompt: "Prepare the fianchetto: g7 to g6." },
        { reply: { from: "b1", to: "c3" }, solutions: [{ from: "f8", to: "g7" }], prompt: "Bishop to g7, aiming at the center." },
        { reply: { from: "e2", to: "e4" }, solutions: [{ from: "d7", to: "d6" }], prompt: "Play d6 to keep e5 under control." },
        { reply: { from: "g1", to: "f3" }, solutions: [{ from: "e8", to: "g8" }], prompt: "Castle kingside." },
      ],
      showLegalMoves: true,
      hints: ["Nf6, g6, Bg7, d6, castle."],
      legalButWrong: "That's legal, but it isn't part of the King's Indian setup. Follow the prompt.",
      feedback: { correct: "Your King's Indian is ready. Next, Black usually strikes with ...e5.", incorrect: "Follow the setup." },
    },
    {
      type: "complete",
      id: "done",
      title: "King's Indian",
      body: ["You have a fighting setup against 1.d4."],
      recap: ["Nf6, g6, Bg7, d6, O-O.", "Let White take the center, then attack it.", "The g7 bishop is the key piece."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 4.13 — Gambits                                                      */
/* ------------------------------------------------------------------ */

const gambits: Lesson = {
  ...base,
  id: "c4-13-gambits",
  title: "Gambits",
  description: "Give a pawn early for development and attack.",
  objective: "Play the King's Gambit and handle the Queen's Gambit Accepted.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Pawns for time",
      body: [
        "A gambit offers material, usually a pawn, in the opening. In return the gambiteer hopes for faster development, open lines or a strong center.",
        "The King's Gambit, 1.e4 e5 2.f4, is the most romantic of them all.",
      ],
      board: { fen: "rnbqkbnr/pppp1ppp/8/4p3/4PP2/8/PPPP2PP/RNBQKBNR b KQkq - 0 2", mode: "game", highlights: [{ squares: ["f4"], tone: "focus" }, { squares: ["e5"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "kings-gambit",
      title: "Play the King's Gambit",
      body: ["You're White."],
      prompt: "Start with e2 to e4.",
      board: { fen: START_FEN, mode: "game" },
      solutions: [{ from: "e2", to: "e4" }],
      then: [
        { reply: { from: "e7", to: "e5" }, solutions: [{ from: "f2", to: "f4" }], prompt: "Offer the gambit: f2 to f4." },
        { reply: { from: "e5", to: "f4" }, solutions: [{ from: "g1", to: "f3" }], prompt: "Black accepted. Develop the knight, which also stops ...Qh4+." },
      ],
      showLegalMoves: true,
      hints: ["e4, f4, Nf3."],
      legalButWrong: "That's legal, but it isn't the King's Gambit. Follow the prompt.",
      feedback: { correct: "King's Gambit Accepted: you're a pawn down but ready to develop fast.", incorrect: "Follow the gambit." },
    },
    {
      type: "move",
      id: "qga",
      title: "Win the pawn back",
      body: ["In the Queen's Gambit, Black took on c4. White usually regains the pawn with the f1 bishop."],
      prompt: "Open the diagonal for your f1 bishop so it can recapture on c4.",
      board: { fen: QGA, mode: "game" },
      solutions: [
        { from: "e2", to: "e3" },
        { from: "e2", to: "e4" },
      ],
      showLegalMoves: true,
      hints: ["Move the e-pawn so the bishop can reach c4."],
      legalButWrong: "That's legal, but the f1 bishop still can't reach c4. Move the e-pawn.",
      feedback: { correct: "Now Bxc4 is coming: the pawn will be won back.", incorrect: "Open the bishop's diagonal." },
    },
    {
      type: "quiz",
      id: "accept",
      title: "Accept or decline?",
      body: ["Gambits create sharp positions."],
      question: "What's the most important thing when facing a gambit?",
      options: [
        { id: "develop", label: "Keep developing and don't fall behind" },
        { id: "keep", label: "Hold on to the extra pawn at all costs" },
        { id: "queen", label: "Bring the queen out to defend it" },
      ],
      correctOptionId: "develop",
      hints: ["The gambiteer is betting on development."],
      feedback: { correct: "Right. Development matters more than one extra pawn.", incorrect: "Clinging to the pawn usually costs time, which is exactly what the gambit player wants." },
    },
    {
      type: "complete",
      id: "done",
      title: "Gambits",
      body: ["You understand the trade of material for time."],
      recap: ["A gambit gives material for development or attack.", "King's Gambit: 1.e4 e5 2.f4.", "Against gambits, keep developing."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 4.14 — Building a Repertoire                                        */
/* ------------------------------------------------------------------ */

const repertoire: Lesson = {
  ...base,
  id: "c4-14-repertoire",
  title: "Building a Repertoire",
  description: "Pick openings you'll play again and again.",
  objective: "Choose replies to 1.e4 and 1.d4 from the openings you know.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Your opening toolkit",
      body: [
        "A repertoire is your personal set of openings: one plan with White and a reply to each of White's main first moves with Black.",
        "Pick openings whose ideas you understand, and stick with them so your experience builds up.",
      ],
      examples: [
        { label: "Against 1.e4", text: "1...e5, Sicilian, French or Caro-Kann" },
        { label: "Against 1.d4", text: "1...d5 or King's Indian (1...Nf6)" },
      ],
      board: { fen: START_FEN, mode: "game" },
    },
    {
      type: "move",
      id: "vs-e4",
      title: "Your reply to 1.e4",
      body: ["You're Black. Choose one of the defences you've studied."],
      prompt: "Answer 1.e4 with e5, c5, e6 or c6.",
      board: { fen: AFTER_E4, mode: "game", orientation: "black" },
      solutions: [
        { from: "e7", to: "e5" },
        { from: "c7", to: "c5" },
        { from: "e7", to: "e6" },
        { from: "c7", to: "c6" },
      ],
      showLegalMoves: true,
      hints: ["1...e5 (open game), 1...c5 (Sicilian), 1...e6 (French), 1...c6 (Caro-Kann)."],
      legalButWrong: "That's legal, but pick one of the defences from this course: e5, c5, e6 or c6.",
      feedback: { correct: "Good choice. Now keep playing it so you get to know its ideas.", incorrect: "Pick one of the four." },
    },
    {
      type: "move",
      id: "vs-d4",
      title: "Your reply to 1.d4",
      body: ["Now White opens with the queen's pawn."],
      prompt: "Answer 1.d4 with d5 or Nf6.",
      board: { fen: AFTER_D4, mode: "game", orientation: "black" },
      solutions: [
        { from: "d7", to: "d5" },
        { from: "g8", to: "f6" },
      ],
      showLegalMoves: true,
      hints: ["1...d5 (classical) or 1...Nf6 (King's Indian and more)."],
      legalButWrong: "That's legal, but choose 1...d5 or 1...Nf6.",
      feedback: { correct: "Your repertoire is taking shape.", incorrect: "Choose d5 or Nf6." },
    },
    {
      type: "quiz",
      id: "principle",
      title: "Choosing openings",
      body: ["Many beginners keep switching openings."],
      question: "What's the best way to choose an opening repertoire?",
      options: [
        { id: "understand", label: "Choose openings whose ideas you understand, and keep playing them" },
        { id: "memorise", label: "Memorise as many moves as possible" },
        { id: "switch", label: "Switch openings every game" },
      ],
      correctOptionId: "understand",
      hints: ["Understanding beats memory."],
      feedback: { correct: "Exactly. Ideas carry you when your memory runs out.", incorrect: "Memorised moves run out quickly, and switching prevents learning. Understanding wins." },
    },
    {
      type: "complete",
      id: "done",
      title: "Repertoire ready",
      body: ["You have openings for every game."],
      recap: ["Pick one plan with White.", "Prepare replies to 1.e4 and 1.d4.", "Understand ideas, not just moves."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 4.15 — Openings Review                                              */
/* ------------------------------------------------------------------ */

function nameQuiz(id: string, fen: string, orientation: "white" | "black", correct: string, options: [string, string][], hint: string): QuizStep {
  return {
    type: "quiz",
    id,
    title: "Name the opening",
    body: ["Look at the pawns and pieces that have moved."],
    board: { fen, mode: "game", orientation },
    question: "Which opening is this?",
    options: options.map(([oid, label]) => ({ id: oid, label })),
    correctOptionId: correct,
    hints: [hint],
    feedback: { correct: "Correct!", incorrect: "Not quite. Look at the key moves again." },
  };
}

const review: Lesson = {
  ...base,
  id: "c4-15-openings-review",
  title: "Openings Review",
  description: "Recognise the openings you've learned at a glance.",
  objective: "Identify six openings from their positions.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "Opening recognition",
      body: ["Each opening has a signature: a pawn on c5, a bishop on b5, a pawn offered on c4. Name each one."],
      board: { fen: ITALIAN, mode: "game" },
    },
    nameQuiz("italian", ITALIAN, "white", "italian", [["italian", "Italian Game"], ["ruy", "Ruy Lopez"], ["qg", "Queen's Gambit"]], "The bishop is on c4, aiming at f7."),
    nameQuiz("ruy", RUY, "white", "ruy", [["italian", "Italian Game"], ["ruy", "Ruy Lopez"], ["french", "French Defense"]], "The bishop on b5 pressures the c6 knight."),
    nameQuiz("qg", QG, "white", "qg", [["london", "London System"], ["qg", "Queen's Gambit"], ["kid", "King's Indian"]], "White offers the c-pawn."),
    nameQuiz("sicilian", SICILIAN, "black", "sicilian", [["sicilian", "Sicilian Defense"], ["caro", "Caro-Kann"], ["french", "French Defense"]], "Black answered 1.e4 with the c-pawn two squares."),
    nameQuiz("french", FRENCH, "black", "french", [["caro", "Caro-Kann"], ["french", "French Defense"], ["sicilian", "Sicilian Defense"]], "Black's e-pawn is on e6."),
    nameQuiz("caro", CARO, "black", "caro", [["caro", "Caro-Kann"], ["french", "French Defense"], ["qg", "Queen's Gambit"]], "Black's c-pawn is on c6, the e-pawn still at home."),
    {
      type: "complete",
      id: "done",
      title: "Opening expert",
      body: ["You can name the main openings on sight."],
      recap: ["Italian and Ruy Lopez: 1.e4 e5 with Bc4 or Bb5.", "Queen's Gambit: 1.d4 d5 2.c4.", "Sicilian, French and Caro-Kann: Black's main answers to 1.e4."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 4.16 — Openings Challenge                                           */
/* ------------------------------------------------------------------ */

const challenge: Lesson = {
  ...base,
  id: "c4-16-openings-challenge",
  title: "Openings Challenge",
  description: "Play openings and punish opening mistakes.",
  objective: "Prove your opening skills in four tasks.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "The Openings Challenge",
      body: ["Two opening lines, one punishment and one defence. Let's go."],
      board: { fen: START_FEN, mode: "game" },
    },
    {
      type: "move",
      id: "ruy",
      title: "1. The Spanish",
      body: ["You're White."],
      prompt: "Play the first three moves of the Ruy Lopez, starting with e4.",
      board: { fen: START_FEN, mode: "game" },
      solutions: [{ from: "e2", to: "e4" }],
      then: [
        { reply: { from: "e7", to: "e5" }, solutions: [{ from: "g1", to: "f3" }], prompt: "Second move." },
        { reply: { from: "b8", to: "c6" }, solutions: [{ from: "f1", to: "b5" }], prompt: "And the Spanish bishop." },
      ],
      showLegalMoves: true,
      hints: ["e4, Nf3, Bb5."],
      legalButWrong: "That's legal, but it isn't the Ruy Lopez.",
      feedback: { correct: "Ruy Lopez!", incorrect: "Play the Ruy Lopez." },
    },
    {
      type: "move",
      id: "najdorf",
      title: "2. The Najdorf",
      body: ["You're Black."],
      prompt: "Answer 1.e4 with the Sicilian.",
      board: { fen: AFTER_E4, mode: "game", orientation: "black" },
      solutions: [{ from: "c7", to: "c5" }],
      then: [
        { reply: { from: "g1", to: "f3" }, solutions: [{ from: "d7", to: "d6" }], prompt: "Next move of the Najdorf line." },
        { reply: { from: "d2", to: "d4" }, solutions: [{ from: "c5", to: "d4" }], prompt: "White opens the center." },
      ],
      showLegalMoves: true,
      hints: ["c5, d6, cxd4."],
      legalButWrong: "That's legal, but it leaves the main line.",
      feedback: { correct: "Open Sicilian reached!", incorrect: "Follow the Sicilian." },
    },
    {
      type: "move",
      id: "scholar",
      title: "3. Punish",
      body: ["Black has ignored the threat to f7."],
      prompt: "Deliver checkmate in one move.",
      board: { fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Queen and bishop both aim at f7."],
      feedback: { correct: "Scholar's Mate punished!", incorrect: "Find the checkmate." },
    },
    {
      type: "move",
      id: "defend",
      title: "4. Defend",
      body: ["You're Black. White's queen and bishop aim at f7."],
      prompt: "Stop the checkmate threat.",
      board: { fen: "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3", mode: "game", orientation: "black" },
      solutions: { goal: "stop-mate" },
      showLegalMoves: true,
      hints: ["g6, Qe7 or Qf6."],
      feedback: { correct: "Defended! Category 4 complete.", incorrect: "Stop the threat." },
    },
    {
      type: "complete",
      id: "done",
      title: "Category 4 complete!",
      body: ["You can open games with confidence as White and Black."],
      recap: ["Play principled openings you understand.", "Punish opening mistakes.", "Watch for early threats against f7 and f2."],
    },
  ],
};

export const CATEGORY_4_PART_2: Lesson[] = [tempo, caro, kid, gambits, repertoire, review, challenge];
