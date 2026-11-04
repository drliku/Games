import { Vec } from './types';

/** Convert a pointer event's screen position into board (viewBox) coordinates. */
export function boardPoint(svg: SVGSVGElement | null, clientX: number, clientY: number): Vec {
  if (!svg) return { x: 0, y: 0 };
  const m = svg.getScreenCTM();
  if (!m) return { x: 0, y: 0 };
  const p = new DOMPoint(clientX, clientY).matrixTransform(m.inverse());
  return { x: p.x, y: p.y };
}

export const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
