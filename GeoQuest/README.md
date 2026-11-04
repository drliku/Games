# GeoQuest 🌍

Fun, fast geography quizzes — pick a topic and start playing. No login, no database, no paid APIs.

## Run it

You need [Node.js](https://nodejs.org) 18.18 or newer (the LTS version is ideal).

```bash
npm install      # also copies the real world-map data into public/data
npm run dev      # open http://localhost:3000
```

Production build: `npm run build` then `npm start`.
Check the question bank: `npm test`.

## What's inside

| Path | What it does |
| --- | --- |
| `src/app/` | Pages: `/`, `/quiz/[topic]`, `/results`, `/map` |
| `src/components/QuizPlayer.tsx` | The shared gameplay engine UI used by every quiz |
| `src/components/WorldMap.tsx` | Interactive SVG world map (real Natural Earth borders, zoom/pan, click, highlight) |
| `src/lib/quiz-engine.ts` | Builds sessions, avoids duplicates, scoring and ratings |
| `src/data/countries.ts` | Country list (codes, capitals, continents, difficulty tier) |
| `src/data/generators.ts` | Generates flag, capital, map and continent questions |
| `src/data/questions/*.ts` | Hand-written questions: mountains, rivers & lakes, oceans & seas, landmarks, continents, deserts & wonders |

### Adding questions

Open a file in `src/data/questions/` and add a line like:

```ts
q("e15", "easy", "Which river flows through Budapest?", "Danube", ["Tisza", "Rhine", "Vistula"],
  "The Danube splits the city into hilly Buda and flat Pest.",
  { image: photo("Danube", "A river through a city"), map: { reveal: ["348"] } }),
```

- The first item in the answers list is always the correct one — positions are shuffled during play.
- `photo("Article_Title", ...)` shows the lead photo of that English Wikipedia article.
- `map.reveal` / `map.highlight` take ISO numeric country codes (see `src/data/countries.ts`).
- Run `npm test` to check ids are unique and every question has four distinct options.

## Data sources

- **Country borders:** Natural Earth via the [`world-atlas`](https://github.com/topojson/world-atlas) package (public domain).
- **Flags:** [`flag-icons`](https://github.com/lipis/flag-icons) (MIT).
- **Photos:** loaded at runtime from Wikipedia / Wikimedia Commons (free licences only). If a photo can't load, the question shows the place's name instead, so every question stays playable.

## Features

- 10 quizzes, ~1,300 questions, Easy / Medium / Hard, 10 / 20 / 50 questions
- Never repeats a question in a session; if a difficulty has fewer questions than requested, you play the maximum available
- Map quizzes: name the highlighted country, or find it yourself
- Score with streak bonus, results screen, personal bests (saved in your browser)
- Random quiz, dark/light mode, optional sound effects (off by default)
- Keyboard: `1–4` or `A–D` to answer, `Enter` for next
