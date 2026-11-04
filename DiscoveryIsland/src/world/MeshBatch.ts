import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CONFIG } from '../config';

export interface AddOptions {
  /** Use per-face normals (faceted low-poly look). Default true. */
  flat?: boolean;
  /** Random brightness variation (0–1) so repeated props don't look cloned. */
  jitter?: number;
  /**
   * Wind sway: vertices at `swayBase` stay still, vertices `swayHeight` above
   * it sway fully. Only meaningful for batches created with `sway: true`.
   */
  swayBase?: number;
  swayHeight?: number;
  swayScale?: number;
  /** Small plants that flatten when the player walks over them. */
  crush?: boolean;
}

/**
 * Collects many small vertex-coloured geometries and merges them into a
 * single mesh. The whole village (hundreds of props) ends up in a handful of
 * draw calls, which keeps it fast on laptops.
 */
/** Anything props can be added to (a single batch or a chunked one). */
export interface BatchLike {
  add(source: THREE.BufferGeometry, matrix: THREE.Matrix4, color: THREE.ColorRepresentation, opts?: AddOptions): void;
}

export class MeshBatch implements BatchLike {
  private parts: THREE.BufferGeometry[] = [];
  private color = new THREE.Color();
  private v = new THREE.Vector3();

  constructor(
    readonly name: string,
    private readonly sway = false,
    private readonly rng: () => number = Math.random,
  ) {}

  get size(): number {
    return this.parts.length;
  }

  add(source: THREE.BufferGeometry, matrix: THREE.Matrix4, color: THREE.ColorRepresentation, opts: AddOptions = {}): void {
    let geo = source.index ? source.toNonIndexed() : source.clone();
    geo.deleteAttribute('uv');
    geo.deleteAttribute('uv1');
    geo.applyMatrix4(matrix);
    if (opts.flat ?? true) geo.computeVertexNormals();
    else if (!geo.getAttribute('normal')) geo.computeVertexNormals();

    const count = geo.getAttribute('position').count;
    const jitter = opts.jitter ?? 0.06;
    this.color.set(color);
    const k = 1 + (this.rng() - 0.5) * 2 * jitter;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      colors[i * 3] = this.color.r * k;
      colors[i * 3 + 1] = this.color.g * k;
      colors[i * 3 + 2] = this.color.b * k;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    if (this.sway) {
      const sway = new Float32Array(count);
      const pos = geo.getAttribute('position');
      const base = opts.swayBase ?? 0;
      const height = opts.swayHeight ?? 1;
      const scale = opts.swayScale ?? 1;
      for (let i = 0; i < count; i++) {
        this.v.fromBufferAttribute(pos, i);
        sway[i] = THREE.MathUtils.clamp((this.v.y - base) / height, 0, 1.5) * scale;
      }
      geo.setAttribute('sway', new THREE.BufferAttribute(sway, 1));
      geo.setAttribute('crush', new THREE.BufferAttribute(new Float32Array(count).fill(opts.crush ? 1 : 0), 1));
    }

    this.parts.push(geo);
  }

  build(material: THREE.Material): THREE.Mesh | null {
    if (!this.parts.length) return null;
    const merged = mergeGeometries(this.parts, false);
    this.parts.forEach((g) => g.dispose());
    this.parts = [];
    if (!merged) throw new Error(`MeshBatch "${this.name}": merge failed`);
    merged.computeBoundingSphere();
    merged.computeBoundingBox();
    const mesh = new THREE.Mesh(merged, material);
    mesh.name = this.name;
    return mesh;
  }
}


/**
 * A MeshBatch split into square chunks by each part's position, so the
 * renderer can skip chunks outside the view (the island is far too big to
 * draw as one mesh).
 */
export class ChunkedBatch implements BatchLike {
  private chunks = new Map<string, MeshBatch>();

  constructor(
    readonly name: string,
    private readonly sway = false,
    private readonly rng: () => number = Math.random,
    private readonly size = CONFIG.world.chunkSize,
  ) {}

  add(source: THREE.BufferGeometry, matrix: THREE.Matrix4, color: THREE.ColorRepresentation, opts?: AddOptions): void {
    const key = `${Math.floor(matrix.elements[12] / this.size)},${Math.floor(matrix.elements[14] / this.size)}`;
    let batch = this.chunks.get(key);
    if (!batch) this.chunks.set(key, (batch = new MeshBatch(`${this.name}:${key}`, this.sway, this.rng)));
    batch.add(source, matrix, color, opts);
  }

  build(material: THREE.Material): THREE.Group | null {
    if (!this.chunks.size) return null;
    const group = new THREE.Group();
    group.name = this.name;
    for (const batch of this.chunks.values()) {
      const mesh = batch.build(material);
      if (mesh) group.add(mesh);
    }
    this.chunks.clear();
    return group;
  }
}