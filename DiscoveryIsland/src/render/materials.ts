import * as THREE from 'three';
import { CONFIG } from '../config';

// Shared cel-shading ramp. Three soft, bright bands give a friendly cartoon
// look without heavy dark shadows.
let gradient: THREE.DataTexture | null = null;

export function toonGradient(): THREE.DataTexture {
  if (gradient) return gradient;
  const steps = [178, 222, 255];
  const data = new Uint8Array(steps.length * 4);
  steps.forEach((v, i) => data.set([v, v, v, 255], i * 4));
  gradient = new THREE.DataTexture(data, steps.length, 1, THREE.RGBAFormat);
  gradient.minFilter = THREE.NearestFilter;
  gradient.magFilter = THREE.NearestFilter;
  gradient.generateMipmaps = false;
  gradient.needsUpdate = true;
  return gradient;
}

export function toonMaterial(params: THREE.MeshToonMaterialParameters = {}): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({ gradientMap: toonGradient(), ...params });
}

/** Shared uniforms for animated / camera-aware shaders. */
export const sharedUniforms = {
  uTime: { value: 0 },
  /** Point the camera must always be able to see (the player's chest). */
  uCutFocus: { value: new THREE.Vector3(0, -1000, 0) },
  /** Radius (world units) of the see-through tunnel between camera and player. */
  uCutRadius: { value: 1.0 },
  /** When each spot was last stepped on (see TrampleField). */
  uTrample: { value: null as THREE.Texture | null },
  uTrampleExtent: { value: CONFIG.world.trampleExtent },
};

/** Fog for custom ShaderMaterials (water, foam), matching the scene's linear fog. */
export function fogUniforms() {
  return {
    uFogColor: { value: new THREE.Color(CONFIG.render.clearColor) },
    uFogNear: { value: CONFIG.render.fogNear },
    uFogFar: { value: CONFIG.render.fogFar },
  };
}

export const FOG_GLSL = /* glsl */ `
  uniform vec3 uFogColor;
  uniform float uFogNear;
  uniform float uFogFar;
  vec3 applyFog(vec3 col, vec3 worldPos) {
    float f = smoothstep(uFogNear, uFogFar, distance(worldPos, cameraPosition));
    return mix(col, uFogColor, f);
  }`;

export interface PatchOptions {
  /** Vertex wind sway driven by the `sway` attribute (see MeshBatch). */
  wind?: boolean;
  /** Dither away fragments between the camera and the player. */
  cutout?: boolean;
  /** Small plants flatten where the player walked (`crush` attribute + TrampleField). */
  crush?: boolean;
}

const WIND_VERTEX = /* glsl */ `
  {
    vec4 wp = TO_WORLD(position);
    float phase = wp.x * 0.35 + wp.z * 0.27;
    float s = sway * sway;
    transformed.x += sin(uTime * 1.6 + phase) * 0.07 * s;
    transformed.z += cos(uTime * 1.3 + phase * 1.3) * 0.05 * s;
    transformed.y += sin(uTime * 2.1 + phase) * 0.015 * s;
  }`;

const CRUSH_VERTEX = /* glsl */ `
  if (crush > 0.5) {
    vec4 base = TO_WORLD(position);
    float stamp = texture2D(uTrample, base.xz / uTrampleExtent + 0.5).r;
    float age = uTime - stamp;
    // Flat right away, stays down a moment, then springs back up.
    float k = age >= 0.0 ? 1.0 - smoothstep(1.2, 3.6, age) : 0.0;
    float ang = fract(sin(dot(floor(base.xz * 2.0), vec2(12.9898, 78.233))) * 43758.5453) * 6.2831;
    float lift = clamp(position.y / 0.35, 0.0, 1.0);
    transformed.y *= 1.0 - 0.8 * k;
    transformed.xz += vec2(cos(ang), sin(ang)) * 0.16 * k * lift;
  }`;

const CUTOUT_FRAGMENT = /* glsl */ `
  {
    vec3 seg = uCutFocus - cameraPosition;
    float t = dot(vCutWorld - cameraPosition, seg) / dot(seg, seg);
    float fade = 0.0;
    if (t > 0.0 && t < 1.0) {
      // Slim tunnel that narrows to nothing just before the player. Kept tight so
      // building walls beside the view are never opened up.
      // Thin at the lens (so walls beside the camera stay solid), full width mid-way,
      // and gone just before the player.
      float r = uCutRadius * mix(0.2, 1.0, smoothstep(0.0, 0.3, t)) * (1.0 - smoothstep(0.8, 1.0, t));
      float d = length(vCutWorld - (cameraPosition + seg * t));
      fade = 1.0 - smoothstep(r * 0.45, r, d);
    }
    // Leaves or posts brushing the lens itself.
    fade = max(fade, 1.0 - smoothstep(0.15, 0.3, distance(vCutWorld, cameraPosition)));
    if (fade > cutBayer(gl_FragCoord.xy)) discard;
  }`;

/**
 * Adds optional wind sway and camera-occlusion cutout to a built-in material.
 * Many meshes can share one patched program (keyed by the option set).
 */
export function patchMaterial<T extends THREE.Material>(mat: T, opts: PatchOptions): T {
  if (!opts.wind && !opts.cutout && !opts.crush) return mat;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = sharedUniforms.uTime;
    shader.uniforms.uCutFocus = sharedUniforms.uCutFocus;
    shader.uniforms.uCutRadius = sharedUniforms.uCutRadius;
    shader.uniforms.uTrample = sharedUniforms.uTrample;
    shader.uniforms.uTrampleExtent = sharedUniforms.uTrampleExtent;

    // Instanced meshes (scattered trees) place each copy with instanceMatrix.
    let vHead = `uniform float uTime;
      #ifdef USE_INSTANCING
        #define TO_WORLD(p) (modelMatrix * instanceMatrix * vec4(p, 1.0))
      #else
        #define TO_WORLD(p) (modelMatrix * vec4(p, 1.0))
      #endif
`;
    if (opts.wind) vHead += 'attribute float sway;\n';
    if (opts.cutout) vHead += 'varying vec3 vCutWorld;\n';
    if (opts.crush) vHead += 'attribute float crush;\nuniform sampler2D uTrample;\nuniform float uTrampleExtent;\n';
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${vHead}`);
    const vertexMods = (opts.wind ? WIND_VERTEX : '') + (opts.crush ? CRUSH_VERTEX : '');
    if (vertexMods) {
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${vertexMods}`);
    }
    if (opts.cutout) {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nvCutWorld = TO_WORLD(transformed).xyz;',
      );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform vec3 uCutFocus;
          uniform float uCutRadius;
          varying vec3 vCutWorld;
          float cutBayer(vec2 p) {
            ivec2 i = ivec2(mod(p, 4.0));
            int idx = i.x + i.y * 4;
            float m[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
            return (m[idx] + 0.5) / 16.0;
          }`,
        )
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${CUTOUT_FRAGMENT}`);
    }
  };
  mat.customProgramCacheKey = () => `patch-${opts.wind ? 'w' : ''}${opts.cutout ? 'c' : ''}${opts.crush ? 'k' : ''}`;
  return mat;
}

/** Toon material with wind sway, trampling + camera cutout (used for merged foliage). */
export function windToonMaterial(params: THREE.MeshToonMaterialParameters = {}): THREE.MeshToonMaterial {
  return patchMaterial(toonMaterial(params), { wind: true, cutout: true, crush: true });
}
