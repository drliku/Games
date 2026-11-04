# The Brain Maze — Discovery Island (Phase 1)

A cozy third-person cartoon exploration game for the web (soft pixel-art finish, over-the-shoulder camera), built with **Three.js + TypeScript + Vite**.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/ (static files, host anywhere)
npm run preview    # serve the production build locally
```

Controls: **WASD / arrows** move (camera-relative) · **Shift** run · **Space** jump (hold for higher) · **mouse drag** look around · **E** interact · **Esc** pause · **M** mute.

## The character

Source asset: `source-assets/coral_sprite_source.glb` (Meshy export, 19 MB).

What the asset actually contains (inspected before integration):

| | |
|---|---|
| Skeleton | Mixamo rig, 66 bones (`SmartRigArmature`), real skinned mesh |
| Animations | `Walking` (1.04 s) and `Running` (0.67 s), both in-place (no root motion) |
| Idle | **not included** |
| Skin weights | up to 16 influences per vertex (Three.js only reads 4) |
| Textures | 2K colour, 2K normal, 4K metal/roughness PNGs (~18 MB) |

Because it was already rigged, **no rigging was needed**. Everything uses the original skeleton.

### Asset pipeline: `npm run optimize:character`

`tools/optimize-character.mjs` produces `public/assets/character/coral_sprite.glb` (1.3 MB):

1. Keeps the 4 strongest bone influences per vertex and renormalises them. Without this, Three.js ignores the extra weights and the mesh deforms wrongly.
2. Replaces the 4K metal/roughness map with constant values.
3. Keeps the colour texture at full 2048² and the normal map at 1024² (JPEG, 3 MB total).

In game the character keeps its **own PBR material** (colour + normal map, soft studio reflections), so it looks like the source model. Only the world uses toon shading.

If you re-export the character (for example with a real idle), drop the new GLB in `source-assets/` and rerun the script.

### Animations

- **Walk / Run:** the GLB's own clips, played on the skeleton through `AnimationMixer`. Playback speed is scaled to the actual movement speed using each clip's stride, which is measured automatically at load. Walk↔run switches are phase-matched so the feet don't pop.
- **Idle:** authored in code (`src/character/IdleClip.ts`) as a real keyframe clip on the skeleton. The relaxed arm and torso pose is the average of the Walking clip's motion data; legs and hips use the rest pose. Breathing, a head glance and a small weight shift are bone keyframes. It is procedural, not motion-captured. **If the GLB ever includes a clip named "Idle", that clip is used automatically instead.** For a hand-animated idle, download Mixamo's "Breathing Idle" for this rig and merge it into the GLB in Blender.
- **Foot grounding:** each frame the lowest foot is pinned to the floor, and footstep sounds trigger on real foot contacts.

## Project structure

```
src/
  config.ts                 every tunable value (pixel size, speeds, camera, audio…)
  main.ts                   entry point
  core/                     Game loop + state machine, Input, EventBus, Settings (localStorage), math, seeded RNG
  render/                   PixelRenderer (low-res + nearest upscale + outlines), CameraRig, Lighting, toon/wind materials
  character/                CharacterLoader, AnimationController, IdleClip
  entities/Player.ts        movement, collision sliding, turning
  physics/Collision.ts      circles + oriented boxes in a spatial hash, island boundary
  interaction/              InteractionSystem (proximity prompts, extensible)
  world/                    World, Layout (hand-authored map), Island, GroundPainter, Props, MeshBatch, buildings/
  audio/                    AudioManager (WebAudio, optional files), MusicBox (procedural music)
  ui/                       DOM UI (always sharp), styles
tools/optimize-character.mjs
```

## Key configuration (`src/config.ts`)

- `render.pixelSize`: size of an art pixel in CSS px (1 = off, 2 = default, 3+ = chunkier).
- `render.outlineStrength`: silhouette outline darkness (0 disables).
- `camera.distance / pitchDeg / fov / lookHeight / autoYawSharpness`: framing and follow behaviour.
- `player.walkSpeed / runSpeed / acceleration / deceleration / turnSharpness`.
- `audio.files`: put files in `public/assets/audio/` and reference them here (for example `'assets/audio/music.mp3'`). Missing or broken files fall back to built-in synthesised sounds. The game never depends on them.

## Movement, heights and jumping

- Colliders can have a `top` height (`src/physics/Collision.ts`). No `top` means a wall. A `top` up to 0.3 above your feet is a step you walk onto (museum steps and porch, lab slab, observatory patio and plinth). Anything higher must be jumped onto (benches, crates, barrels, big rocks, fences, the dinosaur's pedestal).
- Jumping (`src/entities/Player.ts`): gravity, variable height (tap ≈0.5 m, hold ≈1.05 m), coyote time and jump buffering. Tune it in `CONFIG.player`.
- The airborne pose is the flight frame of the model's own **Running** clip, held while in the air; the asset has no jump animation. A clip named `Jump` in the GLB would be used instead.
- Flowers and grass tufts flatten where you walk and spring back after ~3.5 s (`src/render/TrampleField.ts` + the `crush` shader option).

## Horse ranch

East of the plaza (follow the path from the start point). Models live in `public/assets/ranch/` and are produced from the originals by:

```bash
npm run optimize:ranch -- "C:/Users/Sibora/Desktop/3dModles/Horses"
```

`tools/optimize-model.mjs` cuts each horse from up to ~1.9 M triangles to ~12k, merges skin weights to 4 per vertex and resizes the textures (about 1.5 GB → about 20 MB for all 16 models).

- **Horses** (`src/creatures/`): the models are rigged but have no animations, and every skeleton is different. `QuadrupedRig.ts` finds the legs, neck, head and tail from the rest pose, then authors real bone keyframe clips for each horse: idle (head nod, glance, tail swish, breathing), graze (neck lowered, nibbling), a four-beat walk (legs swing, knees fold, body bobs), and a happy head-toss for when you pet them. Each horse lives in its own named stall in the shed-row stable (`src/world/RanchGrounds.ts`). It idles, munches straw and lifts its head when you come to its door. Press E at a stall door to pet that horse by name. (`Horse.ts` can still wander if `wander` is turned back on, e.g. for a future paddock.)
- **Dusty the cowboy** (`Cowboy.ts`): uses his own Walking clip to pace by the gate. He turns to face you when you come close, and plays a talking idle (nods, sway, shrugs) during multi-page conversations: a welcome first, then horse facts. Lines live at the top of `Cowboy.ts`.
- The stalls are closed off by walls and doors; the cowboy is solid; the hay bales at the end of the aisle can be climbed.

## Dinosaur Museum (interior)

Press E at the museum door to fade inside the exhibit hall (`src/interiors/DinoMuseumInterior.ts`). It's built away from the island at (0, 200), and the island is hidden while you're indoors.

- Models: `npm run optimize:folder -- <Dinos folder> museum dino --tris 18000 --color 1024 --normal 512` (and the same with `teeth … tooth --tris 5000 --color 512 --normal 256`). They load on the first visit only.
- Exhibits live in the `EXHIBITS` list at the top of the file: which model, display length, pose, plinth, plaque and facts. To rename a species or fix a fact, edit it there.
- Everything is at real-world scale, with the player character standing for a 1.8 m person (1 m = 1.7/1.8 units). Dinosaurs are scaled to their standing heights; the hall is 96 × 72 units with 18-unit walls to fit the 14 m sauropods.
- Species and heights come from The Brain Maze video "Tallest Dinosaurs Size Comparison" (youtube.com/watch?v=_jBBLr4MMe4): 19 Compsognathus, 18 Velociraptor, 17 Protoceratops, 16 Dilophosaurus, 14 Ankylosaurus, 15 Carnotaurus, 10 Triceratops, 13 Stegosaurus, 11 Allosaurus, 12 Parasaurolophus, 9 Therizinosaurus, 8 Deinocheirus, 7 Spinosaurus, and the sauropod herd 6 Diplodocus, 4 Apatosaurus, 2 Dreadnoughtus, 1 Brachiosaurus, 3 Patagotitan, 5 Argentinosaurus. Which sauropod model is which was matched by neck posture, so double-check those.
- Teeth come from "Comparing Animal Teeth Sizes from Smallest to Largest" (youtube.com/shorts/jPx5fyHyTtw) and are shown at real size on a table, smallest to largest: mouse, piranha, rat, rabbit, beaver, human, gorilla, lion, tiger, great white, orca, sabertooth, sperm whale, T. rex, Megalodon, Livyatan. Teeth under 5 cm also get a magnifier with an enlarged copy (×N). The woolly mammoth (4 m+) and mastodon (5.02 m) tusks stand upright near the door. The `TEETH` / `TUSKS` lists map files to animals.
## Camera

- Perspective over-the-shoulder camera (`src/render/CameraRig.ts`): behind and above the player, aiming slightly ahead.
- It swings gently behind you while you walk away from it; strafing or walking toward it doesn't spin it. Mouse drag orbits and adjusts the pitch.
- Anything between the camera and the player (trees, walls, roofs) dithers away (`patchMaterial` in `src/render/materials.ts`), so the character is never hidden.

## Rendering notes

- The scene renders at `screen / pixelSize` resolution and is upscaled with nearest-neighbour sampling in whole device-pixel steps, so every art pixel is the same size.
- Cartoon outlines come from depth edges (relative to distance), and distance fog blends the world into the sky.
- All static props (hundreds of trees, rocks, flowers, buildings) merge into 3 vertex-coloured meshes. Wind sway runs in the vertex shader. A typical frame is about 26 draw calls.

## Phase 2 hooks

- Building entrances: `World.buildings[]` → `{ id, label, entrance {x,z}, facing }`.
- Entering emits `enter-building` on the `EventBus`. Swap the "Coming Soon" dialog in `Game.wireEvents()` for a scene transition.
- New interactables: `interactions.add({ id, label, verb, x, z, radius, onInteract })`.

## Known limitations

- The idle is procedural (see above). Walk and run are the asset's own animations.
- The ground is flat by design, so there are no slopes or stairs to climb yet.
- If you back the camera into a building, a sliver of wall can still show at the screen edge (the cutout clears the rest). Proper camera collision would be the next polish step.
