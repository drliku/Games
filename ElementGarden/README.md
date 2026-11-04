# 🌱 Element Garden

A cozy educational alchemy game. Start with **Fire, Water, Earth and Air**, drag elements together, and grow a garden of **413 discoveries** across nature, chemistry, physics, life, the human body, technology, civilization, space and big scientific ideas.

## Run it

```bash
npm install
npm run dev        # play at http://localhost:5173
npm test           # 46 automated tests (recipes, progression, saves, daily challenges)
npm run build      # static production build in dist/
```

No backend, accounts, or paid or AI services. Everything runs in the browser and progress is saved to `localStorage`.

## How to play

- **Drag** an element from the collection onto the canvas, or **tap/click** it to drop it in the middle.
- **Drop one card onto another** to combine them. Ingredient order never matters.
- **Double-click / double-tap** a card to duplicate it. Drag a card onto the collection or the trash pill to remove it.
- **Pan** by dragging the background. **Zoom** with the mouse wheel, a pinch, or the toolbar. ⌖ fits all cards in view, and the broom clears the canvas.
- **ⓘ** on any element opens its encyclopedia entry: description, a fun fact, the recipes you used, and related discoveries.
- **💡 Hints**: you hold 3 hint charges, and one recharges every 90 seconds. A hint either names two elements you own that make something new, or names the new element and one of its ingredients. Hints only suggest combinations you can make right now. If you're tracking a quest or playing the daily challenge, hints steer toward that target.

### Modes
- **Garden**: the classic relaxing sandbox.
- **Daily**: a new target every day (the same for everyone on that date). You start from the four starters with a limited number of combinations: par plus a little slack. Finishing at or under par earns three stars.
- **Quests**: 17 optional goals (Electricity, Dinosaur, Telescope, DNA, Solar System, Big Bang, and more). Each quest has a guided path that reveals one step at a time.

### Achievements
There are 44 achievements: discovery counts (1, 10, 25, 50, 100, 200, 300, and all), "Budding" and "Master" awards for each of the 10 categories, milestone discoveries, quests, daily challenges, hints, reading the encyclopedia, favourites, and bold experimenting.

## Project structure

```
src/
  data/
    elements/*.ts     element database (id, name, emoji, description, fact), grouped by category
    recipes.ts        recipe database, one "a + b = result" per line
    categories.ts     the 10 categories, their colours and titles
  engine/             pure TypeScript game logic with no React
    recipeBook.ts     order-independent pair → result lookup
    graph.ts          reachability, build planner, whole-graph validation
    game.ts           state transitions (combine, hints, daily, favourites…)
    achievements.ts   achievement definitions and progress
    quests.ts         quests and their guided paths
    daily.ts          deterministic daily challenge generator
    hints.ts          hint selection and recharge
    save.ts           save format, sanitising, localStorage, export/import
  state/useGame.ts    React hook that connects the engine to UI and storage
  audio/sound.ts      Web Audio synthesized sound effects (no audio files)
  components/         Canvas, Sidebar, TopBar, Encyclopedia, Panels, Overlays…
tests/                Vitest suites
```

## Adding elements and recipes

1. Add an entry to the matching file in `src/data/elements/`:
   `['id', 'Name', '🙂', "Short description.", "One interesting, accurate fact."]`
2. Add one or more recipes to `src/data/recipes.ts`: `ingredient_a + ingredient_b = id`
3. Run `npm test`. The validator fails if an id is unknown, if a pair maps to two different results, if an element has no recipe, or if anything can't be reached from the four starters.

Use emoji from Unicode 12 or earlier. Newer emoji show as empty boxes on Windows 10.

## Saves

Progress saves automatically: discoveries, recipes found, favourites, achievements, quests, settings, daily progress, and the canvas layout. **Settings → Backup** lets you copy or download a save code and import it on another device. Imported data is validated and cleaned before it's loaded.
