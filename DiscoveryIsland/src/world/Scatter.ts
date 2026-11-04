import * as THREE from 'three';
import { Random } from '../core/Random';
import { InteractionSystem } from '../interaction/InteractionSystem';
import { CollisionWorld } from '../physics/Collision';
import type { WorldContext } from './Builder';
import { MeshBatch, type AddOptions, type BatchLike } from './MeshBatch';

const CHUNK = 96;

interface Bucket {
  matrices: THREE.Matrix4[];
  tints: number[];
}

interface Template {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  shadows: boolean;
  chunks: Map<string, Bucket>;
}

const _q = new THREE.Quaternion();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

/**
 * Thousands of repeated props (trees, bushes, rocks) drawn as instanced
 * copies of a few templates, grouped into big chunks so whole groups outside
 * the view are skipped. Far cheaper in memory than merging every copy.
 */
export class InstancedScatter {
  private templates = new Map<string, Template>();

  define(id: string, geometry: THREE.BufferGeometry, material: THREE.Material, shadows = true): void {
    this.templates.set(id, { geometry, material, shadows, chunks: new Map() });
  }

  has(id: string): boolean {
    return this.templates.has(id);
  }

  /** Places a copy; `tint` darkens/brightens it slightly (1 = as authored). */
  add(id: string, x: number, z: number, rotY: number, scale: number, tint = 1, y = 0): void {
    const t = this.templates.get(id);
    if (!t) throw new Error(`InstancedScatter: unknown template "${id}"`);
    const key = `${Math.floor(x / CHUNK)},${Math.floor(z / CHUNK)}`;
    let b = t.chunks.get(key);
    if (!b) t.chunks.set(key, (b = { matrices: [], tints: [] }));
    _q.setFromAxisAngle(_up, rotY);
    b.matrices.push(new THREE.Matrix4().compose(_p.set(x, y, z), _q, _s.set(scale, scale, scale)));
    b.tints.push(tint);
  }

  build(): THREE.Group {
    const group = new THREE.Group();
    group.name = 'scatter';
    const color = new THREE.Color();
    for (const [id, t] of this.templates) {
      for (const [key, b] of t.chunks) {
        const mesh = new THREE.InstancedMesh(t.geometry, t.material, b.matrices.length);
        mesh.name = `${id}:${key}`;
        b.matrices.forEach((m, i) => {
          mesh.setMatrixAt(i, m);
          mesh.setColorAt(i, color.setScalar(b.tints[i]));
        });
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        mesh.computeBoundingSphere();
        mesh.castShadow = t.shadows;
        mesh.receiveShadow = true;
        group.add(mesh);
      }
      t.chunks.clear();
    }
    return group;
  }
}

/**
 * Runs a prop builder (e.g. Props.roundTree) at the origin and captures what it
 * adds as one vertex-coloured template geometry. Parts the prop puts in the
 * solid batch don't sway; foliage parts keep their sway settings.
 */
export function propTemplate(make: (ctx: WorldContext) => void, seed: number, material: THREE.Material): THREE.BufferGeometry {
  const rng = new Random(seed);
  const batch = new MeshBatch('template', true, () => rng.next());
  const still: BatchLike = {
    add: (g, m, c, o?: AddOptions) => batch.add(g, m, c, { ...o, swayScale: 0, crush: false }),
  };
  const ctx: WorldContext = {
    solid: still,
    structures: still,
    glow: still,
    foliage: batch,
    collision: new CollisionWorld(),
    interactions: new InteractionSystem(),
    rng,
    dynamicRoot: new THREE.Group(),
    updaters: [],
  };
  make(ctx);
  const mesh = batch.build(material)!;
  mesh.geometry.computeBoundingSphere();
  return mesh.geometry;
}
