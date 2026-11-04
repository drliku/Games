import type { Lesson } from "@/types/lesson";

const CATEGORY_ID = "middlegame";
const base = { categoryId: CATEGORY_ID, difficulty: "Intermediate" as const, xpReward: 10 };

const FRENCH_ADVANCE = "rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3";
const BACK_RANK_THREAT = "3r2k1/5ppp/8/8/8/8/Q4PPP/6K1 w - - 0 1";
const STORM = "5rk1/5ppp/5n2/8/6P1/3B4/4Q3/2K5 w - - 0 1";
const BATTERY_DEFENCE = "5rk1/5pp1/8/8/8/3Q4/2B2PPP/6K1 b - - 0 1";
const BISHOPS = "6k1/8/8/3P2B1/2P1P3/8/4B3/6K1 w - - 0 1";
const SEVENTH = "6k1/ppp2pp1/7p/8/8/8/5PPP/3R2K1 w - - 0 1";

/* ------------------------------------------------------------------ */
/* 5.6 — Pawn Breaks                                                   */
/* ------------------------------------------------------------------ */

const pawnBreaks: Lesson = {
  ...base,
  id: "c5-06-pawn-breaks",
  title: "Pawn Breaks",
  description: "Challenge a locked pawn chain to open the position.",
  objective: "Find the right pawn break.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Breaking the chain",
      body: [
        "When pawns lock together, the position closes. A pawn break is a pawn move that attacks the enemy chain to open lines for your pieces.",
        "Attack a pawn chain at its base, the pawn that supports the others. Here White's chain is d4-e5, so d4 is the base.",
      ],
      board: { fen: FRENCH_ADVANCE, mode: "game", orientation: "black", highlights: [{ squares: ["d4"], tone: "capture" }, { squares: ["e5"], tone: "focus" }] },
    },
    {
      type: "move",
      id: "break",
      title: "Strike!",
      body: ["You're Black in the Advance French."],
      prompt: "Play a pawn break against White's chain.",
      board: { fen: FRENCH_ADVANCE, mode: "game", orientation: "black" },
      solutions: [
        { from: "c7", to: "c5" },
        { from: "f7", to: "f6" },
      ],
      showLegalMoves: true,
      hints: ["...c5 hits the base at d4; ...f6 hits the head at e5."],
      legalButWrong: "That's legal, but it doesn't challenge White's pawn chain.",
      feedback: { correct: "Pawn break! You're challenging White's chain.", incorrect: "Find a pawn break." },
    },
    {
      type: "quiz",
      id: "base",
      title: "Where to strike",
      body: ["Remember the chain d4-e5."],
      question: "Which part of a pawn chain is usually best to attack?",
      options: [
        { id: "base", label: "The base, the pawn at the back that supports the rest" },
        { id: "middle", label: "Any pawn in the middle" },
        { id: "none", label: "Never attack pawn chains" },
      ],
      correctOptionId: "base",
      hints: ["If the base falls, the pawns in front lose their support."],
      feedback: { correct: "Right: remove the base and the whole chain weakens.", incorrect: "Aim at the base: it supports everything in front of it." },
    },
    {
      type: "complete",
      id: "done",
      title: "Pawn breaks",
      body: ["You know how to open a locked position."],
      recap: ["Pawn breaks open lines for your pieces.", "Attack chains at their base.", "Time your break when your pieces are ready."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 5.7 — King Safety in the Middlegame                                 */
/* ------------------------------------------------------------------ */

const kingSafety: Lesson = {
  ...base,
  id: "c5-07-king-safety",
  title: "King Safety in the Middlegame",
  description: "Spot threats to your king before they become checkmate.",
  objective: "Defend against a back-rank threat.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Danger on the back rank",
      body: [
        "Your queen has wandered to a2, and Black's rook threatens ...Rd1, which would be checkmate: your king is trapped behind its own pawns.",
        "Before every move in the middlegame, ask: what is my opponent threatening against my king?",
      ],
      board: { fen: BACK_RANK_THREAT, mode: "game", highlights: [{ squares: ["d8"], tone: "focus" }, { squares: ["d1"], tone: "capture" }, { squares: ["g1"], tone: "blocked" }] },
    },
    {
      type: "move",
      id: "defend",
      title: "Stop the threat",
      body: ["Several moves work: make luft, cover the back rank, or step the king out."],
      prompt: "Stop Black's checkmate threat.",
      board: { fen: BACK_RANK_THREAT, mode: "game" },
      solutions: { goal: "stop-mate" },
      showLegalMoves: true,
      hints: ["A pawn move like h3 gives your king an escape square."],
      feedback: { correct: "Threat stopped. Your king can breathe.", incorrect: "Stop the back-rank mate." },
    },
    {
      type: "quiz",
      id: "habit",
      title: "Habit",
      body: ["King safety is about prevention."],
      question: "When is the best time to make luft for your king?",
      options: [
        { id: "early", label: "During a quiet moment, before any threat appears" },
        { id: "late", label: "Only after your opponent threatens mate" },
        { id: "never", label: "Never, pawns should stay put" },
      ],
      correctOptionId: "early",
      hints: ["When the threat arrives, you may not have time."],
      feedback: { correct: "Exactly. Prevention costs one quiet move; cure may cost the game.", incorrect: "By then it may be too late. Make luft in a calm moment." },
    },
    {
      type: "complete",
      id: "done",
      title: "Safe king",
      body: ["You keep an eye on your own king."],
      recap: ["Check your opponent's threats every move.", "Back-rank weaknesses are common.", "Luft in a quiet moment prevents disasters."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 5.8 — Attacking Plans                                               */
/* ------------------------------------------------------------------ */

const attackingPlans: Lesson = {
  ...base,
  id: "c5-08-attacking-plans",
  title: "Attacking Plans",
  description: "Kick away the king's defenders with your pawns.",
  objective: "Use a pawn storm to chase a defender away.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Pawn storms",
      body: [
        "When the kings have castled on opposite sides, you can throw your pawns at the enemy king without exposing your own.",
        "Here Black's knight on f6 is the key defender of h7. Your bishop on d3 already aims at h7.",
      ],
      board: { fen: STORM, mode: "game", highlights: [{ squares: ["f6"], tone: "capture" }, { squares: ["h7"], tone: "target" }, { squares: ["g4"], tone: "focus" }] },
    },
    {
      type: "move",
      id: "kick",
      title: "Kick the defender",
      body: ["Your g-pawn can attack the knight."],
      prompt: "Attack the f6 knight with a pawn.",
      board: { fen: STORM, mode: "game" },
      solutions: [{ from: "g4", to: "g5" }],
      showLegalMoves: true,
      hints: ["Push the g-pawn one square."],
      legalButWrong: "That's legal, but the knight keeps defending h7. Kick it with your pawn.",
      feedback: { correct: "The knight must leave f6, and h7 loses its defender.", incorrect: "Attack the knight with the g-pawn." },
    },
    {
      type: "quiz",
      id: "opposite",
      title: "Why opposite sides?",
      body: ["White castled queenside, Black kingside."],
      question: "Why are pawn storms safer when kings castle on opposite sides?",
      options: [
        { id: "own-king", label: "Advancing those pawns doesn't weaken your own king" },
        { id: "faster", label: "Pawns move faster" },
        { id: "rule", label: "It's a rule" },
      ],
      correctOptionId: "own-king",
      hints: ["Which king's pawn shield are you pushing?"],
      feedback: { correct: "Right. You're pushing pawns away from your own king, not out of its shield.", incorrect: "It's about your own king: those pawns aren't part of its shelter." },
    },
    {
      type: "complete",
      id: "done",
      title: "Attacking plans",
      body: ["You know how to start an attack."],
      recap: ["Identify the key defenders of the enemy king.", "Chase them away, often with pawns.", "Pawn storms work best with opposite-side castling."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 5.9 — Defensive Strategies                                          */
/* ------------------------------------------------------------------ */

const defence: Lesson = {
  ...base,
  id: "c5-09-defensive-strategies",
  title: "Defensive Strategies",
  description: "Block, add defenders or give your king space.",
  objective: "Defend against a queen-and-bishop battery.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Three ways to defend",
      body: ["When a mating attack is coming, you can:"],
      examples: [
        { label: "Block", text: "Put a pawn or piece in the attacking line." },
        { label: "Add a defender", text: "Bring another piece to guard the target square." },
        { label: "Make room", text: "Give your king an escape square." },
      ],
      board: { fen: BATTERY_DEFENCE, mode: "game", orientation: "black", highlights: [{ squares: ["h7"], tone: "capture" }, { squares: ["d3", "c2"], tone: "focus" }] },
    },
    {
      type: "move",
      id: "defend",
      title: "Stop Qh7 mate",
      body: ["You're Black. White's queen and bishop aim at h7."],
      prompt: "Stop the checkmate threat.",
      board: { fen: BATTERY_DEFENCE, mode: "game", orientation: "black" },
      solutions: { goal: "stop-mate" },
      showLegalMoves: true,
      hints: ["A pawn on f5 or g6 blocks the diagonal. Moving the rook frees f8 for your king."],
      feedback: { correct: "Defended! Calm defence often wins games too.", incorrect: "Stop the mate threat." },
    },
    {
      type: "complete",
      id: "done",
      title: "Defender",
      body: ["You can hold off an attack."],
      recap: ["Block the attacking line.", "Add defenders to the target.", "Give your king room to escape."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 5.10 — Good and Bad Bishops                                         */
/* ------------------------------------------------------------------ */

const bishops: Lesson = {
  ...base,
  id: "c5-10-good-bad-bishops",
  title: "Good and Bad Bishops",
  description: "A bishop blocked by its own pawns is a bad bishop.",
  objective: "Tell good bishops from bad ones.",
  estimatedMinutes: 4,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Pawns and bishop colour",
      body: [
        "White's pawns on c4, d5 and e4 all stand on light squares. A light-squared bishop gets blocked by them: it's a bad bishop.",
        "The dark-squared bishop has free diagonals: it's a good bishop. Put your pawns on the opposite colour to your remaining bishop.",
      ],
      board: { fen: BISHOPS, mode: "game", highlights: [{ squares: ["c4", "d5", "e4"], tone: "light" }] },
    },
    {
      type: "select-square",
      id: "bad",
      title: "Find the bad bishop",
      body: ["One of White's bishops is hemmed in by its own pawns."],
      prompt: "Click White's bad bishop.",
      board: { fen: BISHOPS, mode: "game" },
      answers: ["e2"],
      hints: ["Which bishop moves on the same colour as the pawns?"],
      feedback: { correct: "Right: the e2 bishop shares the light squares with its own pawns.", incorrect: "{square} isn't the bad bishop. Look for the bishop on the same colour as the pawns." },
    },
    {
      type: "complete",
      id: "done",
      title: "Bishop judge",
      body: ["You can judge your bishops."],
      recap: ["A bad bishop is blocked by its own pawns.", "Put pawns on the opposite colour to your bishop.", "Trade your bad bishop when you can."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 5.11 — Rooks on the Seventh Rank                                    */
/* ------------------------------------------------------------------ */

const seventh: Lesson = {
  ...base,
  id: "c5-11-seventh-rank",
  title: "Rooks on the Seventh Rank",
  description: "A rook on the seventh attacks pawns and traps the king.",
  objective: "Invade the seventh rank with your rook.",
  estimatedMinutes: 4,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Pigs on the seventh",
      body: [
        "Black's pawns that haven't moved stand on the 7th rank. A rook that reaches it attacks them from the side and keeps the black king on the back rank.",
        "Players affectionately call rooks on the seventh “pigs”, because they gobble pawns.",
      ],
      board: { fen: SEVENTH, mode: "game", highlights: [{ squares: ["d7"], tone: "target" }] },
    },
    {
      type: "move",
      id: "invade",
      title: "Invade",
      body: ["The d-file is open all the way."],
      prompt: "Put your rook on the seventh rank.",
      board: { fen: SEVENTH, mode: "game" },
      solutions: [{ from: "d1", to: "d7" }],
      showLegalMoves: true,
      hints: ["Slide up the open d-file to d7."],
      legalButWrong: "That's legal, but the rook is strongest on the 7th rank.",
      feedback: { correct: "Your rook attacks the c7 and f7 pawns at once.", incorrect: "Invade on d7." },
    },
    {
      type: "complete",
      id: "done",
      title: "Seventh rank",
      body: ["Your rooks know where to go after the open file."],
      recap: ["Use open files to reach the 7th rank.", "Rooks there attack pawns from the side.", "They also confine the enemy king."],
    },
  ],
};

export const CATEGORY_5_PART_2: Lesson[] = [pawnBreaks, kingSafety, attackingPlans, defence, bishops, seventh];
