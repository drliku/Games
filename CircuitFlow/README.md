# Circuit Flow

A relaxing puzzle game about electricity. Rotate tiles to close the loop from the
battery’s **+** terminal, through every bulb, and back to **−**.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # engine unit tests (vitest)
npm run build      # static site in dist/
npm run preview    # serve the built site locally
```

`dist/` is a fully static site with relative paths (`base: './'`), so it can be
uploaded to GitHub Pages, Netlify, Vercel, S3, itch.io or any sub-folder.

## How to play

- **Tap / click** a tile to rotate it clockwise. **Right-click** rotates counter-clockwise.
- **Tap a switch** to open or close it.
- Light every bulb without creating a short circuit.
- Keyboard: arrows move · Enter/Space rotate · Q or Shift+Enter rotate back ·
  Z undo · R reset · H hint · N next · Esc back.

Modes: **Journey** (30 levels, Beginner → Expert), **Zen** (endless, 4×4 to 8×8),
**Daily Challenge** (same puzzle for everyone each date, with local streaks).

## Project layout

```
src/engine/       pure, UI-free simulation (fully unit tested)
  grid.ts         directions, connection masks, rotation
  circuit.ts      electrical solver (nodes, Kirchhoff, live-wire tracing)
  generator.ts    build circuit → verify → add decoys → scramble
  levels.ts       30 Journey level configs, facts and intros
  daily.ts        date-seeded daily puzzle + streaks
  game.ts         moves, undo, reset, hints, stars, save/restore
  solver.ts       independent brute-force solver (tests)
src/components/   React UI (SVG tiles, board, screens, modals)
src/audio.ts      Web Audio synth sounds + ambient pad (starts only after a gesture)
src/progress.ts   localStorage persistence
```

## The electrical model

Each tile side is a port. Wires and closed switches merge their ports into
electrical nodes; neighbouring tiles connect only when **both** facing sides are
open. Bulbs are identical 1 Ω resistors between nodes and the battery fixes
V(+) = 1, V(−) = 0. Node voltages come from solving Kirchhoff’s current law, so:

- a bulb connected on one side only has no voltage across it and stays dark;
- bulbs in series share the voltage (dimmer); parallel bulbs each get full voltage;
- a wire across a bulb bypasses it (it stays dark);
- joining + and − through conductors alone is a **short circuit** — never a win.

Simplifications (also explained in the in-game Learn panel): ideal battery,
zero-resistance wires, identical bulbs, and a short trips an imaginary cut-out
instead of overheating.

## Puzzle generation

1. Grow a random closed loop and place the battery and series bulbs on it.
2. Add parallel branches that straddle a bulb, plus optional switches and
   “trap” branches whose switch would short part of the circuit.
3. Verify with the solver: every bulb lit, no short, minimum brightness,
   and flipping any switch must break the solution. Otherwise reject and retry.
4. Fill free cells with decoys (they can never touch the solved circuit),
   scramble, and reject starts that are already solved.

Tests check all 30 levels, many Zen seeds per size, and a year of daily puzzles.
An independent brute-force solver confirms the beginner levels are solvable,
with unique solutions for the decoy-free ones. Larger levels are guaranteed
solvable by construction but may have more than one solution: decoys and
branches sometimes offer alternative routes.
