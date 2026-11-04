import * as THREE from 'three';
import type { InteractionSystem } from '../interaction/InteractionSystem';
import { patchMaterial } from '../render/materials';
import { Assembler, Geo, type WorldContext } from '../world/Builder';

/**
 * Real-world scale: the player character is 1.7 units tall and stands for a
 * 1.8 m person, so one metre is 1.7 / 1.8 units.
 */
export const M = 1.7 / 1.8;

export interface InteriorHooks {
  converse: (speaker: string, lines: string[], onEnd: () => void) => void;
  leave: () => void;
}

/**
 * A building interior, built far away from the island. The door is always in
 * the hall's south (+Z) wall; the game handles walking in and out.
 */
export interface Interior {
  /** Matches the building id on the island. */
  readonly id: string;
  /** Shown on the fade card when entering. */
  readonly title: string;
  /** Loading-card status, e.g. "Dusting off the fossils…". */
  readonly loadingStatus: string;
  readonly loadingTips: string[];
  readonly root: THREE.Group;
  /** Walkable footprint (world coordinates) for the collision boundary. */
  readonly area: { x0: number; x1: number; z0: number; z1: number };
  /** Where control returns after walking in, facing into the hall. */
  readonly spawn: { x: number; z: number; yaw: number };
  /** Standing in the doorway, inside. */
  readonly doorway: { x: number; z: number };
  readonly progress: { done: number; total: number };
  readonly loaded: boolean;
  load(): Promise<void>;
  update(time: number, dt: number): void;
  dispose(): void;
}

/** Slanted reading stand with a two-line sign and a "read" interaction. */
export function addPlaque(
  ctx: WorldContext,
  interactions: InteractionSystem,
  hooks: InteriorHooks,
  at: { x: number; z: number; yaw: number },
  text: string,
  id: string,
  label: string,
  title: string,
  facts: string[],
  colors = { post: 0x5d4636, bg: '#5d4636', fg: '#fff4dc' },
): void {
  const s = new Assembler(ctx, at.x, at.z, at.yaw);
  s.box(colors.post, 0, 0, 0, 0.12, 0.95, 0.12);
  s.part(ctx.solid, Geo.box(), colors.post, 0, 1.0, 0, 1.4, 0.72, 0.08, -0.5, 0, 0);
  const sign = s.sign(text, 0, 1.04, 0.06, 1.28, 0.6, colors.bg, colors.fg);
  sign.matrix.multiply(new THREE.Matrix4().makeRotationX(-0.5));
  sign.userData.noCut = false;
  s.colliderCircle(0, 0, 0.2);
  const front = s.toWorld(0, 0.9);
  interactions.add({
    id,
    label,
    verb: 'read',
    x: front.x,
    z: front.z,
    radius: 1.1,
    onInteract: () => hooks.converse(title, facts, () => undefined),
  });
}

/** Static exhibit models: shadows on, see-through when hiding the player. */
export function prepareStatic(model: THREE.Object3D): void {
  model.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of mats) patchMaterial(mat, { cutout: true });
  });
}

/** Polished floor tiles with thin grout lines, two tiles per texture repeat. */
export function tileTexture(repeatX: number, repeatY: number, tones = ['#efe3c8', '#e6d6b6', '#e9dcc0', '#f2e8d2'], grout = '#cbb894'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 2; x++) {
      g.fillStyle = tones[(x + y * 2) % tones.length];
      g.fillRect(x * 64, y * 64, 64, 64);
      for (let k = 0; k < 40; k++) {
        g.fillStyle = 'rgba(120, 100, 80, 0.06)';
        g.fillRect(x * 64 + ((k * 37) % 62), y * 64 + ((k * 53) % 62), 2, 2);
      }
    }
  }
  g.strokeStyle = grout;
  g.lineWidth = 2;
  g.strokeRect(1, 1, 126, 126);
  g.beginPath();
  g.moveTo(64, 0);
  g.lineTo(64, 128);
  g.moveTo(0, 64);
  g.lineTo(128, 64);
  g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX / 2, repeatY / 2);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = 8;
  return tex;
}
