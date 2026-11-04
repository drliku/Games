import type { Lesson } from "@/types/lesson";
import type { LessonSlot } from "@/types/curriculum";
import { CATEGORY_3_PART_2 } from "./category-3-part2";

const CATEGORY_ID = "tactical-foundations";
const base = { categoryId: CATEGORY_ID, difficulty: "Developing Player" as const, xpReward: 10 };

export const CATEGORY_3_SLOTS: LessonSlot[] = [
  ["c3-01-forks", "Forks", "playable"],
  ["c3-02-pins", "Pins", "playable"],
  ["c3-03-skewers", "Skewers", "playable"],
  ["c3-04-discovered-attacks", "Discovered Attacks", "playable"],
  ["c3-05-double-check", "Discovered and Double Check", "playable"],
  ["c3-06-double-attacks", "Double Attacks", "playable"],
  ["c3-07-removing-defender", "Removing the Defender", "playable"],
  ["c3-08-sacrifices", "Basic Sacrifices", "playable"],
  ["c3-09-combinations", "Tactical Combinations", "playable"],
  ["c3-10-fork-practice", "Fork Practice", "playable"],
  ["c3-11-pin-skewer-practice", "Pin and Skewer Practice", "playable"],
  ["c3-12-discovery-practice", "Discovered Attack Practice", "playable"],
  ["c3-13-counting", "Counting Attackers and Defenders", "playable"],
  ["c3-14-trapped-pieces", "Trapped Pieces", "playable"],
  ["c3-15-combination-practice", "Combination Practice", "playable"],
  ["c3-16-tactics-challenge", "Tactics Challenge", "playable"],
].map(([id, title, status], i) => ({ id, categoryId: CATEGORY_ID, order: i + 1, title, status: status as LessonSlot["status"] }));

/* ------------------------------------------------------------------ */
/* 3.1 — Forks                                                         */
/* ------------------------------------------------------------------ */

const KNIGHT_FORK = "2q3k1/8/8/3N4/8/8/8/6K1 w - - 0 1";
const PAWN_FORK = "6k1/8/8/2n1r3/8/3P4/2K5/8 w - - 0 1";
const QUEEN_FORK = "r5k1/6pp/8/8/8/8/5PPP/3Q2K1 w - - 0 1";

const forks: Lesson = {
  ...base,
  id: "c3-01-forks",
  title: "Forks",
  description: "One piece, two targets: your opponent can only save one.",
  objective: "Fork with a knight, a pawn and a queen.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "What is a fork?",
      body: [
        "A fork is a move that attacks two or more enemy pieces at once. Your opponent can usually save only one.",
        "Forks that include a check are the strongest: the king must move, and you take the other piece.",
      ],
      board: { fen: KNIGHT_FORK, mode: "game", highlights: [{ squares: ["e7"], tone: "target" }, { squares: ["g8", "c8"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "knight",
      title: "Knight fork",
      body: ["Find the square where your knight attacks the king and the queen together."],
      prompt: "Fork the king and queen with your knight.",
      board: { fen: KNIGHT_FORK, mode: "game" },
      solutions: [{ from: "d5", to: "e7" }],
      then: [{ reply: { from: "g8", to: "h8" }, solutions: [{ from: "e7", to: "c8" }], prompt: "The king stepped away. Take the queen!" }],
      showLegalMoves: true,
      hints: ["From e7, a knight attacks both g8 and c8."],
      legalButWrong: "That's legal, but it doesn't attack both pieces. Look for a knight square that hits g8 and c8.",
      feedback: { correct: "Royal fork! You won the queen.", incorrect: "Fork the king and queen." },
    },
    {
      type: "move",
      id: "pawn",
      title: "Pawn fork",
      body: ["Even a humble pawn can fork. Pawns attack two squares diagonally in front of them."],
      prompt: "Fork the knight and rook with a pawn.",
      board: { fen: PAWN_FORK, mode: "game" },
      solutions: [{ from: "d3", to: "d4" }],
      then: [{ reply: { from: "e5", to: "e8" }, solutions: [{ from: "d4", to: "c5" }], prompt: "Black saved the rook. Capture the knight." }],
      showLegalMoves: true,
      hints: ["Push the pawn to the square between the two black pieces."],
      legalButWrong: "That's legal, but it doesn't fork anything. Push your pawn so it attacks both pieces.",
      feedback: { correct: "A pawn fork won a whole knight!", incorrect: "Fork with the pawn." },
    },
    {
      type: "move",
      id: "queen",
      title: "Queen fork",
      body: ["The queen attacks in eight directions, so she forks easily, especially with check."],
      prompt: "Fork the king and the rook with your queen.",
      board: { fen: QUEEN_FORK, mode: "game" },
      solutions: [{ from: "d1", to: "d5" }],
      then: [{ reply: { from: "g8", to: "h8" }, solutions: [{ from: "d5", to: "a8" }], prompt: "Now collect the rook." }],
      showLegalMoves: true,
      hints: ["d5 sits on the diagonal to g8 and on the long diagonal to a8."],
      legalButWrong: "That's legal, but it doesn't attack both the king and the rook.",
      feedback: { correct: "Queen fork with check: the rook is yours.", incorrect: "Fork with the queen." },
    },
    {
      type: "complete",
      id: "done",
      title: "Forks mastered",
      body: ["You can attack two things at once."],
      recap: ["A fork attacks two or more pieces at once.", "Knights, pawns and queens are great forkers.", "Forks with check are the most forcing."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 3.2 — Pins                                                          */
/* ------------------------------------------------------------------ */

const PINNED = "4k3/8/2n5/8/B7/8/8/4K3 b - - 0 1";
const MAKE_PIN = "4k3/8/2n5/8/8/8/8/4KB2 w - - 0 1";
const USE_PIN = "4k3/1p6/2n5/1B6/3P4/8/8/4K3 w - - 0 1";

const pins: Lesson = {
  ...base,
  id: "c3-02-pins",
  title: "Pins",
  description: "Freeze an enemy piece in front of a more valuable one.",
  objective: "Create pins and take advantage of them.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "What is a pin?",
      body: [
        "A pin is an attack on a piece that can't move without exposing a more valuable piece behind it.",
        "Here the white bishop attacks the black knight, and the black king stands behind it. If the knight moved, the king would be in check, so moving it is illegal. This is an absolute pin.",
      ],
      board: { fen: PINNED, mode: "game", highlights: [{ squares: ["a4"], tone: "focus" }, { squares: ["c6"], tone: "blocked" }, { squares: ["b5", "d7"], tone: "path" }] },
    },
    {
      type: "quiz",
      id: "can-it-move",
      title: "Frozen",
      body: ["It's Black's move."],
      board: { fen: PINNED, mode: "game", highlights: [{ squares: ["c6"], tone: "blocked" }] },
      question: "Can the black knight on c6 move?",
      options: [
        { id: "no", label: "No, it's pinned to the king" },
        { id: "yes", label: "Yes, knights can always jump" },
      ],
      correctOptionId: "no",
      hints: ["What would happen to the king on e8 if the knight left c6?"],
      feedback: {
        correct: "Right. Moving it would expose the king to check, which is illegal.",
        incorrect: "Knights can jump, but no move may leave your own king in check. The knight is stuck.",
      },
    },
    {
      type: "move",
      id: "make-pin",
      title: "Create a pin",
      body: ["Your bishop can line up the knight and the king."],
      prompt: "Pin the knight to the black king.",
      board: { fen: MAKE_PIN, mode: "game" },
      solutions: [{ from: "f1", to: "b5" }],
      movableSquares: ["f1"],
      showLegalMoves: true,
      hints: ["Put the bishop on the diagonal that runs through c6 and e8."],
      legalButWrong: "That's a legal bishop move, but the knight isn't pinned. Line up the knight and the king on one diagonal.",
      illegal: "Bishops move diagonally.",
      feedback: { correct: "Pinned! The knight can't move without exposing the king.", incorrect: "Pin the knight." },
    },
    {
      type: "move",
      id: "use-pin",
      title: "Attack the pinned piece",
      body: ["A pinned piece can't run away. Attack it with something cheaper, and it's lost."],
      prompt: "Attack the pinned knight with your pawn.",
      board: { fen: USE_PIN, mode: "game", highlights: [{ squares: ["c6"], tone: "blocked" }] },
      solutions: [{ from: "d4", to: "d5" }],
      showLegalMoves: true,
      hints: ["Your d-pawn can attack c6 from d5."],
      legalButWrong: "That's legal, but it misses the chance to attack the pinned knight with a pawn.",
      feedback: { correct: "The pinned knight can't escape. You'll win it for a pawn.", incorrect: "Attack the knight with the pawn." },
    },
    {
      type: "quiz",
      id: "relative",
      title: "Relative pins",
      body: ["If the piece behind is a queen or rook instead of the king, moving the pinned piece is legal, just costly."],
      question: "A knight is pinned to its queen by a bishop. Can the knight move?",
      options: [
        { id: "yes", label: "Yes, but the queen behind it could be captured" },
        { id: "no", label: "No, it's illegal" },
      ],
      correctOptionId: "yes",
      hints: ["Only pins against the king make a move illegal."],
      feedback: { correct: "Exactly. That's a relative pin: legal to break, but usually a bad idea.", incorrect: "Only a pin to the king (an absolute pin) makes moving illegal." },
    },
    {
      type: "complete",
      id: "done",
      title: "Pins mastered",
      body: ["You can freeze enemy pieces."],
      recap: ["A pin traps a piece in front of a more valuable one.", "Pinned to the king: the piece can't legally move.", "Attack pinned pieces: they can't run."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 3.3 — Skewers                                                       */
/* ------------------------------------------------------------------ */

const ROOK_SKEWER = "4q3/8/4k3/8/8/8/8/R5K1 w - - 0 1";
const BISHOP_SKEWER = "6r1/8/8/3k4/8/8/8/1B5K w - - 0 1";

const skewers: Lesson = {
  ...base,
  id: "c3-03-skewers",
  title: "Skewers",
  description: "Attack a valuable piece and capture the one hiding behind it.",
  objective: "Win material with rook and bishop skewers.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "A pin in reverse",
      body: [
        "A skewer attacks a valuable piece that has a less valuable piece behind it on the same line.",
        "When the valuable piece moves out of the way, you capture the one behind.",
      ],
      board: { fen: ROOK_SKEWER, mode: "game", highlights: [{ squares: ["e6", "e8"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "rook",
      title: "Rook skewer",
      body: ["The black king and queen stand on the same file."],
      prompt: "Skewer the king and queen with your rook.",
      board: { fen: ROOK_SKEWER, mode: "game" },
      solutions: [{ from: "a1", to: "e1" }],
      then: [{ reply: { from: "e6", to: "d6" }, solutions: [{ from: "e1", to: "e8" }], prompt: "The king had to step aside. Take the queen." }],
      showLegalMoves: true,
      hints: ["Check the king along the e-file."],
      legalButWrong: "That's legal, but it doesn't attack the king and queen on the same line.",
      feedback: { correct: "Skewer! The king moved and you captured the queen.", incorrect: "Skewer along the e-file." },
    },
    {
      type: "move",
      id: "bishop",
      title: "Bishop skewer",
      body: ["The black king and rook share a diagonal."],
      prompt: "Skewer the king and rook with your bishop.",
      board: { fen: BISHOP_SKEWER, mode: "game" },
      solutions: [{ from: "b1", to: "a2" }],
      then: [{ reply: { from: "d5", to: "d6" }, solutions: [{ from: "a2", to: "g8" }], prompt: "Now capture the rook." }],
      showLegalMoves: true,
      hints: ["The diagonal a2 to g8 runs through d5."],
      legalButWrong: "That's legal, but it doesn't skewer the king and rook.",
      feedback: { correct: "Bishop skewer: rook won!", incorrect: "Skewer along the diagonal." },
    },
    {
      type: "complete",
      id: "done",
      title: "Skewers mastered",
      body: ["You can attack straight through a piece."],
      recap: ["A skewer attacks a valuable piece with a weaker piece behind it.", "When the front piece moves, take the one behind.", "Rooks, bishops and queens can skewer."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 3.4 — Discovered Attacks                                            */
/* ------------------------------------------------------------------ */

const DISCOVERY = "3q2k1/8/8/8/8/3N4/8/3RK3 w - - 0 1";
const DISCOVERY_CHECK_FORK = "4q1k1/8/8/8/4N3/8/8/4R1K1 w - - 0 1";

const discovered: Lesson = {
  ...base,
  id: "c3-04-discovered-attacks",
  title: "Discovered Attacks",
  description: "Move one piece to unleash another.",
  objective: "Uncover attacks from pieces behind your own.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Hidden attackers",
      body: [
        "Your rook on d1 aims up the d-file, but your own knight blocks it.",
        "When the knight moves, the rook suddenly attacks the black queen. That's a discovered attack. Your king on e1 guards the rook, so Black can't just take it. If the moving piece makes a threat too, your opponent faces two attacks at once.",
      ],
      board: { fen: DISCOVERY, mode: "game", highlights: [{ squares: ["d1"], tone: "focus" }, { squares: ["d3"], tone: "path" }, { squares: ["d8"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "uncover",
      title: "Uncover the rook",
      body: ["Any knight move opens the d-file."],
      prompt: "Move the knight to unleash the rook on the queen.",
      board: { fen: DISCOVERY, mode: "game" },
      solutions: "any-legal",
      movableSquares: ["d3"],
      showLegalMoves: true,
      hints: ["Just move the knight off the d-file."],
      illegal: "Knights move in an L-shape.",
      feedback: { correct: "Discovered attack! Your rook now hits the queen.", incorrect: "Move the knight." },
    },
    {
      type: "move",
      id: "with-check",
      title: "Discovery with check",
      body: ["Now the knight can give check while uncovering the rook's attack on the queen."],
      prompt: "Give check with the knight and uncover the rook.",
      board: { fen: DISCOVERY_CHECK_FORK, mode: "game" },
      solutions: [{ from: "e4", to: "f6" }],
      then: [
        {
          reply: { from: "g8", to: "g7" },
          solutions: [
            { from: "e1", to: "e8" },
            { from: "f6", to: "e8" },
          ],
          prompt: "Black dealt with the check. Take the queen.",
        },
      ],
      showLegalMoves: true,
      hints: ["The knight on f6 attacks g8, and the rook behind it sees e8."],
      legalButWrong: "That uncovers the rook, but Black has time to move the queen. Make the knight give check too.",
      feedback: { correct: "Check and a discovered attack at once: the queen falls.", incorrect: "Check with the knight." },
    },
    {
      type: "complete",
      id: "done",
      title: "Discoveries",
      body: ["You can unleash hidden attackers."],
      recap: ["Moving a piece can uncover an attack from the piece behind it.", "Make the moving piece threaten something too.", "A discovery with check is especially powerful."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 3.5 — Discovered and Double Check                                   */
/* ------------------------------------------------------------------ */

const DISC_CHECK = "4k3/8/q7/8/8/8/4B3/4R1K1 w - - 0 1";
const DOUBLE_CHECK = "4k3/8/8/8/4N3/8/8/4R1K1 w - - 0 1";

const doubleCheck: Lesson = {
  ...base,
  id: "c3-05-double-check",
  title: "Discovered and Double Check",
  description: "Uncover a check, or give two checks at once.",
  objective: "Use discovered check and double check.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Discovered check",
      body: [
        "When the uncovered attack is aimed at the king, it's a discovered check. The piece that moved can go anywhere, even grab material, because your opponent must answer the check.",
      ],
      board: { fen: DISC_CHECK, mode: "game", highlights: [{ squares: ["e1"], tone: "focus" }, { squares: ["e2"], tone: "path" }, { squares: ["e8"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "grab",
      title: "Grab with check",
      body: ["Your bishop blocks the rook's line to the king. Black's queen is on a6."],
      prompt: "Capture the queen while uncovering check.",
      board: { fen: DISC_CHECK, mode: "game" },
      solutions: [{ from: "e2", to: "a6" }],
      movableSquares: ["e2"],
      showLegalMoves: true,
      hints: ["The bishop can reach a6 along the diagonal e2, d3, c4, b5, a6."],
      legalButWrong: "That gives discovered check, but the bishop could have captured the queen at the same time.",
      illegal: "Bishops move diagonally.",
      feedback: { correct: "Queen captured with discovered check!", incorrect: "Capture the queen." },
    },
    {
      type: "info",
      id: "double",
      title: "Double check",
      body: [
        "In a double check, the moving piece and the uncovered piece both give check.",
        "Blocking or capturing can only stop one of the checks, so the king must move. Double checks are often deadly.",
      ],
      board: { fen: DOUBLE_CHECK, mode: "game", highlights: [{ squares: ["e4"], tone: "focus" }, { squares: ["e1"], tone: "focus" }] },
    },
    {
      type: "move",
      id: "give-double",
      title: "Give double check",
      body: ["Your knight blocks the rook. Move it so that both pieces check the king."],
      prompt: "Give double check.",
      board: { fen: DOUBLE_CHECK, mode: "game" },
      solutions: { goal: "double-check" },
      movableSquares: ["e4"],
      showLegalMoves: true,
      hints: ["Find a knight square that attacks e8."],
      legalButWrong: "That gives discovered check, but only one piece checks the king. Make the knight check too.",
      illegal: "Knights move in an L-shape.",
      feedback: { correct: "Double check! The king must move: nothing else can stop two checks.", incorrect: "Give double check." },
    },
    {
      type: "quiz",
      id: "only-king",
      title: "Escaping double check",
      body: ["Think about blocking and capturing."],
      question: "How can a player escape a double check?",
      options: [
        { id: "king", label: "Only by moving the king" },
        { id: "block", label: "By blocking one of the checks" },
        { id: "capture", label: "By capturing one checking piece" },
      ],
      correctOptionId: "king",
      hints: ["Blocking or capturing stops only one of the two attackers."],
      feedback: { correct: "Right. Only a king move can escape two checks at once.", incorrect: "That would leave the other check in place. Only a king move works." },
    },
    {
      type: "complete",
      id: "done",
      title: "Checks unleashed",
      body: ["You can use the most forcing checks in chess."],
      recap: ["Discovered check lets the moving piece do anything.", "Double check: two pieces check at once.", "A double check can only be answered by a king move."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 3.6 — Double Attacks                                                */
/* ------------------------------------------------------------------ */

const QUEEN_DOUBLE = "6k1/1n4pp/8/8/8/8/5PPP/1Q4K1 w - - 0 1";

const doubleAttacks: Lesson = {
  ...base,
  id: "c3-06-double-attacks",
  title: "Double Attacks",
  description: "Make two threats with one move.",
  objective: "Combine a check with an attack on an undefended piece.",
  estimatedMinutes: 4,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Two threats, one move",
      body: [
        "A double attack is any move that creates two threats at once. A fork is one kind; a check plus an attack on a loose piece is another.",
        "Look for undefended pieces and an exposed king: a queen can often hit both.",
      ],
      board: { fen: QUEEN_DOUBLE, mode: "game", highlights: [{ squares: ["b7", "g8"], tone: "capture" }] },
    },
    {
      type: "move",
      id: "queen",
      title: "Check and attack",
      body: ["Black's knight on b7 has no defender, and the diagonal to the king is open."],
      prompt: "Check the king and attack the knight with one queen move.",
      board: { fen: QUEEN_DOUBLE, mode: "game" },
      solutions: [{ from: "b1", to: "b3" }],
      then: [{ reply: { from: "g8", to: "h8" }, solutions: [{ from: "b3", to: "b7" }], prompt: "Now take the knight." }],
      showLegalMoves: true,
      hints: ["From b3, the queen sees g8 along the diagonal and b7 up the file."],
      legalButWrong: "That's legal, but it doesn't make two threats at once.",
      feedback: { correct: "Double attack: check, then a free knight.", incorrect: "Check and attack the knight." },
    },
    {
      type: "complete",
      id: "done",
      title: "Double attacks",
      body: ["Two threats are better than one."],
      recap: ["A double attack creates two threats in one move.", "Loose (undefended) pieces are ideal targets.", "Combine a check with a second threat whenever you can."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 3.7 — Removing the Defender                                         */
/* ------------------------------------------------------------------ */

const REMOVE_DEFENDER = "6k1/5ppp/5n2/6Bb/8/8/8/4K2R w - - 0 1";

const removeDefender: Lesson = {
  ...base,
  id: "c3-07-removing-defender",
  title: "Removing the Defender",
  description: "Capture the piece that protects your real target.",
  objective: "Win material by eliminating a defender first.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Who protects what?",
      body: [
        "Black's bishop on h5 is defended by the knight on f6. If your rook takes the bishop now, the knight takes your rook.",
        "But if you capture the knight first, the bishop is left with no defender.",
      ],
      board: { fen: REMOVE_DEFENDER, mode: "game", highlights: [{ squares: ["h5"], tone: "capture" }, { squares: ["f6"], tone: "focus" }] },
    },
    {
      type: "move",
      id: "line",
      title: "Remove, then win",
      body: ["Start with the defender."],
      prompt: "Capture the piece that defends the bishop.",
      board: { fen: REMOVE_DEFENDER, mode: "game" },
      solutions: [{ from: "g5", to: "f6" }],
      then: [{ reply: { from: "g7", to: "f6" }, solutions: [{ from: "h1", to: "h5" }], prompt: "The defender is gone. Take the bishop with your rook." }],
      showLegalMoves: true,
      hints: ["Your bishop on g5 can capture the knight on f6."],
      legalButWrong: "That's legal, but it doesn't remove the defender. Taking the bishop right away would lose your rook to the knight.",
      feedback: { correct: "Defender removed, bishop won. You traded a bishop for a knight and gained a whole piece.", incorrect: "Capture the defender first." },
    },
    {
      type: "complete",
      id: "done",
      title: "Defenders removed",
      body: ["You can break the chain of protection."],
      recap: ["Find which piece defends your target.", "Capture or chase the defender first.", "Then win the undefended target."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 3.8 — Basic Sacrifices                                              */
/* ------------------------------------------------------------------ */

const SMOTHERED = "r6k/6pp/7N/8/8/1Q6/8/6K1 w - - 0 1";

const sacrifices: Lesson = {
  ...base,
  id: "c3-08-sacrifices",
  title: "Basic Sacrifices",
  description: "Give up material on purpose to win something bigger.",
  objective: "Play a queen sacrifice that forces smothered mate.",
  estimatedMinutes: 5,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "Why sacrifice?",
      body: [
        "A sacrifice gives away material to force a bigger gain: checkmate, or more material back.",
        "The key is that your opponent's replies are forced. Calculate the whole line before you sacrifice.",
      ],
      board: { fen: SMOTHERED, mode: "game", highlights: [{ squares: ["g8"], tone: "target" }] },
    },
    {
      type: "move",
      id: "smothered",
      title: "Philidor's smothered mate",
      body: ["Your knight on h6 is close to Black's cornered king. One brilliant queen move forces Black to block their own king in."],
      prompt: "Sacrifice your queen with check on g8.",
      board: { fen: SMOTHERED, mode: "game" },
      solutions: [{ from: "b3", to: "g8" }],
      then: [{ reply: { from: "a8", to: "g8" }, solutions: { goal: "checkmate" }, prompt: "Black's rook had to capture. Now deliver checkmate." }],
      showLegalMoves: true,
      hints: ["The king can't take on g8 because your knight guards it, so the rook must.", "Then the knight lands on f7."],
      legalButWrong: "That's legal, but Black gets time to escape. Sacrifice the queen on g8 with check.",
      feedback: { correct: "Smothered mate! Black's own rook sealed the king in.", incorrect: "Sacrifice on g8." },
    },
    {
      type: "quiz",
      id: "when",
      title: "When to sacrifice",
      body: ["Sacrifices are exciting, but they need a reason."],
      question: "When is a sacrifice a good idea?",
      options: [
        { id: "forced", label: "When you've calculated that it forces a bigger gain" },
        { id: "fun", label: "Whenever you feel like attacking" },
        { id: "behind", label: "Only when you're already losing" },
      ],
      correctOptionId: "forced",
      hints: ["Think about forcing moves."],
      feedback: { correct: "Exactly. Calculate the forced line first.", incorrect: "Without a concrete payoff, a sacrifice just loses material." },
    },
    {
      type: "complete",
      id: "done",
      title: "Brave and accurate",
      body: ["You've played one of the most famous sacrifices in chess."],
      recap: ["A sacrifice gives material for a bigger gain.", "Forcing moves make sacrifices work.", "Calculate before you sacrifice."],
    },
  ],
};

/* ------------------------------------------------------------------ */
/* 3.9 — Tactical Combinations                                         */
/* ------------------------------------------------------------------ */

const COMBINATION = "2q3k1/3p1ppp/2n5/1B1N4/8/8/5PPP/6K1 w - - 0 1";

const combinations: Lesson = {
  ...base,
  id: "c3-09-combinations",
  title: "Tactical Combinations",
  description: "Chain two tactics together.",
  objective: "Remove a defender, then fork.",
  estimatedMinutes: 6,
  steps: [
    {
      type: "info",
      id: "idea",
      title: "One tactic sets up the next",
      body: [
        "A combination is a sequence of forcing moves that uses more than one tactic.",
        "Here Ne7+ would fork the king and queen, but the knight on c6 guards e7. Remove that guard first.",
      ],
      board: { fen: COMBINATION, mode: "game", highlights: [{ squares: ["e7"], tone: "target" }, { squares: ["c6"], tone: "focus" }] },
    },
    {
      type: "move",
      id: "line",
      title: "Remove, then fork",
      body: ["Three moves: capture the guard, fork, collect."],
      prompt: "Capture the knight that guards e7.",
      board: { fen: COMBINATION, mode: "game" },
      solutions: [{ from: "b5", to: "c6" }],
      then: [
        { reply: { from: "d7", to: "c6" }, solutions: [{ from: "d5", to: "e7" }], prompt: "The guard is gone. Fork the king and queen." },
        { reply: { from: "g8", to: "h8" }, solutions: [{ from: "e7", to: "c8" }], prompt: "Take the queen." },
      ],
      showLegalMoves: true,
      hints: ["Your bishop on b5 can capture the knight on c6."],
      legalButWrong: "That's legal, but it doesn't start the combination. Remove the knight that guards e7.",
      feedback: { correct: "Combination complete: you gave a bishop for a knight, then won the queen.", incorrect: "Start by capturing the knight." },
    },
    {
      type: "complete",
      id: "done",
      title: "Tactical foundations",
      body: ["You can combine tactics into winning sequences."],
      recap: ["Combinations chain forcing moves.", "Remove defenders to make another tactic work.", "Forks, pins, skewers and discoveries all combine."],
    },
  ],
};

export const CATEGORY_3_LESSONS: Lesson[] = [forks, pins, skewers, discovered, doubleCheck, doubleAttacks, removeDefender, sacrifices, combinations, ...CATEGORY_3_PART_2];
