import * as THREE from 'three';
import type { CollisionWorld } from '../physics/Collision';
import type { Random } from '../core/Random';
import type { AddOptions, BatchLike } from './MeshBatch';
import type { InteractionSystem } from '../interaction/InteractionSystem';

/** Everything world-building code needs, passed around as one object. */
export interface WorldContext {
  solid: BatchLike; // static, lit, casts shadows (props: see-through when blocking the view)
  structures: BatchLike; // building shells: always solid, the camera stays out of them instead
  foliage: BatchLike; // lit + wind sway
  glow: BatchLike; // unlit (lamp bulbs, glowing tanks)
  collision: CollisionWorld;
  interactions: InteractionSystem;
  rng: Random;
  /** Root for objects that need their own mesh (animated, textured). */
  dynamicRoot: THREE.Group;
  /** Per-frame updaters for animated decorations. */
  updaters: Array<(t: number, dt: number) => void>;
}

// Shared low-poly geometry cache (geometries are cloned when batched).
const cache = new Map<string, THREE.BufferGeometry>();
function cached(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let g = cache.get(key);
  if (!g) cache.set(key, (g = make()));
  return g;
}

export const Geo = {
  box: () => cached('box', () => new THREE.BoxGeometry(1, 1, 1)),
  cyl: (seg = 8) => cached(`cyl${seg}`, () => new THREE.CylinderGeometry(0.5, 0.5, 1, seg)),
  cone: (seg = 7) => cached(`cone${seg}`, () => new THREE.ConeGeometry(0.5, 1, seg)),
  sphere: (w = 10, h = 7) => cached(`sph${w}_${h}`, () => new THREE.SphereGeometry(0.5, w, h)),
  hemi: (w = 16) => cached(`hemi${w}`, () => new THREE.SphereGeometry(0.5, w, 6, 0, Math.PI * 2, 0, Math.PI / 2)),
  ico: (detail = 1) => cached(`ico${detail}`, () => new THREE.IcosahedronGeometry(0.5, detail)),
  dodeca: () => cached('dodeca', () => new THREE.DodecahedronGeometry(0.5, 0)),
  octa: () => cached('octa', () => new THREE.OctahedronGeometry(0.5, 0)),
  torus: (seg = 12) => cached(`torus${seg}`, () => new THREE.TorusGeometry(0.5, 0.12, 5, seg)),
  /** Triangular prism, ridge along Z, base on y=0, unit width/height/depth. */
  prism: () =>
    cached('prism', () => {
      const shape = new THREE.Shape();
      shape.moveTo(-0.5, 0);
      shape.lineTo(0.5, 0);
      shape.lineTo(0, 1);
      shape.lineTo(-0.5, 0);
      const g = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false });
      g.translate(0, 0, -0.5);
      return g;
    }),
  /** Upward half-disc extruded along Z (arched door tops, barrel roofs). Flat side at y=0. */
  halfCyl: (seg = 10) =>
    cached(`halfcyl${seg}`, () => {
      const g = new THREE.CylinderGeometry(0.5, 0.5, 1, seg, 1, false, -Math.PI / 2, Math.PI);
      g.rotateX(-Math.PI / 2);
      return g;
    }),
};

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();

export function trs(
  x: number, y: number, z: number,
  sx = 1, sy = 1, sz = 1,
  rx = 0, ry = 0, rz = 0,
): THREE.Matrix4 {
  _e.set(rx, ry, rz);
  _q.setFromEuler(_e);
  return new THREE.Matrix4().compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz));
}

/**
 * Helper for authoring a structure in local space (front = +Z) and placing it
 * anywhere in the world: all parts and colliders are transformed together.
 */
export class Assembler {
  readonly base: THREE.Matrix4;
  constructor(
    readonly ctx: WorldContext,
    readonly x: number,
    readonly z: number,
    readonly rotY = 0,
    /** Default batch for box()/cyl() parts. */
    readonly batch: BatchLike = ctx.solid,
  ) {
    this.base = trs(x, 0, z, 1, 1, 1, 0, rotY, 0);
  }

  /** Converts a local point to world XZ. */
  toWorld(lx: number, lz: number): { x: number; z: number } {
    const c = Math.cos(this.rotY);
    const s = Math.sin(this.rotY);
    return { x: this.x + lx * c + lz * s, z: this.z - lx * s + lz * c };
  }

  part(
    batch: BatchLike,
    geo: THREE.BufferGeometry,
    color: THREE.ColorRepresentation,
    x: number, y: number, z: number,
    sx: number, sy: number, sz: number,
    rx = 0, ry = 0, rz = 0,
    opts?: AddOptions,
  ): void {
    _m.multiplyMatrices(this.base, trs(x, y, z, sx, sy, sz, rx, ry, rz));
    batch.add(geo, _m, color, opts);
  }

  /** Box whose bottom sits at y. */
  box(color: THREE.ColorRepresentation, x: number, y: number, z: number, w: number, h: number, d: number, ry = 0, batch = this.batch): void {
    this.part(batch, Geo.box(), color, x, y + h / 2, z, w, h, d, 0, ry, 0, { jitter: 0.03 });
  }

  /** Vertical cylinder whose bottom sits at y. */
  cyl(color: THREE.ColorRepresentation, x: number, y: number, z: number, r: number, h: number, seg = 10, batch = this.batch): void {
    this.part(batch, Geo.cyl(seg), color, x, y + h / 2, z, r * 2, h, r * 2, 0, 0, 0, { flat: false, jitter: 0.03 });
  }

  /** Text sign plane (front facing local +Z) with its own small texture. */
  sign(text: string, x: number, y: number, z: number, w: number, h: number, bg: string, fg: string, ry = 0): THREE.Mesh {
    const texH = 40 * text.split('\n').length;
    const tex = makeSignTexture(text, bg, fg, Math.round((texH * w) / h), texH);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
    mesh.matrixAutoUpdate = false;
    mesh.matrix.multiplyMatrices(this.base, trs(x, y, z, 1, 1, 1, 0, ry, 0));
    mesh.name = `sign:${text}`;
    mesh.userData.noCut = true; // part of a building facade
    this.ctx.dynamicRoot.add(mesh);
    return mesh;
  }

  /** @param top omit for a wall; a height for a block you can stand on. */
  colliderBox(x: number, z: number, w: number, d: number, ry = 0, top?: number): void {
    const p = this.toWorld(x, z);
    this.ctx.collision.addBox(p.x, p.z, w, d, this.rotY + ry, top);
  }

  /** Keep the camera out of this footprint (building walls). */
  cameraBlockBox(x: number, z: number, w: number, d: number, ry = 0): void {
    const p = this.toWorld(x, z);
    this.ctx.collision.addCameraBlockerBox(p.x, p.z, w, d, this.rotY + ry);
  }

  cameraBlockCircle(x: number, z: number, r: number): void {
    const p = this.toWorld(x, z);
    this.ctx.collision.addCameraBlockerCircle(p.x, p.z, r);
  }

  /** @param top omit for a wall; a height for a block you can stand on. */
  colliderCircle(x: number, z: number, r: number, top?: number): void {
    const p = this.toWorld(x, z);
    this.ctx.collision.addCircle(p.x, p.z, r, top);
  }
}

/** Small canvas-texture sign with crisp pixel lettering. */
export function makeSignTexture(text: string, bg: string, fg: string, width = 256, height = 48): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, width - 4, height - 4);
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // "\n" splits into lines; the first of two lines is drawn smaller (a "kicker").
  const lines = text.split('\n');
  const lineH = height / lines.length;
  const font = (s: number) => `900 ${s}px "Trebuchet MS", "Segoe UI", sans-serif`;
  lines.forEach((line, i) => {
    const kicker = lines.length > 1 && i === 0;
    let size = Math.floor(lineH * (kicker ? 0.62 : 0.78));
    ctx.font = font(size);
    while (ctx.measureText(line).width > width - 16 && size > 8) ctx.font = font(--size);
    ctx.fillText(line, width / 2, lineH * (i + 0.5) + 1);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  // Linear minification: the sign is drawn smaller than its texture, and a
  // filtered downscale keeps the letters legible inside the pixelated frame.
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = 4;
  return tex;
}
