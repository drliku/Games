import type Matter from 'matter-js';
import type { Vec } from '../types';
import { toLocal, toWorld } from '../utils/math';

export interface Handles {
  corners: Vec[];
  rotate: Vec;
  rotateBase: Vec;
  resize: Vec;
}

/** Bounding box of a body in its own (rotated) frame, relative to its centre of mass. */
export function localBounds(body: Matter.Body) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const parts = body.parts.length > 1 ? body.parts.slice(1) : body.parts;
  for (const part of parts) {
    for (const v of part.vertices) {
      const l = toLocal(v, body.position, body.angle);
      minX = Math.min(minX, l.x);
      minY = Math.min(minY, l.y);
      maxX = Math.max(maxX, l.x);
      maxY = Math.max(maxY, l.y);
    }
  }
  return { minX, minY, maxX, maxY };
}

export function handlesFor(body: Matter.Body, zoom: number): Handles {
  const b = localBounds(body);
  const pad = 6 / zoom;
  const minX = b.minX - pad;
  const minY = b.minY - pad;
  const maxX = b.maxX + pad;
  const maxY = b.maxY + pad;
  const tw = (p: Vec) => toWorld(p, body.position, body.angle);
  const cx = (minX + maxX) / 2;
  return {
    corners: [tw({ x: minX, y: minY }), tw({ x: maxX, y: minY }), tw({ x: maxX, y: maxY }), tw({ x: minX, y: maxY })],
    rotateBase: tw({ x: cx, y: minY }),
    rotate: tw({ x: cx, y: minY - 26 / zoom }),
    resize: tw({ x: maxX, y: maxY }),
  };
}

export const HANDLE_RADIUS = 9;
