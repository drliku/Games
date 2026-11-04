# Island Connect

A calm bridge-building puzzle game (Hashiwokakero) built with React, TypeScript and Vite. All graphics are SVG and CSS, and all sound is synthesised with the Web Audio API, so there are no image or audio assets.

## Running locally

Requires Node.js 18 or newer.

```bash
npm install
npm run dev        # start the dev server, then open the printed URL (usually http://localhost:5173)
```

Production build:

```bash
npm run build      # type-checks, then builds into dist/
npm run preview    # serves the built game at http://localhost:4173
```

The `dist/` folder is a static site and can be hosted anywhere. It uses relative paths, so a subfolder works too.

## How to play

- Each island shows how many bridges must touch it.
- Bridges run horizontally or vertically, can't cross, and any pair of islands can share at most two.
- When you're done, every island must be part of one connected network.

**Controls:** tap an island, then a neighbour (or drag between them) to add a bridge. Tap a bridge to cycle it through single, double and none. **Undo** (Ctrl+Z), **Restart** and **Hint** (H) are in the toolbar.

## Features

- 30 levels: 4 hand-made tutorials, then Easy (1–10), Medium (11–20) and Hard (21–30), with 4 to 20 islands.
- A daily puzzle, the same for everyone on a given date, with a streak counter.
- Hints that explain one logical next step, or point out a wrong bridge.
- Saves automatically to `localStorage`: progress, puzzles in progress and settings.
- Settings for sound effects, an ambient soundtrack, fun facts, and Day/Night/Auto themes.
- Mouse, touch and keyboard support. Respects `prefers-reduced-motion`.

## Project structure

```
src/
  logic/            Pure puzzle logic (no React)
    graph.ts        Possible connections between islands, and which ones would cross
    rules.ts        Rule validation: counts, crossings, connectivity
    solver.ts       Constraint propagation + backtracking; counts solutions and grades difficulty
    hint.ts         Finds the next logical move for the player's current board
    generator.ts    Grows random networks; keeps only puzzles with exactly one solution
    levels.ts       Level definitions built from levelData.ts
    levelData.ts    Generated level data (see below)
    daily.ts        Date-seeded daily puzzle
  game/             Game services: audio engine, save data, facts, undo/redo reducer
  components/
    board/          SVG rendering: islands, bridges, the interactive Board
    screens/        Menu, level select, game screen, settings, how-to-play
    ui/             Icons, modal, animated ocean backdrop
scripts/
  levelConfig.ts      Tutorial designs and per-level generator settings
  generate-levels.ts  Regenerates src/logic/levelData.ts
  verify-levels.ts    Checks every level and sample daily puzzles
```

## Puzzle generation and verification

The solver narrows each connection to a range of possible bridge counts. It uses island capacities, crossing exclusions and connectivity: no closed-off groups, and any link that is the only route to the rest of the map must be built. It only branches when these rules get stuck.

The generator grows a random connected network, adds a few loop-forming bridges, and turns the result into island numbers. It keeps a puzzle only if the solver finds **exactly one** solution and the difficulty grade fits the level:

- grade 0: direct deductions only (easy levels)
- grade 1: also needs "what if?" reasoning

```bash
npm run generate-levels   # rebuild levelData.ts
npm run verify-levels     # check uniqueness, validation, and that hints alone can solve every level
```
