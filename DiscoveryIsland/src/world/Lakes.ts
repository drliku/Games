import * as THREE from 'three';
import { FOG_GLSL, fogUniforms, sharedUniforms } from '../render/materials';
import { Assembler, Geo, trs, type WorldContext } from './Builder';
import { lakeRadius, type LakeDef } from './Layout';
import * as P from './Props';

const SEG = 96;

let lakeMaterial: THREE.ShaderMaterial | null = null;

function material(): THREE.ShaderMaterial {
  if (lakeMaterial) return lakeMaterial;
  lakeMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTime: sharedUniforms.uTime,
      uDeep: { value: new THREE.Color(0x5bb4cc) },
      uShallow: { value: new THREE.Color(0x9fe0e2) },
      uSpark: { value: new THREE.Color(0xeafcff) },
      ...fogUniforms(),
    },
    vertexShader: /* glsl */ `
      attribute float shore;
      varying float vShore;
      varying vec3 vWorld;
      void main() {
        vShore = shore;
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
      varying float vShore;
      varying vec3 vWorld;
      ${FOG_GLSL}
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
      }
      void main() {
        vec2 p = vWorld.xz;
        vec3 col = mix(uDeep, uShallow, smoothstep(0.55, 1.0, vShore));
        float n = noise(p * 0.5 + vec2(uTime * 0.22, uTime * 0.1)) * 0.6 + noise(p * 1.2 - vec2(uTime * 0.16, -uTime * 0.18)) * 0.4;
        col = mix(col, uSpark, step(0.74, n) * 0.5);
        // A thin bright rim where the water laps the sand.
        col = mix(col, vec3(1.0), step(0.965, vShore) * 0.55);
        gl_FragColor = vec4(applyFog(col, vWorld), 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  return lakeMaterial;
}

/** A lake: rippling water, lily pads, reeds and rocks around the shore. */
export function buildLake(ctx: WorldContext, lake: LakeDef, dock: boolean): void {
  const positions: number[] = [];
  const shore: number[] = [];
  const rim = (a: number, k: number) => {
    const r = lakeRadius(lake, a) * k;
    return [lake.x + Math.cos(a) * r, 0.04, lake.z + Math.sin(a) * r];
  };
  for (let i = 0; i < SEG; i++) {
    const a0 = (i / SEG) * Math.PI * 2;
    const a1 = ((i + 1) / SEG) * Math.PI * 2;
    // Centre → middle ring → rim, with the shore factor stored per vertex.
    const v = (p: number[], s: number) => {
      positions.push(...p);
      shore.push(s);
    };
    v([lake.x, 0.04, lake.z], 0); v(rim(a1, 0.6), 0.6); v(rim(a0, 0.6), 0.6);
    v(rim(a0, 0.6), 0.6); v(rim(a1, 0.6), 0.6); v(rim(a1, 1.0), 1);
    v(rim(a0, 0.6), 0.6); v(rim(a1, 1.0), 1); v(rim(a0, 1.0), 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('shore', new THREE.Float32BufferAttribute(shore, 1));
  geo.computeBoundingSphere();
  const water = new THREE.Mesh(geo, material());
  water.name = `lake:${lake.id}`;
  water.userData.noCut = true;
  water.userData.noShadow = true;
  ctx.dynamicRoot.add(water);

  const r = ctx.rng;
  // Lily pads (some with flowers) floating near the edge.
  for (let i = 0; i < Math.round(lake.r * 1.2); i++) {
    const a = r.range(0, Math.PI * 2);
    const d = lakeRadius(lake, a) * r.range(0.55, 0.88);
    const px = lake.x + Math.cos(a) * d;
    const pz = lake.z + Math.sin(a) * d;
    const s = r.range(0.7, 1.2);
    ctx.solid.add(Geo.cyl(8), trs(px, 0.06, pz, 0.8 * s, 0.03, 0.8 * s), 0x6fbf6a);
    if (i % 3 === 0) ctx.solid.add(Geo.octa(), trs(px + 0.1, 0.14, pz, 0.24, 0.17, 0.24), r.pick([0xffc4d8, 0xffffff, 0xffe28a]));
  }
  // Reeds and rocks around the shore.
  for (let i = 0; i < Math.round(lake.r * 2.4); i++) {
    const a = r.range(0, Math.PI * 2);
    const d = lakeRadius(lake, a) + r.range(-0.2, 0.5);
    const px = lake.x + Math.cos(a) * d;
    const pz = lake.z + Math.sin(a) * d;
    if (r.next() < 0.75) {
      for (let k = 0; k < 3; k++) {
        ctx.foliage.add(Geo.cone(3), trs(px + r.range(-0.3, 0.3), 0.5, pz + r.range(-0.3, 0.3), 0.12, r.range(0.8, 1.3), 0.12), r.pick([0x5fa86a, 0x6cb26f]), {
          swayBase: 0,
          swayHeight: 1.2,
        });
      }
      if (r.next() < 0.3) ctx.solid.add(Geo.cyl(6), trs(px, 1.15, pz, 0.12, 0.35, 0.12), 0x8a5e45); // cattail
    } else {
      P.rock(ctx, px, pz, r.range(0.45, 0.8), false);
    }
  }

  if (dock) {
    // Little jetty on the side facing the village, with a rowboat tied up.
    const a = Math.atan2(-lake.z, -lake.x);
    const edge = lakeRadius(lake, a);
    const x = lake.x + Math.cos(a) * (edge - 0.3);
    const z = lake.z + Math.sin(a) * (edge - 0.3);
    const rot = Math.atan2(-Math.cos(a), -Math.sin(a)); // local +Z points into the lake
    const j = new Assembler(ctx, x, z, rot);
    for (let i = 0; i < 6; i++) j.box(i % 2 ? P.PALETTE.wood : 0xc49a6c, 0, 0.08, i * 0.9, 1.8, 0.12, 0.85);
    for (let i = 0; i < 3; i++) for (const sx of [-0.85, 0.85]) j.cyl(P.PALETTE.woodDark, sx, -0.6, i * 2.0 + 0.4, 0.1, 1.0, 6);
    j.part(ctx.solid, Geo.sphere(10, 6), 0x7cc3e8, 1.9, 0.05, 3.8, 1.0, 0.45, 2.4);
    j.part(ctx.solid, Geo.box(), 0xfff1dc, 1.9, 0.22, 3.8, 0.8, 0.06, 1.7);
    j.colliderBox(0, 2.2, 1.8, 5.2, 0, 0.2);
  }
}
