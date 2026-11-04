# Chess Academy

An interactive chess learning platform: a progression map of lessons, a data-driven lesson engine, legal-move validation with chess.js, puzzles, a practice board and locally saved progress.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # lesson, puzzle and progression tests (vitest)
npm run typecheck
npm run lint
npm run build
npm run build:artifact   # single-file build for the shareable Claude artifact (artifact/dist/index.html)
```

## Structure

```
src/
  app/                 routes: /, /learn, /learn/[categoryId], /lesson/[lessonId],
                       /practice, /puzzles, /achievements, /progress, /settings
  components/
    chess/             ChessBoard (react-chessboard v5 wrapper), move interaction hook,
                       promotion picker, free practice board
    lessons/           LessonPlayer, LessonGate (unlock guard), one view per step type
    roadmap/           learning map, lesson nodes, category banners
    dashboard/ progress/ achievements/ puzzles/ settings/ layout/ ui/
  data/
    categories.ts      the 10 categories (stable ids)
    lessons/           roadmap slots + lesson content per category
    puzzles.ts  achievements.ts
  lib/
    chess/             FEN parsing, square helpers, chess.js wrappers, movement rules
    validation/        pure evaluation of every step type and puzzle moves
    progression/       unlocking, XP, levels, streaks, achievements (pure functions)
    storage/           safe localStorage + sanitising of saved data
  store/               zustand stores (progress, settings) persisted with schema versions
  types/               lesson discriminated union, curriculum, progress types
```

## Adding lessons

1. Write the lesson in `src/data/lessons/category-N.ts` as a `Lesson` object. Steps are a
   discriminated union: `info`, `demo`, `select-square`, `identify-piece`, `move`, `quiz`, `complete`.
2. Boards used for moves or demos must be `mode: "game"` (a legal position, checked by chess.js).
   Instructional diagrams that aren't legal positions use `mode: "display"`.
   A move step's `solutions` can be a list of moves, `"any-legal"`, or a goal judged from the real
   position: `{ goal: "check" | "checkmate" | "safe" | "capture" | "stop-mate" }`. Add `then` to make
   it a multi-move line where the opponent's scripted reply is played automatically.
3. Mark the slot `"playable"` and add the lesson to the category's lesson array. Playable slots must
   come before upcoming ones in a category, because lessons unlock in order.
4. Run `npm test`. The tests check every lesson automatically: legal FENs, solvable steps,
   correct solutions, that other legal moves are rejected, and that "illegal" messages are truly illegal.

## Notes

- Progress is stored in `localStorage` (`chess-academy:progress`, schema version 1). Saved data is
  sanitised on load, and total XP is always re-derived from first-time completions, so replays and
  edited values can't inflate it.
- Business logic in `lib/` is framework-free, so a Supabase-backed store can replace the
  localStorage persistence later without touching the lesson engine.
