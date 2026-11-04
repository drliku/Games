# Word Cross

A word-connect crossword game: swipe across the letter wheel to spell words that fill a real crossword.

```bash
npm install
npm run dev       # play locally
npm test          # validation, generator, completion, hint and storage tests
npm run build     # production build in dist/
npm run puzzles   # recompile the puzzle collection (deterministic)
```

## How puzzles are made

`scripts/buildPuzzles.ts` picks word sets from the SCOWL frequency lists (`wordlist-english`),
lays them out with `src/utils/crosswordGenerator.ts`, validates every layout with
`src/utils/validatePuzzle.ts` (matching intersections, no accidental adjacent words, connected,
tight bounds), attaches WordNet definitions, and writes `src/data/*.generated.json`.
The app re-validates each puzzle on load and never shows a broken one.

Bonus words are precomputed per puzzle (every SCOWL ≤ 50 word the wheel can spell), so no full
dictionary ships to the browser.
