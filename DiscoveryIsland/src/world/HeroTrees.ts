import * as THREE from 'three';
import { loadCharacter } from '../character/CharacterLoader';
import { CONFIG } from '../config';
import { modelUrl } from '../core/assets';
import { patchMaterial, toonMaterial } from '../render/materials';

export interface HeroTreeKind {
  /** Model number (assets/trees/treeN.glb). */
  file: number;
  name: string;
  role: 'giant' | 'conifer' | 'broadleaf' | 'blossom';
  /** Typical height (world units ≈ m) and crown radius at that height. */
  height: number;
  crown: number;
  /** Trunk collider radius at that height. */
  trunk: number;
}

/** The modelled trees, sized like real (if slightly young) trees. */
export const HERO_TREE_KINDS: HeroTreeKind[] = [
  { file: 1, name: 'Douglas fir', role: 'conifer', height: 30, crown: 3.6, trunk: 0.5 },
  { file: 2, name: 'aspen', role: 'broadleaf', height: 16, crown: 4, trunk: 0.35 },
  { file: 3, name: 'giant sequoia', role: 'giant', height: 38, crown: 7, trunk: 1.8 },
  { file: 4, name: 'Scots pine', role: 'conifer', height: 22, crown: 3.3, trunk: 0.45 },
  { file: 5, name: 'silver birch', role: 'broadleaf', height: 15, crown: 3.7, trunk: 0.3 },
  { file: 6, name: 'Norway spruce', role: 'conifer', height: 18, crown: 4.5, trunk: 0.45 },
  { file: 7, name: 'silver fir', role: 'conifer', height: 16, crown: 4.5, trunk: 0.4 },
  { file: 8, name: 'blue spruce', role: 'conifer', height: 14, crown: 3.5, trunk: 0.35 },
  { file: 9, name: 'oak', role: 'broadleaf', height: 14, crown: 7, trunk: 0.7 },
  { file: 10, name: 'birch', role: 'broadleaf', height: 12, crown: 3.6, trunk: 0.3 },
  { file: 11, name: 'cherry blossom', role: 'blossom', height: 8, crown: 3.6, trunk: 0.3 },
  { file: 12, name: 'linden', role: 'broadleaf', height: 15, crown: 7.5, trunk: 0.7 },
];

export interface HeroTreeSpot {
  kind: number;
  x: number;
  z: number;
  rot: number;
  height: number;
}

const CHUNK = 96;

/**
 * Copy of a geometry with plain float attributes. Compressed models store
 * quantised (normalised integer) vertices, which would clamp once the
 * geometry is transformed into world units.
 */
function toFloat(src: THREE.BufferGeometry): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  if (src.index) geo.setIndex(Array.from(src.index.array as ArrayLike<number>));
  for (const [name, attr] of Object.entries(src.attributes)) {
    const n = attr.count;
    const size = attr.itemSize;
    const out = new Float32Array(n * size);
    for (let i = 0; i < n; i++) for (let c = 0; c < size; c++) out[i * size + c] = attr.getComponent(i, c);
    geo.setAttribute(name, new THREE.BufferAttribute(out, size));
  }
  return geo;
}

/**
 * The big modelled trees. Spots (and trunk colliders) are decided with the
 * rest of the scenery; the models stream in afterwards and are drawn as
 * instanced copies, grouped by chunk so off-screen groves are skipped.
 */
export class HeroTrees {
  readonly root = new THREE.Group();

  constructor(private spots: HeroTreeSpot[]) {
    this.root.name = 'hero-trees';
  }

  async load(): Promise<void> {
    const byKind = new Map<number, HeroTreeSpot[]>();
    for (const s of this.spots) {
      let list = byKind.get(s.kind);
      if (!list) byKind.set(s.kind, (list = []));
      list.push(s);
    }
    const queue = [...byKind.entries()];
    const workers = Array.from({ length: 3 }, async () => {
      while (queue.length) {
        const [file, spots] = queue.shift()!;
        try {
          await this.loadKind(file, spots);
        } catch (err) {
          console.warn(`[trees] tree${file} failed to load`, err);
        }
      }
    });
    await Promise.all(workers);
  }

  dispose(): void {
    this.root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    });
    this.root.removeFromParent();
  }

  private async loadKind(file: number, spots: HeroTreeSpot[]): Promise<void> {
    const url = CONFIG.assets.trees[file - 1];
    if (!url) return;
    const { model } = await loadCharacter(modelUrl(url));
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const cx = (box.min.x + box.max.x) / 2;
    const cz = (box.min.z + box.max.z) / 2;
    const kind = HERO_TREE_KINDS.find((k) => k.file === file)!;
    // Wind: the crown sways gently; the amplitude is in the unit-height model's
    // space, so it's scaled down to stay small once the tree is full size.
    const swayK = Math.sqrt(0.18 / (0.07 * kind.height));

    const parts: Array<{ geometry: THREE.BufferGeometry; material: THREE.Material }> = [];
    model.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const geo = toFloat(mesh.geometry);
      geo.applyMatrix4(mesh.matrixWorld);
      geo.translate(-cx, -box.min.y, -cz);
      geo.scale(1 / size.y, 1 / size.y, 1 / size.y);
      const pos = geo.getAttribute('position');
      const sway = new Float32Array(pos.count);
      for (let i = 0; i < pos.count; i++) sway[i] = THREE.MathUtils.clamp((pos.getY(i) - 0.3) / 0.7, 0, 1) * swayK;
      geo.setAttribute('sway', new THREE.BufferAttribute(sway, 1));
      geo.setAttribute('crush', new THREE.BufferAttribute(new Float32Array(pos.count), 1));
      geo.computeBoundingSphere();

      const src = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshStandardMaterial;
      const cutoutLeaves = !!src.map && (src.transparent || src.alphaTest > 0 || src.map.format === THREE.RGBAFormat);
      const mat = toonMaterial({
        map: src.map ?? null,
        color: src.color ?? new THREE.Color(0xffffff),
        alphaTest: cutoutLeaves ? 0.5 : 0,
        side: THREE.DoubleSide,
      });
      parts.push({ geometry: geo, material: patchMaterial(mat, { wind: true, cutout: true }) });
    });

    const chunks = new Map<string, HeroTreeSpot[]>();
    for (const s of spots) {
      const key = `${Math.floor(s.x / CHUNK)},${Math.floor(s.z / CHUNK)}`;
      let list = chunks.get(key);
      if (!list) chunks.set(key, (list = []));
      list.push(s);
    }
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const p = new THREE.Vector3();
    const sc = new THREE.Vector3();
    for (const [key, list] of chunks) {
      for (const part of parts) {
        const inst = new THREE.InstancedMesh(part.geometry, part.material, list.length);
        inst.name = `tree${file}:${key}`;
        list.forEach((s, i) => {
          q.setFromAxisAngle(up, s.rot);
          inst.setMatrixAt(i, m.compose(p.set(s.x, 0, s.z), q, sc.setScalar(s.height)));
        });
        inst.instanceMatrix.needsUpdate = true;
        inst.computeBoundingSphere();
        inst.castShadow = true;
        inst.receiveShadow = true;
        this.root.add(inst);
      }
    }
  }
}
