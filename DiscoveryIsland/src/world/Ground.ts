import * as THREE from 'three';
import { CONFIG } from '../config';
import type { Surface } from '../core/EventBus';
import { fbm } from '../core/Random';
import { toonMaterial } from '../render/materials';
import {
  AIRFIELD, beachWidth, coastDistance, coastGLSL, lakeDistance, lakeGLSL, MAX_COAST_RADIUS, onTarmac, pathDistance, PLAZA, POND, RANCH, sampledPaths,
  type Rect,
} from './Layout';

/**
 * The island's ground, painted on the GPU so it stays crisp across the whole
 * (large) island: dithered grass, sandy shores, dirt paths, cobblestones and
 * airfield concrete are all procedural, driven by world position. Only the
 * paths and paved areas come from a mask texture (canvas strokes).
 */
export class Ground {
  readonly material: THREE.MeshToonMaterial;
  readonly mask: THREE.CanvasTexture;
  /** World square the mask covers (centred on the origin). */
  readonly extent: number;
  /** The mask canvas, reused as the base of the map. */
  readonly maskCanvas: HTMLCanvasElement;

  constructor() {
    this.extent = Math.ceil((MAX_COAST_RADIUS + 8) * 2);
    const n = CONFIG.world.groundMaskSize;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = n;
    const ctx = canvas.getContext('2d', { alpha: false })!;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, n, n);
    const toPx = (v: number) => ((v + this.extent / 2) / this.extent) * n;
    const pxPerUnit = n / this.extent;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const stroke = (pts: ReadonlyArray<{ x: number; z: number }>) => {
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(toPx(p.x), toPx(p.z)) : ctx.moveTo(toPx(p.x), toPx(p.z))));
      ctx.stroke();
    };
    // Blue = soft worn edge next to dirt paths; red = dirt; green 128 = stone, 255 = concrete.
    for (const { def, pts } of sampledPaths()) {
      if (def.kind !== 'dirt') continue;
      ctx.strokeStyle = 'rgb(0,0,255)';
      ctx.lineWidth = (def.width + 0.5) * pxPerUnit;
      stroke(pts);
    }
    for (const { def, pts } of sampledPaths()) {
      ctx.strokeStyle = def.kind === 'dirt' ? 'rgb(255,0,0)' : 'rgb(0,128,0)';
      ctx.lineWidth = def.width * pxPerUnit;
      stroke(pts);
    }
    ctx.fillStyle = 'rgb(0,255,0)';
    const rect = (r: Rect) => ctx.fillRect(toPx(r.x0), toPx(r.z0), (r.x1 - r.x0) * pxPerUnit, (r.z1 - r.z0) * pxPerUnit);
    rect(AIRFIELD.apron);
    rect(AIRFIELD.runway);
    AIRFIELD.taxiways.forEach(rect);

    this.maskCanvas = canvas;
    this.mask = new THREE.CanvasTexture(canvas);
    this.mask.colorSpace = THREE.NoColorSpace;
    this.mask.magFilter = THREE.LinearFilter;
    this.mask.minFilter = THREE.LinearMipmapLinearFilter;
    this.mask.anisotropy = 4;

    this.material = toonMaterial({ side: THREE.DoubleSide });
    const uniforms = { uGroundMask: { value: this.mask }, uMaskExtent: { value: this.extent } };
    this.material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vGround;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGround = (modelMatrix * vec4(transformed, 1.0)).xz;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${GROUND_GLSL()}`)
        .replace('#include <map_fragment>', 'diffuseColor.rgb *= groundColor(vGround);');
    };
    this.material.customProgramCacheKey = () => 'ground';
  }

  /** What's underfoot (for footstep sounds); mirrors the shader's rules. */
  surfaceAt(x: number, z: number): Surface {
    if (Math.hypot(x - PLAZA.x, z - PLAZA.z) < PLAZA.radius) return 'stone';
    if (onTarmac(x, z)) return 'stone';
    const path = pathDistance(x, z, 0.5);
    if (path.dist < 0 && path.kind) return path.kind;
    if (coastDistance(x, z) > -beachWidth(Math.atan2(z, x)) - 0.7 || lakeDistance(x, z).dist < 2.8) return 'sand';
    if (x > RANCH.x0 && x < RANCH.x1 && z > RANCH.z0 && z < RANCH.z1 && fbm(x * 0.35, z * 0.35, 2, 23) > 0.56) return 'dirt';
    return 'grass';
  }

  dispose(): void {
    this.mask.dispose();
    this.material.dispose();
  }
}

const f = (n: number) => n.toFixed(3);

const GROUND_GLSL = () => /* glsl */ `
  uniform sampler2D uGroundMask;
  uniform float uMaskExtent;
  varying vec2 vGround;
  ${coastGLSL()}
  ${lakeGLSL()}

  float gHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float gNoise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(gHash(i), gHash(i + vec2(1, 0)), u.x), mix(gHash(i + vec2(0, 1)), gHash(i + vec2(1, 1)), u.x), u.y);
  }
  float gFbm(vec2 p) {
    float s = 0.0, a = 0.5;
    for (int i = 0; i < 3; i++) { s += a * gNoise(p); p = p * 2.03 + 17.0; a *= 0.5; }
    return s / 0.875;
  }
  vec3 rgb(float r, float g, float b) { return pow(vec3(r, g, b) / 255.0, vec3(2.2)); }

  /** Jittered-grid Voronoi cobblestones. */
  vec3 cobble(vec2 p, vec3 a, vec3 b, vec3 mortar, vec3 moss) {
    vec2 i = floor(p);
    float d1 = 9.0, d2 = 9.0, id = 0.0;
    for (int oy = -1; oy <= 1; oy++) {
      for (int ox = -1; ox <= 1; ox++) {
        vec2 c = i + vec2(float(ox), float(oy));
        vec2 cp = c + vec2(gHash(c + 41.0), gHash(c + 42.0)) * 0.8 + 0.1;
        float d = length(p - cp);
        if (d < d1) { d2 = d1; d1 = d; id = gHash(c + 43.0); }
        else if (d < d2) d2 = d;
      }
    }
    if (d2 - d1 < 0.12) return id > 0.85 ? moss : mortar;
    return id > 0.5 ? a : b;
  }

  vec3 groundColor(vec2 p) {
    vec3 grassA = rgb(143.0, 205.0, 112.0), grassB = rgb(124.0, 190.0, 98.0), grassC = rgb(165.0, 218.0, 128.0), grassDark = rgb(105.0, 168.0, 92.0);
    vec3 dirtA = rgb(222.0, 186.0, 132.0), dirtB = rgb(206.0, 166.0, 113.0), dirtEdge = rgb(178.0, 160.0, 104.0);
    vec3 stoneA = rgb(214.0, 208.0, 199.0), stoneB = rgb(196.0, 189.0, 182.0), mortar = rgb(160.0, 152.0, 150.0);
    vec3 sandA = rgb(246.0, 226.0, 174.0), sandB = rgb(236.0, 212.0, 160.0);

    // One "art texel" ≈ 7 cm, like the old painted texture.
    vec2 px = floor(p * 14.0);
    float g = gFbm(p * 0.18) + (gHash(px) - 0.5) * 0.18;
    vec3 c = g < 0.38 ? grassDark : g < 0.5 ? grassB : g < 0.66 ? grassA : grassC;
    float fl = gHash(px + vec2(11.0, 5.0));
    if (fl > 0.996) {
      float k = gHash(px + vec2(12.0, 9.0));
      c = k < 0.25 ? rgb(255.0, 245.0, 250.0) : k < 0.5 ? rgb(255.0, 210.0, 120.0) : k < 0.75 ? rgb(250.0, 160.0, 190.0) : rgb(190.0, 170.0, 255.0);
    }
    bool grassy = true;

    float coast = coastDistance(p);
    float bw = beachWidth(atan(p.y, p.x));
    if (coast > -bw - 1.9 && coast > -bw + gFbm(p * 0.4) * 1.4) { c = gHash(px + 21.0) > 0.5 ? sandA : sandB; grassy = false; }
    float lake = lakeDistance(p);
    if (lake < 3.2 && lake < 1.6 + gFbm(p * 0.5 + 7.0) * 1.4) { c = gHash(px + 21.0) > 0.5 ? sandA : sandB; grassy = false; }

    vec3 m = texture2D(uGroundMask, vec2(p.x / uMaskExtent + 0.5, 0.5 - p.y / uMaskExtent)).rgb;
    if (m.b > 0.5 && m.r < 0.5 && m.g < 0.2 && grassy) c = dirtEdge;
    if (m.r > 0.5) {
      c = gHash(floor(p * 7.0) + 31.0) > 0.55 ? dirtB : dirtA;
      if (gHash(px + 33.0) > 0.985) c = stoneB; // pebbles
      grassy = false;
    }
    if (m.g > 0.25 && m.g < 0.78) { c = cobble(p * 1.6, stoneA, stoneB, mortar, grassB); grassy = false; }
    if (m.g >= 0.78) {
      // Airfield concrete: big slabs with dark joints and a little speckle.
      vec2 slab = floor(p / 5.0);
      vec2 fr = fract(p / 5.0);
      float tone = 0.94 + gHash(slab + 77.0) * 0.08 + (gHash(px + 61.0) - 0.5) * 0.05;
      c = rgb(206.0, 204.0, 196.0) * tone;
      if (fr.x < 0.02 || fr.y < 0.02) c = rgb(160.0, 158.0, 154.0);
      grassy = false;
    }

    float plazaD = length(p - vec2(${f(PLAZA.x)}, ${f(PLAZA.z)}));
    if (plazaD < ${f(PLAZA.radius)}) {
      c = plazaD < ${f(PLAZA.radius - 0.35)} ? cobble(p * 1.9, stoneA, stoneB, mortar, mortar) : mortar;
      grassy = false;
    }

    // Paddock: grass worn into dusty patches by hooves.
    if (grassy && p.x > ${f(RANCH.x0)} && p.x < ${f(RANCH.x1)} && p.y > ${f(RANCH.z0)} && p.y < ${f(RANCH.z1)}) {
      float wear = gFbm(p * 0.35 + 23.0) + (gHash(floor(p * 3.5) + 24.0) - 0.5) * 0.12;
      if (wear > 0.56) c = wear > 0.64 ? dirtB : dirtA;
    }

    float pondD = length(p - vec2(${f(POND.x)}, ${f(POND.z)}));
    if (pondD < ${f(POND.radius + 0.5)}) c = pondD < ${f(POND.radius)} ? rgb(112.0, 186.0, 206.0) : rgb(96.0, 160.0, 120.0);
    return c;
  }
`;
