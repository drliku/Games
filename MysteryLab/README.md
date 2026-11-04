# Mystery Lab — The Brain Maze

A browser science puzzle game: 4 experiments × 25 levels (100 in total), built with React + TypeScript + SVG.

## Play right now
Double-click **MysteryLab.html**. It is the whole game in one file and needs no install.
(Fonts load from Google Fonts when online; offline it falls back to system fonts.)

## Develop
```
npm install
npm run dev          # local dev server
npm run build        # production build in dist/ (relative paths, drop it into any folder on the website)
npm run build:single # rebuild the one-file dist/MysteryLab.html
npm run typecheck
npm run check:levels # proves all 100 levels are solvable within par
```

## How it's organised
```
src/
  core/        types, progress + stars (localStorage), synthesized audio, helpers
  levels/      level data, one file per experiment  <- add new levels here
  puzzles/     each experiment = engine.ts (pure logic) + <Name>Puzzle.tsx (board)
  screens/     main menu, level select, game screen, settings
  components/  brand mark, stars, icons, modal, confetti, animated lab background
```

### Where the levels come from
- Levels 1–3 of each experiment are hand-made, in `src/levels/<experiment>.ts`.
- Circuit levels 4–25 are hand-made, in `src/levels/circuit-more.ts`.
- Light, Magnet and Water levels 4–25 are built by `scripts/generate-levels.ts` into `src/levels/generated-*.ts`. Each generator builds a real solution first (a beam path, a physics-tested magnet route, a pipe route), then scrambles it, so every level is guaranteed solvable. Titles and facts live in `scripts/level-content.ts`. To regenerate: `npx tsx scripts/generate-levels.ts`.

### Adding a level
Append an object to the array in `src/levels/<experiment>.ts`. It unlocks after the previous level in that experiment. Fields: `title`, `objective`, `hint`, `fact` (shown on completion), `par` (moves for 3 stars) and `data`. Run `npm run check:levels` to confirm it can be solved and that `par` is right.

- **Light Lab** – emitter, target, walls, mirrors (`step` 0–7 = 0°–157.5°, `fixed: true` locks one). Par is the number of mirrors that must change.
- **Magnetic Maze** – start, goal, walls, pits, magnet count, and a `solution` list of drops (used by hints and the checker).
- **Water Works** – a 7×5 grid of tokens: `I` straight, `L` elbow, `T` tee, `X` junction, `V` valve, `R.` rock; then rotation 0–3; then `.` turnable, `*` fixed, `o`/`c` valve open/closed. Include the solved grid.
- **Circuit Builder** – parts (battery, bulbs, switches), the goal (`lit`, `bright`, `controls`) and the solution wires.

### Scoring
No timers. Stars depend only on moves: at or under par = 3★, a little over = 2★, otherwise 1★. Turning the same mirror or pipe several times in a row counts as one move; each magnet drop and each wire added or removed counts as one.

### Branding
`BrandMark` in `src/components/Bits.tsx` draws a simple brain-maze icon. Swap in the official TBM logo there before publishing.
