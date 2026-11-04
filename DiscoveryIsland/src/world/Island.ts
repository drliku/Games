import * as THREE from 'three';
import { CONFIG } from '../config';
import { fbm } from '../core/Random';
import { FOG_GLSL, fogUniforms, sharedUniforms, toonMaterial } from '../render/materials';
import type { Ground } from './Ground';
import { coastGLSL, coastRadius, MAX_COAST_RADIUS } from './Layout';

const SEGMENTS = 540;

/** Builds the island top, its layered cliffs, the sea and the shoreline foam. */
export function buildIsland(ground: Ground): THREE.Group {
  const group = new THREE.Group();
  group.name = 'island';

  // --- Top surface (flat fan; the ground shader paints it) -----------------
  {
    const positions: number[] = [];
    const ring = (a: number) => {
      const r = coastRadius(a);
      return { x: Math.cos(a) * r, z: Math.sin(a) * r };
    };
    // Rings so the fan isn't made of extremely thin slivers.
    const rings = [0.3, 0.6, 0.85, 1];
    for (let i = 0; i < SEGMENTS; i++) {
      const a0 = (i / SEGMENTS) * Math.PI * 2;
      const a1 = ((i + 1) / SEGMENTS) * Math.PI * 2;
      const o0 = ring(a0);
      const o1 = ring(a1);
      const at = (o: { x: number; z: number }, k: number) => ({ x: o.x * k, z: o.z * k });
      const tri = (p: { x: number; z: number }[]) => {
        for (const v of p) positions.push(v.x, 0, v.z);
      };
      tri([{ x: 0, z: 0 }, at(o1, rings[0]), at(o0, rings[0])]);
      for (let r = 0; r < rings.length - 1; r++) {
        const a0 = at(o0, rings[r]);
        const a1 = at(o1, rings[r]);
        const b0 = at(o0, rings[r + 1]);
        const b1 = at(o1, rings[r + 1]);
        tri([a0, a1, b1]);
        tri([a0, b1, b0]);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.computeVertexNormals();
    const top = new THREE.Mesh(geo, ground.material);
    top.name = 'ground';
    top.receiveShadow = true;
    group.add(top);
  }

  // --- Cliffs: stacked rings that bulge slightly, coloured in strata -------
  {
    const layers = [
      { y: 0.0, out: 0.0, color: 0x8fca6c },
      { y: -0.28, out: 0.12, color: 0x7fb862 },
      { y: -0.32, out: 0.12, color: 0xd9b48a },
      { y: -0.95, out: 0.35, color: 0xcfa57c },
      { y: -1.0, out: 0.35, color: 0xbf9372 },
      { y: -1.8, out: 0.2, color: 0xb08468 },
      { y: -3.0, out: -0.2, color: 0x9c7660 },
    ];
    const positions: number[] = [];
    const colors: number[] = [];
    const col = new THREE.Color();
    for (let l = 0; l < layers.length - 1; l++) {
      const A = layers[l];
      const B = layers[l + 1];
      for (let i = 0; i < SEGMENTS; i++) {
        const a0 = (i / SEGMENTS) * Math.PI * 2;
        const a1 = ((i + 1) / SEGMENTS) * Math.PI * 2;
        const pt = (a: number, layer: typeof A) => {
          const wobble = (fbm(Math.cos(a) * 6 + layer.y, Math.sin(a) * 6, 2, 9) - 0.5) * 0.5;
          const r = coastRadius(a) + layer.out + (layer.y < -0.3 ? wobble : 0);
          return [Math.cos(a) * r, layer.y, Math.sin(a) * r];
        };
        const p00 = pt(a0, A);
        const p01 = pt(a1, A);
        const p10 = pt(a0, B);
        const p11 = pt(a1, B);
        positions.push(...p00, ...p01, ...p10, ...p10, ...p01, ...p11);
        col.set(A.color);
        const k = 0.94 + ((i * 7919) % 13) / 100;
        for (let v = 0; v < 6; v++) colors.push(col.r * k, col.g * k, col.b * k);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const cliffs = new THREE.Mesh(geo, toonMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    cliffs.name = 'cliffs';
    cliffs.receiveShadow = true;
    group.add(cliffs);
  }

  group.add(buildWater());
  group.add(buildFoam());
  return group;
}

function buildWater(): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(MAX_COAST_RADIUS * 2 + 400, MAX_COAST_RADIUS * 2 + 400, 1, 1);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: sharedUniforms.uTime,
      uDeep: { value: new THREE.Color(0x63bfd2) },
      uShallow: { value: new THREE.Color(0x9fe3e6) },
      uSpark: { value: new THREE.Color(0xeafcff) },
      ...fogUniforms(),
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uDeep;
      uniform vec3 uShallow;
      uniform vec3 uSpark;
      varying vec3 vWorld;
      ${FOG_GLSL}
      ${coastGLSL()}

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
      }

      void main() {
        vec2 p = vWorld.xz;
        float dist = coastDistance(p);
        float shallow = 1.0 - smoothstep(-2.0, 9.0, dist);
        vec3 col = mix(uDeep, uShallow, shallow);
        // Drifting ripple highlights, quantised to keep a hand-drawn feel.
        float n = noise(p * 0.45 + vec2(uTime * 0.25, uTime * 0.12)) * 0.6
                + noise(p * 1.1 - vec2(uTime * 0.18, -uTime * 0.2)) * 0.4;
        float band = step(0.72, n);
        col = mix(col, uSpark, band * 0.55);
        gl_FragColor = vec4(applyFog(col, vWorld), 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const water = new THREE.Mesh(geo, mat);
  water.position.y = CONFIG.world.waterLevel;
  water.name = 'water';
  return water;
}

function buildFoam(): THREE.Mesh {
  const positions: number[] = [];
  const wave: number[] = [];
  for (let i = 0; i < SEGMENTS; i++) {
    const a0 = (i / SEGMENTS) * Math.PI * 2;
    const a1 = ((i + 1) / SEGMENTS) * Math.PI * 2;
    const r0 = coastRadius(a0);
    const r1 = coastRadius(a1);
    const v = (a: number, r: number, w: number) => {
      positions.push(Math.cos(a) * r, 0, Math.sin(a) * r);
      wave.push(w);
    };
    v(a0, r0 + 0.2, 0); v(a1, r1 + 0.2, 0); v(a0, r0 + 1.3, 1);
    v(a0, r0 + 1.3, 1); v(a1, r1 + 0.2, 0); v(a1, r1 + 1.3, 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('wave', new THREE.Float32BufferAttribute(wave, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: sharedUniforms.uTime, ...fogUniforms() },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute float wave;
      varying float vWave;
      varying vec2 vXZ;
      void main() {
        vWave = wave;
        vXZ = position.xz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying float vWave;
      varying vec2 vXZ;
      ${FOG_GLSL}
      void main() {
        float a = atan(vXZ.y, vXZ.x);
        float pulse = 0.5 + 0.5 * sin(uTime * 1.2 + a * 7.0);
        float edge = 0.35 + pulse * 0.45;
        float alpha = step(vWave, edge) * 0.75;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(applyFog(vec3(1.0), vec3(vXZ.x, 0.0, vXZ.y)), alpha);
        #include <colorspace_fragment>
      }
    `,
  });
  const foam = new THREE.Mesh(geo, mat);
  foam.position.y = CONFIG.world.waterLevel + 0.02;
  foam.name = 'foam';
  return foam;
}
