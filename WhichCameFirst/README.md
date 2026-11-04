# Which Came First?

Two inventions. One question. Which changed the world first?

A minimalist educational guessing game: pick the invention you think came first, see both dates,
learn one interesting fact, and move on. No lives, timers, accounts or levels — just endless rounds.

## Run it

```bash
npm install
npm run dev      # local dev server
npm test         # Vitest: comparison algorithm, date utilities, database validation
npm run build    # type-check + production build into dist/
```

`dist/` is a static site — deploy it to any static host (Netlify, Vercel, GitHub Pages, S3…).

## How it works

| Area | Where |
| --- | --- |
| Invention database (198 entries, 8 categories) | `src/data/inventions.ts` |
| Image URLs + licences (generated) | `src/data/images.json` |
| Pair selection (difficulty mix, no repeats, side randomisation) | `src/utils/comparisonGenerator.ts` |
| "Can these two be compared confidently?" + database validator | `src/utils/historyValidation.ts` |
| BCE/CE formatting, gaps across the missing year 0 | `src/utils/dateFormatting.ts` |
| To-scale timeline maths | `src/utils/timelineScale.ts` |
| Game state + localStorage restore | `src/hooks/useGame.ts` |

### Historical accuracy rules

- Every entry is pinned to **one named milestone** (`milestoneKind`: earliest evidence, demonstration,
  patent, practical version, commercial use, or adoption) and the card shows exactly what the date means.
- Uncertain dates carry an `uncertaintyStartYear`/`uncertaintyEndYear` range and a qualified display date
  ("c. 3500 BCE", "9th century", "1989–1991").
- Two inventions are only compared when their date ranges **do not overlap** (with an extra margin for
  pre-modern uncertain dates) and never when exact years are equal. See `canCompare`.
- BCE years are negative internally; there is no year 0.
- `validateDatabase` (run in the test suite) checks that exact display dates match the comparison year,
  that descriptions mention the year, that ranges contain the headline year, and more.

### Images

Images come from Wikimedia Commons. `npm run check:wiki` verifies every Wikipedia source title and
regenerates `src/data/images.json` with each image's URL, author and licence. Use
`scripts/imageOverrides.json` to choose a more historical image for an entry, optionally with a note
such as `"Replica"` that is shown on the card. Missing or broken images fall back to an illustration.

### Keyboard

`←`/`1` left · `→`/`2` right · `Enter` next comparison · `Esc` close dialog
