import * as THREE from 'three';
import { CONFIG } from '../config';

/**
 * A low-resolution map of the island storing *when* each spot was last
 * stepped on. Plant shaders read it: anything stepped on recently is squashed
 * and springs back over a few seconds. One small float texture, so hundreds of
 * merged plants react without extra draw calls.
 */
export class TrampleField {
  readonly texture: THREE.DataTexture;
  readonly extent = CONFIG.world.trampleExtent;
  private readonly size = 256;
  private data: Float32Array<ArrayBuffer>;
  private dirty = false;
  private uploadTimer = 0;

  constructor() {
    this.data = new Float32Array(this.size * this.size).fill(-1000);
    this.texture = new THREE.DataTexture(this.data, this.size, this.size, THREE.RedFormat, THREE.FloatType);
    this.texture.minFilter = THREE.NearestFilter;
    this.texture.magFilter = THREE.NearestFilter;
    // The map tiles the whole island: a footprint only lasts a few seconds, so
    // spots one window apart never both show (the far one is deep in the fog).
    this.texture.wrapS = this.texture.wrapT = THREE.RepeatWrapping;
    this.texture.needsUpdate = true;
  }

  /** Mark a footprint at (x,z) as stepped on at `time`. */
  stamp(x: number, z: number, radius: number, time: number): void {
    const n = this.size;
    const toTexel = n / this.extent;
    const cx = (x + this.extent / 2) * toTexel;
    const cz = (z + this.extent / 2) * toTexel;
    const r = radius * toTexel;
    for (let ty = Math.floor(cz - r); ty <= Math.ceil(cz + r); ty++) {
      for (let tx = Math.floor(cx - r); tx <= Math.ceil(cx + r); tx++) {
        if ((tx + 0.5 - cx) ** 2 + (ty + 0.5 - cz) ** 2 <= r * r) {
          this.data[(((ty % n) + n) % n) * n + (((tx % n) + n) % n)] = time;
          this.dirty = true;
        }
      }
    }
  }

  /** Upload changes to the GPU, at most ~12 times per second. */
  update(dt: number): void {
    this.uploadTimer -= dt;
    if (!this.dirty || this.uploadTimer > 0) return;
    this.texture.needsUpdate = true;
    this.dirty = false;
    this.uploadTimer = 1 / 12;
  }

  reset(): void {
    this.data.fill(-1000);
    this.texture.needsUpdate = true;
  }

  dispose(): void {
    this.texture.dispose();
  }
}
