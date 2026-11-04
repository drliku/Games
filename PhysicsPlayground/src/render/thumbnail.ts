import type { Scene } from '../types';
import { PhysicsWorld } from '../physics/PhysicsWorld';
import { render } from './Renderer';
import { fitBounds } from './camera';
import { sceneBounds } from '../scene';

const cache = new WeakMap<Scene, string>();

/** Renders a scene (in its build pose) to a small data URL using a throwaway physics world. */
export function renderThumbnail(scene: Scene, w = 320, h = 200): string {
  const hit = cache.get(scene);
  if (hit) return hit;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const world = new PhysicsWorld();
  try {
    world.sync(scene, 'build');
    const b = sceneBounds(scene) ?? { minX: -200, minY: -150, maxX: 200, maxY: 150 };
    const camera = fitBounds(b, w, h, 16);
    render(ctx, {
      scene,
      world,
      camera,
      view: { velocity: false, forces: false, trails: false, centerOfMass: false, speed: false, gravity: false, grid: false },
      mode: 'build',
      selection: { objects: [], joints: [] },
      hoverObj: null,
      hoverJoint: null,
      preview: null,
      width: w,
      height: h,
      dpr: 1,
      now: 0,
      bare: true,
    });
    const url = canvas.toDataURL('image/jpeg', 0.75);
    cache.set(scene, url);
    return url;
  } finally {
    world.dispose();
  }
}
