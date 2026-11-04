import * as THREE from 'three';
import { CONFIG } from '../config';

/** Warm pastel lighting: sky/ground hemisphere fill + one soft sun with shadows. */
export class Lighting {
  readonly hemi: THREE.HemisphereLight;
  readonly sun: THREE.DirectionalLight;
  // Far enough up that tall trees and the control tower stay inside the shadow camera.
  private sunOffset = new THREE.Vector3(-28, 52, -12);
  private texel: number;

  constructor(scene: THREE.Scene) {
    this.hemi = new THREE.HemisphereLight(0xd8efff, 0xf3d6b0, 1.55);
    scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(0xfff0d8, 2.1);
    this.sun.castShadow = true;
    const r = CONFIG.render.shadowRadius;
    const cam = this.sun.shadow.camera;
    cam.left = -r;
    cam.right = r;
    cam.top = r;
    cam.bottom = -r;
    cam.near = 1;
    cam.far = 150;
    this.sun.shadow.mapSize.set(CONFIG.render.shadowMapSize, CONFIG.render.shadowMapSize);
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.03;
    this.texel = (2 * r) / CONFIG.render.shadowMapSize;
    scene.add(this.sun, this.sun.target);
  }

  /** Keep the shadow frustum centred on the view, snapped to shadow texels to avoid shimmering. */
  follow(focus: THREE.Vector3): void {
    const t = this.texel * 2;
    const x = Math.round(focus.x / t) * t;
    const z = Math.round(focus.z / t) * t;
    this.sun.target.position.set(x, 0, z);
    this.sun.position.set(x + this.sunOffset.x, this.sunOffset.y, z + this.sunOffset.z);
    this.sun.target.updateMatrixWorld();
  }
}
