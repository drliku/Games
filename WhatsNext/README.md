# WHAT'S NEXT?

Spot the pattern. Find the answer. A minimalist pattern-recognition game — numbers, letters, shapes, colors and visual logic — built with React, TypeScript, Tailwind CSS, Framer Motion and Vite.

## Scripts

```bash
npm install
npm run dev        # local dev server
npm test           # Vitest suite (generators, validation, daily seeding, adaptive difficulty)
npm run build      # typecheck + production build into dist/
```

## How puzzles are made

Every puzzle comes from a **rule family** (`src/generators/*Patterns.ts`) — 46 in total across five types and three difficulties. A family builds the sequence *from* its rule (e.g. "add 4", "Fibonacci", "rotate 45° clockwise"), so the answer and explanation are always derived from the same parameters.

`puzzleGenerator.ts` turns a family's draft into a playable puzzle:

- drops distractors that duplicate each other, equal the answer, are malformed, or match an **alternative simple rule** that also fits the visible terms (`utils/puzzleValidation.ts`);
- compares elements by *visual* identity (a square rotated 90° is the same square);
- picks three plausible distractors and shuffles them with the answer.

All randomness flows through a seeded PRNG (`utils/random.ts`), so the **Daily Challenge** is identical for everyone on the same UTC date.

Difficulty adapts silently: clean solves raise a hidden skill value, repeated struggles lower it, and that only changes the mix of easy / medium / hard families served.

## Saved locally

`wn:theme`, `wn:game` (current puzzle + hidden skill), `wn:daily`, `wn:view` in `localStorage`. No backend.
