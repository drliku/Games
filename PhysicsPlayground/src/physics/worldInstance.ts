import { PhysicsWorld } from './PhysicsWorld';

/**
 * The live physics world is a module-level singleton so React re-renders (or StrictMode
 * double-mounting) never recreate or reset the engine.
 */
let world: PhysicsWorld | null = null;

export function getWorld(): PhysicsWorld {
  if (!world) world = new PhysicsWorld();
  return world;
}
