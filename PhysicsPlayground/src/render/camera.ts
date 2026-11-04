import type { Camera, Vec } from '../types';

export const MIN_ZOOM = 0.15;
export const MAX_ZOOM = 4;

export const worldToScreen = (p: Vec, cam: Camera, w: number, h: number): Vec => ({
  x: (p.x - cam.x) * cam.zoom + w / 2,
  y: (p.y - cam.y) * cam.zoom + h / 2,
});

export const screenToWorld = (p: Vec, cam: Camera, w: number, h: number): Vec => ({
  x: (p.x - w / 2) / cam.zoom + cam.x,
  y: (p.y - h / 2) / cam.zoom + cam.y,
});

/** Zoom keeping the world point under `screen` fixed. */
export function zoomAt(cam: Camera, screen: Vec, newZoom: number, w: number, h: number): Camera {
  const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, newZoom));
  const before = screenToWorld(screen, cam, w, h);
  const next = { ...cam, zoom: z };
  const after = screenToWorld(screen, next, w, h);
  return { x: next.x + before.x - after.x, y: next.y + before.y - after.y, zoom: z };
}

export function fitBounds(
  b: { minX: number; minY: number; maxX: number; maxY: number },
  w: number,
  h: number,
  pad = 80,
): Camera {
  const bw = Math.max(b.maxX - b.minX, 100);
  const bh = Math.max(b.maxY - b.minY, 100);
  const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.min((w - pad * 2) / bw, (h - pad * 2) / bh, 1.4)));
  return { x: (b.minX + b.maxX) / 2, y: (b.minY + b.maxY) / 2, zoom };
}
