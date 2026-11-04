# How Strong Is Your Password?

An interactive password-security exhibit for **The Brain Maze**. Visitors test fictional passwords, watch a scripted attacker guess, compare passwords, build one that passes a checklist, bust common myths and leave with four habits that protect their accounts.

Styled after The Brain Maze logo. Built with React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion and Lucide icons. Strength estimates come from [zxcvbn-ts](https://github.com/zxcvbn-ts/zxcvbn), which models leaked passwords, dictionary words, names, dates, keyboard patterns and substitutions instead of counting symbols.

## Run it

Requires Node.js 20.19 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-checks, then builds to dist/
npm run preview    # serves the production build
```

## Deploy to Vercel

Import the folder (or its Git repo) in Vercel. It detects Vite automatically: build command `npm run build`, output directory `dist`. `vercel.json` adds a strict Content-Security-Policy (`connect-src 'self'`, so the page cannot send data to other servers), `Referrer-Policy: no-referrer` and other security headers.

## Privacy by design

- Every password is evaluated locally in the browser. There is no backend, API call, analytics or logging.
- Nothing is written to localStorage, sessionStorage, cookies or the URL.
- Inputs have autocomplete, autocorrect and spellcheck turned off, carry "ignore" hints for password managers, and sit outside any `<form>`, so nothing can be submitted.
- Text the visitor typed is wiped when they scroll away from that section or leave the page.
- All examples, comparisons and attack scenarios are fictional and predefined.
- The attack terminal replays a script. It does not run any guessing or cracking code.

## Project structure

```
src/
  App.tsx                     page composition
  index.css                   Tailwind theme tokens (colours, fonts) and base styles
  lib/
    engine.ts                 lazy-loads zxcvbn-ts and its dictionaries (separate chunk)
    analyze.ts                turns a zxcvbn result into labels, patterns and crack-time rows
    format.ts                 durations and big numbers ("never" or "impossible" are never shown)
    random.ts                 crypto.getRandomValues password and passphrase generator
  hooks/
    useEngine.ts              shares the estimator across sections
    useClearOnLeave.ts        wipes inputs when a section leaves the viewport
  data/                       fictional examples, attack script, comparisons, myths, persona
  components/
    Hero.tsx                  header, animated shield, section nav
    StrengthTester.tsx        main tester: meter, stats, pattern breakdown, crack times
    AttackSimulation.tsx      scripted terminal with four attack stages
    ComparisonChallenge.tsx   five "which is stronger?" rounds
    BuildChallenge.tsx        checklist challenge, generator demo, reuse demo
    MythsQuiz.tsx             true/false myths
    ProtectSection.tsx        four closing habit cards
    ui/                       Section, Tooltip, StrengthMeter, Expandable, PasswordField
```

## Editing content

- Tester examples: `src/data/examples.ts`
- Attack stages and scenarios: `src/data/attack.ts`
- Comparison rounds: `src/data/comparisons.ts` (verdicts are confirmed live by zxcvbn on screen, so check any new pair in the tester first)
- Myths: `src/data/myths.ts`
- Colours and fonts: the `@theme` block in `src/index.css` (coral and navy from The Brain Maze logo; the Brain display face lives in `src/assets/fonts/Brain.ttf`)

## Notes

- The zxcvbn dictionaries are about 2 MB uncompressed (roughly 600 KB gzipped). They load in their own chunk after the page renders, so the first paint stays fast.
- The Brain font ships with the project. Barlow (body) and JetBrains Mono (passwords, terminal) load from Google Fonts. To self-host those too, install `@fontsource` packages and remove the `<link>` in `index.html` and the font hosts from the CSP in `vercel.json`.
- Animations respect the operating system's "reduce motion" setting.
