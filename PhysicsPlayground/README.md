# Physics Playground

An open-ended 2D physics sandbox built with React, TypeScript, Tailwind CSS and Matter.js.
There are no levels or scores: you build machines, vehicles, chain reactions and contraptions, and see what happens.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## How it works

| Area | Where |
| --- | --- |
| Scene model (serialisable objects + joints, undo history) | `src/types.ts`, `src/scene.ts`, `src/store/useStore.ts` |
| Physics world: syncs the scene into Matter.js, motors, springs, ropes, pulleys, fans, attractors, explosions | `src/physics/PhysicsWorld.ts` |
| Shapes → Matter bodies (compound gears, decomposed freehand drawings) | `src/physics/bodyFactory.ts` |
| Object library and prefabs | `src/physics/catalog.ts` |
| Canvas renderer and educational overlays | `src/render/Renderer.ts` |
| Pointer, touch, pinch and tool handling | `src/canvas/InputController.ts` |
| UI panels | `src/components/` |
| Example creations | `src/examples/index.ts` |

- The physics engine lives in a module-level singleton (`src/physics/worldInstance.ts`), so React re-renders never reset it.
- Scene definitions are immutable. The world compares them by reference to find out what changed. In Build mode, bodies sit exactly on their definitions. Play mode keeps live motion, and Reset rebuilds everything from the construction.

### Physical models and approximations

- **Motors** are velocity motors with a torque limit. They apply equal and opposite angular impulses to both connected bodies, so a car chassis pitches when it accelerates.
- **Springs** are damped Hooke's-law forces (F = −k·x − c·v) applied at their anchor points. Very light objects get a stiffness clamp so the simulation stays stable.
- **Ropes and chains** are chains of small particles that can wrap around things, plus an inextensible maximum-length constraint so they hold heavy loads.
- **Pulleys** are an ideal-rope constraint over a fixed wheel: |A − P| + |B − P| ≤ L.
- **Fans** push objects inside an air column. The force scales with cross-section and falls off with distance, and walls block the air. A fan that is not fixed in place recoils.
- **Attractors** produce a radial acceleration with linear falloff. A negative strength repels.
- **Explosives** give a radial impulse with falloff, so lighter objects fly further, and they chain-react with nearby explosives.
- **Rotational inertia:** free bodies use their true moment of inertia so they roll realistically. Bodies pinned at off-centre points keep Matter's stabilised inertia, which stops plank chains from exploding.
- **Collisions:** objects joined by hinges or welds don't collide with each other. You can turn this on or off for each connection.

Units: 50 px = 1 m, and readouts treat bodies as 10 cm thick slices.
