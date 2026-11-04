import * as THREE from 'three';
import { sharedUniforms, toonMaterial } from '../render/materials';
import { Assembler, Geo, trs, type WorldContext } from './Builder';

// Pastel palettes used across the island.
export const PALETTE = {
  trunk: [0x9a6b4f, 0x8a5e45, 0xa47656],
  leafRound: [0x7cc46a, 0x8fd174, 0x6db866, 0x9bd67e],
  leafBlossom: [0xf6b6c8, 0xf9c9d6, 0xf3a5bd],
  leafAutumn: [0xf2c46d, 0xeeb05e],
  pine: [0x5fa97a, 0x6bb586, 0x58a074],
  bush: [0x77bf68, 0x86c977, 0x69b462],
  rock: [0xb9b4c4, 0xa9a6b8, 0xc4c0cc],
  flowers: [0xffffff, 0xffd36e, 0xff9fbf, 0xc4a6ff, 0xff8f7a, 0x9fd8ff],
  wood: 0xb98a5e,
  woodDark: 0x8d6446,
  stone: 0xd8d2c8,
  metalDark: 0x5b5f73,
};

// ---- Vegetation --------------------------------------------------------------

export function roundTree(ctx: WorldContext, x: number, z: number, s = 1, kind: 'green' | 'blossom' | 'autumn' | 'fruit' = 'green'): void {
  const r = ctx.rng;
  const trunkH = 1.5 * s;
  ctx.solid.add(Geo.cyl(6), trs(x, trunkH / 2, z, 0.42 * s, trunkH, 0.42 * s, 0, r.range(0, 6), 0), r.pick(PALETTE.trunk));
  const leaves = kind === 'blossom' ? PALETTE.leafBlossom : kind === 'autumn' ? PALETTE.leafAutumn : PALETTE.leafRound;
  const blobs = [
    [0, 2.2, 0, 1.9],
    [0.55, 1.85, 0.25, 1.3],
    [-0.5, 2.0, -0.3, 1.35],
    [0.1, 2.85, -0.05, 1.25],
  ];
  for (const [bx, by, bz, bs] of blobs) {
    const sc = bs * s * r.range(0.9, 1.1);
    ctx.foliage.add(
      Geo.ico(1),
      trs(x + bx * s, by * s, z + bz * s, sc, sc * 0.9, sc, 0, r.range(0, 6), 0),
      r.pick(leaves),
      { swayBase: 1.2 * s, swayHeight: 2.2 * s, jitter: 0.05 },
    );
  }
  if (kind === 'fruit') {
    for (let i = 0; i < 6; i++) {
      const a = r.range(0, Math.PI * 2);
      const h = r.range(1.8, 2.8) * s;
      ctx.foliage.add(Geo.sphere(6, 4), trs(x + Math.cos(a) * 0.95 * s, h, z + Math.sin(a) * 0.95 * s, 0.22 * s, 0.22 * s, 0.22 * s), 0xff7a6b, {
        swayBase: 1.2 * s,
        swayHeight: 2.2 * s,
      });
    }
  }
  ctx.collision.addCircle(x, z, 0.38 * s);
}

export function pineTree(ctx: WorldContext, x: number, z: number, s = 1): void {
  const r = ctx.rng;
  ctx.solid.add(Geo.cyl(6), trs(x, 0.5 * s, z, 0.34 * s, 1.0 * s, 0.34 * s), r.pick(PALETTE.trunk));
  const color = r.pick(PALETTE.pine);
  const tiers = [
    [0.9, 2.3, 2.1],
    [1.75, 1.85, 1.7],
    [2.5, 1.35, 1.4],
  ];
  for (const [y, w, h] of tiers) {
    ctx.foliage.add(Geo.cone(7), trs(x, (y + h / 2) * s, z, w * s, h * s, w * s, 0, r.range(0, 6), 0), color, {
      swayBase: 0.8 * s,
      swayHeight: 3 * s,
      swayScale: 0.7,
    });
  }
  ctx.collision.addCircle(x, z, 0.32 * s);
}

export function palmTree(ctx: WorldContext, x: number, z: number, s = 1, lean = 0): void {
  const r = ctx.rng;
  const segs = 6;
  let px = x;
  let pz = z;
  const dir = r.range(0, Math.PI * 2);
  for (let i = 0; i < segs; i++) {
    const t = i / segs;
    const off = lean * t * t * 1.4 * s;
    px = x + Math.cos(dir) * off;
    pz = z + Math.sin(dir) * off;
    const w = (0.36 - t * 0.1) * s;
    ctx.solid.add(Geo.cyl(6), trs(px, (i * 0.62 + 0.31) * s, pz, w, 0.6 * s, w, 0, i * 0.5, 0), i % 2 ? 0xc79a6a : 0xb88b5e);
  }
  const topY = segs * 0.62 * s;
  const leafColor = r.pick([0x6dbb63, 0x7cc66a]);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + r.range(-0.2, 0.2);
    const len = 1.9 * s;
    ctx.foliage.add(
      Geo.box(),
      trs(px + Math.cos(a) * len * 0.45, topY - 0.25 * s, pz + Math.sin(a) * len * 0.45, len, 0.06 * s, 0.55 * s, 0, -a, -0.45),
      leafColor,
      { swayBase: topY - 1.2 * s, swayHeight: 1.2 * s, swayScale: 1.2 },
    );
  }
  for (let i = 0; i < 3; i++) {
    ctx.solid.add(Geo.sphere(6, 4), trs(px + Math.cos(i * 2.1) * 0.22, topY - 0.3 * s, pz + Math.sin(i * 2.1) * 0.22, 0.26, 0.26, 0.26), 0x8a6a3c);
  }
  ctx.collision.addCircle(x, z, 0.32 * s);
}

export function veggiePatch(ctx: WorldContext, x0: number, z0: number, x1: number, z1: number): void {
  // Soil rows
  const rows = 4;
  const r = ctx.rng;
  for (let i = 0; i < rows; i++) {
    const z = z0 + ((i + 0.5) / rows) * (z1 - z0);
    ctx.solid.add(Geo.box(), trs((x0 + x1) / 2, 0.05, z, x1 - x0 - 0.6, 0.12, 0.55), 0xa4744f, { jitter: 0.02 });
    for (let x = x0 + 0.6; x < x1 - 0.5; x += 0.65) {
      if (i % 2 === 0) {
        ctx.foliage.add(Geo.sphere(7, 5), trs(x, 0.28, z, 0.42, 0.34, 0.42), r.pick([0x9ed883, 0x8ccf76]), { swayBase: 0, swayHeight: 1, swayScale: 0.3, flat: false });
      } else {
        ctx.solid.add(Geo.cone(5), trs(x, 0.16, z, 0.16, 0.14, 0.16, Math.PI, 0, 0), 0xff9a4d);
        ctx.foliage.add(Geo.cone(3), trs(x, 0.38, z, 0.18, 0.4, 0.18), 0x6fbf5a, { swayBase: 0.1, swayHeight: 0.5 });
      }
    }
  }
}

export function bush(ctx: WorldContext, x: number, z: number, s = 1, solid = true, berries = false): void {
  const r = ctx.rng;
  const color = r.pick(PALETTE.bush);
  const n = r.int(2, 3);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r.range(0, 1);
    const bs = r.range(0.75, 1.0) * s;
    ctx.foliage.add(Geo.ico(1), trs(x + Math.cos(a) * 0.3 * s, 0.38 * s, z + Math.sin(a) * 0.3 * s, bs, bs * 0.8, bs), color, {
      swayBase: 0,
      swayHeight: 2.5 * s,
      swayScale: 0.5,
    });
  }
  if (berries) {
    for (let i = 0; i < 4; i++) {
      const a = r.range(0, Math.PI * 2);
      ctx.foliage.add(Geo.sphere(5, 4), trs(x + Math.cos(a) * 0.45 * s, r.range(0.35, 0.7) * s, z + Math.sin(a) * 0.45 * s, 0.12, 0.12, 0.12), r.pick([0xff6f91, 0x8f7cff]));
    }
  }
  if (solid) ctx.collision.addCircle(x, z, 0.55 * s);
}

export function rock(ctx: WorldContext, x: number, z: number, s = 1, solid = true): void {
  const r = ctx.rng;
  ctx.solid.add(
    Geo.dodeca(),
    trs(x, 0.25 * s, z, s * r.range(1.0, 1.3), s * r.range(0.6, 0.85), s * r.range(0.9, 1.2), r.range(-0.2, 0.2), r.range(0, 6), r.range(-0.2, 0.2)),
    r.pick(PALETTE.rock),
  );
  if (r.next() > 0.5) {
    ctx.solid.add(Geo.dodeca(), trs(x + 0.45 * s, 0.12 * s, z + 0.3 * s, 0.45 * s, 0.35 * s, 0.45 * s, 0, r.range(0, 6), 0), r.pick(PALETTE.rock));
  }
  if (solid) ctx.collision.addCircle(x, z, 0.55 * s, 0.55 * s); // climbable boulder
}

export function flower(ctx: WorldContext, x: number, z: number, color?: number): void {
  const r = ctx.rng;
  const c = color ?? r.pick(PALETTE.flowers);
  const h = r.range(0.22, 0.38);
  ctx.foliage.add(Geo.cyl(3), trs(x, h / 2, z, 0.04, h, 0.04), 0x6fae5a, { swayBase: 0, swayHeight: 0.6, swayScale: 0.6, crush: true });
  ctx.foliage.add(Geo.octa(), trs(x, h, z, 0.2, 0.12, 0.2, 0, r.range(0, 6), 0), c, { swayBase: 0, swayHeight: 0.6, swayScale: 0.6, crush: true });
  ctx.foliage.add(Geo.octa(), trs(x, h + 0.02, z, 0.08, 0.08, 0.08), 0xffe27a, { swayBase: 0, swayHeight: 0.6, swayScale: 0.6, crush: true });
}

export function grassTuft(ctx: WorldContext, x: number, z: number): void {
  const r = ctx.rng;
  const c = r.pick([0x7dc26a, 0x8ccd73, 0x6bb35e]);
  for (let i = 0; i < 3; i++) {
    ctx.foliage.add(
      Geo.cone(3),
      trs(x + r.range(-0.12, 0.12), 0.18, z + r.range(-0.12, 0.12), 0.12, r.range(0.3, 0.45), 0.12, r.range(-0.3, 0.3), r.range(0, 6), r.range(-0.3, 0.3)),
      c,
      { swayBase: 0, swayHeight: 0.5, swayScale: 0.8, crush: true },
    );
  }
}

export function mushroom(ctx: WorldContext, x: number, z: number, s = 1): void {
  ctx.solid.add(Geo.cyl(6), trs(x, 0.14 * s, z, 0.12 * s, 0.28 * s, 0.12 * s), 0xfff3e0);
  ctx.solid.add(Geo.hemi(8), trs(x, 0.26 * s, z, 0.42 * s, 0.32 * s, 0.42 * s), 0xff7b7b, { flat: false });
  ctx.solid.add(Geo.sphere(4, 3), trs(x + 0.08 * s, 0.38 * s, z + 0.05 * s, 0.07, 0.04, 0.07), 0xffffff);
}

// ---- Village furniture ------------------------------------------------------

export function bench(ctx: WorldContext, x: number, z: number, rotY: number): void {
  const a = new Assembler(ctx, x, z, rotY);
  a.box(PALETTE.wood, 0, 0.42, 0, 1.8, 0.1, 0.55);
  a.box(PALETTE.wood, 0, 0.62, -0.26, 1.8, 0.4, 0.08);
  for (const sx of [-0.75, 0.75]) {
    a.box(PALETTE.metalDark, sx, 0, 0, 0.1, 0.42, 0.5);
    a.box(PALETTE.metalDark, sx, 0.42, -0.26, 0.1, 0.6, 0.08);
  }
  a.colliderBox(0, -0.05, 1.9, 0.65, 0, 0.52); // jump up onto the seat
}

export function lampPost(ctx: WorldContext, x: number, z: number): void {
  const a = new Assembler(ctx, x, z);
  a.cyl(PALETTE.metalDark, 0, 0, 0, 0.18, 0.2, 8);
  a.cyl(PALETTE.metalDark, 0, 0, 0, 0.07, 2.4, 6);
  a.box(PALETTE.metalDark, 0, 2.35, 0, 0.42, 0.06, 0.42);
  a.part(ctx.glow, Geo.box(), 0xfff2b0, 0, 2.6, 0, 0.32, 0.42, 0.32);
  a.part(ctx.solid, Geo.cone(4), PALETTE.metalDark, 0, 2.95, 0, 0.6, 0.3, 0.6, 0, Math.PI / 4, 0);
  a.colliderCircle(0, 0, 0.22);
}

export function fenceRun(ctx: WorldContext, x0: number, z0: number, x1: number, z1: number): void {
  const len = Math.hypot(x1 - x0, z1 - z0);
  const n = Math.max(1, Math.round(len / 1.4));
  const rot = Math.atan2(-(z1 - z0), x1 - x0);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const px = x0 + (x1 - x0) * t;
    const pz = z0 + (z1 - z0) * t;
    ctx.solid.add(Geo.box(), trs(px, 0.4, pz, 0.16, 0.8, 0.16, 0, rot, 0), 0xf3e6cf);
    ctx.solid.add(Geo.cone(4), trs(px, 0.86, pz, 0.2, 0.14, 0.2, 0, Math.PI / 4 + rot, 0), 0xf3e6cf);
  }
  const mx = (x0 + x1) / 2;
  const mz = (z0 + z1) / 2;
  for (const y of [0.32, 0.6]) {
    ctx.solid.add(Geo.box(), trs(mx, y, mz, len, 0.09, 0.06, 0, rot, 0), 0xeadbc0);
  }
  ctx.collision.addBox(mx, mz, len + 0.1, 0.3, rot, 0.92);
}

export function crate(ctx: WorldContext, x: number, z: number, s = 0.7, rotY = 0): void {
  const a = new Assembler(ctx, x, z, rotY);
  a.box(PALETTE.wood, 0, 0, 0, s, s, s);
  a.box(PALETTE.woodDark, 0, s * 0.45, 0, s * 1.02, s * 0.1, s * 1.02);
  a.colliderBox(0, 0, s, s, 0, s);
}

export function barrel(ctx: WorldContext, x: number, z: number): void {
  const a = new Assembler(ctx, x, z);
  a.cyl(0xa77a55, 0, 0, 0, 0.32, 0.8, 10);
  a.cyl(PALETTE.metalDark, 0, 0.15, 0, 0.335, 0.06, 10);
  a.cyl(PALETTE.metalDark, 0, 0.6, 0, 0.335, 0.06, 10);
  a.colliderCircle(0, 0, 0.36, 0.8);
}

export function signpost(ctx: WorldContext, x: number, z: number, rotY: number, boardColor = 0xf1d9a8): void {
  const a = new Assembler(ctx, x, z, rotY);
  a.box(PALETTE.woodDark, 0, 0, 0, 0.14, 1.5, 0.14);
  a.box(boardColor, 0, 0.9, 0.06, 1.1, 0.5, 0.08);
  a.box(PALETTE.woodDark, 0.25, 1.06, 0.11, 0.5, 0.05, 0.01);
  a.box(PALETTE.woodDark, -0.1, 0.94, 0.11, 0.7, 0.05, 0.01);
  a.box(PALETTE.woodDark, 0.05, 0.82, 0.11, 0.6, 0.05, 0.01);
  a.colliderCircle(0, 0, 0.25);
}

export function well(ctx: WorldContext, x: number, z: number): void {
  const a = new Assembler(ctx, x, z, 0.4);
  a.cyl(PALETTE.stone, 0, 0, 0, 0.85, 0.75, 12);
  a.cyl(0x5c9fc0, 0, 0.7, 0, 0.62, 0.02, 12);
  a.box(PALETTE.woodDark, -0.75, 0, 0, 0.12, 1.9, 0.12);
  a.box(PALETTE.woodDark, 0.75, 0, 0, 0.12, 1.9, 0.12);
  a.part(ctx.solid, Geo.prism(), 0xd27b6a, 0, 1.85, 0, 1.9, 0.6, 1.2);
  a.cyl(PALETTE.wood, 0, 1.4, 0, 0.08, 0.08, 6);
  a.colliderCircle(0, 0, 0.95);
}

/** Central fountain with an animated water surface and bobbing spout. */
export function fountain(ctx: WorldContext, x: number, z: number): void {
  const a = new Assembler(ctx, x, z);
  a.cyl(0xe2dbd0, 0, 0, 0, 2.2, 0.55, 20);
  a.cyl(0xd2cabe, 0, 0.55, 0, 2.3, 0.12, 20);
  a.cyl(0xe2dbd0, 0, 0, 0, 0.35, 1.6, 10);
  a.cyl(0xd2cabe, 0, 1.4, 0, 0.9, 0.22, 14);
  a.cyl(0xe2dbd0, 0, 1.62, 0, 0.18, 0.5, 8);
  a.colliderCircle(0, 0, 2.3);

  // Animated water: lower pool + upper bowl + spout.
  const waterMat = toonMaterial({ color: 0x8fdcf0, emissive: 0x2a6f84, emissiveIntensity: 0.25 });
  const pool = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.05, 20), waterMat);
  pool.position.set(x, 0.5, z);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.04, 14), waterMat);
  bowl.position.set(x, 1.6, z);
  const spoutMat = new THREE.MeshBasicMaterial({ color: 0xdff8ff, transparent: true, opacity: 0.85 });
  const spout = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 6), spoutMat);
  spout.position.set(x, 2.3, z);
  const drops = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.07, 0), spoutMat, 12);
  ctx.dynamicRoot.add(pool, bowl, spout, drops);

  const m = new THREE.Matrix4();
  ctx.updaters.push((t) => {
    pool.position.y = 0.5 + Math.sin(t * 2) * 0.012;
    spout.scale.y = 1 + Math.sin(t * 6) * 0.12;
    spout.position.y = 2.3 + Math.sin(t * 6) * 0.04;
    for (let i = 0; i < 12; i++) {
      const phase = (t * 0.9 + i / 12) % 1;
      const ang = (i / 12) * Math.PI * 2;
      const rad = 0.2 + phase * 0.65;
      const h = 2.55 + phase * 0.5 - phase * phase * 1.45;
      m.makeTranslation(x + Math.cos(ang) * rad, h, z + Math.sin(ang) * rad);
      drops.setMatrixAt(i, m);
    }
    drops.instanceMatrix.needsUpdate = true;
  });
}

/** Pond surface + lily pads + reeds (pond area itself is painted on the ground). */
export function pond(ctx: WorldContext, x: number, z: number, radius: number): void {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: sharedUniforms.uTime },
    vertexShader: /* glsl */ `
      varying vec2 vXZ;
      void main() { vXZ = (modelMatrix * vec4(position, 1.0)).xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vXZ;
      void main() {
        float r = sin(vXZ.x * 2.3 + uTime * 1.4) * sin(vXZ.y * 2.1 - uTime * 1.1);
        vec3 col = mix(vec3(0.47, 0.76, 0.86), vec3(0.62, 0.88, 0.93), step(0.55, r));
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const surface = new THREE.Mesh(new THREE.CircleGeometry(radius, 28), mat);
  surface.rotation.x = -Math.PI / 2;
  surface.position.set(x, 0.03, z);
  ctx.dynamicRoot.add(surface);

  const r = ctx.rng;
  for (let i = 0; i < 6; i++) {
    const a = r.range(0, Math.PI * 2);
    const d = r.range(0.6, radius - 0.6);
    const px = x + Math.cos(a) * d;
    const pz = z + Math.sin(a) * d;
    ctx.solid.add(Geo.cyl(8), trs(px, 0.05, pz, 0.7, 0.03, 0.7), 0x6fbf6a);
    if (i % 2 === 0) ctx.solid.add(Geo.octa(), trs(px + 0.1, 0.12, pz, 0.22, 0.16, 0.22), 0xffc4d8);
  }
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + r.range(-0.15, 0.15);
    if (Math.cos(a) < -0.2 && Math.sin(a) > -0.3) continue; // leave the path side open
    const d = radius + r.range(0.1, 0.4);
    ctx.foliage.add(Geo.cone(3), trs(x + Math.cos(a) * d, 0.45, z + Math.sin(a) * d, 0.12, 0.9, 0.12), 0x5fa86a, { swayBase: 0, swayHeight: 1 });
  }
  // Rim rocks for charm.
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.4;
    if (Math.cos(a) < -0.2 && Math.sin(a) > -0.3) continue;
    rock(ctx, x + Math.cos(a) * (radius + 0.5), z + Math.sin(a) * (radius + 0.5), 0.45, false);
  }
  ctx.collision.addCircle(x, z, radius + 0.1);
}

/** Wooden pier reaching into the sea, with a small rowboat. */
export function pier(ctx: WorldContext, x: number, z: number, rotY: number): void {
  const a = new Assembler(ctx, x, z, rotY);
  for (let i = 0; i < 6; i++) {
    a.box(i % 2 ? PALETTE.wood : 0xc49a6c, 0, -0.12, i * 0.9, 2.2, 0.14, 0.85);
  }
  for (let i = 0; i < 4; i++) {
    for (const sx of [-1.05, 1.05]) a.cyl(PALETTE.woodDark, sx, -1.2, i * 1.6, 0.11, 1.5, 6);
  }
  // Rowboat
  a.part(ctx.solid, Geo.sphere(10, 6), 0xf09b7c, 2.6, -0.45, 3.4, 1.1, 0.5, 2.6);
  a.part(ctx.solid, Geo.box(), 0xfff1dc, 2.6, -0.12, 3.4, 0.9, 0.08, 1.9);
  a.part(ctx.solid, Geo.box(), PALETTE.wood, 2.6, -0.05, 3.4, 1.0, 0.08, 0.25);
}
