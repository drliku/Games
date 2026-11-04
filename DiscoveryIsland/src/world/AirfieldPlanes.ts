import * as THREE from 'three';
import { loadCharacter } from '../character/CharacterLoader';
import { CONFIG } from '../config';
import { modelUrl } from '../core/assets';
import { patchMaterial } from '../render/materials';
import type { PlaneSlot } from './AirfieldData';

/**
 * The jets themselves: each model is scaled to its real length and parked in
 * its slot (models are authored nose toward −X, wheels at the bottom).
 */
export class AirfieldPlanes {
  readonly root = new THREE.Group();

  constructor(private slots: PlaneSlot[]) {
    this.root.name = 'airfield-planes';
  }

  async load(): Promise<void> {
    const queue = [...this.slots];
    const workers = Array.from({ length: 3 }, async () => {
      while (queue.length) {
        const slot = queue.shift()!;
        try {
          await this.loadPlane(slot);
        } catch (err) {
          console.warn(`[airfield] plane${slot.def.file} failed to load`, err);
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
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
        m.dispose();
      }
    });
    this.root.removeFromParent();
  }

  private async loadPlane(slot: PlaneSlot): Promise<void> {
    const { model } = await loadCharacter(modelUrl(CONFIG.assets.planes[slot.def.file - 1]));
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const s = slot.length / size.x;
    const holder = new THREE.Group();
    holder.name = `plane${slot.def.file}`;
    model.position.set(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);
    holder.add(model);
    holder.scale.setScalar(s);
    holder.rotation.y = slot.yaw + Math.PI / 2;
    holder.position.set(slot.x, 0, slot.z);
    holder.updateMatrixWorld(true);
    holder.traverse((o) => {
      o.matrixAutoUpdate = false;
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) patchMaterial(m, { cutout: true });
    });
    this.root.add(holder);
  }
}
