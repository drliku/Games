// The directory's content. To add a game, add an entry to GAMES:
//   url: where "Play" goes. Leave it "" to show the game as "Coming soon"
//   art: key into GAME_ART below, or leave it out to use the gamepad icon
//   description: one or two sentences shown on the card
//   features: short tags shown on the card
//   about: a short paragraph shown in the "How to play" window
//   manual: the steps shown in the "How to play" window (may contain <b> and <kbd>)
window.GAMES = [
  {
    title: "Planet Quiz",
    url: "https://claude.ai/artifact/Qwji5fhESQ1q8hEZCtZkgv",
    art: "quiz",
    description: "How well do you know the Solar System? Answer against the clock and beat your best score.",
    features: ["3 difficulties", "10 questions", "High scores"],
    about: "A quick-fire quiz about the planets, moons and stars. Each round has 10 questions, and the faster you answer, the more points you get: up to 1,000 for an instant answer. Get several right in a row for a streak bonus, and learn a space fact after every question.",
    manual: [
      "Choose a difficulty: <b>Easy</b> (20 seconds per question), <b>Medium</b> (15 s) or <b>Hard</b> (12 s).",
      "Press <b>Start</b> to begin a round of 10 questions.",
      "Click one of the four answers, or press <kbd>1</kbd>–<kbd>4</kbd>. Answer fast: points drop from 1,000 to 500 as the timer runs down.",
      "Answer correctly in a row to build your <b>Streak</b> and earn up to 500 bonus points per question.",
      "At the end, see your rank, score and best streak. Press <b>Play again</b> to beat it, or <b>Menu</b> to check the <b>Highest scores</b>.",
      "Press <kbd>Esc</kbd> or <b>✕</b> to quit to the menu. The 🔊 button turns sound on or off."
    ]
  },
  {
    title: "Element Match",
    url: "https://claude.ai/artifact/XnLZ6KsrquJoLCs75mDeBK",
    art: "memory",
    description: "Flip the cards and match each chemical symbol with its element in as few moves as you can.",
    features: ["2 modes", "3 levels", "Best scores"],
    about: "A card game for the periodic table. Each pair is a symbol, like Fe, and the element it stands for, like Iron. The faster you make each match, the more points you get, and every match teaches you a fact about that element.",
    manual: [
      "Choose a mode: <b>🙈 Hide cards</b> (flip and remember) or <b>👀 Just match</b> (all cards face up).",
      "Choose a level: <b>Easy</b> (6 pairs), <b>Medium</b> (8 pairs) or <b>Hard</b> (10 pairs), then press <b>Start</b>.",
      "In <b>Hide cards</b>, all the cards show for a moment. <b>Memorize!</b> them before they flip face down.",
      "Click a symbol card and its element name card. A match stays face up; if they're <b>Not a pair</b>, they flip back.",
      "Match fast: each match is worth up to 1,000 points, dropping to 500 as the ⚡ bar runs down. Matches in a row build a <b>Combo</b> bonus.",
      "Match every pair to finish and earn up to 3 stars. Press <kbd>Esc</kbd> or <b>✕</b> to quit to the menu."
    ]
  },
  {
    title: "Neuron Maze",
    url: "https://claude.ai/artifact/6jbZJp2xA7xEw4GeRMcP4U",
    art: "maze",
    description: "Guide a signal through a maze of neurons to the brain before it fades.",
    features: ["3 mazes per run", "Sparks", "Best scores"],
    about: "Nerve signals race from neuron to neuron to reach the brain. Steer your signal through 3 mazes in a row before it fades. The faster you reach the brain, the more points you score: up to 1,000 per maze.",
    manual: [
      "Choose a level: <b>Easy</b> (small mazes), <b>Medium</b> (bigger mazes) or <b>Hard</b> (huge mazes), then press <b>Start</b>.",
      "Move the signal with the arrow keys <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> or <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>. On a phone, use the on-screen buttons, or swipe on the maze to dash down a corridor.",
      "Reach the 🧠 brain in the corner before the <b>Signal</b> bar runs out. If it fades, that maze scores nothing.",
      "Grab ✦ <b>sparks</b> on the way for 3 extra seconds and 100 bonus points each.",
      "Clear all 3 mazes to finish and earn up to 3 stars. Press <kbd>Esc</kbd> or <b>✕</b> to quit to the menu."
    ]
  },
  {
    title: "Island Connect",
    url: "https://claude.ai/artifact/V7kaHe6JDt3naPswp7fzTy",
    art: "islands",
    description: "Build wooden bridges between islands until every number is matched and the whole archipelago is linked.",
    features: ["30 levels", "Daily puzzle", "Hints"],
    about: "A calm logic puzzle. Each island shows how many bridges it needs. Link them all into one network without crossing any bridges. It's based on a real branch of maths: Euler's Königsberg bridges problem founded graph theory, and after each puzzle you can read a fun fact about bridges and maths.",
    manual: [
      "Press <b>Play</b> to start at level 1, or open <b>Level select</b> to pick an <b>Easy</b>, <b>Medium</b> or <b>Hard</b> level. Try the <b>Daily puzzle</b> for a fresh archipelago every day.",
      "Tap an island, then a neighbour, to build a bridge, or drag from one island to the other.",
      "Tap a bridge to cycle it: single → double → none. Two islands can share at most two bridges.",
      "Each island needs exactly as many bridges as its number. It turns green when it has the right amount.",
      "Bridges run only in straight lines and can't cross each other. When you finish, every island must be linked into one network.",
      "Stuck? Press <b>Hint</b> to see one logical next step. <b>Undo</b> (<kbd>Ctrl</kbd>+<kbd>Z</kbd>) takes back a move and <b>Restart</b> clears the puzzle."
    ]
  },
  {
    title: "Circuit Flow",
    url: "https://claude.ai/artifact/XWdj8wm6qpRn1frHgeGuBg",
    art: "circuit",
    description: "Rotate wire tiles to close the loop from the battery through every bulb, and learn how electricity really flows.",
    features: ["30 levels", "Zen & Daily modes", "Hints"],
    about: "A relaxing puzzle game about electricity. Turn the tiles to build a complete circuit from the battery's + terminal, through the bulbs and back to −. Along the way you'll meet series and parallel circuits, switches and short circuits, and after each level you learn a fact about how real wiring works.",
    manual: [
      "Press <b>Play</b> to start the <b>Journey</b>: 30 levels from <b>Beginner</b> to <b>Expert</b>. Try <b>Zen</b> for endless puzzles with no pressure, or the <b>Daily Challenge</b> for a new puzzle every day.",
      "Tap a tile to rotate it clockwise. Right-click to rotate it the other way.",
      "Close the loop: current flows out of <b>+</b>, through every bulb and back into <b>−</b>. Any gap leaves the circuit open and the bulbs dark.",
      "Tap a <b>switch</b> to open or close it. Watch out for <b>short circuits</b>: if + and − are joined by wire alone, current skips the bulbs.",
      "Light every bulb to finish. Solve it in par moves or fewer for 3 stars.",
      "Stuck? Press <b>Hint</b> (<kbd>H</kbd>). <b>Undo</b> (<kbd>Z</kbd>) takes back a move and <b>Reset</b> (<kbd>R</kbd>) starts over. Press <kbd>Esc</kbd> to go back."
    ]
  },
  {
    title: "Element Garden",
    url: "https://claude.ai/artifact/U3mX7TTW7cB2EuCT83hqE4",
    art: "garden",
    description: "Start with fire, water, earth and air, and combine them to grow hundreds of discoveries, from rainbows to black holes.",
    features: ["300+ elements", "Quests & Daily", "Encyclopedia"],
    about: "A discovery game about how everything is connected. Mix the four classic elements to make new ones, then mix those to go further: weather, volcanoes, life, dinosaurs, computers, rockets and the Big Bang. Every discovery adds an encyclopedia entry with a short explanation and a science fact.",
    manual: [
      "Drag an element from the <b>Collection</b> onto the garden, or tap it to add it. You start with <b>Fire</b>, <b>Water</b>, <b>Earth</b> and <b>Air</b>.",
      "Drop one element onto another to combine them. If they react, you discover something new. Try <b>Water</b> + <b>Fire</b> to start.",
      "Search, filter and sort your <b>Collection</b> as it grows. Tap ☆ to keep favourites at the top, and drag a card away to remove it from the garden.",
      "Open <b>Quests</b> for guided goals, like creating Life or launching a rocket. A tracked quest steers your hints.",
      "Play the <b>Daily</b> challenge: reach today's target within a limited number of combinations. Match par to earn 3 stars.",
      "Stuck? Press <b>Hint</b> for a combination to try. Hints recharge over time. Read your discoveries in the <b>Encyclopedia</b> and unlock <b>Achievements</b> as you go."
    ]
  },
  {
    title: "Mystery Lab",
    url: "https://claude.ai/artifact/BvxncPSRp3CE1CcbPaQKVo",
    art: "lab",
    description: "Bend light, steer steel, route water and wire circuits in 100 hands-on science puzzles.",
    features: ["4 labs", "100 experiments", "Stars & hints"],
    about: "Four science labs full of puzzles. Bounce a laser off mirrors, pull a steel ball with magnets, route water through pipes and valves, and wire up bulbs, switches and batteries. Solve each experiment in as few moves as you can for 3 stars, and learn a science fact every time you finish one.",
    manual: [
      "Press <b>Play</b> to continue, or open <b>Levels</b> to choose a lab: <b>Light Lab</b>, <b>Magnetic Maze</b>, <b>Water Works</b> or <b>Circuit Builder</b>. Each has 25 experiments, and solving one unlocks the next.",
      "<b>Light Lab:</b> tap the mirrors to turn them and bounce the laser into the crystal. Bolted mirrors can't move.",
      "<b>Magnetic Maze:</b> drag the magnet onto the board. The steel ball rolls towards it, so lead it to the green ring without rolling over a pit.",
      "<b>Water Works:</b> tap pipes to turn them and tap valves to open or close them. Connect the tap to the tank with no spills.",
      "<b>Circuit Builder:</b> drag from one metal terminal to another to lay a wire, and tap a wire to remove it. Make each bulb light the way the goal asks, without a short circuit.",
      "Match the move target (<b>3★ in …</b>) for 3 stars. Stuck? Press <b>Hint</b>, or <b>Reset</b> to start the experiment again."
    ]
  },
  {
    title: "Chess Academy",
    url: "https://claude.ai/artifact/6GGgAW2bscfRbUiK5j5xz6",
    art: "chess",
    description: "Learn chess one move at a time, from naming the squares to your first checkmate, with lessons, puzzles and a practice board.",
    features: ["Lessons", "Puzzles", "Practice board"],
    about: "A friendly chess school that starts from zero. Step-by-step lessons teach the board and how each piece moves, beginner puzzles test what you've learned, and a free practice board follows every real rule. You earn XP and achievements as you go, and a 10-course learning map shows the path from complete beginner to master. The first beginner lessons are ready now, and more are on the way.",
    manual: [
      "Open <b>Learn</b> and start with <b>Welcome to the Chessboard</b>. Each lesson explains one idea, then asks you to try it on the board.",
      "Click a piece to see its legal moves as dots, then click a square. You can also drag pieces. Rings mark squares where you can capture.",
      "Stuck on a lesson step? Press <b>Hint</b>, or <b>Reset</b> to put the board back.",
      "Try the <b>Puzzles</b> to test yourself, and use the <b>Practice</b> board to play out games. Check, checkmate, castling, en passant and promotion all work as in a real game, with <b>Undo</b>, <b>Restart</b> and <b>Flip board</b>.",
      "Follow <b>My Progress</b> and <b>Achievements</b> to see your XP, streaks and badges. Your progress is saved on your device."
    ]
  },
  {
    title: "GeoQuest",
    url: "https://claude.ai/artifact/WUF2t7tohjNqh2RrkryA5T",
    art: "geo",
    description: "Flags, capitals, mountains, rivers, landmarks and more. Name the place, or find it yourself on a real world map.",
    features: ["10 quizzes", "Map mode", "3 difficulties"],
    about: "How well do you know the world? Pick a geography quiz and start playing instantly: guess the flag, name the capital, spot the highlighted country, or test yourself on mountains, rivers, oceans, deserts and famous landmarks. You can also explore an interactive world map and tap any country to see its flag, capital and continent.",
    manual: [
      "Pick a quiz, such as <b>Guess the Flag</b>, <b>Capital Cities</b> or <b>Guess the Country</b>. Try <b>Mixed Geography</b> or <b>Random quiz</b> for a blend of everything.",
      "Choose a <b>Mode</b>: <b>Name it</b> (pick from four names), <b>Find it</b> (click the place on the map) or <b>Both</b>.",
      "Choose a <b>Difficulty</b> (<b>Easy</b>, <b>Medium</b> or <b>Hard</b>) and the <b>Number of questions</b>: 10, 20 or 50.",
      "Answer by clicking an option, or press <kbd>1</kbd>–<kbd>4</kbd>. Press <kbd>Enter</kbd> or <kbd>→</kbd> for the next question. Get several right in a row to build a streak.",
      "In map questions, drag to pan and scroll or pinch to zoom. <b>Reset view</b> brings the whole world back.",
      "At the end, see your score, accuracy and rank, from <b>Map Rookie</b> to <b>Geography Legend</b>. Open <b>Explore the map</b> to browse every country freely."
    ]
  },
  {
    title: "Timeline Master",
    url: "https://claude.ai/artifact/6GXBWgF2YJLJwwBQZyW1eb",
    art: "timeline",
    description: "Two moments from history, one with its year. Did the other happen before or after? Build the longest streak you can.",
    features: ["238 events", "3500 BC–2021", "Top scores"],
    about: "A fast history game about putting events in order. From the invention of the wheel to the first Moon landing, each round shows two real events with photos. One shows its year, and you decide whether the other came before or after it. Every answer reveals the year and a short fact about what happened.",
    manual: [
      "Press <b>Play</b> (or <kbd>Enter</kbd>) to start.",
      "One event shows its year. Guess if the other happened <b>Before</b> or <b>After</b> it. You can also press <kbd>↑</kbd> for Before and <kbd>↓</kbd> for After.",
      "Each right answer adds a point. A miss ends your streak, but the game keeps going.",
      "After each answer, read the year and the fact, then press <kbd>→</kbd> or tap to go on to the next pair.",
      "Beat your <b>Best</b> to get onto the <b>Top scores</b>. Use <b>Restart</b> to start a new run, or <b>Back to menu</b> to stop."
    ]
  },
  {
    title: "Typing Sprint",
    url: "https://claude.ai/artifact/VpawTHqRoEvGpo6RYAi584",
    art: "typing",
    description: "Type faster, learn something new. Race the clock typing words or real science facts, and watch your speed climb.",
    features: ["Words & Facts", "15–120 sec", "Live WPM"],
    about: "A clean, fast typing test. Pick how long you want to type and whether you want random words or short science facts, like how many bones are in the human body. As you type, correct letters light up and mistakes turn red. At the end you get your words per minute, accuracy and a graph of your speed through the run.",
    manual: [
      "Choose a mode, <b>Words</b> or <b>Facts</b>, and a time: <b>15</b>, <b>30</b>, <b>60</b> or <b>120</b> seconds.",
      "Click the text, or just press any key, to focus. The timer starts with your first keystroke.",
      "Type what you see. Correct letters light up and mistakes turn red. <kbd>Backspace</kbd> fixes a mistake.",
      "When time runs out, check your <b>wpm</b>, <b>accuracy</b>, <b>Correct</b> and <b>Incorrect</b> characters, <b>Raw wpm</b> and the speed graph.",
      "Press <b>Try Again</b> to repeat the same test, or <b>New Test</b> (<kbd>Tab</kbd> + <kbd>Enter</kbd>). Press <kbd>Esc</kbd> to restart mid-test.",
      "Open <b>Settings</b> to change the theme, font size, caret style, sound, and whether live WPM and accuracy show while you type."
    ]
  },
  {
    title: "Word Cross",
    url: "https://claude.ai/artifact/SoHe5NbqCmRWC1kyocCRAy",
    art: "wordcross",
    description: "Connect letters, discover words. Swipe across the letter wheel to fill a crossword, one word at a time.",
    features: ["114 puzzles", "Easy to Expert", "Bonus words"],
    about: "A relaxing word-connect crossword. Each puzzle gives you a wheel of letters and a small crossword to fill. Swipe across the letters to spell words; the right ones drop into the grid, and other real words are saved as bonus words. Tap any word you've found to read what it means.",
    manual: [
      "Press <b>Play</b> to continue, or open <b>Puzzles</b> to pick one. Puzzles go from easy to expert.",
      "Drag across the letters in the wheel, then let go to submit the word. You can also tap letters one by one and press ✓, or type on a keyboard and press <kbd>Enter</kbd>.",
      "Correct words drop into the grid. Find every word to finish the puzzle.",
      "Real words that aren't in the grid are saved to your <b>Bonus Words</b> list.",
      "Stuck? Use <b>Shuffle</b> to mix up the wheel, or a <b>Hint</b> to reveal one letter. <kbd>Backspace</kbd> deletes the last letter and <kbd>Esc</kbd> clears the word.",
      "Tap a finished word in the grid to see its meaning. Change the colour theme and sound in <b>Settings</b>."
    ]
  },
  {
    title: "WHO AM I?",
    url: "https://claude.ai/artifact/2ACSBAQUGnvnoga5N4RgdD",
    art: "whoami",
    description: "Discover history, one person at a time. Read the clues and guess which famous figure is describing themselves.",
    features: ["125 figures", "5 clues each", "No timers"],
    about: "A calm guessing game about the people who shaped history: scientists, artists, explorers and leaders, from Cleopatra and Confucius to Marie Curie and Nelson Mandela. Each mystery person describes themselves in clues that start tricky and get easier. When you guess right, meet the person behind the clues with a portrait, a short story and an interesting fact.",
    manual: [
      "Read the first clue. It's the trickiest one, written as if the mystery person is talking about themselves.",
      "Want more help? <b>Reveal the next clue</b> (or press <kbd>H</kbd>). Each new clue is easier than the last.",
      "Pick the person from four possible answers by clicking, or press <kbd>1</kbd>–<kbd>4</kbd>. Wrong guesses cost nothing, so just try again.",
      "Once you get it, read their story, what they're <b>Known for</b> and an <b>Interesting fact</b>.",
      "Press <b>Continue</b> (or <kbd>Enter</kbd>) for the next person. No timers, no scores, just history."
    ]
  },
  {
    title: "What's Next?",
    url: "https://claude.ai/artifact/DTdmtJDHkHZ1YoQHFPRk1B",
    art: "next",
    description: "Spot the pattern. Find the answer. Study a sequence of numbers, letters, shapes or colours and pick what comes next.",
    features: ["5 puzzle types", "Unlimited", "Daily Challenge"],
    about: "A quick logic game about patterns. Each puzzle shows a sequence with one piece missing: numbers that double, letters that skip, shapes that turn or colours that repeat. Work out the hidden rule and choose what comes next. After every answer you see the rule explained.",
    manual: [
      "Press <b>Start Playing</b> for unlimited puzzles, or try the <b>Daily Challenge</b>: 5 new puzzles every day.",
      "Study the sequence and find the hidden pattern. It might be <b>Numbers</b>, <b>Letters</b>, <b>Shapes</b>, <b>Colors</b> or <b>Visual logic</b>.",
      "Choose what comes next from the answer options by clicking, or press <kbd>1</kbd>–<kbd>4</kbd>.",
      "Wrong? <b>Not quite. Try again!</b> Right? You'll see the rule explained, like “Each number is multiplied by 3”.",
      "Press <b>Next Pattern</b> (or <kbd>Enter</kbd>) to keep going. New daily puzzles arrive at midnight UTC."
    ]
  },
  {
    title: "Which Came First?",
    url: "https://claude.ai/artifact/2CRkDaMcicC2CKKAa6FucJ",
    art: "first",
    description: "Two inventions. One question. Which changed the world first? Pick the older one and build your streak.",
    features: ["198 inventions", "8 categories", "Streaks"],
    about: "A minimalist history guessing game. Each round puts two real inventions side by side, from ancient chariots and clay tablets to microchips and smartphones. Pick the one that came first, then see both dates drawn to scale on a timeline, with who made it and a “Did you know?” fact.",
    manual: [
      "Look at the two inventions and choose the one that came first. Click a card, or press <kbd>←</kbd> / <kbd>1</kbd> for the left one and <kbd>→</kbd> / <kbd>2</kbd> for the right one.",
      "See if you were <b>Correct!</b> or <b>Not quite!</b>, with both dates shown on a timeline drawn to scale.",
      "Read who invented it and the <b>Did you know?</b> fact, or follow <b>Learn more</b> for the full story.",
      "Press <b>Next Comparison</b> to go on. Each right answer in a row adds to your <b>Streak</b>, and your <b>Best</b> is saved.",
      "Inventions come from 8 areas: Ancient World, Everyday Life, Industry, Science, Transportation, Communication, Computing &amp; Electronics and Medicine."
    ]
  },
  {
    title: "Physics Playground",
    url: "https://claude.ai/artifact/GnL7BzAjTYueLJYiG8Q4hQ",
    art: "physics",
    description: "Build ramps, domino runs, catapults and cars, then press play and watch real physics take over.",
    features: ["Sandbox", "7 examples", "Gravity presets"],
    about: "An open physics sandbox. Draw shapes, drop in balls, crates, dominoes, gears and pendulums, and connect them with hinges, motors, springs, ropes, chains and pulleys. Add fans, attractors and explosives, change gravity from Earth to the Moon or zero-G, then press play to see what happens. Turn on velocity and force arrows to see the physics behind every move.",
    manual: [
      "Start from scratch, or open <b>Examples</b> such as <b>Domino machine</b>, <b>Catapult</b>, <b>Rope bridge</b> or <b>Motor car</b>.",
      "Add objects from <b>Shapes</b>, <b>Surfaces</b>, <b>Mechanics</b> and <b>Forces &amp; effects</b>, or use <b>Draw shapes</b> to sketch your own ramps and tracks.",
      "Join things with the <b>Tools</b>: <b>Hinge</b>, <b>Motor</b>, <b>Weld</b>, <b>Spring</b>, <b>Rope</b>, <b>Chain</b> and <b>Pulley</b>. Select an object to change its material, mass, friction or bounciness.",
      "Press <b>Play</b> (<kbd>Space</kbd>) to run the simulation, or <b>Step forward one frame</b>. Tap an explosive during play to set it off.",
      "Open <b>Visualise</b> to show velocity and force arrows, motion trails and the centre of mass. Change <b>Gravity</b> to Earth, Moon, Mars, Jupiter or Zero-G.",
      "<kbd>Ctrl</kbd>+<kbd>Z</kbd> undoes, <kbd>Ctrl</kbd>+<kbd>D</kbd> duplicates and <kbd>Del</kbd> deletes. <b>Save</b> (<kbd>Ctrl</kbd>+<kbd>S</kbd>) keeps your build in <b>My creations</b>, or export it as JSON."
    ]
  },
  {
    title: "Still Waters",
    url: "https://claude.ai/artifact/2xzmAeCZchhwAygMwgqU95",
    art: "fishing",
    description: "A relaxing 3D fishing simulator. Cast a line, watch real fish investigate your bait, and release every catch.",
    features: ["4 locations", "14 species", "Fish encyclopedia"],
    about: "No levels, no coins, no timers. Choose a place to fish, from a cold mountain lake to a tropical reef, pick your rod, line and bait, and cast. Real fish swim, investigate and bite in their own ways. Every catch is released back into the water and unlocks an encyclopedia entry about its habitat, diet and conservation.",
    manual: [
      "Press <b>Start fishing</b>, then open <b>Locations</b> to choose the <b>Mountain Lake</b>, <b>Forest River</b>, <b>Warm Freshwater Lake</b> or <b>Tropical Reef</b>.",
      "Open <b>Equipment</b> (<kbd>E</kbd>) to choose a rod, line, bait and technique: <b>Float</b>, <b>Bottom</b> or <b>Lure fishing</b>.",
      "Hold the mouse button to charge your cast, then release to cast. Move the mouse to look around, and use <kbd>A</kbd> / <kbd>D</kbd> to change spot.",
      "Watch the float or rod tip for bites. When a fish bites, click or press <kbd>R</kbd> to set the hook.",
      "Hold to reel in, and ease off when the <b>Line tension</b> gets too high so the line doesn't snap. Then <b>Release fish</b> back into the water.",
      "Press <kbd>U</kbd> for the <b>Underwater view</b> and <kbd>F</kbd> for the <b>Fish encyclopedia</b>. Change the time of day, weather and wind in <b>Settings</b> (<kbd>Esc</kbd>)."
    ]
  },
  {
    title: "How Strong Is Your Password?",
    url: "https://claude.ai/artifact/R7G6iB17GnqQBhLUDoPBTy",
    art: "password",
    description: "Discover how hackers guess passwords, then test your instincts in head-to-head match-ups and a myth quiz.",
    features: ["Live tester", "5 match-ups", "Myth quiz"],
    about: "Passwords that look complicated often fool people but not attackers. Type a made-up password and watch the tester break it into the patterns attackers actually use, such as common passwords, words, names, dates and keyboard walks, then estimate how long it would take to guess. Two challenges test whether you can read passwords the way attackers do. Everything runs in your browser and nothing you type is sent or saved.",
    manual: [
      "In <b>Test a password</b>, type a <b>fictional</b> password or press <b>Try an example</b>. Use made-up examples only.",
      "Read the strength meter, <b>Length</b>, <b>Variety</b> and <b>Entropy</b>, and the <b>Time to crack</b> in four attack scenarios.",
      "Open <b>How an attacker reads it</b> to see the password split into parts, like a name plus a birth year.",
      "In <b>Which password is stronger?</b>, pick the one you think takes longer to guess in each of five match-ups, then press <b>Next round</b> and <b>See results</b>.",
      "In <b>True or false?</b>, judge popular password advice, some of it out of date, and read why after each answer.",
      "Finish with <b>Protect your digital life</b>: unique passwords, a password manager, multifactor login and passkeys."
    ]
  }
];

(function () {
  "use strict";

  const GAMES = window.GAMES;
  const $ = (id) => document.getElementById(id);
  const NAVY = "#304169", CORAL = "#f78677", SKY = "#6cb6ec", CREAM = "#fdf2f0", SOFT = "#f9dcd6";

  // Word Cross thumbnail: the game's puzzle #27 (letters B R O W N) in its default
  // "Brain Maze" theme. ROW, OWN and BROWN are found; WORN is being swiped on the wheel.
  function wordCrossArt() {
    const placements = [["ROW", 0, 0, "down"], ["OWN", 1, 0, "across"], ["NOW", 0, 3, "across"], ["WORN", 0, 5, "down"], ["NOR", 1, 2, "down"], ["BROWN", 3, 1, "across"]];
    const found = ["ROW", "OWN", "BROWN"];
    const cells = {};
    placements.forEach(([word, r, c, dir]) => [...word].forEach((ch, i) => {
      const key = dir === "down" ? `${r + i},${c}` : `${r},${c + i}`;
      cells[key] = cells[key] || { ch, on: false };
      if (found.includes(word)) cells[key].on = true;
    }));
    const S = 23, G = 3, X0 = 18, Y0 = 40;
    const grid = Object.entries(cells).map(([key, { ch, on }]) => {
      const [r, c] = key.split(",").map(Number), x = X0 + c * (S + G), y = Y0 + r * (S + G);
      return on
        ? `<rect x="${x}" y="${y}" width="${S}" height="${S}" rx="4" fill="url(#wc-tile)"/><text x="${x + S / 2}" y="${y + S / 2 + 4.6}" font-family="Poppins, sans-serif" font-weight="700" font-size="13" fill="#fff" text-anchor="middle">${ch}</text>`
        : `<rect x="${x}" y="${y}" width="${S}" height="${S}" rx="4" fill="#1e2850" stroke="rgba(255,255,255,.06)"/>`;
    }).join("");

    const cx = 244, cy = 104, R = 34;
    const letters = ["B", "R", "O", "W", "N"].map((ch, i) => {
      const a = -Math.PI / 2 + i * (2 * Math.PI / 5);
      return { ch, x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) };
    });
    const at = (ch) => letters.find((l) => l.ch === ch);
    const path = ["W", "O", "R"].map(at);
    const swipe = path.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("");

    return `
      <defs>
        <linearGradient id="wc-tile" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f37064"/><stop offset="1" stop-color="#f68b74"/></linearGradient>
        <radialGradient id="wc-glow" cx=".5" cy="0" r=".8"><stop offset="0" stop-color="#f37064" stop-opacity=".22"/><stop offset="1" stop-color="#f37064" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="320" height="180" fill="#131a33"/>
      <rect width="320" height="180" fill="url(#wc-glow)"/>
      <text x="18" y="26" font-family="Poppins, sans-serif" font-weight="700" font-size="9" letter-spacing=".8" fill="#94a3b8">PUZZLE 27</text>
      ${grid}
      <rect x="${cx - 26}" y="22" width="52" height="22" rx="8" fill="#f37064"/>
      <text x="${cx}" y="37.5" font-family="Poppins, sans-serif" font-weight="800" font-size="13" letter-spacing="1.5" fill="#243056" text-anchor="middle">WOR</text>
      <circle cx="${cx}" cy="${cy}" r="52" fill="#18213f" stroke="rgba(255,255,255,.08)"/>
      <path d="${swipe}" fill="none" stroke="#f37064" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>
      ${letters.map(({ ch, x, y }) => {
        const on = path.some((p) => p.ch === ch);
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" fill="${on ? "#f37064" : "#283563"}"/>` +
          `<text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" font-family="Poppins, sans-serif" font-weight="700" font-size="14" fill="${on ? "#243056" : "#fff"}" text-anchor="middle">${ch}</text>`;
      }).join("")}`;
  }

  // GeoQuest thumbnail: a "Guess the Country" question in the game's dark colours.
  // Brazil is highlighted on a simple world map (rough outlines from lon/lat points)
  // and picked as the right answer on the question card.
  function geoArt() {
    const px = ([lon, lat]) => `${(12 + (lon + 170) * 0.53).toFixed(1)},${(26 + (78 - lat) * 0.92).toFixed(1)}`;
    const shape = (pts) => "M" + pts.map(px).join("L") + "Z";
    const land = [
      [[-165, 65], [-140, 70], [-95, 72], [-80, 63], [-60, 55], [-55, 48], [-70, 43], [-76, 35], [-81, 25], [-90, 29], [-97, 26], [-105, 20], [-95, 16], [-85, 12], [-78, 8], [-83, 9], [-90, 14], [-105, 22], [-112, 30], [-117, 33], [-124, 40], [-125, 49], [-135, 58], [-152, 60], [-165, 62]],
      [[-52, 82], [-25, 82], [-20, 70], [-42, 60], [-55, 68]],
      [[-78, 8], [-60, 10], [-50, 2], [-35, -6], [-40, -22], [-48, -28], [-58, -38], [-65, -55], [-72, -50], [-75, -40], [-71, -18], [-81, -5], [-80, 0]],
      [[-10, 36], [-9, 43], [-2, 48], [-5, 58], [5, 62], [15, 70], [30, 71], [40, 66], [45, 55], [40, 45], [30, 45], [25, 40], [15, 38], [5, 43], [0, 38]],
      [[-6, 50], [2, 52], [-2, 58], [-6, 56]],
      [[-17, 15], [-17, 22], [-10, 30], [-5, 36], [10, 37], [20, 32], [32, 31], [35, 25], [43, 12], [51, 12], [40, -2], [40, -15], [33, -26], [20, -35], [15, -28], [12, -15], [9, -1], [8, 4], [-5, 5], [-15, 10]],
      [[40, 45], [45, 55], [40, 66], [60, 70], [80, 73], [105, 76], [140, 72], [170, 68], [175, 62], [160, 58], [140, 52], [142, 46], [130, 42], [122, 40], [120, 30], [110, 20], [106, 10], [100, 13], [98, 8], [92, 22], [80, 15], [77, 8], [72, 20], [66, 25], [57, 25], [52, 16], [44, 13], [35, 30], [36, 36]],
      [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -28], [150, -37], [140, -38], [131, -31], [115, -34]],
      [[130, 33], [136, 35], [141, 41], [140, 36]]
    ];
    const brazil = [[-60, 5], [-50, 2], [-35, -6], [-40, -22], [-48, -28], [-55, -32], [-58, -28], [-58, -20], [-62, -15], [-70, -10], [-73, -5], [-68, 0], [-62, 2]];
    const [bx, by] = px([-52, -11]).split(",").map(Number);
    const options = [["Peru", 0], ["Brazil", 1], ["Argentina", 0], ["Colombia", 0]];

    return `
      <rect width="320" height="180" fill="#121a33"/>
      <rect x="8" y="14" width="196" height="152" rx="12" fill="#18234a"/>
      <g stroke="rgba(255,255,255,.05)" stroke-width="1">
        ${[40, 70, 100, 130].map((y) => `<path d="M8 ${y}h196"/>`).join("")}${[50, 90, 130, 170].map((x) => `<path d="M${x} 14v152"/>`).join("")}
      </g>
      <g fill="#33406e" stroke="#121a33" stroke-width="1" stroke-linejoin="round">${land.map((p) => `<path d="${shape(p)}"/>`).join("")}</g>
      <path d="${shape(brazil)}" fill="#f37064" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="${bx}" cy="${by}" r="16" fill="none" stroke="#f37064" stroke-width="1.5" opacity=".6"/>
      <circle cx="${bx}" cy="${by}" r="24" fill="none" stroke="#f37064" stroke-width="1" opacity=".3"/>
      <rect x="212" y="14" width="100" height="152" rx="12" fill="#1c2750"/>
      <text x="222" y="31" font-family="Poppins, sans-serif" font-weight="700" font-size="7.5" letter-spacing=".8" fill="#f37064">QUESTION 4/10</text>
      <text x="222" y="46" font-family="Poppins, sans-serif" font-weight="700" font-size="9.5" fill="#fff">Which country</text>
      <text x="222" y="58" font-family="Poppins, sans-serif" font-weight="700" font-size="9.5" fill="#fff">is highlighted?</text>
      ${options.map(([name, ok], i) => {
        const y = 68 + i * 23;
        return `<rect x="220" y="${y}" width="84" height="18" rx="6" fill="${ok ? "rgba(52,199,120,.18)" : "#26325f"}" stroke="${ok ? "#34c778" : "rgba(255,255,255,.08)"}"/>` +
          `<text x="228" y="${y + 12.2}" font-family="Poppins, sans-serif" font-weight="600" font-size="8" fill="${ok ? "#7be3a8" : "#c9d0ea"}">${i + 1}  ${name}</text>` +
          (ok ? `<path d="m290 ${y + 9} 3 3 5-6" fill="none" stroke="#34c778" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` : "");
      }).join("")}`;
  }

  // Chess Academy thumbnail: the app's green-and-cream board in the "How Knights Move" lesson.
  // The knight on d4 is selected, with its legal moves as dots and a capture ring on f5.
  function chessArt() {
    const SQ = 19, BX = 22, BY = 14;
    const sx = (file) => BX + file * SQ, sy = (rank) => BY + (8 - rank) * SQ;
    let squares = "";
    for (let r = 1; r <= 8; r++) for (let f = 0; f < 8; f++)
      squares += `<rect x="${sx(f)}" y="${sy(r)}" width="${SQ}" height="${SQ}" fill="${(f + r) % 2 ? "#eeeed2" : "#769656"}"/>`;
    const centre = (f, r) => [sx(f) + SQ / 2, sy(r) + SQ / 2];
    const piece = (glyph, f, r, white) => {
      const [x, y] = centre(f, r);
      return `<text x="${x}" y="${y + 6}" font-size="17" text-anchor="middle" font-family="'Segoe UI Symbol', 'Noto Sans Symbols 2', 'DejaVu Sans', serif"` +
        ` fill="${white ? "#fff" : "#222e5a"}" stroke="${white ? "#222e5a" : "#fff"}" stroke-width="${white ? 1.3 : .6}" paint-order="stroke">${glyph}</text>`;
    };
    const moves = [[1, 3], [1, 5], [2, 2], [2, 6], [4, 2], [4, 6], [5, 3]]; // f5 (5,5) is the capture
    const dots = moves.map(([f, r]) => { const [x, y] = centre(f, r); return `<circle cx="${x}" cy="${y}" r="3.4" fill="rgba(34,46,90,.28)"/>`; }).join("");
    const [cx, cy] = centre(5, 5);

    return `
      <rect width="320" height="180" fill="#fbf8f6"/>
      <rect x="${BX - 3}" y="${BY - 3}" width="${SQ * 8 + 6}" height="${SQ * 8 + 6}" rx="6" fill="#fff" stroke="#ebe2de"/>
      ${squares}
      <rect x="${sx(3)}" y="${sy(4)}" width="${SQ}" height="${SQ}" fill="#f07164" opacity=".55"/>
      ${dots}
      <circle cx="${cx}" cy="${cy}" r="8.2" fill="none" stroke="rgba(34,46,90,.32)" stroke-width="2.6"/>
      ${piece("♚", 6, 8, false)}${piece("♟", 5, 5, false)}${piece("♟", 6, 7, false)}${piece("♟", 7, 7, false)}
      ${piece("♞", 3, 4, true)}${piece("♚", 4, 1, true)}${piece("♟", 3, 2, true)}${piece("♟", 4, 2, true)}
      <rect x="190" y="26" width="116" height="128" rx="12" fill="#fff" stroke="#ebe2de"/>
      <rect x="202" y="38" width="54" height="16" rx="8" fill="#fde8e4"/>
      <text x="229" y="49.5" font-family="Poppins, sans-serif" font-weight="700" font-size="8" letter-spacing=".8" fill="#d2513f" text-anchor="middle">LESSON 6</text>
      <text x="202" y="74" font-family="Poppins, sans-serif" font-weight="700" font-size="13" fill="#222e5a">How Knights</text>
      <text x="202" y="90" font-family="Poppins, sans-serif" font-weight="700" font-size="13" fill="#222e5a">Move</text>
      <text x="202" y="106" font-family="Poppins, sans-serif" font-weight="500" font-size="8.5" fill="#565f80">Jump in an L-shape</text>
      <rect x="202" y="116" width="92" height="6" rx="3" fill="#f4eeeb"/>
      <rect x="202" y="116" width="62" height="6" rx="3" fill="#f07164"/>
      <rect x="202" y="130" width="44" height="14" rx="7" fill="#f8eed6"/>
      <text x="224" y="140" font-family="Poppins, sans-serif" font-weight="700" font-size="8" fill="#a87a1c" text-anchor="middle">+10 XP</text>
      <circle cx="286" cy="137" r="8" fill="#e3f2e8"/>
      <path d="m282.5 137 2.5 2.5 4.5-5" fill="none" stroke="#4f9b6a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  // Island Connect thumbnail: the game's menu puzzle, mid-solve, in the game's day colours.
  // The last bridge (3 → 1) is being dragged in, so those two islands aren't green yet.
  function islandArt() {
    const px = (c) => 40 + c * 40, py = (r) => 46 + r * 44;
    const islands = [[0, 0, 2, 1], [3, 0, 4, 1], [6, 0, 1, 1], [0, 2, 1, 1], [3, 2, 3, 0], [6, 2, 1, 0]]; // col, row, number, done
    const bridges = [[0, 1, 1], [1, 2, 1], [0, 3, 1], [1, 4, 2]];                                   // from, to, count

    const deck = (x1, y1, x2, y2) => {
      const h = y1 === y2, len = h ? x2 - x1 : y2 - y1, planks = Math.floor(len / 6);
      const gaps = Array.from({ length: planks - 1 }, (_, k) => {
        const o = (k + 1) * (len / planks);
        return h ? `M${x1 + o} ${y1 - 5}v10` : `M${x1 - 5} ${y1 + o}h10`;
      }).join("");
      const rails = h ? `M${x1} ${y1 - 5.5}H${x2}M${x1} ${y1 + 5.5}H${x2}` : `M${x1 - 5.5} ${y1}V${y2}M${x1 + 5.5} ${y1}V${y2}`;
      return (h
        ? `<rect x="${x1}" y="${y1 - 2}" width="${len}" height="10" rx="2" fill="rgba(18,92,112,.22)"/><rect x="${x1}" y="${y1 - 5}" width="${len}" height="10" rx="1.5" fill="#c48b5c"/>`
        : `<rect x="${x1 - 3}" y="${y1}" width="10" height="${len}" rx="2" fill="rgba(18,92,112,.22)"/><rect x="${x1 - 5}" y="${y1}" width="10" height="${len}" rx="1.5" fill="#c48b5c"/>`) +
        `<path d="${gaps}" stroke="#9c6a42" stroke-width="1.2"/><path d="${rails}" stroke="#7d5233" stroke-width="1.6" stroke-linecap="round"/>`;
    };
    const bridge = ([a, b, n]) => {
      const [c1, r1] = islands[a], [c2, r2] = islands[b], h = r1 === r2;
      const offs = n === 2 ? [-6.5, 6.5] : [0];
      return offs.map((o) => h
        ? deck(px(c1) + 20, py(r1) + o, px(c2) - 20, py(r1) + o)
        : deck(px(c1) + o, py(r1) + 16, px(c1) + o, py(r2) - 16)).join("");
    };

    const tree = (x, y, s) =>
      `<ellipse cx="${x}" cy="${y + 4 * s}" rx="${5 * s}" ry="${2 * s}" fill="rgba(40,80,30,.25)"/>` +
      `<rect x="${x - 1.2 * s}" y="${y - 1 * s}" width="${2.4 * s}" height="${5 * s}" fill="#9a6a45"/>` +
      `<circle cx="${x}" cy="${y - 4 * s}" r="${5 * s}" fill="#5aa865"/><circle cx="${x - 1.5 * s}" cy="${y - 5.5 * s}" r="${2.2 * s}" fill="#8ed37c"/>`;
    const island = ([c, r, n, done], i) => {
      const x = px(c), y = py(r);
      return `
        <ellipse cx="${x}" cy="${y + 9}" rx="27" ry="17" fill="rgba(18,92,112,.22)"/>
        <ellipse cx="${x}" cy="${y + 1}" rx="27" ry="19" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="2.5" stroke-dasharray="8 6"/>
        ${done ? `<ellipse cx="${x}" cy="${y + 1}" rx="30" ry="22" fill="#57b97a" opacity=".18"/>` : ""}
        <ellipse cx="${x}" cy="${y + 5}" rx="23" ry="15" fill="#c99566"/>
        <ellipse cx="${x}" cy="${y}" rx="23" ry="15" fill="#f6dfae"/>
        <ellipse cx="${x - 1}" cy="${y - 2}" rx="17" ry="10" fill="#8fcf7b" stroke="#79bb68" stroke-width="1.5"/>
        ${tree(x + (i % 2 ? -13 : 13), y - 6, 0.9)}
        <circle cx="${x}" cy="${y + 2}" r="11.5" fill="rgba(0,0,0,.15)"/>
        <circle cx="${x}" cy="${y}" r="11.5" fill="#fff"/>
        <circle cx="${x}" cy="${y}" r="9" fill="${done ? "#57b97a" : "#fffaf0"}"/>
        <text x="${x}" y="${y + 4.6}" font-family="Poppins, sans-serif" font-weight="700" font-size="13" fill="${done ? "#fff" : "#4b5b63"}" text-anchor="middle">${n}</text>`;
    };

    return `
      <defs><linearGradient id="ic-ocean" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9be3df"/><stop offset="1" stop-color="#58bccc"/></linearGradient></defs>
      <rect width="320" height="180" fill="url(#ic-ocean)"/>
      <ellipse cx="90" cy="30" rx="160" ry="70" fill="#fff" opacity=".14"/>
      <g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45">
        <path d="M14 98q8-6 16 0t16 0M92 160q8-6 16 0t16 0M200 104q8-6 16 0t16 0M270 160q8-6 16 0t16 0M168 16q8-6 16 0t16 0"/>
      </g>
      ${bridges.map(bridge).join("")}
      ${islands.map(island).join("")}
      <path d="M${px(3) + 22} ${py(2)}H${px(6) - 22}" stroke="#fff" stroke-width="3.5" stroke-dasharray="5 7" stroke-linecap="round" opacity=".9"/>
      <circle cx="${px(6) - 26}" cy="${py(2)}" r="4" fill="#fff" opacity=".9"/>`;
  }

  // Neuron Maze thumbnail: a mid-game frame drawn the way the game draws it
  // (same maze generator, colours, signal, trail, sparks and brain), from a fixed seed.
  function mazeArt() {
    const COLS = 8, ROWS = 4, CELL = 34, X0 = 24, Y0 = 22;
    let seed = 3;
    const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const DIRS = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]]; // dx, dy, wall bit, opposite bit
    const inside = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;

    // Recursive backtracker, as in the game
    const cells = new Array(COLS * ROWS).fill(15), seen = new Uint8Array(COLS * ROWS), stack = [0];
    seen[0] = 1;
    while (stack.length) {
      const i = stack[stack.length - 1], x = i % COLS, y = (i / COLS) | 0;
      const opts = DIRS.filter(([dx, dy]) => inside(x + dx, y + dy) && !seen[(y + dy) * COLS + x + dx]);
      if (!opts.length) { stack.pop(); continue; }
      const [dx, dy, bit, opp] = opts[Math.floor(rnd() * opts.length)], n = (y + dy) * COLS + x + dx;
      cells[i] &= ~bit; cells[n] &= ~opp; seen[n] = 1; stack.push(n);
    }

    // Route from the start (bottom left) to the brain (top right)
    const start = (ROWS - 1) * COLS, goal = COLS - 1, prev = new Int32Array(COLS * ROWS).fill(-1), queue = [start];
    prev[start] = start;
    while (queue.length) {
      const i = queue.shift(), x = i % COLS, y = (i / COLS) | 0;
      DIRS.forEach(([dx, dy, bit]) => {
        const n = (y + dy) * COLS + x + dx;
        if (!(cells[i] & bit) && inside(x + dx, y + dy) && prev[n] === -1) { prev[n] = i; queue.push(n); }
      });
    }
    const route = [];
    for (let i = goal; ; i = prev[i]) { route.unshift(i); if (i === start) break; }

    const cx = (i) => X0 + (i % COLS) * CELL + CELL / 2, cy = (i) => Y0 + ((i / COLS) | 0) * CELL + CELL / 2;
    const f = (n) => n.toFixed(1);

    let walls = "";
    cells.forEach((c, i) => {
      const x = X0 + (i % COLS) * CELL, y = Y0 + ((i / COLS) | 0) * CELL;
      if (c & 1) walls += `M${x} ${y}h${CELL}`;
      if (c & 8) walls += `M${x} ${y}v${CELL}`;
      if (i % COLS === COLS - 1 && c & 2) walls += `M${x + CELL} ${y}v${CELL}`;
      if (i >= (ROWS - 1) * COLS && c & 4) walls += `M${x} ${y + CELL}h${CELL}`;
    });

    // The signal is about halfway along, with its trail behind it and sparks still ahead
    const at = Math.floor(route.length * 0.55), here = route[at];
    const trail = route.slice(0, at + 1).map((i, k) => `${k ? "L" : "M"}${cx(i)} ${cy(i)}`).join("");
    const ahead = route.slice(at + 2, -1);
    const off = cells.map((_, i) => i).filter((i) => !route.includes(i));
    const sparks = [ahead[Math.floor(ahead.length / 2)], off[Math.floor(off.length / 3)]].filter((i) => i !== undefined);

    const spark = (i) => {
      const r = CELL * 0.22;
      const pts = Array.from({ length: 8 }, (_, k) => {
        const a = (k / 8) * Math.PI * 2 + 0.3, rr = k % 2 ? r * 0.35 : r;
        return `${f(cx(i) + Math.cos(a) * rr)},${f(cy(i) + Math.sin(a) * rr)}`;
      }).join(" ");
      return `<circle cx="${cx(i)}" cy="${cy(i)}" r="${f(r * 1.3)}" fill="#f2d45c" opacity=".22"/><polygon points="${pts}" fill="#f2d45c"/>`;
    };

    const br = CELL * 0.36, bx = cx(goal), by = cy(goal);
    const brain =
      `<circle cx="${bx}" cy="${by}" r="${f(br * 1.5)}" fill="#f3dcd6" opacity=".22"/>` +
      [[-0.45, 0.05, 0.55], [0.45, 0.05, 0.55], [-0.2, -0.3, 0.5], [0.25, -0.3, 0.5], [0, 0.25, 0.5]]
        .map(([x, y, r]) => `<circle cx="${f(bx + x * br)}" cy="${f(by + y * br)}" r="${f(r * br)}" fill="#f3dcd6"/>`).join("") +
      `<path d="M${bx} ${f(by - br * 0.6)}Q${f(bx + br * 0.15)} ${f(by - br * 0.1)} ${bx} ${f(by + br * 0.5)}` +
      `M${f(bx - br * 0.55)} ${f(by - br * 0.1)}Q${f(bx - br * 0.3)} ${f(by + br * 0.05)} ${f(bx - br * 0.5)} ${f(by + br * 0.3)}` +
      `M${f(bx + br * 0.55)} ${f(by - br * 0.1)}Q${f(bx + br * 0.3)} ${f(by + br * 0.05)} ${f(bx + br * 0.5)} ${f(by + br * 0.3)}"` +
      ` fill="none" stroke="#d9b3aa" stroke-width="2" stroke-linecap="round"/>`;

    const sr = CELL * 0.27;
    return `
      <rect width="320" height="180" fill="#353e5c"/>
      <path d="${walls}" fill="none" stroke="#6c86a6" stroke-width="4.5" stroke-linecap="round"/>
      ${sparks.map(spark).join("")}
      ${brain}
      <path d="${trail}" fill="none" stroke="#f2d45c" stroke-width="3" stroke-dasharray="5.5 4.8" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${cx(here)}" cy="${cy(here)}" r="${f(sr * 1.8)}" fill="#d4877e" opacity=".3"/>
      <circle cx="${cx(here)}" cy="${cy(here)}" r="${f(sr * 1.3)}" fill="#d4877e" opacity=".35"/>
      <circle cx="${cx(here)}" cy="${cy(here)}" r="${f(sr)}" fill="#d4877e"/>`;
  }

  // Circuit Flow thumbnail: a solved board in the game's dark colours. The loop runs from the
  // battery round two bulbs and back; the dead-end tiles in the middle carry no current.
  function circuitArt() {
    const cx = (c) => 35 + c * 50, cy = (r) => 40 + r * 50;
    const tiles = [0, 1, 2].map((r) => [0, 1, 2, 3, 4, 5].map((c) =>
      `<rect x="${cx(c) - 22}" y="${cy(r) - 22}" width="44" height="44" rx="5" fill="${r === 1 && c > 0 && c < 5 && c !== 2 && c !== 3 ? "#1d274f" : "#222d58"}"/>`).join("")).join("");
    const loop = `M${cx(0)} ${cy(1)}V${cy(0)}H${cx(5)}V${cy(2)}H${cx(0)}Z`;
    const bulb = (x, y) =>
      `<circle cx="${x}" cy="${y}" r="20" fill="rgba(255,200,90,.35)"/>` +
      `<circle cx="${x}" cy="${y}" r="12" fill="#ffd166" stroke="#ffd166" stroke-width="2.5"/>` +
      `<path d="M${x - 5} ${y + 2}q2.5-6 5 0t5 0" fill="none" stroke="#fff6d8" stroke-width="2.2" stroke-linecap="round"/>`;
    const bx = cx(0), by = cy(1);
    return `
      <rect width="320" height="180" fill="#19224a"/>
      ${tiles}
      <path d="M${cx(2)} ${cy(1)}H${cx(3) + 10}M${cx(2)} ${cy(1)}V${cy(1) + 14}" fill="none" stroke="#3b4778" stroke-width="7" stroke-linecap="round"/>
      <path d="${loop}" fill="none" stroke="rgba(243,115,103,.3)" stroke-width="16" stroke-linejoin="round"/>
      <path d="${loop}" fill="none" stroke="#f37367" stroke-width="6" stroke-linejoin="round"/>
      <path d="${loop}" fill="none" stroke="rgba(255,238,233,.92)" stroke-width="2.2" stroke-dasharray="5 17" stroke-linecap="round" opacity=".8"/>
      <rect x="${bx - 14}" y="${by - 18}" width="28" height="36" rx="5" fill="#232f5b" stroke="#f37367" stroke-width="2.5"/>
      <path d="M${bx - 5} ${by - 9}h10M${bx} ${by - 14}v10" stroke="#f37367" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M${bx - 5} ${by + 9}h10" stroke="#a8b0d4" stroke-width="2.4" stroke-linecap="round"/>
      ${bulb(cx(3), cy(0))}
      ${bulb(cx(5), cy(1))}`;
  }

  // Element Garden thumbnail: the game's dark canvas, mid-combine. Fire is dropped onto Water
  // and Steam sparks into the garden; Earth and Air wait to the side.
  function gardenArt() {
    const icons = {
      water: `<path d="M0-8c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z" fill="#7dd3c0"/>`,
      fire: `<path d="M0-9c5 5 7 8 7 11a7 7 0 0 1-14 0c0-3 2-5 3-7 1 3 2 4 4 4-1-3-1-6 0-8z" fill="#fab387"/><path d="M0 0c2 2 3 3 3 5a3 3 0 0 1-6 0c0-2 1-3 3-5z" fill="#ffd480"/>`,
      earth: `<path d="M-8 6 -2-6 2 0 4-3 9 6z" fill="#e0b88f"/>`,
      air: `<path d="M-8-3h9a3 3 0 1 0-3-3M-8 2h12a3 3 0 1 1-3 3" fill="none" stroke="#b4befe" stroke-width="2" stroke-linecap="round"/>`,
      steam: `<g fill="#e9edf9"><circle cx="-4" cy="1" r="4.5"/><circle cx="2" cy="-2" r="5.5"/><circle cx="6" cy="2" r="4"/><rect x="-8" y="1" width="18" height="5" rx="2.5"/></g>`
    };
    const chip = (x, y, w, name, label, accent, opts = {}) => `
      <g transform="translate(${x} ${y})${opts.rot ? ` rotate(${opts.rot})` : ""}" opacity="${opts.dim ? ".45" : "1"}">
        ${opts.lift ? `<rect x="2" y="6" width="${w}" height="32" rx="11" fill="rgba(0,0,0,.4)"/>` : ""}
        ${opts.glow ? `<rect x="-6" y="-6" width="${w + 12}" height="44" rx="16" fill="${accent}" opacity=".16"/>` : ""}
        <rect width="${w}" height="32" rx="11" fill="#1a2340" stroke="${accent}" stroke-width="${opts.glow ? 2.5 : 1.5}"/>
        <circle cx="17" cy="16" r="11" fill="${accent}" opacity=".16"/>
        <g transform="translate(17 16)">${icons[name]}</g>
        <text x="33" y="20.5" font-family="Poppins, sans-serif" font-weight="600" font-size="12" fill="#e9edf9">${label}</text>
      </g>`;
    const sparkle = (x, y, r, c) => `<path d="M${x} ${y - r}l${r * 0.28} ${r * 0.72} ${r * 0.72} ${r * 0.28}-${r * 0.72} ${r * 0.28}-${r * 0.28} ${r * 0.72}-${r * 0.28}-${r * 0.72}-${r * 0.72}-${r * 0.28} ${r * 0.72}-${r * 0.28}z" fill="${c}"/>`;
    const dots = Array.from({ length: 9 }, (_, c) => Array.from({ length: 5 }, (_, r) =>
      `<circle cx="${20 + c * 35}" cy="${18 + r * 36}" r="1" fill="#fff" opacity=".07"/>`).join("")).join("");
    return `
      <defs>
        <radialGradient id="eg-glow-a" cx=".78" cy="-.1" r=".9"><stop offset="0" stop-color="#b4befe" stop-opacity=".16"/><stop offset="1" stop-color="#b4befe" stop-opacity="0"/></radialGradient>
        <radialGradient id="eg-glow-b" cx=".1" cy="1.1" r=".8"><stop offset="0" stop-color="#9be7c4" stop-opacity=".14"/><stop offset="1" stop-color="#9be7c4" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="320" height="180" fill="#0d1220"/>
      <rect width="320" height="180" fill="url(#eg-glow-a)"/>
      <rect width="320" height="180" fill="url(#eg-glow-b)"/>
      ${dots}
      ${chip(20, 18, 74, "earth", "Earth", "#e0b88f", { dim: true })}
      ${chip(236, 136, 64, "air", "Air", "#b4befe", { dim: true })}
      ${chip(30, 92, 82, "water", "Water", "#7dd3c0")}
      <path d="M60 158q20-14 44-30" fill="none" stroke="#fab387" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round" opacity=".6"/>
      ${chip(92, 112, 72, "fire", "Fire", "#fab387", { rot: -6, lift: true })}
      <circle cx="116" cy="106" r="16" fill="#ffd480" opacity=".18"/>
      ${sparkle(116, 106, 9, "#ffd480")}
      <path d="M134 94q30-28 58-34" fill="none" stroke="#9be7c4" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round" opacity=".7"/>
      ${chip(196, 40, 84, "steam", "Steam", "#9be7c4", { glow: true })}
      ${sparkle(290, 30, 6, "#ffd480")}
      ${sparkle(186, 84, 4.5, "#9be7c4")}
      ${sparkle(272, 88, 3.5, "#ffd480")}`;
  }

  // ---------- Card illustrations (viewBox 0 0 320 180) ----------
  const GAME_ART = {
    quiz: `
      <rect width="320" height="180" fill="${NAVY}"/>
      <g fill="#fff" opacity=".6"><circle cx="28" cy="26" r="1.5"/><circle cx="296" cy="150" r="1.5"/><circle cx="270" cy="24" r="1.2"/></g>
      <rect x="60" y="22" width="200" height="40" rx="10" fill="#fff"/>
      <text x="160" y="48" font-family="Poppins, sans-serif" font-weight="700" font-size="15" fill="${NAVY}" text-anchor="middle">Which planet is biggest?</text>
      <rect x="60" y="74" width="96" height="34" rx="8" fill="#3d4f86"/><rect x="164" y="74" width="96" height="34" rx="8" fill="${CORAL}"/>
      <rect x="60" y="116" width="96" height="34" rx="8" fill="#3d4f86"/><rect x="164" y="116" width="96" height="34" rx="8" fill="#3d4f86"/>
      <g font-family="Poppins, sans-serif" font-weight="600" font-size="13" fill="#fff" text-anchor="middle">
        <text x="108" y="96">Mars</text><text x="212" y="96">Jupiter</text><text x="108" y="138">Venus</text><text x="212" y="138">Earth</text>
      </g>
      <path d="m244 84 5 6 9-11" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
    memory: `
      <rect width="320" height="180" fill="${CREAM}"/>
      ${[0, 1, 2, 3].map((c) => [0, 1].map((r) => {
        const x = 52 + c * 56, y = 30 + r * 66;
        const face = { "0,0": ["Fe", CORAL], "2,1": ["Iron", CORAL], "1,1": ["O", SKY] }[c + "," + r];
        return face
          ? `<rect x="${x}" y="${y}" width="46" height="56" rx="8" fill="#fff" stroke="${face[1]}" stroke-width="3"/>` +
            `<text x="${x + 23}" y="${y + 34}" font-family="Poppins, sans-serif" font-weight="700" font-size="${face[0].length > 2 ? 12 : 18}" fill="${NAVY}" text-anchor="middle">${face[0]}</text>`
          : `<rect x="${x}" y="${y}" width="46" height="56" rx="8" fill="${NAVY}"/>` +
            `<circle cx="${x + 23}" cy="${y + 28}" r="9" fill="none" stroke="${SOFT}" stroke-width="2" opacity=".6"/>`;
      }).join("")).join("")}
      <path d="M98 58c40-30 96-10 104 30" fill="none" stroke="${CORAL}" stroke-width="2.5" stroke-dasharray="4 5" stroke-linecap="round"/>`,
    maze: mazeArt(),
    islands: islandArt(),
    // Mystery Lab: a Light Lab board in the game's colours. The laser bounces off
    // three mirrors around a wall and lights the crystal.
    lab: `
      <defs><pattern id="ml-dots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="1.6" fill="rgba(255,255,255,.14)"/></pattern></defs>
      <rect width="320" height="180" fill="#2c3163"/>
      <rect width="320" height="180" fill="url(#ml-dots)"/>
      <rect x="10" y="10" width="84" height="20" rx="10" fill="#1c2048"/>
      <text x="52" y="24" font-family="ui-monospace, Menlo, Consolas, monospace" font-weight="700" font-size="10" letter-spacing="1" fill="#ffc93c" text-anchor="middle">LIGHT LAB</text>
      <rect x="168" y="96" width="34" height="74" rx="5" fill="#1c2048"/>
      <rect x="166" y="90" width="34" height="74" rx="5" fill="#6a6fb4"/>
      <rect x="166" y="90" width="34" height="9" rx="4" fill="#8f94d6"/>
      <path d="M44 132H128V50H236V122" fill="none" stroke="#ff8fb0" stroke-width="10" stroke-linejoin="round" opacity=".35"/>
      <path d="M44 132H128V50H236V122" fill="none" stroke="#ff5d86" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M44 132H128V50H236V122" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="6 16" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>
      <rect x="14" y="120" width="34" height="24" rx="6" fill="#43497f" stroke="#1c2048" stroke-width="2"/>
      <circle cx="46" cy="132" r="5" fill="#ff6b8b"/>
      <circle cx="24" cy="132" r="3" fill="#ff6b8b" opacity=".7"/>
      ${[[128, 132, -45], [128, 50, -45], [236, 50, 45]].map(([x, y, a]) => `
        <circle cx="${x}" cy="${y}" r="22" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="2" stroke-dasharray="4 5"/>
        <g transform="translate(${x} ${y}) rotate(${a})">
          <rect x="-21" y="-4" width="42" height="8" rx="3" fill="#e3ecff" stroke="#1c2048" stroke-width="2"/>
          <rect x="-17" y="-2" width="34" height="2" rx="1" fill="#fff"/>
        </g>
        <circle cx="${x}" cy="${y}" r="3.5" fill="#ffc93c" stroke="#1c2048" stroke-width="1.5"/>`).join("")}
      <circle cx="236" cy="142" r="30" fill="#ffc93c" opacity=".18"/>
      <circle cx="236" cy="142" r="20" fill="#ffc93c" opacity=".25"/>
      <path d="M236 122 252 136 246 160H226L220 136Z" fill="#ffc93c" stroke="#1c2048" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M236 122 240 138 246 160M220 136H252M240 138 226 160" fill="none" stroke="#f2a900" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M229 130 233 126" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
      <g stroke="#fff7c2" stroke-width="2.5" stroke-linecap="round"><path d="M268 128l9-5M270 146h10M204 128l-9-5M202 146h-10"/></g>
      <g fill="#ffc93c">
        ${[[268, 24], [286, 24], [304, 24]].map(([x, y]) => `<path transform="translate(${x} ${y}) scale(.62) translate(-12 -12)" d="M12 2.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.8 6.2 20.1l1.4-6.4L2.7 9.3l6.5-.7z" stroke="#1c2048" stroke-width="2"/>`).join("")}
      </g>`,
    circuit: circuitArt(),
    chess: chessArt(),
    geo: geoArt(),
    wordcross: wordCrossArt(),
    // How Strong Is Your Password?: the tester card in the game's navy/coral palette, with a
    // fictional password from its own examples, the 5-step meter and the attacker's breakdown.
    password: `
      <rect width="320" height="180" fill="#f5f6fa"/>
      <rect x="24" y="16" width="272" height="148" rx="12" fill="#fff" stroke="#e3e6ee"/>
      <text x="40" y="38" font-family="Barlow, Poppins, sans-serif" font-size="10" font-weight="600" fill="#5a6484" letter-spacing=".6">FICTIONAL PASSWORD TO TEST</text>
      <rect x="40" y="46" width="240" height="30" rx="8" fill="#fff" stroke="#243056" stroke-width="1.5"/>
      <text x="52" y="66" font-family="JetBrains Mono, Consolas, monospace" font-size="12" fill="#243056">Summer2026!</text>
      <rect x="40" y="86" width="44" height="7" rx="3.5" fill="#f2994a"/>
      <rect x="89" y="86" width="44" height="7" rx="3.5" fill="#f2994a"/>
      <rect x="138" y="86" width="44" height="7" rx="3.5" fill="#e3e6ee"/>
      <rect x="187" y="86" width="44" height="7" rx="3.5" fill="#e3e6ee"/>
      <rect x="236" y="86" width="44" height="7" rx="3.5" fill="#e3e6ee"/>
      <text x="40" y="112" font-family="Barlow, Poppins, sans-serif" font-size="9" font-weight="600" fill="#8b93ad" letter-spacing=".5">HOW AN ATTACKER READS IT</text>
      <rect x="40" y="120" width="56" height="20" rx="5" fill="#fdeceb" stroke="#f37064"/>
      <text x="68" y="134" text-anchor="middle" font-family="JetBrains Mono, Consolas, monospace" font-size="10" fill="#c4453a">Summer</text>
      <rect x="100" y="120" width="40" height="20" rx="5" fill="#fdeceb" stroke="#f37064"/>
      <text x="120" y="134" text-anchor="middle" font-family="JetBrains Mono, Consolas, monospace" font-size="10" fill="#c4453a">2026</text>
      <rect x="144" y="120" width="20" height="20" rx="5" fill="#fdeceb" stroke="#f37064"/>
      <text x="154" y="134" text-anchor="middle" font-family="JetBrains Mono, Consolas, monospace" font-size="10" fill="#c4453a">!</text>
      <text x="40" y="155" font-family="Barlow, Poppins, sans-serif" font-size="9" fill="#5a6484">Season + year + symbol</text>`,
    // Still Waters: the Mountain Lake at dusk in the game's navy night palette. A float sits
    // on still water and a rainbow trout rises to the bait hanging below it.
    fishing: `
      <defs>
        <linearGradient id="sw-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10162b"/><stop offset="1" stop-color="#3a3f6b"/></linearGradient>
        <linearGradient id="sw-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26305a"/><stop offset="1" stop-color="#0c1124"/></linearGradient>
      </defs>
      <rect width="320" height="96" fill="url(#sw-sky)"/>
      <g fill="#fff">${[[30, 18], [72, 30], [120, 12], [214, 22], [262, 10], [298, 34], [160, 36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" opacity=".7"/>`).join("")}</g>
      <circle cx="252" cy="30" r="10" fill="#f9e7c7"/>
      <path d="M0 80 46 44l26 20 38-34 40 36 30-18 44 30 34-22 38 26 24-12V96H0z" fill="#2b3360"/>
      <path d="M110 30l-8 8 8-2 6 4zM46 44l-6 6 6-1 5 3z" fill="#e8ecf6" opacity=".8"/>
      <g fill="#141a33">${[[8, 96, 30], [22, 96, 40], [36, 96, 26], [280, 96, 34], [294, 96, 44], [310, 96, 30]].map(([x, y, h]) =>
        `<path d="M${x} ${y - h}l9 ${h * 0.45}h-4l7 ${h * 0.55}h-24l7 ${-h * 0.55}h-4z"/>`).join("")}</g>
      <rect y="96" width="320" height="84" fill="url(#sw-water)"/>
      <path d="M0 96h320" stroke="#5b6aa8" stroke-width="1" opacity=".6"/>
      <path d="M246 104h12M240 112h24M248 120h10" stroke="#f9e7c7" stroke-width="1.5" stroke-linecap="round" opacity=".35"/>
      <path d="M320 4 160 92" stroke="#c9d0ea" stroke-width="1" opacity=".55"/>
      <ellipse cx="160" cy="97" rx="16" ry="3.5" fill="none" stroke="#9fb0e0" stroke-width="1" opacity=".5"/>
      <ellipse cx="160" cy="97" rx="28" ry="5.5" fill="none" stroke="#9fb0e0" stroke-width="1" opacity=".25"/>
      <path d="M156 96a4 5 0 0 1 8 0z" fill="#f37064"/>
      <path d="M155.5 96h9a4.5 4 0 0 1-9 0z" fill="#fff"/>
      <rect x="159.3" y="84" width="1.4" height="8" fill="#f37064"/>
      <path d="M160 100v42" stroke="#c9d0ea" stroke-width=".8" opacity=".5"/>
      <path d="M158 142c-3 0-4 3-2 5s4 0 4-3" fill="#d98f6b"/>
      <g transform="translate(167 138) rotate(-8)">
        <path d="M0 0c10-9 28-9 38-2l8-6v14l-8-6C28 7 10 7 0 0z" fill="#8fa3a0"/>
        <path d="M4 1c10 4 24 4 32-1" stroke="#e98aa0" stroke-width="2.4" fill="none" opacity=".75"/>
        <circle cx="6" cy="-1.5" r="1.4" fill="#10162b"/>
        <g fill="#2b3360" opacity=".6"><circle cx="16" cy="-3" r=".9"/><circle cx="22" cy="-4" r=".9"/><circle cx="28" cy="-2.5" r=".9"/></g>
      </g>
      <rect x="62" y="154" width="196" height="18" rx="6" fill="rgba(16,22,43,.7)"/>
      <text x="160" y="166" font-family="Poppins, sans-serif" font-weight="500" font-size="8" fill="#e8ecf6" text-anchor="middle">Watch the float for bites · R to reel in</text>`,
    // Physics Playground: a running sandbox in the game's light coral style. A ball rolls
    // off a fixed ramp into a domino run, beside a motor gear and a swinging pendulum.
    physics: `
      <defs><pattern id="pp-dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="1" fill="#e0dee8"/></pattern></defs>
      <rect width="320" height="180" fill="#fcf8f7"/>
      <rect width="320" height="180" fill="url(#pp-dots)"/>
      <rect x="0" y="150" width="320" height="30" fill="#e0dee8"/>
      <path d="M0 150h320" stroke="#c2c3d4" stroke-width="2"/>
      <path d="M14 66 104 150H14z" fill="#363f64"/>
      <path d="M40 92q20 18 44 40" fill="none" stroke="#f2766b" stroke-width="2" stroke-dasharray="3 4" opacity=".55"/>
      <circle cx="104" cy="138" r="11" fill="#f2766b"/>
      <circle cx="100" cy="134" r="3" fill="#fff" opacity=".5"/>
      <path d="M116 138h22m0 0-5-4m5 4-5 4" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      ${[[150, 34], [168, 22], [186, 10], [204, 0], [222, 0], [240, 0]].map(([x, a]) =>
        `<rect x="${x - 4}" y="112" width="8" height="38" rx="1.5" fill="#c08457" stroke="#92400e" stroke-width="1" transform="rotate(${a} ${x + 4} 150)"/>`).join("")}
      <g transform="translate(176 58)">
        <path d="${Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * Math.PI * 2, r = i % 2 ? 15 : 19;
          return `${i ? "L" : "M"}${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
        }).join("")}Z" fill="#9297b0" stroke="#4c5374" stroke-width="1.5" stroke-linejoin="round"/>
        <circle r="6" fill="#fcf8f7" stroke="#4c5374" stroke-width="1.5"/>
        <path d="M-10-24a26 26 0 0 1 20 0" fill="none" stroke="#f2766b" stroke-width="2" stroke-linecap="round"/>
        <path d="m7-27 4 3-5 2" fill="none" stroke="#f2766b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <circle cx="284" cy="26" r="4" fill="#363f64"/>
      <path d="M284 26 262 92" stroke="#4c5374" stroke-width="2.5"/>
      <circle cx="262" cy="96" r="11" fill="#9297b0" stroke="#4c5374" stroke-width="1.5"/>
      <path d="M300 92q-8 14-24 16" fill="none" stroke="#9297b0" stroke-width="1.5" stroke-dasharray="3 4"/>
      <rect x="10" y="10" width="88" height="22" rx="11" fill="#fff" stroke="#e0dee8"/>
      <circle cx="23" cy="21" r="7" fill="#f2766b"/>
      <path d="M21 18v6M25 18v6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>
      <text x="35" y="25" font-family="Poppins, sans-serif" font-weight="700" font-size="9" fill="#23305a">Running</text>
      <circle cx="84" cy="21" r="3" fill="#10b981"/>`,
    // Which Came First?: a real round from the game, the Telephone (1876) against the
    // Practical Incandescent Lamp (1879), on its warm off-white page.
    first: `
      <rect width="320" height="180" fill="#fbf8f5"/>
      <text x="160" y="22" font-family="Poppins, sans-serif" font-weight="800" font-size="11" letter-spacing="1" fill="#243056" text-anchor="middle">WHICH CAME FIRST<tspan fill="#f37064">?</tspan></text>
      <text x="160" y="34" font-family="Poppins, sans-serif" font-weight="600" font-size="7.5" fill="#8a90a6" text-anchor="middle">Round 6 · Streak 5 · Best 9</text>
      <rect x="16" y="44" width="134" height="122" rx="12" fill="#fff" stroke="#ebe2de"/>
      <rect x="24" y="52" width="118" height="78" rx="8" fill="#f1e7df"/>
      <g fill="#3b2f2a">
        <rect x="80" y="64" width="6" height="46" rx="2"/>
        <path d="M69 110h28l4 10H65z"/>
        <path d="M73 58h20l-3 8H76z"/>
        <circle cx="83" cy="56" r="7" fill="#5a4a42"/>
        <path d="M96 76c10 0 14 6 14 12" fill="none" stroke="#3b2f2a" stroke-width="2.2"/>
        <rect x="106" y="86" width="9" height="14" rx="3"/>
      </g>
      <text x="83" y="146" font-family="Poppins, sans-serif" font-weight="700" font-size="10" fill="#243056" text-anchor="middle">Telephone</text>
      <text x="83" y="158" font-family="Poppins, sans-serif" font-weight="500" font-size="7.5" fill="#8a90a6" text-anchor="middle">Everyday Life</text>
      <rect x="170" y="44" width="134" height="122" rx="12" fill="#fff" stroke="#ebe2de"/>
      <rect x="178" y="52" width="118" height="78" rx="8" fill="#2a2f45"/>
      <circle cx="237" cy="84" r="26" fill="#ffd27a" opacity=".22"/>
      <path d="M237 64a17 17 0 0 0-10 30.7V102h20v-7.3A17 17 0 0 0 237 64z" fill="#fff4d6" opacity=".95"/>
      <path d="M231 96v-10l3-4 3 4 3-4 3 4v10" fill="none" stroke="#f2a33a" stroke-width="1.6" stroke-linejoin="round"/>
      <rect x="228" y="102" width="18" height="12" rx="2" fill="#a7a9b4"/>
      <path d="M228 106h18M228 110h18" stroke="#7c7f8c" stroke-width="1.2"/>
      <text x="237" y="146" font-family="Poppins, sans-serif" font-weight="700" font-size="9" fill="#243056" text-anchor="middle">Practical Incandescent Lamp</text>
      <text x="237" y="158" font-family="Poppins, sans-serif" font-weight="500" font-size="7.5" fill="#8a90a6" text-anchor="middle">Everyday Life</text>
      <circle cx="160" cy="91" r="15" fill="#fff" stroke="#ebe2de"/>
      <text x="160" y="95.5" font-family="Poppins, sans-serif" font-weight="800" font-size="11" fill="#d2513f" text-anchor="middle">VS</text>`,
    // What's Next?: a "multiply by 3" Numbers puzzle the game generates, with its own
    // answer options (81 is right; 45, 87 and 75 are its distractors), just solved.
    next: `
      <rect width="320" height="180" fill="#fff8f5"/>
      <rect x="118" y="14" width="84" height="18" rx="9" fill="#fde8e4"/>
      <text x="160" y="26.5" font-family="Poppins, sans-serif" font-weight="700" font-size="8.5" letter-spacing=".8" fill="#d2513f" text-anchor="middle">NUMBERS</text>
      ${["1", "3", "9", "27"].map((n, i) => {
        const x = 26 + i * 56;
        return `<rect x="${x}" y="44" width="40" height="40" rx="10" fill="#fff" stroke="#ebe0db" stroke-width="1.5"/>` +
          `<text x="${x + 20}" y="70" font-family="Poppins, sans-serif" font-weight="700" font-size="17" fill="#243056" text-anchor="middle">${n}</text>` +
          `<path d="M${x + 44} 64h8m0 0-3-3m3 3-3 3" fill="none" stroke="#9197ac" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
      }).join("")}
      <rect x="250" y="44" width="40" height="40" rx="10" fill="#e2f4ea" stroke="#1f8a5b" stroke-width="2"/>
      <text x="270" y="70" font-family="Poppins, sans-serif" font-weight="800" font-size="17" fill="#1f8a5b" text-anchor="middle">81</text>
      ${[["45", 0], ["81", 1], ["87", 0], ["75", 0]].map(([n, ok], i) => {
        const x = 26 + i * 69;
        return `<rect x="${x}" y="98" width="59" height="30" rx="9" fill="${ok ? "#1f8a5b" : "#fff"}" stroke="${ok ? "#1f8a5b" : "#ebe0db"}" stroke-width="1.5" opacity="${ok ? 1 : .55}"/>` +
          `<text x="${x + 29.5}" y="118" font-family="Poppins, sans-serif" font-weight="700" font-size="13" fill="${ok ? "#fff" : "#243056"}" text-anchor="middle">${n}</text>`;
      }).join("")}
      <circle cx="40" cy="152" r="8" fill="#1f8a5b"/>
      <path d="m36.5 152 2.5 2.5 4.5-5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="54" y="150" font-family="Poppins, sans-serif" font-weight="700" font-size="9.5" fill="#1f8a5b">Correct!</text>
      <text x="54" y="162" font-family="Poppins, sans-serif" font-weight="500" font-size="8.5" fill="#5b6380">Each number is multiplied by 3: 1, 3, 9, 27, 81.</text>`,
    // WHO AM I?: a round in the game's light theme. A mystery portrait, Marie Curie's
    // real clue 4 of 5 from the game, and the four possible answers.
    whoami: `
      <rect width="320" height="180" fill="#fbf7f5"/>
      <rect x="14" y="16" width="92" height="148" rx="12" fill="#243056"/>
      <circle cx="60" cy="58" r="30" fill="#f37064" opacity=".18"/>
      <circle cx="60" cy="66" r="17" fill="#3a4677"/>
      <path d="M28 132c0-22 14-36 32-36s32 14 32 36v8H28z" fill="#3a4677"/>
      <text x="60" y="73" font-family="Poppins, sans-serif" font-weight="800" font-size="22" fill="#f37064" text-anchor="middle">?</text>
      <text x="60" y="154" font-family="Poppins, sans-serif" font-weight="700" font-size="7.5" letter-spacing="1" fill="#f5efec" text-anchor="middle" opacity=".8">MYSTERY PERSON</text>
      <rect x="116" y="16" width="190" height="72" rx="12" fill="#fff" stroke="#ebe0db"/>
      <text x="128" y="33" font-family="Poppins, sans-serif" font-weight="700" font-size="7.5" letter-spacing="1" fill="#b63f33">CLUE 4 OF 5</text>
      ${[0, 1, 2, 3, 4].map((i) => `<circle cx="${262 + i * 8}" cy="30.5" r="2.6" fill="${i < 4 ? "#f37064" : "#ebe0db"}"/>`).join("")}
      <g font-family="Poppins, sans-serif" font-weight="600" font-size="9.2" fill="#243056">
        <text x="128" y="51">“I discovered two chemical</text>
        <text x="128" y="64">elements, and named one of</text>
        <text x="128" y="77">them after my native Poland.”</text>
      </g>
      ${[["Ada Lovelace", 0], ["Marie Curie", 1], ["Rosalind Franklin", 0], ["Florence Nightingale", 0]].map(([name, ok], i) => {
        const x = 116 + (i % 2) * 97, y = 96 + Math.floor(i / 2) * 36;
        return `<rect x="${x}" y="${y}" width="93" height="30" rx="9" fill="${ok ? "#e2f4ea" : "#fff"}" stroke="${ok ? "#1f8a5b" : "#ebe0db"}" stroke-width="${ok ? 1.5 : 1}"/>` +
          `<text x="${x + 46.5}" y="${y + 18.5}" font-family="Poppins, sans-serif" font-weight="600" font-size="${name.length > 15 ? 7.6 : 8.6}" fill="${ok ? "#1f8a5b" : "#243056"}" text-anchor="middle">${name}</text>`;
      }).join("")}`,
    // Typing Sprint: a Facts test in progress in the game's dark theme. Typed letters are
    // bright, one mistake is red, the coral caret sits at the cursor and the rest is dim.
    typing: `
      <rect width="320" height="180" fill="#131b30"/>
      <rect x="62" y="14" width="196" height="22" rx="8" fill="#1a2340"/>
      <g font-family="Poppins, sans-serif" font-weight="600" font-size="9" text-anchor="middle">
        <text x="88" y="28.5" fill="#56607e">words</text><text x="122" y="28.5" fill="#f37064">facts</text>
        <path d="M143 19v12" stroke="#56607e" stroke-width="1"/>
        <text x="161" y="28.5" fill="#56607e">15</text><text x="184" y="28.5" fill="#f37064">30</text>
        <text x="207" y="28.5" fill="#56607e">60</text><text x="234" y="28.5" fill="#56607e">120</text>
      </g>
      <text x="22" y="62" font-family="Poppins, sans-serif" font-weight="700" font-size="22" fill="#f37064">23</text>
      <text x="252" y="62" font-family="Poppins, sans-serif" font-weight="600" font-size="9" fill="#8e98b5" text-anchor="end">72 wpm · 97%</text>
      <g font-family="'JetBrains Mono', Consolas, 'Courier New', monospace" font-size="12.5" xml:space="preserve">
        <text x="22" y="92"><tspan fill="#eef1f8">The human brain </tspan><tspan fill="#ff4766" text-decoration="underline">x</tspan><tspan fill="#eef1f8">ontains approx</tspan><tspan fill="#f37064" font-weight="700">|</tspan><tspan fill="#56607e">imately</tspan></text>
        <text x="22" y="114" fill="#56607e">86 billion neurons. An adult</text>
        <text x="22" y="136" fill="#56607e">human skeleton is made up of 206</text>
      </g>`,
    // Timeline Master: one round in the game's dark ink-and-coral style. The Moon landing
    // shows its year; is the fall of the Berlin Wall before or after it?
    timeline: `
      <defs>
        <linearGradient id="tm-moon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1026"/><stop offset="1" stop-color="#232f5c"/></linearGradient>
        <linearGradient id="tm-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a4f"/><stop offset="1" stop-color="#7a4a52"/></linearGradient>
        <linearGradient id="tm-shade" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#121833" stop-opacity="0"/><stop offset="1" stop-color="#121833" stop-opacity=".95"/></linearGradient>
      </defs>
      <rect width="320" height="180" fill="#121833"/>
      <rect x="0" y="0" width="159" height="180" fill="url(#tm-moon)"/>
      <g fill="#fff">${[[20, 22], [60, 14], [118, 30], [140, 12], [36, 54], [96, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" opacity=".7"/>`).join("")}</g>
      <circle cx="122" cy="40" r="11" fill="#4d8fd6"/><path d="M116 36c4-2 8 0 9 3s-3 5-6 4-5-5-3-7z" fill="#5fb37a"/>
      <path d="M0 112q40-16 80-8t79 4V180H0z" fill="#9aa0b4"/>
      <ellipse cx="34" cy="122" rx="10" ry="3" fill="#7c8298"/><ellipse cx="112" cy="128" rx="7" ry="2.2" fill="#7c8298"/>
      <path d="M70 108V74" stroke="#d9dce6" stroke-width="2"/><rect x="70" y="74" width="20" height="13" fill="#e2574a"/><path d="M70 78h20M70 82h20" stroke="#fff" stroke-width="1.4"/>
      <rect x="161" y="0" width="159" height="180" fill="url(#tm-wall)"/>
      <g fill="#fff">${[[176, 18], [210, 10], [262, 22], [300, 14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" opacity=".6"/>`).join("")}</g>
      <g fill="#c9b8a6" stroke="#8d7a6a" stroke-width="1">
        ${Array.from({ length: 5 }, (_, r) => Array.from({ length: 6 }, (_, c) => `<rect x="${161 + c * 28 - (r % 2) * 14}" y="${74 + r * 12}" width="28" height="12"/>`).join("")).join("")}
      </g>
      <path d="M161 74h159" stroke="#8d7a6a" stroke-width="2"/>
      <g fill="#f5d6a8">${[[196, 66], [232, 62], [268, 66], [290, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/><rect x="${x - 4}" y="${y + 4}" width="8" height="8" rx="2"/>`).join("")}</g>
      <rect x="0" y="0" width="320" height="180" fill="url(#tm-shade)"/>
      <rect x="159" y="0" width="2" height="180" fill="#121833"/>
      <text x="12" y="138" font-family="Poppins, sans-serif" font-weight="700" font-size="10.5" fill="#fff">First Moon Landing</text>
      <text x="12" y="166" font-family="Poppins, sans-serif" font-weight="800" font-size="26" fill="#f37264">1969</text>
      <text x="172" y="120" font-family="Poppins, sans-serif" font-weight="700" font-size="10.5" fill="#fff">The Berlin Wall Falls</text>
      <rect x="172" y="128" width="64" height="20" rx="6" fill="#f37264"/>
      <text x="204" y="141.5" font-family="Poppins, sans-serif" font-weight="700" font-size="9" fill="#fff" text-anchor="middle">▲ Before</text>
      <rect x="242" y="128" width="64" height="20" rx="6" fill="#fff"/>
      <text x="274" y="141.5" font-family="Poppins, sans-serif" font-weight="700" font-size="9" fill="#232f5c" text-anchor="middle">▼ After</text>
      <circle cx="160" cy="90" r="15" fill="#121833" stroke="#f37264" stroke-width="2"/>
      <text x="160" y="96" font-family="Poppins, sans-serif" font-weight="800" font-size="16" fill="#fff" text-anchor="middle">?</text>
      <rect x="236" y="10" width="74" height="18" rx="9" fill="rgba(18,24,51,.6)"/>
      <text x="273" y="22.5" font-family="Poppins, sans-serif" font-weight="700" font-size="8.5" fill="#fff" text-anchor="middle">Score 7 · Best 12</text>`,
    garden: gardenArt()
  };

  const GAMEPAD = `<svg class="pad-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="6"/><path d="M6 12h4M8 10v4"/><circle cx="15" cy="11" r=".6"/><circle cx="18" cy="13" r=".6"/></svg>`;
  const PLAY = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"/></svg>`;
  const BOOK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M9 8h7M9 12h5"/></svg>`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  // Art keys that have a recorded clip in previews/
  const PREVIEWS = new Set([
    "quiz", "memory", "maze", "islands", "circuit", "garden", "lab", "chess", "geo",
    "timeline", "typing", "wordcross", "whoami", "next", "first", "physics", "fishing", "password"
  ]);

  // ---------- Rendering ----------
  function artFor(game) {
    return GAME_ART[game.art]
      ? `<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${GAME_ART[game.art]}</svg>`
      : `<div class="thumb-fallback">${GAMEPAD}</div>`;
  }

  // Ready games get a "Play" link; games without a url yet get a "Coming soon" label
  function playButton(game) {
    return game.url
      ? `<a class="play" href="${esc(game.url)}" target="_blank" rel="noopener">${PLAY}Play</a>`
      : `<span class="soon">Coming soon</span>`;
  }

  // 10-second gameplay clip that plays over the thumbnail on hover (previews/<art>.mp4).
  // preload="none" so nothing downloads until someone actually hovers a card.
  function previewFor(game) {
    return PREVIEWS.has(game.art)
      ? `<video class="preview" muted loop playsinline preload="none" data-src="previews/${esc(game.art)}.mp4"></video><span class="preview-bar"></span>`
      : "";
  }

  function card(game, i) {
    const url = esc(game.url);
    const search = [game.title, game.description, game.about || "", ...(game.features || [])].join(" ").toLowerCase();
    const title = game.url ? `<a href="${url}" target="_blank" rel="noopener">${esc(game.title)}</a>` : esc(game.title);
    const thumb = game.url
      ? `<a class="thumb" href="${url}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">${artFor(game)}${previewFor(game)}</a>`
      : `<div class="thumb is-soon">${artFor(game)}</div>`;
    return `
      <article class="game" data-search="${esc(search)}">
        <div class="game-card">
          ${thumb}
          <div class="game-body">
            <h3>${title}</h3>
            <p>${esc(game.description)}</p>
            ${game.features && game.features.length ? `<ul class="tags">${game.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}
            <div class="game-foot">
              ${game.manual ? `<button class="guide-btn" type="button" data-game="${i}">${BOOK}How to play</button>` : ""}
              ${playButton(game)}
            </div>
          </div>
        </div>
      </article>`;
  }

  $("directory").innerHTML = GAMES.length
    ? `<div class="grid">${GAMES.map(card).join("")}</div>`
    : `<div class="coming-soon">${GAMEPAD}<div><strong>Coming soon</strong><span>The first Brain Maze games are on the way.</span></div></div>`;
  $("gameCount").textContent = GAMES.length;

  // ---------- Search ----------
  function applySearch() {
    const q = $("search").value.trim().toLowerCase();
    let shown = 0;
    document.querySelectorAll(".game").forEach((el) => {
      const hit = !q || el.dataset.search.includes(q);
      el.hidden = !hit;
      if (hit) shown++;
    });
    $("showing").innerHTML = q
      ? `Showing <b>${shown}</b> of ${GAMES.length} ${GAMES.length === 1 ? "game" : "games"}`
      : `<b>${GAMES.length}</b> ${GAMES.length === 1 ? "game" : "games"}`;
    $("noResults").hidden = !(q && shown === 0);
  }
  $("search").addEventListener("input", applySearch);
  applySearch();

  // ---------- Hover previews ----------
  // Only on devices that really hover (not touch), and never when the visitor prefers reduced motion.
  // The clip fades in once it is actually playing, so a slow load just keeps showing the thumbnail.
  const canPreview = matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (canPreview) {
    document.querySelectorAll(".game-card").forEach((cardEl) => {
      const video = cardEl.querySelector("video.preview");
      if (!video) return;
      const thumb = video.parentElement;
      video.addEventListener("playing", () => thumb.classList.add("is-previewing"));
      video.addEventListener("error", () => { thumb.classList.remove("is-previewing"); video.remove(); });
      cardEl.addEventListener("pointerenter", () => {
        if (!video.src) video.src = video.dataset.src;
        video.currentTime = 0;
        video.play().catch(() => {});
      });
      cardEl.addEventListener("pointerleave", () => {
        video.pause();
        thumb.classList.remove("is-previewing");
      });
    });
  }

  // ---------- "How to play" window ----------
  // The manual text comes from GAMES above (our own content) and may contain <b>/<kbd>, so it isn't escaped.
  const guide = $("guide");
  $("directory").addEventListener("click", (e) => {
    const b = e.target.closest(".guide-btn");
    if (!b) return;
    const game = GAMES[+b.dataset.game];
    $("guideArt").innerHTML = artFor(game);
    $("guideTitle").textContent = game.title;
    $("guideAbout").textContent = game.about || game.description;
    $("guideSteps").innerHTML = game.manual.map((s) => `<li>${s}</li>`).join("");
    $("guideFoot").innerHTML = playButton(game);
    guide.showModal();
    guide.querySelector(".guide-scroll").scrollTop = 0;
  });
  $("guideClose").addEventListener("click", () => guide.close());
  // Clicking the dimmed backdrop (outside the panel) closes it too
  guide.addEventListener("click", (e) => { if (e.target === guide) guide.close(); });
})();
