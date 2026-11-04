import Matter from 'matter-js';
import decomp from 'poly-decomp';
import type { ObjDef, Vec } from '../types';
import { TAU, dist, polygonArea, regularPolygon, simplify } from '../utils/math';

const { Body, Bodies, Vertices } = Matter;

export const GEAR_PITCH = 21;
export const gearTeeth = (r: number) => Math.max(6, Math.round((TAU * r) / GEAR_PITCH));

type PartSpec = { type: 'circle'; x: number; y: number; r: number; sides?: number } | { type: 'poly'; pts: Vec[] };

/** Owner info stored on every root body so we can map Matter bodies back to scene objects. */
export interface BodyPlugin {
  objId?: string;
  jointId?: string;
  inertiaPerMass?: number;
}

export function bodyPlugin(b: Matter.Body): BodyPlugin {
  return (b.plugin ?? {}) as BodyPlugin;
}

function rect(cx: number, cy: number, w: number, h: number, angle = 0): Vec[] {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const hw = w / 2;
  const hh = h / 2;
  return [
    [-hw, -hh],
    [hw, -hh],
    [hw, hh],
    [-hw, hh],
  ].map(([x, y]) => ({ x: cx + x * c - y * s, y: cy + x * s + y * c }));
}

/** Thick open (or looped) polyline built from overlapping rectangles. */
function strokeParts(points: Vec[], thickness: number, loop: boolean): PartSpec[] {
  const parts: PartSpec[] = [];
  const n = points.length;
  const segs = loop ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const a = points[i];
    const b = points[(i + 1) % n];
    const L = dist(a, b);
    if (L < 0.5) continue;
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    parts.push({ type: 'poly', pts: rect((a.x + b.x) / 2, (a.y + b.y) / 2, L + thickness * 0.9, thickness, ang) });
  }
  if (parts.length === 0 && points.length > 0) {
    parts.push({ type: 'circle', x: points[0].x, y: points[0].y, r: thickness / 2 });
  }
  return parts;
}

function isSimplePolygon(pts: Vec[]): boolean {
  const poly = pts.map((p) => [p.x, p.y] as [number, number]);
  return decomp.isSimple(poly);
}

/** Splits a simple polygon into convex pieces; returns null when decomposition fails. */
function convexPieces(pts: Vec[]): Vec[][] | null {
  const poly = pts.map((p) => [p.x, p.y] as [number, number]);
  decomp.makeCCW(poly);
  decomp.removeCollinearPoints(poly, 0.02);
  if (poly.length < 3) return null;
  let pieces: [number, number][][];
  try {
    pieces = decomp.quickDecomp(poly);
  } catch {
    return null;
  }
  const out = pieces
    .map((piece) => piece.map(([x, y]) => ({ x, y })))
    .filter((piece) => piece.length >= 3 && Math.abs(polygonArea(piece)) > 4);
  return out.length ? out : null;
}

/** Converts a path definition's points to collision parts (local coordinates). */
export function pathParts(points: Vec[], closed: boolean, thickness: number): PartSpec[] {
  if (closed && points.length >= 3 && isSimplePolygon(points)) {
    const pieces = convexPieces(points);
    if (pieces) return pieces.map((pts) => ({ type: 'poly', pts }));
  }
  return strokeParts(points, thickness, closed);
}

/** Local-space collision geometry for a definition (centred on the shape's own origin). */
export function shapeParts(def: ObjDef): PartSpec[] {
  switch (def.kind) {
    case 'ball':
    case 'magnet':
      return [{ type: 'circle', x: 0, y: 0, r: def.r ?? 20 }];
    case 'wheel':
      return [{ type: 'circle', x: 0, y: 0, r: def.r ?? 24, sides: 40 }];
    case 'polygon':
      return [{ type: 'poly', pts: regularPolygon(def.sides ?? 6, def.r ?? 28) }];
    case 'ramp': {
      const w = def.w ?? 200;
      const h = def.h ?? 100;
      return [
        {
          type: 'poly',
          pts: [
            { x: -w / 2, y: h / 2 },
            { x: w / 2, y: -h / 2 },
            { x: w / 2, y: h / 2 },
          ],
        },
      ];
    }
    case 'gear': {
      const r = def.r ?? 40;
      const n = gearTeeth(r);
      const toothH = 9;
      const toothW = ((TAU * r) / n) * 0.45;
      const parts: PartSpec[] = [{ type: 'circle', x: 0, y: 0, r, sides: Math.max(16, n * 2) }];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        const rr = r + toothH / 2 - 1;
        parts.push({ type: 'poly', pts: rect(Math.cos(a) * rr, Math.sin(a) * rr, toothH + 2, toothW, a) });
      }
      return parts;
    }
    case 'path': {
      const s = def.scale ?? 1;
      const pts = (def.points ?? []).map((p) => ({ x: p.x * s, y: p.y * s }));
      return pathParts(pts, !!def.closed, (def.thickness ?? 10) * s);
    }
    case 'box':
    case 'fan':
    case 'tnt':
    case 'trampoline':
    default:
      return [{ type: 'poly', pts: rect(0, 0, def.w ?? 50, def.h ?? 50) }];
  }
}

function partToBody(spec: PartSpec, ox: number, oy: number, opts: Matter.IBodyDefinition): Matter.Body {
  if (spec.type === 'circle') {
    return Bodies.circle(ox + spec.x, oy + spec.y, spec.r, opts, spec.sides ?? 30);
  }
  const pts = spec.pts.map((p) => ({ x: p.x + ox, y: p.y + oy }));
  Vertices.clockwiseSort(pts as Matter.Vector[]);
  const centre = Vertices.centre(pts as Matter.Vector[]);
  return Body.create({ ...opts, position: centre, vertices: pts as Matter.Vector[] });
}

/**
 * Builds a Matter body for a definition. The body's centre of mass is placed at (def.x, def.y),
 * so the def position always means "centre of mass".
 */
export function createBody(def: ObjDef, parts: PartSpec[] = shapeParts(def)): Matter.Body {
  const opts: Matter.IBodyDefinition = {
    density: def.density,
    friction: def.friction,
    restitution: def.restitution,
    frictionAir: def.airFriction,
    frictionStatic: def.friction < 0.05 ? 0.1 : 0.5,
    slop: 0.04,
  };
  const built = parts.map((p) => partToBody(p, 0, 0, opts));
  let body: Matter.Body;
  if (built.length === 1) {
    body = built[0];
  } else {
    body = Body.create({ ...opts, parts: built });
  }
  body.friction = def.friction;
  body.restitution = def.restitution;
  body.frictionAir = def.airFriction;
  Body.setPosition(body, { x: def.x, y: def.y });
  Body.setAngle(body, def.angle);
  body.plugin = { objId: def.id, inertiaPerMass: (body.inertia * TRUE_INERTIA) / body.mass } as BodyPlugin;
  if (def.isStatic) Body.setStatic(body, true);
  else applyTrueInertia(body);
  return body;
}

/**
 * Matter.js multiplies rotational inertia by 4, which makes wheels and balls roll far too
 * sluggishly. We restore the physically correct moment of inertia for free bodies. Bodies held
 * by joints at off-centre points keep Matter's larger value, because its constraint solver
 * becomes unstable (chains of planks explode) with the true, smaller inertia.
 */
const TRUE_INERTIA = 0.25;

export function applyTrueInertia(body: Matter.Body, stabilised = false) {
  const ipm = bodyPlugin(body).inertiaPerMass;
  if (!body.isStatic && ipm) Body.setInertia(body, ipm * body.mass * (stabilised ? 1 / TRUE_INERTIA : 1));
}

/**
 * Turns a freshly drawn world-space stroke into path geometry.
 * Returns the centre of mass and local points, or null when the stroke is too small.
 */
export function strokeToPath(
  raw: Vec[],
  thickness: number,
  zoom: number,
): { x: number; y: number; points: Vec[]; closed: boolean } | null {
  if (raw.length < 2) return null;
  let total = 0;
  for (let i = 1; i < raw.length; i++) total += dist(raw[i - 1], raw[i]);
  if (total < 12 / zoom) return null;

  let pts = simplify(raw, Math.max(1.5, 2.5 / zoom));
  const closeGap = dist(raw[0], raw[raw.length - 1]);
  const closed = pts.length >= 4 && closeGap < Math.max(24 / zoom, total * 0.08) && total > 80 / zoom;
  if (closed) {
    pts = pts.slice(0, -1);
    if (Math.abs(polygonArea(pts)) < 200) return null;
  }
  // Limit part count for performance.
  if (pts.length > 80) pts = simplify(pts, 6 / zoom);

  const probe: ObjDef = {
    id: 'probe',
    kind: 'path',
    name: 'probe',
    x: 0,
    y: 0,
    angle: 0,
    points: pts,
    closed,
    thickness,
    color: '#000',
    material: 'wood',
    density: 0.001,
    friction: 0.5,
    restitution: 0.2,
    airFriction: 0.01,
    isStatic: false,
  };
  // Build without re-positioning to find the true centre of mass.
  const opts = { density: 0.001 };
  const built = shapeParts(probe).map((p) => partToBody(p, 0, 0, opts));
  const com = built.length === 1 ? built[0].position : Body.create({ parts: built }).position;
  return {
    x: com.x,
    y: com.y,
    points: pts.map((p) => ({ x: p.x - com.x, y: p.y - com.y })),
    closed,
  };
}
