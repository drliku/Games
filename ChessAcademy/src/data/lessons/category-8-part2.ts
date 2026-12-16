import type { Lesson } from "@/types/lesson";

const CATEGORY_ID = "positional-mastery";
const base = { categoryId: CATEGORY_ID, difficulty: "Expert" as const, xpReward: 10 };

/** White's isolated d-pawn; Black to move can blockade it on d5. */
export const IQP = "3r2k1/pp3ppp/4pn2/8/3P4/5N2/PP3PPP/4R1K1 b - - 0 1";
/** White's hanging pawns on c4 and d4: no white b- or e-pawn beside them. */
export const HANGING = "3r2k1/pp2bppp/2n1p3/8/2PP4/5N2/P3BPPP/3R2K1 w - - 0 1";
/** After d5 exd5 cxd5 Nb4: the hanging pair has become an isolated passed pawn on d5. */
export const HANGING_AFTER = "3r2k1/pp2bppp/8/3P4/1n6/5N2/P3BPPP/3R2K1 w - - 1 3";
/** Black's d6 pawn is backward on the half-open d-file, with a hole on d5 in front of it. */
export const BACKWARD = "3r2k1/pp3ppp/3pb3/4p3/4P3/2N5/PPP2PPP/3R2K1 w - - 0 1";
/** Bxc6 forces bxc6, leaving Black with doubled c-pawns. */
export const DOUBLED = "6k1/ppp2ppp/2n5/1B6/8/8/PPP2PPP/6K1 w - - 0 1";
/** White has three queenside pawns against two; Black has four kingside pawns against three. */
export const MAJORITY = "5rk1/pp3ppp/4p3/8/8/8/PPP2PPP/5RK1 w - - 0 1";
/** f5 is a hole (no black g-pawn, and the e-pawn has passed e6). The knight needs three moves to get there. */
export const MANEUVER = "7k/pp1nbp1p/3p4/2pPp3/2P1P3/2N1B3/1P3PPP/6K1 w - - 0 1";

/* ------------------------------------------------------------------ */
/* 8.6 — The Isolated Queen's Pawn                                     */
/* ------------------------------------------------------------------ */

const isolated: Lesson = {
  ...base,
  id: "c8-06-isolated-pawn",
  title: "The Isolated Queen's Pawn",
  description: "Play against the IQP: blockade it, then trade pieces.",
  objective: "Blockade an isolated pawn on the square in front of it.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Strength and weakness",
      body: [
        "White's d4 pawn is isolated: there are no white pawns on the c- or e-files to protect it.",
        "With many pieces on the board, the IQP gives White space and active pieces, and the d4-d5 break can be dangerous.",
        "In an endgame the same pawn is usually just a weakness. The defender wants to blockade it and trade pieces.",
      ],
      board: { fen: IQP, mode: "game", orientation: "black", highlights: [{ squares: ["d4"], tone: "focus" }, { squares: ["c2", "e2", "c3", "e3"], tone: "blocked" }] },
    },
    {
      type: "select-square",
      id: "blockade-square",
      title: "The blockade square",
      body: ["The square directly in front of an isolated pawn can never be attacked by an enemy pawn."],
      prompt: "Click the square where Black should blockade the d-pawn.",
      board: { fen: IQP, mode: "game", orientation: "black" },
      answers: ["d5"],
      hints: ["It's right in front of the pawn."],
      feedback: { correct: "d5: White has no c- or e-pawn, so no pawn can ever chase a piece away from there.", incorrect: "Not {square}. Blockade directly in front of the pawn." },
    },
    {
      type: "move",
      id: "blockade",
      title: "Blockade it",
      body: ["Knights are the best blockaders: they stop the pawn and still attack squares around them."],
      prompt: "Put your knight on the blockade square.",
      board: { fen: IQP, mode: "game", orientation: "black" },
      solutions: [{ from: "f6", to: "d5" }],
      showLegalMoves: true,
      hints: ["Your knight on f6 can reach d5 in one jump."],
      legalButWrong: "That's legal, but the pawn is still free to advance. Blockade it with the knight.",
      feedback: { correct: "Nd5! The pawn is frozen, and the knight can't be chased away by pawns.", incorrect: "Knight to d5." },
    },
    {
      type: "quiz",
      id: "trades",
      title: "Trading pieces",
      body: ["The IQP side wants pieces on the board for activity."],
      question: "As the side playing against the isolated pawn, should you welcome piece trades?",
      options: [
        { id: "yes", label: "Yes: every trade takes away activity, and the pawn's weakness remains" },
        { id: "no", label: "No: trades always help the side with the isolated pawn" },
        { id: "pawns", label: "Only pawn trades matter" },
      ],
      correctOptionId: "yes",
      hints: ["When is the IQP weakest?"],
      feedback: { correct: "Right. Blockade, trade, and the pawn becomes a target in the endgame.", incorrect: "The IQP's compensation is activity. Trades take it away." },
    },
    {
      type: "complete",
      id: "done",
      title: "The isolated pawn",
      body: ["You know how to play against an IQP."],
      recap: ["An isolated pawn has no pawn neighbours.", "Blockade the square in front of it, ideally with a knight.", "Trade pieces: the pawn grows weaker in the endgame."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 8.7 — Hanging Pawns                                                 */
/* ------------------------------------------------------------------ */

const hanging: Lesson = {
  ...base,
  id: "c8-07-hanging-pawns",
  title: "Hanging Pawns",
  description: "Two pawns side by side with no neighbours: dynamic but fragile.",
  objective: "Recognise hanging pawns and understand what happens when one advances.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Side by side, alone",
      body: [
        "White's pawns on c4 and d4 stand side by side, with no white b- or e-pawn next to them. These are hanging pawns.",
        "Together they control b5, c5, d5 and e5. But they can't be defended by other pawns, and Black's pieces can pressure them on the half-open c- and d-files.",
      ],
      board: { fen: HANGING, mode: "game", highlights: [{ squares: ["c4", "d4"], tone: "focus" }, { squares: ["b5", "c5", "d5", "e5"], tone: "path" }] },
    },
    {
      type: "select-square",
      id: "spot",
      title: "Spot them",
      body: ["Hanging pawns have no pawn neighbours on either side."],
      prompt: "Click one of White's hanging pawns.",
      board: { fen: HANGING, mode: "game" },
      answers: ["c4", "d4"],
      hints: ["Look for two pawns side by side in the centre."],
      feedback: { correct: "Yes: c4 and d4 are the hanging pair.", incorrect: "Not {square}. Find the two centre pawns side by side." },
    },
    {
      type: "demo",
      id: "advance",
      title: "When one pawn advances",
      body: [
        "Hanging pawns are flexible: either one can advance. But once one moves, the pair is gone.",
        "Here White plays d5. After the exchanges, White is left with a single d-pawn. Black's knight heads for b4, where it attacks d5 and a2.",
      ],
      board: { fen: HANGING, mode: "game" },
      moves: [
        { from: "d4", to: "d5" },
        { from: "e6", to: "d5" },
        { from: "c4", to: "d5" },
        { from: "c6", to: "b4" },
      ],
      caption: "The hanging pair has become a lone d-pawn.",
    },
    {
      type: "select-square",
      id: "lone-pawn",
      title: "What's left",
      body: ["The d5 pawn has no pawn neighbours, but no black pawn stands in its way either."],
      prompt: "Click White's isolated passed pawn.",
      board: { fen: HANGING_AFTER, mode: "game" },
      answers: ["d5"],
      hints: ["It's the pawn that used to be on c4."],
      feedback: { correct: "Right. It's passed, which is a strength, but isolated, so pieces must defend it.", incorrect: "Not {square}. Find the pawn with no black pawns in front of it and no white pawns beside it." },
    },
    {
      type: "quiz",
      id: "judge",
      title: "Judging hanging pawns",
      body: ["Hanging pawns change character depending on the position."],
      question: "Which statement about hanging pawns is true?",
      options: [
        { id: "dynamic", label: "They're dynamic in the middlegame but can become targets, especially once one is forced to advance" },
        { id: "always-strong", label: "They are always strong" },
        { id: "always-weak", label: "They are always lost" },
      ],
      correctOptionId: "dynamic",
      hints: ["Think about strengths and weaknesses together."],
      feedback: { correct: "Exactly. Keep them flexible if you own them; force them to commit if you face them.", incorrect: "It depends: they control key squares but can't be defended by pawns." },
    },
    {
      type: "complete",
      id: "done",
      title: "Hanging pawns",
      body: ["You can recognise and judge hanging pawns."],
      recap: ["Hanging pawns stand side by side with no pawn neighbours.", "They control central squares but need piece support.", "Once one advances, they turn into an isolated or backward pawn."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 8.8 — Doubled and Backward Pawns                                    */
/* ------------------------------------------------------------------ */

const doubledBackward: Lesson = {
  ...base,
  id: "c8-08-doubled-and-backward",
  title: "Doubled and Backward Pawns",
  description: "Spot backward pawns and the holes in front of them, and create doubled pawns.",
  objective: "Find a backward pawn and give your opponent doubled pawns.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "backward-idea",
      title: "Backward pawns",
      body: [
        "A backward pawn has fallen behind its neighbours. No pawn can defend it, and it can't safely advance.",
        "Black has no c-pawn and the e-pawn has moved to e5. So the d6 pawn can never be defended by a pawn, and it sits on a half-open file facing White's rook.",
      ],
      board: { fen: BACKWARD, mode: "game", highlights: [{ squares: ["d6"], tone: "focus" }, { squares: ["d1", "d2", "d3", "d4", "d5"], tone: "path" }] },
    },
    {
      type: "select-square",
      id: "backward",
      title: "Find the backward pawn",
      body: ["Look for a black pawn that can't be defended by another pawn."],
      prompt: "Click Black's backward pawn.",
      board: { fen: BACKWARD, mode: "game" },
      answers: ["d6"],
      hints: ["It's on the half-open d-file."],
      feedback: { correct: "Yes, d6. It can't be defended by a pawn, and d5 in front of it is controlled by White.", incorrect: "Not {square}. Which black pawn has no pawn neighbour able to protect it?" },
    },
    {
      type: "select-square",
      id: "hole",
      title: "The hole in front",
      body: ["A backward pawn always leaves a weak square in front of it."],
      prompt: "Click the square in front of the backward pawn that Black's pawns can never control.",
      board: { fen: BACKWARD, mode: "game" },
      answers: ["d5"],
      hints: ["It's directly in front of d6."],
      feedback: { correct: "d5. It's a hole: a future home for a white knight.", incorrect: "Not {square}. Look directly in front of the d6 pawn." },
    },
    {
      type: "move",
      id: "double",
      title: "Create doubled pawns",
      body: [
        "Doubled pawns are two pawns of the same colour on one file. They can't protect each other, and the front one blocks the back one.",
        "Trading a piece so that your opponent must recapture with a pawn is a common way to create them.",
      ],
      prompt: "Capture so that Black must recapture with a pawn and get doubled pawns.",
      board: { fen: DOUBLED, mode: "game" },
      solutions: [{ from: "b5", to: "c6" }],
      showLegalMoves: true,
      hints: ["Your bishop can take the knight on c6."],
      legalButWrong: "That's legal, but it doesn't damage Black's pawns. Look for a capture.",
      feedback: { correct: "Bxc6! Only the b-pawn can recapture. Black gets doubled c-pawns and an isolated a-pawn.", incorrect: "Take on c6." },
    },
    {
      type: "quiz",
      id: "compensation",
      title: "Not always bad",
      body: ["Doubled pawns often come with something in return."],
      question: "What does a player often get in return for doubled pawns?",
      options: [
        { id: "file", label: "A half-open file for the rooks, or the bishop pair" },
        { id: "material", label: "An extra queen" },
        { id: "nothing", label: "Nothing, ever" },
      ],
      correctOptionId: "file",
      hints: ["After ...bxc6, which file opened up for Black?"],
      feedback: { correct: "Right. After ...bxc6 Black gets the half-open b-file. Judge the trade-off, not just the pawns.", incorrect: "Usually there's some compensation, like a half-open file." },
    },
    {
      type: "complete",
      id: "done",
      title: "Doubled and backward pawns",
      body: ["You can spot and create pawn weaknesses."],
      recap: ["A backward pawn can't be defended by pawns and leaves a hole in front.", "Doubled pawns can't defend each other.", "Pawn weaknesses often come with compensation: judge both."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 8.9 — Pawn Majorities                                               */
/* ------------------------------------------------------------------ */

const majorities: Lesson = {
  ...base,
  id: "c8-09-pawn-majorities",
  title: "Pawn Majorities",
  description: "Turn a pawn majority into a passed pawn, starting with the candidate.",
  objective: "Find the candidate pawn and start mobilising the majority.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Majorities make passed pawns",
      body: [
        "White has three queenside pawns against two. Black has four kingside pawns against three. Each side has a majority.",
        "A healthy majority can produce a passed pawn. White's is far from both kings, so its passed pawn would be an outside passed pawn, which is especially dangerous.",
      ],
      board: { fen: MAJORITY, mode: "game", highlights: [{ squares: ["a2", "b2", "c2"], tone: "focus" }, { squares: ["a7", "b7"], tone: "path" }] },
    },
    {
      type: "select-square",
      id: "candidate",
      title: "The candidate",
      body: ["The candidate is the pawn of the majority with no enemy pawn in front of it. It will become the passed pawn."],
      prompt: "Click White's candidate pawn.",
      board: { fen: MAJORITY, mode: "game" },
      answers: ["c2"],
      hints: ["Which white queenside pawn has no black pawn on its file?"],
      feedback: { correct: "Yes. There's no black c-pawn, so c2 is the candidate.", incorrect: "Not {square}. Find the queenside pawn with an empty file in front of it." },
    },
    {
      type: "move",
      id: "advance",
      title: "Candidate first",
      body: ["The rule of thumb: the candidate pawn leads the way, and the others support it."],
      prompt: "Advance the candidate pawn.",
      board: { fen: MAJORITY, mode: "game" },
      solutions: [
        { from: "c2", to: "c4" },
        { from: "c2", to: "c3" },
      ],
      showLegalMoves: true,
      hints: ["Push the c-pawn."],
      legalButWrong: "That's legal, but the candidate should go first. Push the c-pawn.",
      feedback: { correct: "The candidate leads. Next, b4 and c5 bring the majority forward.", incorrect: "Push the c-pawn." },
    },
    {
      type: "quiz",
      id: "outside",
      title: "Why outside passers are strong",
      body: ["Imagine White's majority has produced a passed a-pawn."],
      question: "Why is an outside passed pawn so strong in an endgame?",
      options: [
        { id: "decoy", label: "It drags the enemy king away, so your king can attack the other side" },
        { id: "promote", label: "It always promotes by itself" },
        { id: "rook", label: "It protects your rooks" },
      ],
      correctOptionId: "decoy",
      hints: ["Where does the enemy king have to go to stop it?"],
      feedback: { correct: "Exactly. The defending king is lured away, and the other wing falls.", incorrect: "Its power is distance: the enemy king must run far away to stop it." },
    },
    {
      type: "complete",
      id: "done",
      title: "Pawn majorities",
      body: ["You know how to mobilise a majority."],
      recap: ["A majority can create a passed pawn.", "Push the candidate pawn first.", "A majority far from the kings makes an outside passed pawn."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 8.10 — Maneuvering                                                  */
/* ------------------------------------------------------------------ */

const maneuvering: Lesson = {
  ...base,
  id: "c8-10-maneuvering",
  title: "Maneuvering",
  description: "In closed positions, take several moves to bring a piece to its best square.",
  objective: "Plan and play a three-move knight manoeuvre.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Time for a long trip",
      body: [
        "The centre is locked. Neither side can break through quickly, so there's time for slow, deep manoeuvres.",
        "Black has no g-pawn, and the e-pawn has passed e6. So no black pawn can ever attack f5. That is where White's knight wants to go.",
      ],
      board: { fen: MANEUVER, mode: "game", highlights: [{ squares: ["c3"], tone: "focus" }, { squares: ["f5"], tone: "target" }, { squares: ["d4", "f4"], tone: "blocked" }] },
    },
    {
      type: "move",
      id: "route",
      title: "Find the route",
      body: [
        "The knight needs three moves to reach f5. Avoid d4 and f4: Black's c5 and e5 pawns guard them.",
        "The other route through d1 and e3 is blocked by your own bishop.",
      ],
      prompt: "Take the knight to f5 by the only safe three-move route.",
      board: { fen: MANEUVER, mode: "game" },
      solutions: [{ from: "c3", to: "e2" }],
      then: [
        {
          reply: { from: "h8", to: "g8" },
          solutions: [{ from: "e2", to: "g3" }],
          prompt: "Keep going. Avoid the squares Black's pawns control.",
          legalButWrong: "That's legal, but it's not the safe road to f5. From e2, go to g3.",
          correct: "Good, one more hop.",
        },
        {
          reply: { from: "g8", to: "h8" },
          solutions: [{ from: "g3", to: "f5" }],
          prompt: "Land on f5.",
          legalButWrong: "That's legal, but the knight belongs on f5.",
          correct: "The knight has arrived.",
        },
      ],
      showLegalMoves: true,
      hints: ["Start by going backwards to e2.", "The route is c3, e2, g3, f5."],
      legalButWrong: "That's legal, but it doesn't start the safe route. Go via e2.",
      feedback: { correct: "Nc3-e2-g3-f5. On f5 the knight hits d6 and e7, and no pawn can ever chase it.", incorrect: "Go via e2 and g3." },
    },
    {
      type: "quiz",
      id: "when",
      title: "When to manoeuvre",
      body: ["Three moves is a long time in chess."],
      question: "Why could White spend three moves on one knight here?",
      options: [
        { id: "closed", label: "The centre is closed, so Black can't punish slow play quickly" },
        { id: "always", label: "Knight moves are always good" },
        { id: "check", label: "Black was in check" },
      ],
      correctOptionId: "closed",
      hints: ["Could Black open the position quickly?"],
      feedback: { correct: "Right. Closed positions reward deep planning over quick action.", incorrect: "Slow manoeuvres only work when the opponent can't open the game quickly." },
    },
    {
      type: "complete",
      id: "done",
      title: "Maneuvering",
      body: ["You can plan multi-move manoeuvres."],
      recap: ["Find the piece's best square first.", "Plan a safe route, avoiding squares enemy pawns control.", "Closed positions give you time to manoeuvre."],
    },
  ],
};

export const CATEGORY_8_PART_2: Lesson[] = [isolated, hanging, doubledBackward, majorities, maneuvering];
