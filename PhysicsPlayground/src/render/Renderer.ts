import type Matter from 'matter-js';
import decomp from 'poly-decomp';
import type { Camera, JointDef, ObjDef, Scene, Selection, Vec, ViewOptions } from '../types';
import type { JointGeometry, PhysicsWorld } from '../physics/PhysicsWorld';
import { BASE_DT } from '../physics/PhysicsWorld';
import { handlesFor } from './handles';
import { PX_PER_METER, TAU, darken, dist, lighten, toWorld, withAlpha } from '../utils/math';
import { screenToWorld } from './camera';

export const ACCENT = '#E8574B';

export type Preview =
  | { type: 'marquee'; a: Vec; b: Vec }
  | { type: 'stroke'; points: Vec[]; isStatic: boolean; thickness: number }
  | { type: 'jointDrag'; kind: JointDef['kind']; a: Vec; b: Vec }
  | { type: 'pulley'; points: Vec[]; cursor?: Vec }
  | { type: 'ghost'; items: { def: ObjDef; body: Matter.Body }[]; joints: JointDef[] }
  | { type: 'eraser'; p: Vec; r: number }
  | { type: 'cursorDot'; p: Vec; kind: JointDef['kind'] };

export interface RenderInput {
  scene: Scene;
  world: PhysicsWorld;
  camera: Camera;
  view: ViewOptions;
  mode: 'build' | 'play';
  selection: Selection;
  hoverObj: string | null;
  hoverJoint: string | null;
  preview: Preview | null;
  width: number;
  height: number;
  dpr: number;
  now: number;
  /** When rendering thumbnails: no grid, overlays or UI. */
  bare?: boolean;
}

let hatch: CanvasPattern | null = null;
function hatchPattern(ctx: CanvasRenderingContext2D) {
  if (hatch) return hatch;
  const c = document.createElement('canvas');
  c.width = c.height = 10;
  const g = c.getContext('2d')!;
  g.strokeStyle = 'rgba(255,255,255,0.22)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(0, 10);
  g.lineTo(10, 0);
  g.moveTo(-2, 2);
  g.lineTo(2, -2);
  g.moveTo(8, 12);
  g.lineTo(12, 8);
  g.stroke();
  hatch = ctx.createPattern(c, 'repeat');
  return hatch;
}

const simpleCache = new WeakMap<ObjDef, boolean>();
function isSimplePath(def: ObjDef) {
  let v = simpleCache.get(def);
  if (v === undefined) {
    const pts = (def.points ?? []).map((p) => [p.x, p.y] as [number, number]);
    v = pts.length >= 3 && decomp.isSimple(pts);
    simpleCache.set(def, v);
  }
  return v;
}

// ─── Primitive helpers ───────────────────────────────────────────────────────

function partsOf(body: Matter.Body) {
  return body.parts.length > 1 ? body.parts.slice(1) : body.parts;
}

function tracePart(ctx: CanvasRenderingContext2D, part: Matter.Body) {
  const vs = part.vertices;
  ctx.moveTo(vs[0].x, vs[0].y);
  for (let i = 1; i < vs.length; i++) ctx.lineTo(vs[i].x, vs[i].y);
  ctx.closePath();
}

function traceBody(ctx: CanvasRenderingContext2D, body: Matter.Body) {
  ctx.beginPath();
  for (const p of partsOf(body)) tracePart(ctx, p);
}

function arrow(ctx: CanvasRenderingContext2D, from: Vec, to: Vec, color: string, zoom: number, width = 2.5) {
  const L = dist(from, to);
  if (L < 2 / zoom) return;
  const ang = Math.atan2(to.y - from.y, to.x - from.x);
  const head = Math.min(9 / zoom, L * 0.5);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width / zoom;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x - Math.cos(ang) * head * 0.6, to.y - Math.sin(ang) * head * 0.6);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(to.x, to.y);
  ctx.lineTo(to.x - Math.cos(ang - 0.45) * head, to.y - Math.sin(ang - 0.45) * head);
  ctx.lineTo(to.x - Math.cos(ang + 0.45) * head, to.y - Math.sin(ang + 0.45) * head);
  ctx.closePath();
  ctx.fill();
}

function pathPoints(def: ObjDef, body: Matter.Body): Vec[] {
  const s = def.scale ?? 1;
  return (def.points ?? []).map((p) => toWorld({ x: p.x * s, y: p.y * s }, body.position, body.angle));
}

// ─── Object drawing ──────────────────────────────────────────────────────────

export function drawObject(
  ctx: CanvasRenderingContext2D,
  def: ObjDef,
  body: Matter.Body,
  zoom: number,
  now: number,
  playing: boolean,
  simTime: number,
) {
  const lw = 1.5 / zoom;
  const fill = def.color;
  const stroke = darken(def.color, 0.28);
  const pos = body.position;
  const ang = body.angle;
  ctx.lineJoin = 'round';
  const baseAlpha = ctx.globalAlpha;
  ctx.globalAlpha = baseAlpha * (def.material === 'ice' ? 0.82 : 1);

  switch (def.kind) {
    case 'ball': {
      const r = def.r ?? 20;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r, 0, TAU);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = lw;
      ctx.strokeStyle = stroke;
      ctx.stroke();
      // highlight (fixed light direction)
      ctx.beginPath();
      ctx.arc(pos.x - r * 0.32, pos.y - r * 0.32, r * 0.32, 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fill();
      // rotation marker
      ctx.beginPath();
      ctx.moveTo(pos.x + Math.cos(ang) * r * 0.25, pos.y + Math.sin(ang) * r * 0.25);
      ctx.lineTo(pos.x + Math.cos(ang) * r * 0.85, pos.y + Math.sin(ang) * r * 0.85);
      ctx.strokeStyle = withAlpha(stroke, 0.7);
      ctx.lineWidth = Math.max(lw, r * 0.08);
      ctx.lineCap = 'round';
      ctx.stroke();
      break;
    }
    case 'wheel': {
      const r = def.r ?? 24;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r, 0, TAU);
      ctx.fillStyle = '#1e293b';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r * 0.66, 0, TAU);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = darken(fill, 0.35);
      ctx.lineWidth = Math.max(lw, r * 0.07);
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = ang + (i * TAU) / 5;
        ctx.moveTo(pos.x + Math.cos(a) * r * 0.16, pos.y + Math.sin(a) * r * 0.16);
        ctx.lineTo(pos.x + Math.cos(a) * r * 0.6, pos.y + Math.sin(a) * r * 0.6);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r * 0.16, 0, TAU);
      ctx.fillStyle = darken(fill, 0.45);
      ctx.fill();
      break;
    }
    case 'path': {
      const pts = pathPoints(def, body);
      const th = (def.thickness ?? 10) * (def.scale ?? 1);
      if (def.closed && isSimplePath(def)) {
        ctx.beginPath();
        pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        if (def.isStatic) {
          ctx.fillStyle = hatchPattern(ctx)!;
          ctx.fill();
        }
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lw;
        ctx.stroke();
      } else {
        ctx.beginPath();
        pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        if (def.closed) ctx.closePath();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = stroke;
        ctx.lineWidth = th + 2.5 / zoom;
        ctx.stroke();
        ctx.strokeStyle = fill;
        ctx.lineWidth = th;
        ctx.stroke();
      }
      break;
    }
    default: {
      // Generic convex / compound polygon body.
      const compound = body.parts.length > 1;
      traceBody(ctx, body);
      if (compound) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lw * 2;
        ctx.stroke();
      }
      ctx.fillStyle = fill;
      ctx.fill();
      if (def.isStatic) {
        ctx.fillStyle = hatchPattern(ctx)!;
        ctx.fill();
      }
      if (!compound) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lw;
        ctx.stroke();
      }
      if (def.material === 'metal' && !def.isStatic) {
        // soft sheen
        ctx.save();
        ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(body.bounds.min.x, body.bounds.min.y, body.bounds.max.x - body.bounds.min.x, (body.bounds.max.y - body.bounds.min.y) * 0.35);
        ctx.restore();
      }
      drawDecoration(ctx, def, body, zoom, now, playing, simTime);
    }
  }
  ctx.globalAlpha = baseAlpha;
}

function drawDecoration(
  ctx: CanvasRenderingContext2D,
  def: ObjDef,
  body: Matter.Body,
  zoom: number,
  now: number,
  playing: boolean,
  simTime: number,
) {
  const pos = body.position;
  const ang = body.angle;
  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.rotate(ang);
  const w = def.w ?? 50;
  const h = def.h ?? 50;
  switch (def.kind) {
    case 'gear': {
      const r = def.r ?? 40;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.62, 0, TAU);
      ctx.strokeStyle = darken(def.color, 0.2);
      ctx.lineWidth = 2 / zoom;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.22, 0, TAU);
      ctx.fillStyle = darken(def.color, 0.35);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(r * 0.22, 0);
      ctx.lineTo(r * 0.58, 0);
      ctx.strokeStyle = darken(def.color, 0.35);
      ctx.lineWidth = 3 / zoom;
      ctx.stroke();
      break;
    }
    case 'fan': {
      const on = def.enabled !== false;
      const fx = w / 2;
      // grille
      ctx.fillStyle = darken(def.color, 0.3);
      ctx.fillRect(fx - 5, -h / 2 + 3, 5, h - 6);
      // spinning blades (seen side-on as oscillating lines)
      const spin = on && playing ? now / 40 : 0;
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 3 / zoom;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const y = Math.sin(spin + (i * TAU) / 3) * (h / 2 - 8);
        ctx.moveTo(-w / 2 + 8, y);
        ctx.lineTo(fx - 9, y);
      }
      ctx.stroke();
      // air flow
      const range = def.range ?? 400;
      if (on) {
        const t = playing ? now / 1000 : 0;
        ctx.strokeStyle = withAlpha('#0ea5e9', 0.35);
        ctx.lineWidth = 2 / zoom;
        ctx.beginPath();
        for (let i = 0; i < 9; i++) {
          const phase = (t * (0.6 + (def.strength ?? 50) / 80) + i / 9) % 1;
          const x0 = fx + phase * range;
          const lane = ((i % 3) - 1) * (h / 3);
          const spread = 1 + phase * 0.35;
          const segL = 26 * (1 - phase * 0.6);
          ctx.moveTo(x0, lane * spread);
          ctx.lineTo(x0 + segL, lane * spread);
        }
        ctx.stroke();
      }
      break;
    }
    case 'magnet': {
      const r = def.r ?? 22;
      const s = def.strength ?? 50;
      ctx.rotate(-ang);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3 / zoom;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * 0.4, 0);
      ctx.lineTo(r * 0.4, 0);
      if (s >= 0) {
        ctx.moveTo(0, -r * 0.4);
        ctx.lineTo(0, r * 0.4);
      }
      ctx.stroke();
      if (def.enabled !== false && playing) {
        const range = def.range ?? 260;
        for (let i = 0; i < 3; i++) {
          let ph = ((now / 1600 + i / 3) % 1);
          if (s >= 0) ph = 1 - ph;
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(1, r + ph * (range - r)), 0, TAU);
          ctx.strokeStyle = withAlpha(def.color, 0.22 * (1 - Math.abs(ph - 0.5) * 2) + 0.03);
          ctx.lineWidth = 2 / zoom;
          ctx.stroke();
        }
      }
      break;
    }
    case 'tnt': {
      const s = Math.min(w, h);
      ctx.fillStyle = '#fff';
      ctx.font = `700 ${s * 0.32}px Oxanium, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('TNT', 0, 1);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1.5 / zoom;
      ctx.strokeRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6);
      // fuse
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2 / zoom;
      ctx.beginPath();
      ctx.moveTo(0, -h / 2);
      ctx.quadraticCurveTo(5, -h / 2 - 6, 2, -h / 2 - 11);
      ctx.stroke();
      if (playing && (def.trigger === 'timer' || Math.floor(now / 250) % 2 === 0)) {
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(2, -h / 2 - 12, 2.5, 0, TAU);
        ctx.fill();
      }
      if (playing && def.trigger === 'timer') {
        const left = Math.max(0, (def.fuse ?? 3) - simTime);
        ctx.rotate(-ang);
        ctx.fillStyle = '#7f1d1d';
        ctx.font = `600 ${12 / zoom}px Oxanium, system-ui, sans-serif`;
        ctx.fillText(`${left.toFixed(1)}s`, 0, -h / 2 - 24 / zoom);
      }
      break;
    }
    case 'trampoline': {
      ctx.fillStyle = lighten(def.color, 0.45);
      ctx.fillRect(-w / 2, -h / 2, w, Math.min(5, h * 0.35));
      ctx.strokeStyle = darken(def.color, 0.35);
      ctx.lineWidth = 1.5 / zoom;
      ctx.beginPath();
      const n = Math.max(4, Math.round(w / 14));
      for (let i = 0; i <= n; i++) {
        const x = -w / 2 + 4 + ((w - 8) * i) / n;
        const y = i % 2 ? h / 2 - 3 : -h / 2 + 6;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      break;
    }
    case 'box': {
      if (def.name === 'Domino') {
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1 / zoom;
        ctx.beginPath();
        ctx.moveTo(-w / 2 + 2, 0);
        ctx.lineTo(w / 2 - 2, 0);
        ctx.stroke();
        ctx.fillStyle = '#334155';
        for (const y of [-h / 4, h / 4]) {
          ctx.beginPath();
          ctx.arc(0, y, Math.min(w, h) * 0.15, 0, TAU);
          ctx.fill();
        }
      }
      break;
    }
  }
  ctx.restore();
}

// ─── Joint drawing ───────────────────────────────────────────────────────────

function drawAnchor(ctx: CanvasRenderingContext2D, p: Vec, zoom: number, world: boolean) {
  const r = 4.5 / Math.max(zoom, 0.6);
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, TAU);
  ctx.fillStyle = world ? '#334155' : '#fff';
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5 / zoom;
  ctx.stroke();
}

function drawSpring(ctx: CanvasRenderingContext2D, a: Vec, b: Vec, color: string, zoom: number) {
  const L = dist(a, b);
  const ang = Math.atan2(b.y - a.y, b.x - a.x);
  const coils = Math.max(6, Math.min(26, Math.round(L / 9)));
  const amp = 7;
  const lead = Math.min(10, L * 0.12);
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(lead, 0);
  const body = L - lead * 2;
  for (let i = 0; i < coils; i++) {
    const x = lead + (body * (i + 0.5)) / coils;
    ctx.lineTo(x, i % 2 ? amp : -amp);
  }
  ctx.lineTo(L - lead, 0);
  ctx.lineTo(L, 0);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2 / Math.max(zoom, 0.5);
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

export function drawJoint(
  ctx: CanvasRenderingContext2D,
  def: JointDef,
  g: JointGeometry,
  zoom: number,
  highlight: 'none' | 'hover' | 'selected',
) {
  const hl = highlight === 'selected' ? ACCENT : highlight === 'hover' ? withAlpha(ACCENT, 0.6) : null;
  ctx.lineCap = 'round';
  switch (def.kind) {
    case 'hinge': {
      if (dist(g.a, g.b) > 1) {
        ctx.setLineDash([4 / zoom, 4 / zoom]);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5 / zoom;
        ctx.beginPath();
        ctx.moveTo(g.a.x, g.a.y);
        ctx.lineTo(g.b.x, g.b.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      const p = g.b;
      if (def.motor) {
        const r = 11;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, TAU);
        ctx.fillStyle = '#fbbf24';
        ctx.fill();
        ctx.strokeStyle = hl ?? '#92400e';
        ctx.lineWidth = (hl ? 3 : 1.5) / zoom;
        ctx.stroke();
        const dir = (def.motorSpeed ?? 0) >= 0 ? 1 : -1;
        const a0 = g.motorAngle ?? 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 0.55, a0, a0 + dir * 4.2, dir < 0);
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2 / zoom;
        ctx.stroke();
        const ea = a0 + dir * 4.2;
        const tip = { x: p.x + Math.cos(ea) * r * 0.55, y: p.y + Math.sin(ea) * r * 0.55 };
        const tang = ea + (dir * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(tip.x + Math.cos(tang) * 3.5, tip.y + Math.sin(tang) * 3.5);
        ctx.lineTo(tip.x + Math.cos(tang + 2.3) * 3.5, tip.y + Math.sin(tang + 2.3) * 3.5);
        ctx.lineTo(tip.x + Math.cos(tang - 2.3) * 3.5, tip.y + Math.sin(tang - 2.3) * 3.5);
        ctx.fillStyle = '#78350f';
        ctx.fill();
      } else {
        const r = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, TAU);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
        ctx.strokeStyle = hl ?? '#334155';
        ctx.lineWidth = (hl ? 3 : 2) / zoom;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.8, 0, TAU);
        ctx.fillStyle = '#334155';
        ctx.fill();
      }
      if (def.a === null) {
        // fixed-to-background marker
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5 / zoom;
        ctx.beginPath();
        ctx.moveTo(p.x - 5, p.y - 14);
        ctx.lineTo(p.x + 5, p.y - 14);
        ctx.moveTo(p.x, p.y - 14);
        ctx.lineTo(p.x, p.y - (def.motor ? 11 : 6));
        ctx.stroke();
      }
      break;
    }
    case 'weld': {
      const p = g.b;
      const s = 7;
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(p.x - s, p.y - s, s * 2, s * 2, 2);
      ctx.fill();
      if (hl) {
        ctx.strokeStyle = hl;
        ctx.lineWidth = 3 / zoom;
        ctx.stroke();
      }
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.6 / zoom;
      ctx.beginPath();
      ctx.moveTo(p.x - 3.5, p.y - 3.5);
      ctx.lineTo(p.x + 3.5, p.y + 3.5);
      ctx.moveTo(p.x + 3.5, p.y - 3.5);
      ctx.lineTo(p.x - 3.5, p.y + 3.5);
      ctx.stroke();
      break;
    }
    case 'spring': {
      if (hl) {
        ctx.strokeStyle = withAlpha(ACCENT, 0.3);
        ctx.lineWidth = 12 / zoom;
        ctx.beginPath();
        ctx.moveTo(g.a.x, g.a.y);
        ctx.lineTo(g.b.x, g.b.y);
        ctx.stroke();
      }
      drawSpring(ctx, g.a, g.b, def.color, zoom);
      drawAnchor(ctx, g.a, zoom, def.a === null);
      drawAnchor(ctx, g.b, zoom, def.b === null);
      break;
    }
    case 'rod': {
      ctx.beginPath();
      ctx.moveTo(g.a.x, g.a.y);
      ctx.lineTo(g.b.x, g.b.y);
      if (hl) {
        ctx.strokeStyle = withAlpha(ACCENT, 0.35);
        ctx.lineWidth = 12 / zoom;
        ctx.stroke();
      }
      ctx.strokeStyle = def.color;
      ctx.lineWidth = 4;
      ctx.stroke();
      drawAnchor(ctx, g.a, zoom, def.a === null);
      drawAnchor(ctx, g.b, zoom, def.b === null);
      break;
    }
    case 'rope':
    case 'chain': {
      const pts = g.path ?? [g.a, g.b];
      const trace = () => {
        ctx.beginPath();
        pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      };
      if (hl) {
        trace();
        ctx.strokeStyle = withAlpha(ACCENT, 0.35);
        ctx.lineWidth = 12 / zoom;
        ctx.stroke();
      }
      ctx.lineJoin = 'round';
      if (def.kind === 'rope') {
        trace();
        ctx.strokeStyle = def.color;
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1];
          const b = pts[i];
          const L = dist(a, b);
          const ang = Math.atan2(b.y - a.y, b.x - a.x);
          ctx.save();
          ctx.translate((a.x + b.x) / 2, (a.y + b.y) / 2);
          ctx.rotate(ang);
          ctx.beginPath();
          if (i % 2) ctx.roundRect(-L / 2 - 2, -3.5, L + 4, 7, 3.5);
          else {
            ctx.moveTo(-L / 2 - 2, 0);
            ctx.lineTo(L / 2 + 2, 0);
          }
          ctx.strokeStyle = def.color;
          ctx.lineWidth = 2.4;
          ctx.stroke();
          ctx.restore();
        }
      }
      drawAnchor(ctx, g.a, zoom, def.a === null);
      drawAnchor(ctx, g.b, zoom, def.b === null);
      break;
    }
    case 'pulley': {
      const via = g.via!;
      const r = 14;
      // support strut
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(via.x, via.y);
      ctx.lineTo(via.x, via.y - 26);
      ctx.moveTo(via.x - 10, via.y - 26);
      ctx.lineTo(via.x + 10, via.y - 26);
      ctx.stroke();
      // rope: tangent-ish entry points on either side of the wheel
      const side = (p: Vec) => (p.x < via.x ? -1 : 1);
      const ea = { x: via.x + side(g.a) * r, y: via.y };
      const eb = { x: via.x + (side(g.b) === side(g.a) ? -side(g.a) : side(g.b)) * r, y: via.y };
      ctx.beginPath();
      ctx.moveTo(g.a.x, g.a.y);
      ctx.lineTo(ea.x, ea.y);
      ctx.arc(via.x, via.y, r, ea.x < via.x ? Math.PI : 0, eb.x < via.x ? Math.PI : 0, ea.x > via.x);
      ctx.lineTo(g.b.x, g.b.y);
      if (hl) {
        ctx.strokeStyle = withAlpha(ACCENT, 0.35);
        ctx.lineWidth = 12 / zoom;
        ctx.stroke();
      }
      ctx.strokeStyle = def.color;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(via.x, via.y, r - 2, 0, TAU);
      ctx.fillStyle = '#e2e8f0';
      ctx.fill();
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(via.x, via.y, 3, 0, TAU);
      ctx.fillStyle = '#475569';
      ctx.fill();
      drawAnchor(ctx, g.a, zoom, def.a === null);
      drawAnchor(ctx, g.b, zoom, def.b === null);
      break;
    }
  }
}

// ─── Background ──────────────────────────────────────────────────────────────

function drawGrid(ctx: CanvasRenderingContext2D, cam: Camera, w: number, h: number) {
  let step = 25;
  while (step * cam.zoom < 14) step *= 2;
  const tl = screenToWorld({ x: 0, y: 0 }, cam, w, h);
  const br = screenToWorld({ x: w, y: h }, cam, w, h);
  const x0 = Math.floor(tl.x / step) * step;
  const y0 = Math.floor(tl.y / step) * step;
  const sz = 1.6 / cam.zoom;
  const major = step * 4;
  ctx.fillStyle = '#E8DADB';
  for (let x = x0; x <= br.x; x += step) {
    for (let y = y0; y <= br.y; y += step) {
      const isMajor = Math.abs(x % major) < 0.01 && Math.abs(y % major) < 0.01;
      if (isMajor) continue;
      ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
    }
  }
  ctx.fillStyle = '#D3BCC0';
  const mx0 = Math.floor(tl.x / major) * major;
  const my0 = Math.floor(tl.y / major) * major;
  const msz = 2.6 / cam.zoom;
  for (let x = mx0; x <= br.x; x += major) {
    for (let y = my0; y <= br.y; y += major) ctx.fillRect(x - msz / 2, y - msz / 2, msz, msz);
  }
}

function drawGravityField(ctx: CanvasRenderingContext2D, rs: RenderInput) {
  const { camera: cam, width: w, height: h, scene } = rs;
  const g = scene.settings.gravity;
  const a = (scene.settings.gravityAngle * Math.PI) / 180;
  const dir = { x: -Math.sin(a), y: Math.cos(a) };
  const spacing = 140 / cam.zoom;
  const tl = screenToWorld({ x: 0, y: 0 }, cam, w, h);
  const br = screenToWorld({ x: w, y: h }, cam, w, h);
  const L = (Math.min(Math.abs(g), 3) * 30) / cam.zoom;
  if (L < 0.5 / cam.zoom) return;
  const sign = g >= 0 ? 1 : -1;
  for (let x = Math.floor(tl.x / spacing) * spacing; x <= br.x; x += spacing) {
    for (let y = Math.floor(tl.y / spacing) * spacing; y <= br.y; y += spacing) {
      const from = { x: x - (dir.x * L * sign) / 2, y: y - (dir.y * L * sign) / 2 };
      const to = { x: x + (dir.x * L * sign) / 2, y: y + (dir.y * L * sign) / 2 };
      arrow(ctx, from, to, 'rgba(139,92,246,0.18)', cam.zoom, 2);
    }
  }
}

function drawExplosions(ctx: CanvasRenderingContext2D, world: PhysicsWorld, now: number) {
  world.explosions = world.explosions.filter((e) => now - e.start < 1100);
  for (const e of world.explosions) {
    // Explosions can be created mid-frame, slightly after this frame's timestamp.
    const t = Math.max(0, (now - e.start) / 1100);
    // flash
    if (t < 0.25) {
      const ft = t / 0.25;
      const grad = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 0.55 * (0.5 + ft));
      grad.addColorStop(0, `rgba(255,251,235,${0.9 * (1 - ft)})`);
      grad.addColorStop(0.5, `rgba(251,191,36,${0.6 * (1 - ft)})`);
      grad.addColorStop(1, 'rgba(249,115,22,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r * 0.55 * (0.5 + ft), 0, TAU);
      ctx.fill();
    }
    // shock ring
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r * Math.min(1, t * 2.2), 0, TAU);
    ctx.strokeStyle = `rgba(251,146,60,${Math.max(0, 0.5 - t)})`;
    ctx.lineWidth = 4 * (1 - t) + 1;
    ctx.stroke();
    // smoke puffs
    for (const p of e.puffs) {
      const d = e.r * 0.45 * p.s * Math.sqrt(t);
      ctx.beginPath();
      ctx.arc(e.x + p.dx * d, e.y + p.dy * d - t * 30, 10 + 22 * t * p.s, 0, TAU);
      ctx.fillStyle = `rgba(148,163,184,${0.35 * (1 - t)})`;
      ctx.fill();
    }
  }
}

// ─── Main entry ──────────────────────────────────────────────────────────────

export function render(ctx: CanvasRenderingContext2D, rs: RenderInput) {
  const { camera: cam, width: w, height: h, dpr, world, scene, view, mode, now, bare } = rs;
  const playing = mode === 'play';
  const zoom = cam.zoom;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#FCF8F7';
  ctx.fillRect(0, 0, w, h);

  ctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, dpr * (w / 2 - cam.x * zoom), dpr * (h / 2 - cam.y * zoom));

  if (!bare && view.grid) drawGrid(ctx, cam, w, h);
  if (!bare && view.gravity) drawGravityField(ctx, rs);

  // Trails
  if (!bare && view.trails && playing) {
    for (const def of scene.objects) {
      const tr = world.trails.get(def.id);
      if (!tr || tr.length < 2) continue;
      ctx.lineCap = 'round';
      for (let i = 1; i < tr.length; i++) {
        ctx.beginPath();
        ctx.moveTo(tr[i - 1].x, tr[i - 1].y);
        ctx.lineTo(tr[i].x, tr[i].y);
        ctx.strokeStyle = withAlpha(def.color, (i / tr.length) * 0.6);
        ctx.lineWidth = (1 + (i / tr.length) * 3) / zoom;
        ctx.stroke();
      }
    }
  }

  // Range hints for selected fans/attractors
  if (!bare) {
    for (const id of rs.selection.objects) {
      const rec = world.objs.get(id);
      if (!rec) continue;
      const d = rec.def;
      if (d.kind === 'magnet') {
        ctx.beginPath();
        ctx.arc(rec.body.position.x, rec.body.position.y, d.range ?? 260, 0, TAU);
        ctx.setLineDash([6 / zoom, 6 / zoom]);
        ctx.strokeStyle = withAlpha(d.color, 0.5);
        ctx.lineWidth = 1.5 / zoom;
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (d.kind === 'fan') {
        const b = rec.body;
        ctx.save();
        ctx.translate(b.position.x, b.position.y);
        ctx.rotate(b.angle);
        const fw = (d.w ?? 36) / 2;
        const hh = (d.h ?? 60) / 2 + 16;
        const R = d.range ?? 400;
        ctx.beginPath();
        ctx.moveTo(fw, -hh);
        ctx.lineTo(fw + R, -hh - R * 0.18);
        ctx.lineTo(fw + R, hh + R * 0.18);
        ctx.lineTo(fw, hh);
        ctx.closePath();
        ctx.fillStyle = withAlpha('#0ea5e9', 0.06);
        ctx.fill();
        ctx.setLineDash([6 / zoom, 6 / zoom]);
        ctx.strokeStyle = withAlpha('#0ea5e9', 0.4);
        ctx.lineWidth = 1.5 / zoom;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }
  }

  // Ropes / springs / rods / pulleys behind objects
  const jointsBehind: JointDef[] = [];
  const jointsFront: JointDef[] = [];
  for (const j of scene.joints) (j.kind === 'hinge' || j.kind === 'weld' ? jointsFront : jointsBehind).push(j);
  const jHighlight = (id: string) =>
    bare ? 'none' : rs.selection.joints.includes(id) ? 'selected' : rs.hoverJoint === id ? 'hover' : 'none';
  for (const j of jointsBehind) {
    const g = world.jointGeometry(j.id);
    if (g) drawJoint(ctx, j, g, zoom, jHighlight(j.id));
  }

  // Objects
  for (const def of scene.objects) {
    const rec = world.objs.get(def.id);
    if (!rec) continue;
    drawObject(ctx, rec.def, rec.body, zoom, now, playing && !bare, world.simTime);
  }

  for (const j of jointsFront) {
    const g = world.jointGeometry(j.id);
    if (g) drawJoint(ctx, j, g, zoom, jHighlight(j.id));
  }

  drawExplosions(ctx, world, now);

  if (bare) return;

  // Educational overlays
  if (view.velocity || view.forces || view.centerOfMass || view.speed || view.gravity) {
    const gs = scene.settings;
    const ga = (gs.gravityAngle * Math.PI) / 180;
    const gdir = { x: -Math.sin(ga) * gs.gravity, y: Math.cos(ga) * gs.gravity };
    const gStep = 0.001 * BASE_DT * BASE_DT; // velocity change per step from 1 g
    let labels = 0;
    for (const def of scene.objects) {
      const rec = world.objs.get(def.id);
      if (!rec || rec.body.isStatic) continue;
      const b = rec.body;
      const p = b.position;
      const vel = playing ? world.velocityOf(def.id) : { x: 0, y: 0 };
      if (view.gravity) {
        const mg = { x: gdir.x * gStep * b.mass, y: gdir.y * gStep * b.mass };
        const m = Math.hypot(mg.x, mg.y);
        if (m > 0) {
          const L = 40 * Math.sqrt(m / gStep);
          arrow(ctx, p, { x: p.x + (mg.x / m) * Math.min(L, 160), y: p.y + (mg.y / m) * Math.min(L, 160) }, '#8b5cf6', zoom, 2);
        }
      }
      if (view.forces && playing) {
        const f = world.netForce.get(def.id);
        if (f) {
          const m = Math.hypot(f.x, f.y);
          if (m > 0.002) {
            const L = Math.min(40 * Math.sqrt(m / gStep), 160);
            arrow(ctx, p, { x: p.x + (f.x / m) * L, y: p.y + (f.y / m) * L }, '#f97316', zoom, 3);
          }
        }
        const af = world.appliedForce.get(def.id);
        if (af) {
          const m = Math.hypot(af.x, af.y) * BASE_DT * BASE_DT;
          if (m > 0.001) {
            const L = Math.min(40 * Math.sqrt(m / gStep), 160);
            const n = Math.hypot(af.x, af.y);
            arrow(ctx, p, { x: p.x + (af.x / n) * L, y: p.y + (af.y / n) * L }, '#06b6d4', zoom, 2);
          }
        }
      }
      if (view.velocity && playing) {
        const sp = Math.hypot(vel.x, vel.y);
        if (sp > 0.05) {
          const k = 8;
          const L = Math.min(sp * k, 220);
          arrow(ctx, p, { x: p.x + (vel.x / sp) * L, y: p.y + (vel.y / sp) * L }, '#16a34a', zoom, 3);
        }
      }
      if (view.centerOfMass) {
        const r = 6 / zoom;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, TAU);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.arc(p.x, p.y, r, 0, Math.PI / 2);
        ctx.closePath();
        ctx.moveTo(p.x, p.y);
        ctx.arc(p.x, p.y, r, Math.PI, Math.PI * 1.5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2 / zoom;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, TAU);
        ctx.stroke();
      }
      if (view.speed && playing && labels < 80) {
        const sp = (Math.hypot(vel.x, vel.y) * 60) / PX_PER_METER;
        if (sp > 0.05) {
          labels++;
          const text = `${sp.toFixed(1)} m/s`;
          ctx.font = `600 ${11 / zoom}px Oxanium, system-ui, sans-serif`;
          const tw = ctx.measureText(text).width;
          const top = b.bounds.min.y - 14 / zoom;
          ctx.fillStyle = 'rgba(15,23,42,0.78)';
          ctx.beginPath();
          ctx.roundRect(p.x - tw / 2 - 5 / zoom, top - 9 / zoom, tw + 10 / zoom, 17 / zoom, 8 / zoom);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(text, p.x, top);
        }
      }
    }
  }

  // Hover + selection outlines
  const outline = (id: string, color: string, width: number) => {
    const rec = world.objs.get(id);
    if (!rec) return;
    const def = rec.def;
    ctx.beginPath();
    if (def.kind === 'ball' || def.kind === 'wheel' || def.kind === 'magnet') {
      ctx.arc(rec.body.position.x, rec.body.position.y, (def.r ?? 20) + 2 / zoom, 0, TAU);
    } else if (def.kind === 'path' && !(def.closed && isSimplePath(def))) {
      const pts = pathPoints(def, rec.body);
      pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      if (def.closed) ctx.closePath();
      ctx.lineCap = 'round';
      ctx.strokeStyle = withAlpha(ACCENT, 0.25);
      ctx.lineWidth = (def.thickness ?? 10) * (def.scale ?? 1) + 8 / zoom;
      ctx.stroke();
      return;
    } else {
      for (const p of partsOf(rec.body)) tracePart(ctx, p);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width / zoom;
    ctx.stroke();
  };

  if (rs.hoverObj && !rs.selection.objects.includes(rs.hoverObj)) outline(rs.hoverObj, withAlpha(ACCENT, 0.45), 2);
  for (const id of rs.selection.objects) {
    outline(id, withAlpha(ACCENT, 0.25), 7);
    outline(id, ACCENT, 2);
  }

  // Transform handles (build mode, single selection)
  if (mode === 'build' && rs.selection.objects.length === 1) {
    const body = world.body(rs.selection.objects[0]);
    if (body) {
      const hd = handlesFor(body, zoom);
      ctx.setLineDash([5 / zoom, 4 / zoom]);
      ctx.strokeStyle = withAlpha(ACCENT, 0.7);
      ctx.lineWidth = 1.2 / zoom;
      ctx.beginPath();
      hd.corners.forEach((c, i) => (i ? ctx.lineTo(c.x, c.y) : ctx.moveTo(c.x, c.y)));
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(hd.rotateBase.x, hd.rotateBase.y);
      ctx.lineTo(hd.rotate.x, hd.rotate.y);
      ctx.stroke();
      const r = 7 / zoom;
      ctx.lineWidth = 2 / zoom;
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = ACCENT;
      ctx.beginPath();
      ctx.arc(hd.rotate.x, hd.rotate.y, r, 0, TAU);
      ctx.fill();
      ctx.stroke();
      // rotate glyph
      ctx.beginPath();
      ctx.arc(hd.rotate.x, hd.rotate.y, r * 0.45, -0.3, 4.2);
      ctx.lineWidth = 1.4 / zoom;
      ctx.stroke();
      ctx.save();
      ctx.translate(hd.resize.x, hd.resize.y);
      ctx.rotate(body.angle);
      ctx.beginPath();
      ctx.roundRect(-r, -r, r * 2, r * 2, 2 / zoom);
      ctx.fillStyle = ACCENT;
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5 / zoom;
      ctx.beginPath();
      ctx.moveTo(-r * 0.45, r * 0.45);
      ctx.lineTo(r * 0.45, -r * 0.45);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Grab line
  const gl = world.grabLine();
  if (gl) {
    ctx.setLineDash([4 / zoom, 4 / zoom]);
    ctx.strokeStyle = withAlpha(ACCENT, 0.8);
    ctx.lineWidth = 1.5 / zoom;
    ctx.beginPath();
    ctx.moveTo(gl.a.x, gl.a.y);
    ctx.lineTo(gl.b.x, gl.b.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(gl.a.x, gl.a.y, 5 / zoom, 0, TAU);
    ctx.fillStyle = ACCENT;
    ctx.fill();
  }

  if (rs.preview) drawPreview(ctx, rs.preview, zoom, now);
}

function drawPreview(ctx: CanvasRenderingContext2D, pv: Preview, zoom: number, now: number) {
  switch (pv.type) {
    case 'marquee': {
      const x = Math.min(pv.a.x, pv.b.x);
      const y = Math.min(pv.a.y, pv.b.y);
      ctx.fillStyle = withAlpha(ACCENT, 0.08);
      ctx.strokeStyle = withAlpha(ACCENT, 0.8);
      ctx.lineWidth = 1.2 / zoom;
      ctx.setLineDash([5 / zoom, 4 / zoom]);
      ctx.fillRect(x, y, Math.abs(pv.b.x - pv.a.x), Math.abs(pv.b.y - pv.a.y));
      ctx.strokeRect(x, y, Math.abs(pv.b.x - pv.a.x), Math.abs(pv.b.y - pv.a.y));
      ctx.setLineDash([]);
      break;
    }
    case 'stroke': {
      if (pv.points.length < 2) break;
      ctx.beginPath();
      pv.points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = pv.isStatic ? withAlpha('#64748b', 0.75) : withAlpha('#f59e0b', 0.8);
      ctx.lineWidth = pv.thickness;
      ctx.stroke();
      const first = pv.points[0];
      const last = pv.points[pv.points.length - 1];
      if (pv.points.length > 6 && dist(first, last) < 24 / zoom) {
        ctx.beginPath();
        ctx.arc(first.x, first.y, 10 / zoom, 0, TAU);
        ctx.strokeStyle = ACCENT;
        ctx.lineWidth = 2 / zoom;
        ctx.stroke();
      }
      break;
    }
    case 'jointDrag': {
      const fake: JointDef = {
        id: 'preview',
        kind: pv.kind,
        a: 'x',
        b: 'y',
        pa: pv.a,
        pb: pv.b,
        stiffness: 1,
        damping: 0,
        length: dist(pv.a, pv.b),
        collide: true,
        color: pv.kind === 'spring' ? '#0ea5e9' : pv.kind === 'rod' ? '#475569' : pv.kind === 'chain' ? '#64748b' : '#a16207',
      };
      ctx.globalAlpha = 0.7;
      drawJoint(ctx, fake, { kind: pv.kind, a: pv.a, b: pv.b }, zoom, 'none');
      ctx.globalAlpha = 1;
      break;
    }
    case 'pulley': {
      ctx.setLineDash([5 / zoom, 4 / zoom]);
      ctx.strokeStyle = withAlpha('#a16207', 0.8);
      ctx.lineWidth = 2 / zoom;
      ctx.beginPath();
      const pts = pv.cursor ? [...pv.points, pv.cursor] : pv.points;
      pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.stroke();
      ctx.setLineDash([]);
      for (const p of pv.points) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 6 / zoom, 0, TAU);
        ctx.fillStyle = ACCENT;
        ctx.fill();
      }
      break;
    }
    case 'ghost': {
      ctx.globalAlpha = 0.45;
      for (const it of pv.items) drawObject(ctx, it.def, it.body, zoom, now, false, 0);
      ctx.globalAlpha = 1;
      break;
    }
    case 'eraser': {
      ctx.beginPath();
      ctx.arc(pv.p.x, pv.p.y, pv.r, 0, TAU);
      ctx.strokeStyle = withAlpha('#ef4444', 0.8);
      ctx.fillStyle = withAlpha('#ef4444', 0.08);
      ctx.lineWidth = 1.5 / zoom;
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'cursorDot': {
      ctx.beginPath();
      ctx.arc(pv.p.x, pv.p.y, 5 / zoom, 0, TAU);
      ctx.fillStyle = withAlpha(ACCENT, 0.8);
      ctx.fill();
      break;
    }
  }
}
