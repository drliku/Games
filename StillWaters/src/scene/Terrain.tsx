import { useMemo } from 'react';
import * as THREE from 'three';
import { sim } from '../game/sim';
import { useGame } from '../game/store';
import { ENVIRONMENTS } from '../game/data/environments';
import { fbm, smoothstep } from '../game/math';
import { U } from './shared';

export const WORLD_SIZE = 440;
export const WORLD_CENTER_Z = -40;

/** caustics + depth tint injected into standard materials of underwater objects */
export function applyUnderwaterShading(mat: THREE.MeshStandardMaterial, strength = 1) {
  mat.customProgramCacheKey = () => `uw${strength}`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = U.uTime;
    shader.uniforms.uSunIntensity = U.uSunIntensity;
    shader.uniforms.uWaterDeep = U.uWaterDeep;
    shader.uniforms.uWaterShallow = U.uWaterShallow;
    shader.uniforms.uClarity = U.uClarity;
    shader.uniforms.uCamUnder = U.uCamUnder;
    shader.uniforms.uCloudCover = U.uCloudCover;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;')
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vec4 wpos4 = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wpos4 = instanceMatrix * wpos4;
        #endif
        vWPos = (modelMatrix * wpos4).xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vWPos;
        uniform float uTime;
        uniform float uSunIntensity;
        uniform vec3 uWaterDeep;
        uniform vec3 uWaterShallow;
        uniform float uClarity;
        uniform float uCamUnder;
        uniform float uCloudCover;
        float cHash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
        float caustic(vec2 p, float t) {
          float c = 0.0;
          vec2 q = p;
          for (int i = 0; i < 3; i++) {
            q = vec2(q.x + sin(q.y * 1.3 + t * 0.7), q.y + cos(q.x * 1.1 - t * 0.6));
            c += abs(sin(q.x * 1.7) * sin(q.y * 1.9));
          }
          return pow(1.0 - clamp(c / 3.0, 0.0, 1.0), 6.0);
        }`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float uw = smoothstep(0.05, -0.4, vWPos.y);
        if (uw > 0.0) {
          float d = max(-vWPos.y, 0.0);
          float ca = caustic(vWPos.xz * 2.6, uTime) * 1.2 + caustic(vWPos.xz * 4.3 + 3.0, uTime * 1.3) * 0.6;
          float sunVis = clamp(1.0 - uCloudCover * 0.85, 0.1, 1.0);
          totalEmissiveRadiance += vec3(0.75, 0.95, 1.0) * ca * ${strength.toFixed(2)} * 0.075 * smoothstep(0.0, 0.6, d) * min(uSunIntensity, 3.0) * sunVis * exp(-d * 0.18) * uw;
          // absorption tint when looking down through the water from above
          float tintAmt = clamp(d / mix(3.5, 11.0, uClarity), 0.0, 0.85) * (1.0 - uCamUnder);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * uWaterShallow * 1.6, clamp(d * 0.7, 0.0, 0.6) * (1.0 - uCamUnder) * uw);
          diffuseColor.rgb = mix(diffuseColor.rgb, uWaterDeep * 0.9, tintAmt * uw);
        }`,
      );
  };
}

const P = {
  grass: new THREE.Color(),
  sand: new THREE.Color(),
  rock: new THREE.Color(),
  bed: new THREE.Color(),
  snow: new THREE.Color(),
  algae: new THREE.Color('#4a5a34'),
  coralSand: new THREE.Color('#f2ead0'),
};

function colorFor(env: (typeof ENVIRONMENTS)['mountain'], h: number, slope: number, x: number, z: number, out: THREE.Color) {
  const g = env.ground;
  const n = fbm(x * 0.08, z * 0.08, 3);
  const grass = P.grass.set(g.grass).offsetHSL((n - 0.5) * 0.04, 0, (n - 0.5) * 0.12);
  const sand = P.sand.set(g.sand);
  const rock = P.rock.set(g.rock).offsetHSL(0, 0, (n - 0.5) * 0.1);
  const bed = P.bed.set(g.bed).offsetHSL(0, 0, (n - 0.5) * 0.12);
  if (h < -0.3) {
    out.copy(bed);
    if (env.id !== 'reef') out.lerp(P.algae, smoothstep(-0.5, -3, h) * 0.25 * n);
    else out.lerp(P.coralSand, 0.3);
  } else if (h < 0.6) {
    out.copy(sand).lerp(bed, smoothstep(0.3, -0.3, h) * 0.5);
  } else {
    out.copy(grass);
    out.lerp(sand, smoothstep(1.1, 0.6, h) * (env.id === 'reef' ? 1 : 0.6));
    if (env.id === 'reef') out.copy(sand).lerp(grass, smoothstep(1.4, 2.4, h) * 0.7);
  }
  out.lerp(rock, smoothstep(0.45, 0.8, slope) * (h > -0.3 ? 1 : 0.5));
  if (g.snow && h > 30) out.lerp(P.snow.set(g.snow), smoothstep(30, 40, h));
  return out;
}

export function Terrain() {
  const quality = useGame((s) => s.quality);
  const envId = useGame((s) => s.environment);
  const env = ENVIRONMENTS[envId];
  const seg = quality === 'low' ? 160 : quality === 'medium' ? 240 : 320;

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, seg, seg);
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0, WORLD_CENTER_Z);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const t = sim.terrain;
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, t.height(pos.getX(i), pos.getZ(i)));
    }
    geo.computeVertexNormals();
    const nrm = geo.attributes.normal as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const h = pos.getY(i);
      const slope = 1 - nrm.getY(i);
      colorFor(env, h, slope * 3, pos.getX(i), pos.getZ(i), c);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [seg, env]);

  const material = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
    applyUnderwaterShading(m, 1);
    return m;
  }, []);

  return <mesh geometry={geometry} material={material} receiveShadow />;
}

/** distant mountain ring, blended into the terrain */
export function Mountains() {
  const envId = useGame((s) => s.environment);
  const env = ENVIRONMENTS[envId];

  const geometry = useMemo(() => {
    const M = env.mountains;
    const A = 360;
    const R = 40;
    const inner = WORLD_SIZE / 2 - 12;
    const outer = 900;
    const positions: number[] = [];
    const colors: number[] = [];
    const idx: number[] = [];
    const base = new THREE.Color(M.color);
    const forest = new THREE.Color(env.trees.kind === 'palm' ? '#3d6a35' : '#2c4a2a');
    const rock = new THREE.Color(M.color).offsetHSL(0, -0.05, 0.08);
    const snow = new THREE.Color('#f2f5f8');
    const c = new THREE.Color();
    const seed = envId.length * 3.7;
    for (let j = 0; j <= R; j++) {
      const rr = inner + (outer - inner) * Math.pow(j / R, 1.6);
      for (let i = 0; i <= A; i++) {
        const a = (i / A) * Math.PI * 2;
        const x = Math.cos(a) * rr;
        const z = WORLD_CENTER_Z + Math.sin(a) * rr;
        const tH = sim.terrain.height(x, z);
        const ridge = 1 - Math.abs(fbm(Math.cos(a) * 3 + seed, Math.sin(a) * 3 + rr * 0.004, 5) * 2 - 1);
        const big = fbm(Math.cos(a) * 1.3 + 4, Math.sin(a) * 1.3 + seed, 3);
        let mh = Math.pow(ridge, 2.2) * M.height * (0.45 + big) * smoothstep(inner + 20, inner + 220, rr) * (1 - smoothstep(700, 900, rr) * 0.6);
        if (env.id === 'reef') {
          // a few far islands
          const isl = smoothstep(0.62, 0.8, big) * smoothstep(250, 330, rr) * (1 - smoothstep(420, 520, rr));
          mh = isl * M.height * (0.4 + ridge) - 6 * (1 - isl);
        }
        const h = env.id === 'reef' ? Math.min(tH, -2) * (1 - smoothstep(inner, inner + 40, rr)) + mh : Math.max(tH, tH + mh);
        positions.push(x, h, z);
        const hn = h / Math.max(1, M.height);
        c.copy(forest).lerp(base, smoothstep(0.15, 0.45, hn)).lerp(rock, smoothstep(0.5, 0.8, hn) * 0.6);
        if (M.snow) c.lerp(snow, smoothstep(0.55, 0.75, hn + (fbm(x * 0.02, z * 0.02) - 0.5) * 0.25));
        if (env.id === 'reef' && h < 0.5) c.set('#e8dcb5');
        colors.push(c.r, c.g, c.b);
      }
    }
    for (let j = 0; j < R; j++) {
      for (let i = 0; i < A; i++) {
        const a = j * (A + 1) + i;
        const b = a + 1;
        const d = a + A + 1;
        const e = d + 1;
        idx.push(a, b, d, b, e, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }, [env, envId]);

  return (
    <mesh geometry={geometry} frustumCulled={false}>
      <meshStandardMaterial vertexColors roughness={1} />
    </mesh>
  );
}
