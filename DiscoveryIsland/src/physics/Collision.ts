// Collision world: circles and oriented boxes in the XZ plane, stored in a
// uniform spatial hash so queries only touch nearby obstacles.
//
// A collider without `top` is a wall (infinitely tall). A collider with a
// `top` is a solid block from the ground up to that height: low ones (steps)
// can be walked onto, higher ones (benches, crates) jumped onto.

/** Highest ledge the player steps up onto without jumping. */
export const STEP_HEIGHT = 0.3;

export interface CircleCollider {
  kind: 'circle';
  x: number;
  z: number;
  r: number;
  top?: number;
}

export interface BoxCollider {
  kind: 'box';
  x: number;
  z: number;
  /** Half extents along the box's local X / Z axes. */
  hx: number;
  hz: number;
  /** Rotation around Y (radians), same convention as Object3D.rotation.y. */
  rot: number;
  top?: number;
}

export type Collider = CircleCollider | BoxCollider;

const CELL = 4;

export class CollisionWorld {
  private cells = new Map<string, Collider[]>();
  private all: Collider[] = [];
  /** Optional walkable-area boundary (returns signed distance; > 0 means outside). */
  boundary: ((x: number, z: number) => { outside: number; nx: number; nz: number }) | null = null;

  /** @param top omit for a wall; a height for a block you can stand on. */
  addCircle(x: number, z: number, r: number, top?: number): void {
    this.insert({ kind: 'circle', x, z, r, top });
  }

  /** @param top omit for a wall; a height for a block you can stand on. */
  addBox(x: number, z: number, width: number, depth: number, rot = 0, top?: number): void {
    this.insert({ kind: 'box', x, z, hx: width / 2, hz: depth / 2, rot, top });
  }

  /**
   * Height of the floor under (x,z): the highest block whose footprint
   * contains the point (grown by `margin` so you can stand on an edge).
   */
  groundHeight(x: number, z: number, margin = 0.25): number {
    let h = 0;
    for (const c of this.query(x, z, margin)) {
      if (c.top !== undefined && c.top > h && penetration(c, x, z, margin)) h = c.top;
    }
    return h;
  }

  /** Moving obstacles (animals, NPCs) as circles; replaced every frame by their owners. */
  dynamic: Array<{ x: number; z: number; r: number }> = [];

  /**
   * Shapes the camera must stay out of (building walls). Kept separate from
   * the player colliders: trees and lamps don't push the camera around.
   */
  private cameraBlockers: Collider[] = [];

  addCameraBlockerBox(x: number, z: number, width: number, depth: number, rot = 0): void {
    this.cameraBlockers.push({ kind: 'box', x, z, hx: width / 2, hz: depth / 2, rot });
  }

  addCameraBlockerCircle(x: number, z: number, r: number): void {
    this.cameraBlockers.push({ kind: 'circle', x, z, r });
  }

  /**
   * Walks from (ax,az) toward (bx,bz) and returns the fraction (0–1) of the way
   * a sphere of `radius` gets before touching a camera blocker (1 = clear).
   * Blockers that already contain the start point are ignored.
   */
  cameraClearance(ax: number, az: number, bx: number, bz: number, radius: number): number {
    const blockers = this.cameraBlockers.filter((c) => !penetration(c, ax, az, 0.01));
    if (!blockers.length) return 1;
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.12));
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const x = ax + (bx - ax) * t;
      const z = az + (bz - az) * t;
      for (const c of blockers) if (penetration(c, x, z, radius)) return (i - 1) / n;
    }
    return 1;
  }

  get colliders(): readonly Collider[] {
    return this.all;
  }

  clear(): void {
    this.cells.clear();
    this.all = [];
    this.cameraBlockers = [];
  }

  /** True if a circle at (x,z) with radius r overlaps any collider. */
  overlaps(x: number, z: number, r: number): boolean {
    for (const c of this.query(x, z, r)) {
      if (penetration(c, x, z, r)) return true;
    }
    return false;
  }

  /**
   * Push a moving circle out of all obstacles. Returns the corrected position.
   * Iterates a few times so corners between two colliders resolve cleanly and
   * the player slides along walls instead of sticking. Blocks whose top is
   * within a step of `feetY` don't block: the player walks onto them.
   */
  resolve(x: number, z: number, r: number, feetY = 0): { x: number; z: number } {
    for (let iter = 0; iter < 4; iter++) {
      let moved = false;
      for (const c of this.query(x, z, r)) {
        if (c.top !== undefined && feetY >= c.top - STEP_HEIGHT) continue;
        const p = penetration(c, x, z, r);
        if (p) {
          x += p.nx * p.depth;
          z += p.nz * p.depth;
          moved = true;
        }
      }
      for (const d of this.dynamic) {
        const dx = x - d.x;
        const dz = z - d.z;
        const min = r + d.r;
        const d2 = dx * dx + dz * dz;
        if (d2 < min * min) {
          const dist = Math.sqrt(d2) || 1e-4;
          x += (dx / dist) * (min - dist);
          z += (dz / dist) * (min - dist);
          moved = true;
        }
      }
      if (this.boundary) {
        const b = this.boundary(x, z);
        if (b.outside > -r) {
          const d = b.outside + r;
          x -= b.nx * d;
          z -= b.nz * d;
          moved = true;
        }
      }
      if (!moved) break;
    }
    return { x, z };
  }

  private insert(c: Collider): void {
    this.all.push(c);
    const [minX, minZ, maxX, maxZ] = bounds(c);
    for (let cx = Math.floor(minX / CELL); cx <= Math.floor(maxX / CELL); cx++) {
      for (let cz = Math.floor(minZ / CELL); cz <= Math.floor(maxZ / CELL); cz++) {
        const key = `${cx},${cz}`;
        let list = this.cells.get(key);
        if (!list) this.cells.set(key, (list = []));
        list.push(c);
      }
    }
  }

  private queryResult = new Set<Collider>();

  private query(x: number, z: number, r: number): Set<Collider> {
    const out = this.queryResult;
    out.clear();
    for (let cx = Math.floor((x - r) / CELL); cx <= Math.floor((x + r) / CELL); cx++) {
      for (let cz = Math.floor((z - r) / CELL); cz <= Math.floor((z + r) / CELL); cz++) {
        const list = this.cells.get(`${cx},${cz}`);
        if (list) for (const c of list) out.add(c);
      }
    }
    return out;
  }
}

function bounds(c: Collider): [number, number, number, number] {
  if (c.kind === 'circle') return [c.x - c.r, c.z - c.r, c.x + c.r, c.z + c.r];
  const ext = Math.hypot(c.hx, c.hz);
  return [c.x - ext, c.z - ext, c.x + ext, c.z + ext];
}

function penetration(c: Collider, x: number, z: number, r: number): { nx: number; nz: number; depth: number } | null {
  if (c.kind === 'circle') {
    const dx = x - c.x;
    const dz = z - c.z;
    const minDist = r + c.r;
    const d2 = dx * dx + dz * dz;
    if (d2 >= minDist * minDist) return null;
    const d = Math.sqrt(d2) || 1e-4;
    return { nx: dx / d, nz: dz / d, depth: minDist - d };
  }

  // Oriented box: move the point into box space. Object3D rotation.y maps
  // local (lx, lz) to world (lx*cos + lz*sin, -lx*sin + lz*cos).
  const cos = Math.cos(c.rot);
  const sin = Math.sin(c.rot);
  const dx = x - c.x;
  const dz = z - c.z;
  const lx = dx * cos - dz * sin;
  const lz = dx * sin + dz * cos;

  const qx = Math.max(-c.hx, Math.min(c.hx, lx));
  const qz = Math.max(-c.hz, Math.min(c.hz, lz));
  let nlx = lx - qx;
  let nlz = lz - qz;
  const d2 = nlx * nlx + nlz * nlz;
  let depth: number;

  if (d2 > 1e-10) {
    if (d2 >= r * r) return null;
    const d = Math.sqrt(d2);
    nlx /= d;
    nlz /= d;
    depth = r - d;
  } else {
    // Centre is inside the box: push out through the nearest face.
    const px = c.hx - Math.abs(lx);
    const pz = c.hz - Math.abs(lz);
    if (px < pz) {
      nlx = Math.sign(lx) || 1;
      nlz = 0;
      depth = px + r;
    } else {
      nlx = 0;
      nlz = Math.sign(lz) || 1;
      depth = pz + r;
    }
  }

  // Back to world space.
  return { nx: nlx * cos + nlz * sin, nz: -nlx * sin + nlz * cos, depth };
}
