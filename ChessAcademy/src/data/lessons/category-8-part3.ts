import type { Lesson } from "@/types/lesson";
import { BACKWARD, MANEUVER } from "./category-8-part2";

const CATEGORY_ID = "positional-mastery";
const base = { categoryId: CATEGORY_ID, difficulty: "Expert" as const, xpReward: 10 };

/** A Dragon-style position: Black can give up the exchange on c3. */
export const EXCHANGE_SAC = "2r2rk1/pp2ppbp/3p1np1/8/4P3/2N5/PPP1BPPP/1K1R3R b - - 0 1";
/** After ...Rxc3 bxc3 Nxe4. */
export const EXCHANGE_SAC_AFTER = "5rk1/pp2ppbp/3p2p1/8/4n3/2P5/P1P1BPPP/1K1R3R w - - 0 3";
/** Black's backward d6 pawn is attacked three times and defended twice. */
export const TRANSFORM = "2br2k1/pp1r1ppp/3p4/4pN2/4P3/8/PPPR1PPP/3R2K1 w - - 0 1";
/** The Knight Outposts position (8.5): Black's bishop on e7 is bad. */
const OUTPOST_WHITE = "6k1/1p2bppp/3p4/2p1p3/2P1P3/8/PP3PPP/5NK1 w - - 0 1";
/** White's c- and e-pawns have passed the third rank, so a black knight on d4 can never be driven away by a pawn. */
export const OUTPOST_BLACK = "5nk1/pp3ppp/8/2p1p3/2P1P3/3P4/1P2BPPP/6K1 b - - 0 1";
/** Black's queenside majority: three pawns against two. */
export const MAJORITY_BLACK = "5rk1/ppp2ppp/8/8/8/4P3/PP3PPP/5RK1 b - - 0 1";
/** White's knight eyes d5; Black's c-pawn can take that square away. */
export const PROPHYLAXIS_BLACK = "r3rbk1/ppp2ppp/8/4p3/4P3/2NP4/PP3PPP/R3R1K1 b - - 0 1";
/** ...Bxc3 forces bxc3 and doubles White's c-pawns. */
export const DOUBLED_WHITE = "6k1/ppp2ppp/8/8/1b6/2N5/PPP2PPP/6K1 b - - 0 1";
/** Black's isolated d5 pawn; White can blockade on d4. */
export const IQP_BLACK = "4r1k1/pp3ppp/5n2/3p4/8/4PN2/PP3PPP/3R2K1 w - - 0 1";

/* ------------------------------------------------------------------ */
/* 8.11 — Positional Sacrifices                                        */
/* ------------------------------------------------------------------ */

const sacrifices: Lesson = {
  ...base,
  id: "c8-11-positional-sacrifices",
  title: "Positional Sacrifices",
  description: "Give up material for lasting advantages: the exchange sacrifice on c3.",
  objective: "Play a classic exchange sacrifice and see what it gains.",
  estimatedMinutes: 8,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Material isn't everything",
      body: [
        "A positional sacrifice gives up material for long-term pluses: a wrecked pawn structure, a weak king, strong squares or a dominant piece.",
        "The most famous is the exchange sacrifice: a rook for a minor piece. In Sicilian Dragon positions, Black often gives a rook for White's knight on c3.",
      ],
      board: { fen: EXCHANGE_SAC, mode: "game", orientation: "black", highlights: [{ squares: ["c8"], tone: "focus" }, { squares: ["c3"], tone: "capture" }] },
    },
    {
      type: "select-square",
      id: "key-defender",
      title: "The key defender",
      body: ["One white piece holds the queenside and the centre together. It guards e4, and it stands in front of White's king."],
      prompt: "Click the white piece that holds White's position together.",
      board: { fen: EXCHANGE_SAC, mode: "game", orientation: "black" },
      answers: ["c3"],
      hints: ["Which piece defends the e4 pawn?"],
      feedback: { correct: "The knight on c3. Remove it, and both e4 and White's king shelter suffer.", incorrect: "Not {square}. Find the piece that guards e4." },
    },
    {
      type: "move",
      id: "sacrifice",
      title: "Give up the exchange",
      body: ["Your rook on c8 can take the knight. White must recapture with a pawn."],
      prompt: "Sacrifice the exchange on c3.",
      board: { fen: EXCHANGE_SAC, mode: "game", orientation: "black" },
      solutions: [{ from: "c8", to: "c3" }],
      then: [
        {
          reply: { from: "b2", to: "c3" },
          solutions: [{ from: "f6", to: "e4" }],
          prompt: "White recaptured. Now take the pawn the knight was guarding.",
          legalButWrong: "That's legal, but e4 has lost its defender. Take it.",
          correct: "Nxe4: a pawn back already.",
        },
      ],
      showLegalMoves: true,
      hints: ["Rook takes knight on c3."],
      legalButWrong: "That's legal, but look for the exchange sacrifice on c3.",
      feedback: { correct: "A classic exchange sacrifice.", incorrect: "Take on c3 with the rook." },
    },
    {
      type: "info",
      id: "result",
      title: "What Black got",
      body: [
        "Count it up: Black gave a rook for a knight and a pawn. In return, White's queenside pawns are shattered, with doubled c-pawns and an isolated a-pawn, and White's king has lost its shelter.",
        "Here it's even better: Black threatens ...Nxc3+, forking the king and the rook on d1, and ...Nxf2, forking both rooks. White can't stop both, so Black wins the material back.",
      ],
      board: { fen: EXCHANGE_SAC_AFTER, mode: "game", orientation: "black", highlights: [{ squares: ["c2", "a2"], tone: "focus" }, { squares: ["c3", "f2"], tone: "target" }] },
    },
    {
      type: "quiz",
      id: "why",
      title: "Why sacrifice?",
      body: ["Positional sacrifices aren't always paid back right away."],
      question: "What makes an exchange sacrifice worth it?",
      options: [
        { id: "lasting", label: "Lasting gains like a ruined pawn structure, an exposed king or a dominant piece" },
        { id: "always", label: "Rooks and minor pieces are worth the same" },
        { id: "never", label: "Nothing; it's always a mistake" },
      ],
      correctOptionId: "lasting",
      hints: ["What did White's pawn structure look like afterwards?"],
      feedback: { correct: "Right. You trade material for advantages that last.", incorrect: "A rook is worth more than a minor piece. The payment is positional." },
    },
    {
      type: "complete",
      id: "done",
      title: "Positional sacrifices",
      body: ["You can see value beyond material."],
      recap: ["A positional sacrifice trades material for lasting pluses.", "The exchange sacrifice on c3 is a classic.", "Look at structure, king safety and key squares, not just points."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 8.12 — Transforming Advantages                                      */
/* ------------------------------------------------------------------ */

const transforming: Lesson = {
  ...base,
  id: "c8-12-transforming-advantages",
  title: "Transforming Advantages",
  description: "Turn pressure into material, and material into a simpler win.",
  objective: "Cash in positional pressure at the right moment.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Advantages change shape",
      body: [
        "An advantage rarely stays the same for long. Pressure on a weakness can become an extra pawn; an extra pawn can become a won endgame.",
        "Good players know when to transform: when the current advantage is at its peak and might disappear.",
      ],
      board: { fen: TRANSFORM, mode: "game", highlights: [{ squares: ["d6"], tone: "capture" }, { squares: ["f5", "d2", "d1"], tone: "focus" }] },
    },
    {
      type: "quiz",
      id: "count",
      title: "Count the pressure",
      body: ["White's knight and both rooks aim at d6. Black's rooks defend it."],
      question: "How many times is d6 attacked and defended?",
      options: [
        { id: "3v2", label: "Attacked three times, defended twice" },
        { id: "2v2", label: "Attacked twice, defended twice" },
        { id: "2v3", label: "Attacked twice, defended three times" },
      ],
      correctOptionId: "3v2",
      hints: ["Count the rook behind the rook too."],
      feedback: { correct: "Right: Nf5, Rd2 and Rd1 against Rd7 and Rd8. The pawn falls.", incorrect: "Count again: the knight plus both doubled rooks, against Black's two rooks." },
    },
    {
      type: "move",
      id: "cash-in",
      title: "Cash in",
      body: ["Your pressure has peaked. Turn it into material."],
      prompt: "Win the d6 pawn.",
      board: { fen: TRANSFORM, mode: "game", highlights: [{ squares: ["d6"], tone: "capture" }] },
      solutions: [
        { from: "f5", to: "d6" },
        { from: "d2", to: "d6" },
      ],
      showLegalMoves: true,
      hints: ["Capture on d6. With three attackers against two defenders, the pawn can't be held."],
      legalButWrong: "That's legal, but the pawn is ripe. Take it now.",
      feedback: { correct: "Pressure transformed into an extra pawn.", incorrect: "Capture on d6." },
    },
    {
      type: "quiz",
      id: "next",
      title: "The next transformation",
      body: ["Now you're a pawn up."],
      question: "Once you're a pawn up, what usually makes the win easiest?",
      options: [
        { id: "pieces", label: "Trade pieces, not pawns, and head for an endgame" },
        { id: "pawns", label: "Trade pawns, not pieces" },
        { id: "attack", label: "Avoid all trades and attack at any cost" },
      ],
      correctOptionId: "pieces",
      hints: ["An extra pawn counts for more when there's less material left."],
      feedback: { correct: "Exactly. Fewer pieces means less counterplay, and the extra pawn decides.", incorrect: "Trading pawns brings you closer to a draw. Trade pieces instead." },
    },
    {
      type: "complete",
      id: "done",
      title: "Transforming advantages",
      body: ["You know how to cash in."],
      recap: ["Advantages change form: pressure, material, endgame.", "Transform when your advantage is at its peak.", "When ahead, trade pieces, not pawns."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 8.13 — Positional Review                                            */
/* ------------------------------------------------------------------ */

const review: Lesson = {
  ...base,
  id: "c8-13-positional-review",
  title: "Positional Review",
  description: "Pull together outposts, pawn structures, bad bishops and planning.",
  objective: "Recall the key positional ideas of this category.",
  estimatedMinutes: 7,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "Thinking like a strategist",
      body: [
        "Positional chess is about the things that don't go away: pawn structure, strong and weak squares, good and bad pieces.",
        "Let's review the main ideas before the final challenge.",
      ],
    },
    {
      type: "identify-piece",
      id: "bad-bishop",
      title: "Bad bishop",
      body: ["Look at Black's centre pawns on c5, d6 and e5."],
      prompt: "Click Black's bad bishop.",
      board: { fen: OUTPOST_WHITE, mode: "game" },
      answer: { color: "b", piece: "b" },
      hints: ["Which piece shares its colour with Black's fixed centre pawns?"],
      feedback: { correct: "Right. The bishop on e7 is dark-squared, and so are Black's pawns on c5, d6 and e5.", incorrect: "Find the piece blocked by Black's own dark-square pawns." },
      emptyFeedback: "That square is empty. Click a piece.",
    },
    {
      type: "select-square",
      id: "hole",
      title: "The hole",
      body: ["Black has no g-pawn, and the e-pawn has moved to e5."],
      prompt: "Click the square on the kingside that no black pawn can ever attack.",
      board: { fen: MANEUVER, mode: "game" },
      answers: ["f5"],
      hints: ["A black pawn would need to stand on e6 or g6 to attack it."],
      feedback: { correct: "f5. A perfect home for White's knight.", incorrect: "Not {square}. Which square would need a pawn on e6 or g6 to guard it?" },
    },
    {
      type: "select-square",
      id: "backward",
      title: "Backward pawn",
      body: ["A backward pawn can't be defended by pawns and sits on a half-open file."],
      prompt: "Click Black's backward pawn.",
      board: { fen: BACKWARD, mode: "game" },
      answers: ["d6"],
      hints: ["It's on the d-file."],
      feedback: { correct: "d6, with a hole on d5 in front of it.", incorrect: "Not {square}. Look at the d-file." },
    },
    {
      type: "move",
      id: "majority",
      title: "Majority",
      body: ["This time you're Black, with three queenside pawns against two."],
      prompt: "Advance Black's candidate pawn.",
      board: { fen: MAJORITY_BLACK, mode: "game", orientation: "black" },
      solutions: [
        { from: "c7", to: "c5" },
        { from: "c7", to: "c6" },
      ],
      showLegalMoves: true,
      hints: ["Which of Black's queenside pawns has no white pawn in front of it?"],
      legalButWrong: "That's legal, but the candidate pawn should lead. Push the c-pawn.",
      feedback: { correct: "The c-pawn is the candidate: no white pawn stands on the c-file.", incorrect: "Push the c-pawn." },
    },
    {
      type: "quiz",
      id: "iqp",
      title: "Isolated pawn",
      body: ["Think about the defender of an isolated pawn."],
      question: "You're playing against an isolated queen's pawn. What's the plan?",
      options: [
        { id: "blockade", label: "Blockade the square in front of it and trade pieces" },
        { id: "open", label: "Open the position for the IQP side's pieces" },
        { id: "ignore", label: "Ignore it: isolated pawns don't matter" },
      ],
      correctOptionId: "blockade",
      hints: ["The IQP gets weaker as pieces come off."],
      feedback: { correct: "Right: blockade, then trade.", incorrect: "The IQP thrives on activity. Blockade it and trade pieces." },
    },
    {
      type: "complete",
      id: "done",
      title: "Review complete",
      body: ["You're ready for the final challenge."],
      recap: ["Holes and outposts: squares no enemy pawn can attack.", "Bad bishops, backward pawns, isolated pawns.", "Majorities: candidate pawn first."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 8.14 — Positional Mastery Challenge                                 */
/* ------------------------------------------------------------------ */

const challenge: Lesson = {
  ...base,
  id: "c8-14-positional-challenge",
  title: "Positional Mastery Challenge",
  description: "Prophylaxis, outposts, structure and blockades: put it all together.",
  objective: "Solve positional tasks from both sides of the board.",
  estimatedMinutes: 10,
  steps: [
    {
      type: "info",
      id: "intro",
      title: "The final challenge",
      body: ["This time you play Black as well as White. The ideas are the same; only the colours change."],
    },
    {
      type: "move",
      id: "prophylaxis",
      title: "1. Prophylaxis",
      body: ["You're Black. White's knight on c3 would love to jump to d5. Once it's there, kicking it with ...c6 is too late: Nc7 would fork your rooks."],
      prompt: "Take d5 away from White's knight with a pawn.",
      board: { fen: PROPHYLAXIS_BLACK, mode: "game", orientation: "black" },
      solutions: [{ from: "c7", to: "c6" }],
      showLegalMoves: true,
      hints: ["Which black pawn can guard d5?"],
      legalButWrong: "That's legal, but White's knight can still land on d5. Guard it with a pawn.",
      feedback: { correct: "...c6! Now Nd5 just runs into cxd5.", incorrect: "Guard d5 with the c-pawn." },
    },
    {
      type: "move",
      id: "outpost",
      title: "2. Outpost",
      body: ["You're Black. White's c- and e-pawns have already passed the third rank, so no white pawn can ever attack d4."],
      prompt: "Bring your knight to d4 in two moves.",
      board: { fen: OUTPOST_BLACK, mode: "game", orientation: "black" },
      solutions: [{ from: "f8", to: "e6" }],
      then: [
        {
          reply: { from: "g1", to: "f1" },
          solutions: [{ from: "e6", to: "d4" }],
          prompt: "Land on the outpost.",
          legalButWrong: "That's legal, but the knight belongs on d4.",
          correct: "The knight is on d4 for good.",
        },
      ],
      showLegalMoves: true,
      hints: ["Which square is one knight move from both f8 and d4?"],
      legalButWrong: "That's legal, but from there the knight can't reach d4 next move. Go through e6.",
      feedback: { correct: "...Nf8-e6-d4. The outpost is yours.", incorrect: "Go via e6." },
    },
    {
      type: "move",
      id: "doubled",
      title: "3. Structure",
      body: ["You're Black. White's queenside pawns are healthy for now."],
      prompt: "Capture so that White must recapture with a pawn and get doubled pawns.",
      board: { fen: DOUBLED_WHITE, mode: "game", orientation: "black" },
      solutions: [{ from: "b4", to: "c3" }],
      showLegalMoves: true,
      hints: ["Your bishop can take the knight."],
      legalButWrong: "That's legal, but it doesn't damage White's pawns. Look for a capture.",
      feedback: { correct: "...Bxc3! After bxc3, White has doubled c-pawns and an isolated a-pawn.", incorrect: "Take on c3." },
    },
    {
      type: "move",
      id: "blockade",
      title: "4. Blockade",
      body: ["You're White. Black's d5 pawn is isolated: no black pawns on the c- or e-files."],
      prompt: "Blockade the isolated pawn with your knight.",
      board: { fen: IQP_BLACK, mode: "game" },
      solutions: [{ from: "f3", to: "d4" }],
      showLegalMoves: true,
      hints: ["The blockade square is directly in front of the pawn."],
      legalButWrong: "That's legal, but the pawn is still free. Blockade it on d4.",
      feedback: { correct: "Nd4! A blockading knight that no pawn can chase away.", incorrect: "Knight to d4." },
    },
    {
      type: "quiz",
      id: "transform",
      title: "5. Transformation",
      body: ["You've won a pawn after long positional pressure."],
      question: "What's the most reliable way to turn an extra pawn into a win?",
      options: [
        { id: "pieces", label: "Trade pieces and head for an endgame where the extra pawn decides" },
        { id: "sac", label: "Give the pawn back to keep the initiative" },
        { id: "pawns", label: "Trade off as many pawns as possible" },
      ],
      correctOptionId: "pieces",
      hints: ["Fewer pieces, less counterplay."],
      feedback: { correct: "Exactly. Transform the extra pawn into a winning endgame.", incorrect: "Trade pieces, not pawns, so the extra pawn counts more." },
    },
    {
      type: "quiz",
      id: "sacrifice",
      title: "6. Sacrifice",
      body: ["One last question about value."],
      question: "When can giving up the exchange be the right decision?",
      options: [
        { id: "lasting", label: "When it brings lasting gains like a wrecked structure or a dominant piece" },
        { id: "never", label: "Never: a rook is always worth more" },
        { id: "bored", label: "Whenever the position feels boring" },
      ],
      correctOptionId: "lasting",
      hints: ["Remember the Dragon sacrifice on c3."],
      feedback: { correct: "Right. Material is only one factor among many.", incorrect: "A rook is worth more on paper, but lasting positional gains can outweigh it." },
    },
    {
      type: "complete",
      id: "done",
      title: "Positional Mastery complete!",
      body: ["You think like a strategist now: plans, structures and squares, not just tactics."],
      recap: ["Prophylaxis: stop your opponent's plan first.", "Outposts and blockades: squares no pawn can attack.", "Structure, sacrifices and transformation: play for lasting advantages."],
    },
  ],
};

export const CATEGORY_8_PART_3: Lesson[] = [sacrifices, transforming, review, challenge];
