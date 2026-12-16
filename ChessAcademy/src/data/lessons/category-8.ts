import type { Lesson } from "@/types/lesson";
import type { LessonSlot } from "@/types/curriculum";
import { CATEGORY_8_PART_2 } from "./category-8-part2";
import { CATEGORY_8_PART_3 } from "./category-8-part3";

const CATEGORY_ID = "positional-mastery";
const base = { categoryId: CATEGORY_ID, difficulty: "Expert" as const, xpReward: 10 };

export const CATEGORY_8_SLOTS: LessonSlot[] = [
  ["c8-01-prophylaxis", "Prophylaxis", "playable"],
  ["c8-02-long-term-planning", "Long-Term Planning", "playable"],
  ["c8-03-imbalances", "Strategic Imbalances", "playable"],
  ["c8-04-good-and-bad-bishops", "Good and Bad Bishops", "playable"],
  ["c8-05-knight-outposts", "Knight Outposts", "playable"],
  ["c8-06-isolated-pawn", "The Isolated Queen's Pawn", "playable"],
  ["c8-07-hanging-pawns", "Hanging Pawns", "playable"],
  ["c8-08-doubled-and-backward", "Doubled and Backward Pawns", "playable"],
  ["c8-09-pawn-majorities", "Pawn Majorities", "playable"],
  ["c8-10-maneuvering", "Maneuvering", "playable"],
  ["c8-11-positional-sacrifices", "Positional Sacrifices", "playable"],
  ["c8-12-transforming-advantages", "Transforming Advantages", "playable"],
  ["c8-13-positional-review", "Positional Review", "playable"],
  ["c8-14-positional-challenge", "Positional Mastery Challenge", "playable"],
].map(([id, title, status], i) => ({ id, categoryId: CATEGORY_ID, order: i + 1, title, status: status as LessonSlot["status"] }));

/** Black's knight eyes d4, a square only White's c-pawn can still take away. */
export const PROPHYLAXIS = "r3r1k1/pp3ppp/2np4/4p3/4P3/8/PPP2PPP/R3RBK1 w - - 0 1";
/** A Carlsbad-style structure: White's two queenside pawns against Black's three. */
export const MINORITY = "2r3k1/pp3ppp/2p2n2/3p4/3P4/4PN2/PP3PPP/2R3K1 w - - 0 1";
/** The minority attack after b4-b5 and bxc6: Black is left with a backward pawn on c6. */
export const MINORITY_AFTER = "2r5/4kppp/2p2n2/3p4/3P4/4PN2/5PPP/2R3K1 w - - 0 6";
/** Black's knight sits on d5, where no white pawn can ever attack it. */
export const IMBALANCE = "2r3k1/1p3ppp/2p1p3/3n4/3P4/5B2/PP3PPP/2R3K1 w - - 0 1";
/** White's light-squared bishop is hemmed in by its own pawns on c4, d5, e4 and f3. */
export const BAD_BISHOP = "6k1/3n1ppp/1p1p4/2pPp3/2P1P3/1P3PP1/7P/5BK1 w - - 0 1";
/** d5 is a permanent hole: Black's c- and e-pawns have both passed it. */
export const OUTPOST = "6k1/1p2bppp/3p4/2p1p3/2P1P3/8/PP3PPP/5NK1 w - - 0 1";

/* ------------------------------------------------------------------ */
/* 8.1 — Prophylaxis                                                   */
/* ------------------------------------------------------------------ */

const prophylaxis: Lesson = {
  ...base,
  id: "c8-01-prophylaxis",
  title: "Prophylaxis",
  description: "Ask what your opponent wants, then stop it before it happens.",
  objective: "Spot your opponent's plan and take away the square it needs.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "What does my opponent want?",
      body: [
        "Strong players ask one question before every move: what does my opponent want to do next?",
        "Prophylaxis means stopping that idea before it happens. It is usually a quiet move, not a capture or a check.",
        "Nimzowitsch made the idea famous, and world champions like Petrosian and Karpov were masters of it.",
      ],
      board: { fen: PROPHYLAXIS, mode: "game", highlights: [{ squares: ["c6"], tone: "focus" }] },
    },
    {
      type: "select-square",
      id: "dream-square",
      title: "Read the plan",
      body: [
        "Black's knight on c6 wants a better square. One central square is supported by the e5 pawn and would let the knight hit c2 and e2.",
      ],
      prompt: "Click the square Black's knight wants to jump to.",
      board: { fen: PROPHYLAXIS, mode: "game", highlights: [{ squares: ["c6"], tone: "focus" }] },
      answers: ["d4"],
      hints: ["Look for a central square next to the e5 pawn's diagonal."],
      feedback: { correct: "Yes, d4. From there the knight attacks c2, and it is supported by the e5 pawn.", incorrect: "Not {square}. Which square does the e5 pawn support?" },
    },
    {
      type: "demo",
      id: "too-late",
      title: "If White waits",
      body: [
        "Suppose White plays a careless move like h3. Black jumps in with ...Nd4, threatening ...Nxc2, which would fork both rooks.",
        "Kicking the knight with c3 is now too late: c2 is empty, and ...Nc2 forks the rooks on a1 and e1 anyway.",
      ],
      board: { fen: PROPHYLAXIS, mode: "game" },
      moves: [
        { from: "h2", to: "h3" },
        { from: "c6", to: "d4" },
        { from: "c2", to: "c3" },
        { from: "d4", to: "c2" },
      ],
      caption: "Black wins the exchange.",
    },
    {
      type: "move",
      id: "take-the-square",
      title: "Stop it in advance",
      body: ["Back to the starting position. Use a pawn to take d4 away from the knight before it gets there."],
      prompt: "Make d4 unavailable to Black's knight.",
      board: { fen: PROPHYLAXIS, mode: "game", highlights: [{ squares: ["d4"], tone: "focus" }] },
      solutions: [{ from: "c2", to: "c3" }],
      showLegalMoves: true,
      hints: ["Which white pawn could guard d4?", "A pawn on c3 attacks d4."],
      legalButWrong: "That's legal, but the knight can still jump to d4. Take the square away with a pawn.",
      feedback: { correct: "Quiet and strong. Now ...Nd4 would simply give up the knight for a pawn after cxd4, and c3 covers b4 as well.", incorrect: "Guard d4 with a pawn." },
    },
    {
      type: "quiz",
      id: "habit",
      title: "The prophylactic habit",
      body: ["Prophylaxis is a habit of thought, not a single move."],
      question: "What is the heart of prophylactic thinking?",
      options: [
        { id: "ask", label: "Asking what your opponent wants and stopping it in advance" },
        { id: "defend", label: "Defending only after a threat appears" },
        { id: "trade", label: "Trading pieces whenever possible" },
      ],
      correctOptionId: "ask",
      hints: ["Think about the question we asked at the start."],
      feedback: { correct: "Exactly. Stop the plan before it becomes a threat.", incorrect: "Waiting for the threat is often too late, as the demo showed. Ask what they want first." },
    },
    {
      type: "complete",
      id: "done",
      title: "Prophylaxis",
      body: ["You've started thinking for both sides."],
      recap: ["Before each move, ask what your opponent wants.", "Stop the plan before it becomes a threat.", "Pawn moves that take squares away are classic prophylaxis."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 8.2 — Long-Term Planning                                            */
/* ------------------------------------------------------------------ */

const planning: Lesson = {
  ...base,
  id: "c8-02-long-term-planning",
  title: "Long-Term Planning",
  description: "Turn the pawn structure into a plan: the minority attack.",
  objective: "Choose a plan from the pawn structure and start it.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Plans come from pawns",
      body: [
        "Pieces move around quickly, but pawns stay put. That's why long-term plans grow out of the pawn structure.",
        "Here White has two queenside pawns (a2, b2) against Black's three (a7, b7, c6). This structure, called the Carlsbad, has a famous plan: the minority attack.",
        "White pushes the b-pawn to b5 to break up Black's queenside and leave a weak pawn behind.",
      ],
      board: { fen: MINORITY, mode: "game", highlights: [{ squares: ["a2", "b2"], tone: "focus" }, { squares: ["a7", "b7", "c6"], tone: "path" }] },
    },
    {
      type: "quiz",
      id: "which-plan",
      title: "Pick the plan",
      body: ["Look at the pawns, not the pieces."],
      question: "Which plan fits this structure for White?",
      options: [
        { id: "minority", label: "Push the queenside pawns (b4-b5) to create a weakness in Black's camp" },
        { id: "storm", label: "Push the kingside pawns at Black's king" },
        { id: "wait", label: "Shuffle pieces and wait" },
      ],
      correctOptionId: "minority",
      hints: ["The half-open c-file points at c6."],
      feedback: { correct: "Right. The minority attack aims at c6 along the half-open c-file.", incorrect: "The structure points to the queenside: b4-b5 against c6." },
    },
    {
      type: "move",
      id: "start",
      title: "Start the minority attack",
      body: ["Plans start with a first step."],
      prompt: "Start the minority attack.",
      board: { fen: MINORITY, mode: "game" },
      solutions: [{ from: "b2", to: "b4" }],
      showLegalMoves: true,
      hints: ["Push the b-pawn two squares, on its way to b5."],
      legalButWrong: "That's legal, but the plan starts with the b-pawn. Push it two squares.",
      feedback: { correct: "b4! Next comes b5 to attack c6.", incorrect: "Push the b-pawn." },
    },
    {
      type: "demo",
      id: "plan",
      title: "The plan in action",
      body: [
        "Watch the plan unfold. White supports the b-pawn with a4, reaches b5 and trades on c6.",
        "Black is left with a pawn on c6 that no other pawn can ever defend.",
      ],
      board: { fen: MINORITY, mode: "game" },
      moves: [
        { from: "b2", to: "b4" },
        { from: "a7", to: "a6" },
        { from: "a2", to: "a4" },
        { from: "g8", to: "f8" },
        { from: "b4", to: "b5" },
        { from: "a6", to: "b5" },
        { from: "a4", to: "b5" },
        { from: "f8", to: "e7" },
        { from: "b5", to: "c6" },
        { from: "b7", to: "c6" },
      ],
      caption: "Mission accomplished: a weak pawn on c6.",
    },
    {
      type: "select-square",
      id: "target",
      title: "The new target",
      body: ["The minority attack has done its job."],
      prompt: "Click Black's weak pawn that White will now attack.",
      board: { fen: MINORITY_AFTER, mode: "game" },
      answers: ["c6"],
      hints: ["It stands on the half-open c-file, facing White's rook."],
      feedback: { correct: "Yes. c6 is backward: no black pawn can defend it, and White's rook already hits it.", incorrect: "Not {square}. Look down the c-file from White's rook." },
    },
    {
      type: "complete",
      id: "done",
      title: "Long-term planning",
      body: ["You can read a plan from the pawn structure."],
      recap: ["Plans come from the pawn structure.", "The minority attack creates a weak pawn in the opponent's camp.", "Then pile up on that weakness."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 8.3 — Strategic Imbalances                                          */
/* ------------------------------------------------------------------ */

const imbalances: Lesson = {
  ...base,
  id: "c8-03-imbalances",
  title: "Strategic Imbalances",
  description: "Find what's different about the two sides, and act on it.",
  objective: "Identify the key imbalance and change it in your favour.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "What's different?",
      body: [
        "An imbalance is any difference between the two sides: bishop against knight, better pawns, more space, a lead in development, an open file, a safer king.",
        "Planning starts by listing the imbalances. Then you make the good ones bigger and get rid of the bad ones.",
      ],
      examples: [
        { label: "Minor pieces", text: "Bishop or knight? Good or bad bishop?" },
        { label: "Pawns", text: "Weak pawns, passed pawns, majorities." },
        { label: "Squares and lines", text: "Outposts, open files, space." },
      ],
    },
    {
      type: "select-square",
      id: "best-piece",
      title: "Black's trump",
      body: [
        "Material is level: a rook and a minor piece each. But one piece stands out.",
        "White has no c- or e-pawn, so no white pawn can ever attack d5.",
      ],
      prompt: "Click Black's strongest piece.",
      board: { fen: IMBALANCE, mode: "game" },
      answers: ["d5"],
      hints: ["Which black piece sits on a square that can't be challenged by a pawn?"],
      feedback: { correct: "Right. The knight on d5 is centralised and untouchable by pawns.", incorrect: "Not {square}. Look for the piece on a square White's pawns can never attack." },
    },
    {
      type: "move",
      id: "trade-it",
      title: "Remove the trump",
      body: ["If your opponent has one great piece, trade it off. Your bishop can capture the knight right now."],
      prompt: "Trade your bishop for Black's dominant knight.",
      board: { fen: IMBALANCE, mode: "game" },
      solutions: [{ from: "f3", to: "d5" }],
      showLegalMoves: true,
      hints: ["Your bishop on f3 already aims at d5."],
      legalButWrong: "That's legal, but the knight on d5 stays as strong as ever. Trade it off.",
      feedback: { correct: "Black's best piece is gone, and the position is level again.", incorrect: "Capture on d5." },
    },
    {
      type: "quiz",
      id: "principle",
      title: "The principle",
      body: ["You changed the imbalance."],
      question: "When your opponent has one piece much better than yours, what is often a good idea?",
      options: [
        { id: "trade", label: "Trade it off, even for a piece of equal value" },
        { id: "ignore", label: "Ignore it and play elsewhere" },
        { id: "attack", label: "Attack it with pawns, even if none can reach it" },
      ],
      correctOptionId: "trade",
      hints: ["A bishop and a knight are worth about the same."],
      feedback: { correct: "Yes. Trade the opponent's best piece for your worst.", incorrect: "Strong pieces win games. Remove them by trading." },
    },
    {
      type: "complete",
      id: "done",
      title: "Imbalances",
      body: ["You look for what's different, not just what's equal."],
      recap: ["List the imbalances: pieces, pawns, squares, king safety.", "Increase your good imbalances.", "Trade off your opponent's best piece."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 8.4 — Good and Bad Bishops                                          */
/* ------------------------------------------------------------------ */

const bishops: Lesson = {
  ...base,
  id: "c8-04-good-and-bad-bishops",
  title: "Good and Bad Bishops",
  description: "A bad bishop can still become active outside its pawn chain.",
  objective: "Recognise a bad bishop and bring it outside its own pawns.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Bad bishop, active bishop",
      body: [
        "A bishop is bad when its own central pawns are fixed on its colour. White's pawns on c4, d5, e4 and f3 all stand on light squares, just like White's bishop.",
        "A bad bishop isn't always useless. If it gets outside its pawn chain, it can still be active.",
      ],
      board: { fen: BAD_BISHOP, mode: "game", highlights: [{ squares: ["c4", "d5", "e4", "f3"], tone: "light" }, { squares: ["f1"], tone: "focus" }] },
    },
    {
      type: "identify-piece",
      id: "spot-bad",
      title: "Spot the bad bishop",
      body: ["Only one side has a bishop here."],
      prompt: "Click the bad bishop.",
      board: { fen: BAD_BISHOP, mode: "game" },
      answer: { color: "w", piece: "b" },
      hints: ["It shares its colour with its own fixed centre pawns."],
      feedback: { correct: "Yes. White's light-squared bishop is blocked by its own light-square pawns.", incorrect: "That's not it. Find the bishop whose own pawns block it." },
      emptyFeedback: "That square is empty. Click a piece.",
    },
    {
      type: "move",
      id: "activate",
      title: "Get outside the chain",
      body: ["Through g2, one diagonal leads outside the pawns. On it, the bishop attacks the knight on d7 and eyes c8."],
      prompt: "Move the bishop outside its pawn chain.",
      board: { fen: BAD_BISHOP, mode: "game" },
      solutions: [{ from: "f1", to: "h3" }],
      showLegalMoves: true,
      hints: ["Look at the h3-c8 diagonal."],
      legalButWrong: "That's legal, but the bishop is still stuck behind its own pawns. Get it outside the chain.",
      feedback: { correct: "Bh3! The 'bad' bishop now attacks d7 and controls the c8-h3 diagonal.", incorrect: "Find the diagonal outside the pawns." },
    },
    {
      type: "quiz",
      id: "trade-which",
      title: "Which bishop to trade?",
      body: ["Sometimes you get to choose which pieces come off."],
      question: "You have a bad bishop and your opponent offers to trade it for their good bishop. Usually you should...",
      options: [
        { id: "accept", label: "Accept: getting rid of a bad bishop for a good one is a gain" },
        { id: "decline", label: "Decline: bishops should never be traded" },
        { id: "same", label: "It doesn't matter, all bishops are equal" },
      ],
      correctOptionId: "accept",
      hints: ["Which bishop does more work?"],
      feedback: { correct: "Right. Trading your bad bishop for their good one improves your position.", incorrect: "Bishops differ in quality. Swap your worst for their best." },
    },
    {
      type: "complete",
      id: "done",
      title: "Good and bad bishops",
      body: ["You judge bishops by their pawns."],
      recap: ["A bishop is bad when its central pawns are fixed on its colour.", "A bad bishop can still be active outside the pawn chain.", "Be happy to trade your bad bishop for a good one."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 8.5 — Knight Outposts                                               */
/* ------------------------------------------------------------------ */

const outposts: Lesson = {
  ...base,
  id: "c8-05-knight-outposts",
  title: "Knight Outposts",
  description: "Steer a knight to a square no pawn can ever attack.",
  objective: "Find a permanent outpost and route a knight to it.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Knight versus bad bishop",
      body: [
        "Black's pawns on c5, d6 and e5 all stand on dark squares, so Black's bishop is bad.",
        "Black's c- and e-pawns have moved past d5, so no black pawn can ever attack that square. It's a permanent hole.",
        "A knight on d5 can never be driven away by a pawn, and Black's dark-squared bishop can never challenge it.",
      ],
      board: { fen: OUTPOST, mode: "game", highlights: [{ squares: ["c5", "d6", "e5"], tone: "dark" }, { squares: ["e7"], tone: "focus" }] },
    },
    {
      type: "select-square",
      id: "find",
      title: "Find the outpost",
      body: ["Look for a square in Black's half that White's pawns support and Black's pawns can never attack."],
      prompt: "Click the best outpost for White's knight.",
      board: { fen: OUTPOST, mode: "game" },
      answers: ["d5"],
      hints: ["It's supported by both the c4 and e4 pawns."],
      feedback: { correct: "d5: supported twice and immune to pawn attacks.", incorrect: "Not {square}. Which square do both c4 and e4 support?" },
    },
    {
      type: "move",
      id: "route",
      title: "Route the knight",
      body: ["Your knight is on f1, two moves from d5. Find the route."],
      prompt: "Bring the knight to d5 in two moves.",
      board: { fen: OUTPOST, mode: "game" },
      solutions: [{ from: "f1", to: "e3" }],
      then: [
        {
          reply: { from: "g8", to: "f8" },
          solutions: [{ from: "e3", to: "d5" }],
          prompt: "Now land on the outpost.",
          legalButWrong: "That's legal, but the knight belongs on d5.",
          correct: "The knight has arrived on d5 for good.",
        },
      ],
      showLegalMoves: true,
      hints: ["Which square is one knight move from both f1 and d5?"],
      legalButWrong: "That's legal, but from there the knight can't reach d5 next move. Go through e3.",
      feedback: { correct: "Nf1-e3-d5: a classic route to a dream square.", incorrect: "Go via e3." },
    },
    {
      type: "quiz",
      id: "why",
      title: "Why it's so strong",
      body: ["Compare White's knight with Black's bishop."],
      board: { fen: "5k2/1p2bppp/3p4/2pNp3/2P1P3/8/PP3PPP/6K1 b - - 3 2", mode: "game", highlights: [{ squares: ["d5"], tone: "focus" }, { squares: ["e7"], tone: "focus" }] },
      question: "Why is the knight on d5 better than Black's bishop on e7?",
      options: [
        { id: "both", label: "No pawn can drive it away, and the bishop is blocked by its own dark-square pawns" },
        { id: "value", label: "Knights are always worth more than bishops" },
        { id: "check", label: "It gives check" },
      ],
      correctOptionId: "both",
      hints: ["Think about pawns: both Black's and the bishop's."],
      feedback: { correct: "Exactly: a permanent outpost against a bad bishop.", incorrect: "Normally they're worth the same. Here the pawn structure makes the difference." },
    },
    {
      type: "complete",
      id: "done",
      title: "Knight outposts",
      body: ["You know how to find and reach an outpost."],
      recap: ["An outpost is a square no enemy pawn can attack.", "Support it with your own pawns.", "Plan the knight's route there, even if it takes several moves."],
    },
  ],
};

export const CATEGORY_8_LESSONS: Lesson[] = [prophylaxis, planning, imbalances, bishops, outposts, ...CATEGORY_8_PART_2, ...CATEGORY_8_PART_3];
