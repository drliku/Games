# WHO AM I?

An educational guessing game: read up to five clues, from hardest to easiest, and work out which famous historical figure is describing themselves. No timers, scores, or accounts.

Built with React, TypeScript, Vite, Tailwind CSS v4, Framer Motion and Lucide icons.

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

`dist/` is a static site and can be deployed to any static host (Netlify, Vercel, GitHub Pages, S3, …).

## Data

- Figures live in `src/data/figures/*.ts` (ancient, science, arts, exploration, world history) and are combined in `src/data/historicalFigures.ts`.
- Each figure has exactly five clues, a 60–90 word biography, an interesting fact, and metadata (`era`, `profession`, `region`) used to choose believable wrong answers.
- Portrait URLs come from Wikipedia/Wikimedia Commons and are stored in `src/data/portraits.ts`. Set `imageUrl` on a figure to override it.

To add figures, append entries to a figures file, then run:

```bash
npm run portraits  # look up portraits for any new figures
npm run validate   # check clues, bios, name leaks, answer generation and question order
```

## How it works

- `src/hooks/useGame.ts` holds the shuffled question queue and the current round in localStorage, so refreshing keeps your place and figures don't repeat until all have appeared.
- `src/utils/questionGenerator.ts` scores every other figure by profession, era, region and lifetime to pick three plausible wrong answers.
- Keyboard: `1`–`4` answer, `H` reveals a clue, `Enter` continues after the reveal.
