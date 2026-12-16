import type { Lesson } from "@/types/lesson";

const CATEGORY_ID = "tournament";
const base = { categoryId: CATEGORY_ID, difficulty: "Expert+" as const, xpReward: 10 };

const STALEMATE = "k1r5/pp6/8/4Q3/8/7p/5q1P/7K w - - 0 1";
/** After 1.Qb8+ Kxb8: White to move, and White has no legal move. */
const STALEMATE_AFTER = "1kr5/pp6/8/8/8/7p/5q1P/7K w - - 0 2";
const COUNTER = "2r3k1/1q3ppp/8/8/8/7p/3Q1PPP/3R2K1 w - - 0 1";
/** White is a rook up; Black's queen checks from b6. */
const CROSS_CHECK = "2r5/p4pkp/1q4p1/8/8/8/PP1Q2PP/3RR1K1 w - - 0 1";
const BACK_RANK = "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1";

/* ------------------------------------------------------------------ */
/* 9.5 — Defensive Resources: Stalemate Tricks                         */
/* ------------------------------------------------------------------ */

const stalemateTricks: Lesson = {
  ...base,
  id: "c9-05-stalemate-tricks",
  title: "Defensive Resources: Stalemate Tricks",
  description: "Give away your last piece so you have no legal move left.",
  objective: "Save a lost position with a stalemate sacrifice.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "A king with no moves",
      body: [
        "Look at White's king on h1. It can't go to g1 or g2, and the h2-pawn is blocked. White's only mobile piece is the queen.",
        "Black has an extra rook and threatens mate. But if White's queen disappears, White will have no legal move at all. If White isn't in check, that's stalemate: a draw.",
      ],
      board: { fen: STALEMATE, mode: "game", highlights: [{ squares: ["h1"], tone: "focus" }, { squares: ["g1", "g2"], tone: "blocked" }] },
    },
    {
      type: "move",
      id: "sacrifice",
      title: "Throw the queen away",
      body: ["White to move. Black threatens mate on the next move."],
      prompt: "Save the game.",
      board: { fen: STALEMATE, mode: "game" },
      solutions: [{ from: "e5", to: "b8" }],
      showLegalMoves: true,
      hints: ["Give a check that Black must answer by capturing your queen.", "Queen to b8 is check. Black can only take it, with the king or the rook."],
      legalButWrong: "Then Black mates you within two moves. Get rid of your queen with check.",
      feedback: { correct: "Qb8+! Whether Black takes with the king or the rook, White has no legal move: stalemate.", incorrect: "Sacrifice your queen with check." },
    },
    {
      type: "quiz",
      id: "count",
      title: "Count White's moves",
      body: ["Black took the queen: 1.Qb8+ Kxb8. Now it's White's turn."],
      board: { fen: STALEMATE_AFTER, mode: "game", highlights: [{ squares: ["h1"], tone: "focus" }] },
      question: "How many legal moves does White have?",
      options: [
        { id: "zero", label: "None, and White isn't in check: stalemate" },
        { id: "one", label: "One: Kg1" },
        { id: "two", label: "Two: Kg1 and Kg2" },
      ],
      correctOptionId: "zero",
      hints: ["Black's queen covers g1 and g2. The h3-pawn also covers g2."],
      feedback: {
        correct: "Right. No legal moves and no check: the game is drawn.",
        incorrect: "The queen on f2 covers g1 and g2, and the h2-pawn is blocked. White has no legal move, so it's stalemate.",
      },
    },
    {
      type: "quiz",
      id: "recipe",
      title: "The stalemate recipe",
      body: ["Stalemate tricks don't appear by accident. You build them."],
      question: "What do you need for a stalemate trick?",
      options: [
        { id: "recipe", label: "A king with no safe squares, then a way to get rid of your remaining pieces" },
        { id: "material", label: "More material than your opponent" },
        { id: "check", label: "Your king must be in check" },
      ],
      correctOptionId: "recipe",
      hints: ["First the king must be boxed in. Then your other pieces must vanish."],
      feedback: {
        correct: "Exactly. Box in your own king, then sacrifice everything that can still move, ideally with check.",
        incorrect: "If your king is in check, it's not stalemate. You need a boxed-in king and no other legal moves.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Stalemate tricks",
      body: ["You turned a lost position into a draw."],
      recap: [
        "Stalemate: no legal moves, not in check. It's a draw.",
        "When losing, check whether your king is boxed in.",
        "Sacrifice your last mobile piece, ideally with check, so it must be taken.",
        "When winning, always leave the enemy king a legal move.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 9.6 — Defensive Resources: Counterattack                            */
/* ------------------------------------------------------------------ */

const counterattack: Lesson = {
  ...base,
  id: "c9-06-counterattack",
  title: "Defensive Resources: Counterattack",
  description: "Sometimes the best defence is a faster attack.",
  objective: "Answer a mating threat with a quicker mate.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Who is faster?",
      body: [
        "Black threatens Qxg2 checkmate: the pawn on h3 supports the queen.",
        "Before you defend, count. If you can force mate first, your opponent's threat never happens. Checks come first.",
      ],
      board: { fen: COUNTER, mode: "game", highlights: [{ squares: ["g2"], tone: "capture" }, { squares: ["b7", "h3"], tone: "focus" }] },
    },
    {
      type: "quiz",
      id: "weakness",
      title: "Find Black's weakness",
      body: ["Black's king has three pawns in front of it, and they haven't moved."],
      board: { fen: COUNTER, mode: "game", highlights: [{ squares: ["g8"], tone: "focus" }] },
      question: "Where is Black's king weak?",
      options: [
        { id: "back", label: "On the back rank: it has no escape square" },
        { id: "long", label: "On the long diagonal" },
        { id: "nowhere", label: "Nowhere, it's perfectly safe" },
      ],
      correctOptionId: "back",
      hints: ["Can the king step off the eighth rank?"],
      feedback: {
        correct: "Right. The f7, g7 and h7 pawns lock the king on the back rank. Only the rook on c8 guards it.",
        incorrect: "The pawns on f7, g7 and h7 trap the king on the eighth rank. That's a back-rank weakness.",
      },
    },
    {
      type: "move",
      id: "strike",
      title: "Strike first",
      body: ["White to move. Checkmate in two, before Black's threat lands."],
      prompt: "Mate Black before Black mates you.",
      board: { fen: COUNTER, mode: "game" },
      solutions: [{ from: "d2", to: "d8" }],
      then: [{ reply: { from: "c8", to: "d8" }, solutions: { goal: "checkmate" }, prompt: "The rook had to take. Finish it." }],
      showLegalMoves: true,
      hints: ["Sacrifice the queen on d8 with check. The rook must take it.", "Then the rook on d1 recaptures with mate."],
      legalButWrong: "Black's threat is still there. Use checks: you can mate first.",
      feedback: { correct: "Qd8+ Rxd8, Rxd8#. Your attack was one move faster.", incorrect: "Start with a check." },
    },
    {
      type: "quiz",
      id: "rule",
      title: "Defend or attack?",
      body: ["Your opponent threatens mate in one."],
      question: "What should you check before defending?",
      options: [
        { id: "checks", label: "Whether you have checks that force mate or win decisive material first" },
        { id: "nothing", label: "Nothing: always defend immediately" },
        { id: "resign", label: "Whether you should resign" },
      ],
      correctOptionId: "checks",
      hints: ["A check must be answered, even if your opponent threatens mate."],
      feedback: {
        correct: "Yes. Checks force replies. If your checks win, the threat never matters.",
        incorrect: "First look at your own checks. If they force mate, you don't need to defend at all.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Counterattack",
      body: ["You answered a mating threat with a faster mate."],
      recap: [
        "Before defending, look at your own checks.",
        "A forced mate beats any threat.",
        "Count tempi: who mates first?",
        "If your attack isn't faster, then defend.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 9.7 — Practical Decision-Making                                     */
/* ------------------------------------------------------------------ */

const practical: Lesson = {
  ...base,
  id: "c9-07-practical-decisions",
  title: "Practical Decision-Making",
  description: "Make the choices that win games, not just the beautiful ones.",
  objective: "Choose practical plans when ahead, behind, or unsure.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Real games, real choices",
      body: [
        "In a tournament you can't calculate everything. You need good rules for choosing a move.",
        "When ahead: simplify. Trade pieces, especially queens, and remove your opponent's chances.",
        "When behind: complicate. Keep pieces on and set problems.",
      ],
    },
    {
      type: "quiz",
      id: "ahead",
      title: "Ahead and in check",
      body: ["You are a rook up. Black's queen is checking your king and hoping for a perpetual check."],
      board: { fen: CROSS_CHECK, mode: "game", highlights: [{ squares: ["b6"], tone: "capture" }, { squares: ["g1"], tone: "focus" }] },
      question: "What is the most practical answer?",
      options: [
        { id: "cross", label: "Qd4+, blocking with check and forcing the queens off" },
        { id: "king", label: "Kh1, keeping the queens on" },
        { id: "qe3", label: "Qe3, blocking without check" },
      ],
      correctOptionId: "cross",
      hints: ["Can you block the check and give check at the same time?"],
      feedback: {
        correct: "Right. Qd4+ is a cross-check. If Black's queen takes, Rxd4. If not, your queen takes Black's. Either way the queens come off, and your extra rook wins.",
        incorrect: "With an extra rook, trading queens kills Black's only chance. Qd4+ blocks with check and forces the trade.",
        byOption: {
          qe3: "Qe3 blocks, but without check: Black doesn't have to trade queens.",
        },
      },
    },
    {
      type: "quiz",
      id: "behind",
      title: "Behind on material",
      body: ["You are a pawn down in a long game. Your opponent is short of time."],
      question: "What is the practical approach?",
      options: [
        { id: "complicate", label: "Keep pieces on and create problems to solve" },
        { id: "trade", label: "Trade everything to reach an endgame" },
        { id: "resign", label: "Resign: a pawn down is lost" },
      ],
      correctOptionId: "complicate",
      hints: ["Endgames favour the side with extra material."],
      feedback: {
        correct: "Yes. Every trade helps the side ahead. Keep tension and make your opponent think.",
        incorrect: "Trades usually help the side with more material. When behind, keep the game complicated.",
      },
    },
    {
      type: "quiz",
      id: "unclear",
      title: "Two candidate moves",
      body: ["One move wins a pawn safely. Another sacrifices a piece for an attack you can't fully calculate."],
      question: "What do strong practical players usually choose?",
      options: [
        { id: "safe", label: "The safe pawn, unless the attack is clearly winning" },
        { id: "sac", label: "Always the sacrifice: it's more beautiful" },
        { id: "random", label: "Flip a coin" },
      ],
      correctOptionId: "safe",
      hints: ["What can you actually prove at the board?"],
      feedback: {
        correct: "Right. Take what you can calculate. Sacrifice when you can see that it works, or when you have no better option.",
        incorrect: "Beauty doesn't score points. Choose the line you can calculate, unless the attack clearly works.",
      },
    },
    {
      type: "quiz",
      id: "draw-offer",
      title: "A draw offer",
      body: ["You are much better, with plenty of time. Your opponent offers a draw."],
      question: "What should you do?",
      options: [
        { id: "play", label: "Decline politely by making your move and play on" },
        { id: "accept", label: "Accept: a draw is always safe" },
        { id: "ignore", label: "Complain to the arbiter" },
      ],
      correctOptionId: "play",
      hints: ["Is a draw a good result from a much better position?"],
      feedback: {
        correct: "Yes. Making your move declines the offer. Keep pressing.",
        incorrect: "From a much better position, playing on is the practical choice. Simply make your move to decline.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Practical chess",
      body: ["You can choose plans that fit the situation."],
      recap: [
        "Ahead: simplify, and trade queens.",
        "Behind: complicate, and keep pieces on.",
        "Prefer moves you can calculate.",
        "A cross-check can force a queen trade.",
      ],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 9.8 — Time Management                                               */
/* ------------------------------------------------------------------ */

const timeManagement: Lesson = {
  ...base,
  id: "c9-08-time-management",
  title: "Time Management",
  description: "Spend your clock time where it matters most.",
  objective: "Plan your time and handle time trouble.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "The clock is a piece",
      body: [
        "In a tournament, losing on time counts the same as being checkmated.",
        "Good players don't spend time evenly. They move quickly in familiar positions and think hard at critical moments.",
      ],
      examples: [
        { label: "Opening", text: "Play known moves quickly." },
        { label: "Critical moment", text: "Captures, sacrifices, a change of structure: slow down." },
        { label: "Simple position", text: "Don't burn time on easy moves." },
      ],
    },
    {
      type: "quiz",
      id: "critical",
      title: "When to think",
      body: ["You have 60 minutes for the whole game."],
      question: "Which moment deserves the most time?",
      options: [
        { id: "sac", label: "Deciding whether to sacrifice a piece" },
        { id: "book", label: "Playing your well-known opening moves" },
        { id: "recapture", label: "An obvious recapture" },
      ],
      correctOptionId: "sac",
      hints: ["Which decision can't be undone and changes the game?"],
      feedback: {
        correct: "Right. Irreversible, high-stakes decisions deserve your time.",
        incorrect: "Known moves and obvious recaptures should be quick. Save time for big decisions like sacrifices.",
      },
    },
    {
      type: "quiz",
      id: "trouble",
      title: "In time trouble",
      body: ["You have 30 seconds left and many moves to make."],
      question: "What is the best approach?",
      options: [
        { id: "safe", label: "Play safe, solid moves and keep pieces protected" },
        { id: "complex", label: "Start a complicated sacrificial attack" },
        { id: "deep", label: "Calculate every line deeply anyway" },
      ],
      correctOptionId: "safe",
      hints: ["What reduces the chance of a blunder?"],
      feedback: {
        correct: "Yes. Simple, safe moves. Check for checks and hanging pieces, then move.",
        incorrect: "With seconds left, complications cause blunders. Keep it simple and safe.",
      },
    },
    {
      type: "move",
      id: "blitz-finish",
      title: "Seconds on the clock",
      body: ["You have five seconds left. Look for the forcing win first: checks."],
      prompt: "White to move. Checkmate in one, fast.",
      board: { fen: BACK_RANK, mode: "game" },
      solutions: { goal: "checkmate" },
      showLegalMoves: true,
      hints: ["Black's king is stuck behind its own pawns."],
      legalButWrong: "Not mate. With seconds left, check the forcing moves first.",
      feedback: { correct: "Re8#. In time trouble, look at checks first: they're forcing and quick to calculate.", incorrect: "Find the mate." },
    },
    {
      type: "quiz",
      id: "increment",
      title: "Using the increment",
      body: ["Your time control adds 30 seconds after every move."],
      question: "How does this change your play in a time scramble?",
      options: [
        { id: "steady", label: "Move steadily: each move earns time back, so never panic" },
        { id: "nothing", label: "It doesn't matter at all" },
        { id: "wait", label: "Wait until the last second every move" },
      ],
      correctOptionId: "steady",
      hints: ["Every move you make adds time to your clock."],
      feedback: {
        correct: "Right. With an increment you can't run out if you keep moving. Stay calm.",
        incorrect: "The increment refills your clock after every move. Move steadily and you'll always have some time.",
      },
    },
    {
      type: "complete",
      id: "done",
      title: "Time management",
      body: ["You can budget your clock."],
      recap: [
        "Move fast in known and simple positions.",
        "Slow down for critical, irreversible decisions.",
        "In time trouble, play safe moves and check for checks first.",
        "Use the increment to stay calm.",
      ],
    },
  ],
};

export const CATEGORY_9_PART_2: Lesson[] = [stalemateTricks, counterattack, practical, timeManagement];
