import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

export interface LoadedCharacter {
  /** Root of the imported scene (contains the skinned mesh + skeleton). */
  model: THREE.Object3D;
  clips: THREE.AnimationClip[];
  /** Bones by Mixamo short name: "Hips", "LeftFoot", … */
  bones: Map<string, THREE.Bone>;
  height: number;
}

/** Strip the "mixamorig:" prefix (GLTFLoader sanitises it to "mixamorig"). */
export function shortBoneName(name: string): string {
  return name.replace(/^mixamorig:?/, '');
}

/**
 * Loads the player character GLB (keeping its original look) and indexes the skeleton.
 */
export async function loadCharacter(url: string, onProgress?: (fraction: number) => void): Promise<LoadedCharacter> {
  const loader = new GLTFLoader();
  // Most models ship with meshopt-compressed geometry (see tools/compress-meshopt.mjs).
  loader.setMeshoptDecoder(MeshoptDecoder);
  let gltf;
  if (url.endsWith('.b64.txt')) {
    // Hosts that can't serve .glb files get the model as base64 text.
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Could not load the character (${res.status}).`);
    const bin = atob((await res.text()).trim());
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    onProgress?.(1);
    gltf = await loader.parseAsync(bytes.buffer, '');
  } else {
    gltf = await loader.loadAsync(url, (e) => {
      if (onProgress && e.total) onProgress(e.loaded / e.total);
    });
  }

  const model = gltf.scene;
  const bones = new Map<string, THREE.Bone>();
  let skinned = 0;

  model.traverse((obj) => {
    if ((obj as THREE.Bone).isBone) bones.set(shortBoneName(obj.name), obj as THREE.Bone);
    const mesh = obj as THREE.SkinnedMesh;
    if (mesh.isMesh) {
      // Keep the model's own PBR material (colour + normal map) so the
      // character looks like the source asset; only tune it for the scene.
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (mat.map) {
        mat.map.colorSpace = THREE.SRGBColorSpace;
        mat.map.anisotropy = 8;
      }
      mat.metalness = 0;
      mat.roughness = 0.72;
      mat.envMapIntensity = 0.9;
      mat.side = THREE.FrontSide;
      mat.needsUpdate = true;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      // Skinned bounds don't follow the animation; the character is always on screen anyway.
      mesh.frustumCulled = false;
      if (mesh.isSkinnedMesh) skinned++;
    }
  });

  if (!skinned) console.warn('[character] No skinned mesh found – animations will not deform the model.');
  if (!bones.has('Hips')) console.warn('[character] Expected a Mixamo-style "Hips" bone.');

  const box = new THREE.Box3().setFromObject(model);
  const height = box.max.y - box.min.y;

  console.info(
    `[character] loaded: ${bones.size} bones, clips: ${gltf.animations.map((c) => `${c.name} (${c.duration.toFixed(2)}s)`).join(', ')}`,
  );
  return { model, clips: gltf.animations, bones, height };
}
