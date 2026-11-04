# Still Waters — Fishing Simulator 🎣

A relaxing, open-ended 3D fishing sandbox for the browser. Built with React, TypeScript, Tailwind CSS and Three.js (React Three Fiber).

There are no levels, coins, timers or missions. You just fish, explore and learn about real species.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:5173. `npm run build` makes a production build in `dist/`.

## Controls

| Input | Action |
| --- | --- |
| Mouse | Look around. Click the scene first to capture the mouse; right-drag or the arrow keys also work. |
| Hold left-click / Space | Charge a cast (release to cast) |
| Click during a bite | Set the hook |
| Hold left-click or scroll | Reel in. With lures, hold to retrieve and pause to let the lure sink. |
| R | Set the hook on a bite, hold to reel during a fight; otherwise reel the line in / reset the cast |
| A · D | Move to the previous / next spot on the shore |
| U | Toggle the underwater camera. The mouse orbits while underwater. |
| E / F | Equipment / Fish encyclopedia |
| Esc | Settings / pause |
| M · H | Mute · show or hide control hints |

On touch devices you get a big Cast/Reel button, retrieve and underwater buttons, and drag-to-look.

## How the fishing works

- **Real fish.** Every fish exists in the lake from the start. Each has a species, length and weight (from Fulton's condition factor) and runs its own AI: it wanders, schools, holds near weed beds and boulders, feeds near the bottom, avoids the shallows and bolts from splashes. Some species also jump.
- **Bites come from fish behaviour.** A fish has to sense your bait first. Scent spreads the longer a natural bait soaks, and moving lures send out flash and vibration. The fish then approaches and inspects the bait, nibbling and moving the float, before it decides whether to bite. How likely that is depends on bait preference, depth, technique (bottom vs. mid-water, still vs. moving), how visible the line is to wary species, time of day and weather. Predators chase retrieved lures and sometimes follow one in and turn away.
- **The fight.** Fish run, change direction and dive, and acrobatic species leap. Reeling while a fish runs raises line tension. The reel's drag pays out line at about 80% of breaking strain, so the line only snaps if you keep cranking into a strong run. Too much slack and the fish can throw the hook. Fish tire over time, and bigger fish pull harder and fight longer.
- **Equipment matters.** Rods change cast range, shock absorption, reel speed and how reliably the hook sets. Lines trade strength against visibility. Bait and technique decide which species are interested.
- **State machine:** `IDLE → CHARGING → CASTING → LINE_IN_WATER → BITE → HOOKED → REELING → LANDING → CAUGHT → RELEASED`, plus `RETRIEVING` for missed bites, escapes and manual reel-ins. A broken line returns you straight to `IDLE`.

## Environments

All four locations are playable, each with its own terrain, water, vegetation and underwater habitat. There are **127 species** in total, including 2–3 m giants (beluga and white sturgeon, black marlin, sailfish, wels catfish, alligator gar, giant grouper). Every species is catchable somewhere; encyclopedia entries stay locked until you catch that fish (progress is saved in the browser):

- **Mountain Lake:** trout, char, whitefish, burbot, perch and more
- **Forest River:** flowing current that drifts your float; trout, salmon, grayling, barbel, catfish, sturgeon and more
- **Warm Freshwater Lake:** reeds and lilies; bass, pike, muskie, carp, gar, catfish, sunfish and more
- **Tropical Reef:** coral; groupers, snappers, trevallies, parrotfish, triggerfish, barracuda and more

To add a location, add an entry to `src/game/data/environments.ts` (lake shape, colours, shore spots). Species are listed in `src/game/data/species*.ts`; each one names the locations it lives in. New species are built from behaviour archetypes in `speciesBuilder.ts`, so an entry only needs colours, sizes and facts. The fishing system doesn't need to change.

## Project structure

```
src/
  game/
    data/          species, equipment, environment definitions
    systems/       fishing.ts (state machine, casting, fight), fishAI.ts (fish behaviour)
    sim.ts         mutable simulation state (fish, hook, player), updated every frame
    terrain.ts     procedural height field, shore spots, vegetation/structure layout
    store.ts       Zustand store for UI state and settings
    audio.ts       procedurally generated ambience and sound effects (Web Audio)
    actions.ts     UI actions (panels, environment switching, quality)
  scene/           React Three Fiber components: sky, water shader, terrain + caustics,
                   vegetation, instanced fish, rod/line/tackle, camera rig, underwater FX
  ui/              HUD, panels, encyclopedia, catch screen, mobile controls, input handling
```

Simulation state lives outside React and is updated in `useFrame` with delta time. React only re-renders when the UI changes. Fish and vegetation are instanced meshes, and fish models and textures are generated procedurally.

## Notes

- All audio is synthesised at runtime, so there are no asset files or licensing concerns.
- Conservation statuses are given only where well established (mostly IUCN). Where a global status is uncertain, the description is kept general.
- In dev builds, `window.__sim`, `window.__game` and `window.__step(seconds)` are exposed to help with debugging.
