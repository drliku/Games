import type { EnvironmentDef } from './types';
import { fbm, mulberry32, smoothstep } from './math';

export interface ShoreSpot {
  x: number;
  z: number;
  ground: number;
  yaw: number;
}

export interface Terrain {
  env: EnvironmentDef;
  height(x: number, z: number): number;
  /** positive depth of water at x,z (0 on land) */
  depth(x: number, z: number): number;
  spots: ShoreSpot[];
}

export function createTerrain(env: EnvironmentDef): Terrain {
  const L = env.lake;
  const minR = Math.min(L.rx, L.rz);
  const seedOff = env.id.length * 13.7;

  const height = (x: number, z: number): number => {
    const dx = (x - L.cx) / L.rx;
    const dz = (z - L.cz) / L.rz;
    const r = Math.sqrt(dx * dx + dz * dz);
    const rn = r + ((fbm(x * 0.025 + seedOff, z * 0.025) - 0.5) * 9) / minR;
    if (rn < 1) {
      const dist = (1 - rn) * minR;
      const depth = L.maxDepth * smoothstep(0, L.shelf, dist);
      const bumps = (fbm(x * 0.07, z * 0.07 + seedOff) - 0.5) * 2.2 * Math.min(1, dist / 5);
      return Math.min(-0.15 - depth + bumps, -0.12 - dist * 0.04);
    }
    const d = (rn - 1) * minR;
    const bank = Math.min(L.bankMax, d * L.bankSlope);
    const hills = (fbm(x * 0.012 + 7.1, z * 0.012 - seedOff) - 0.35) * L.bankMax * 1.4 * smoothstep(8, 60, d);
    const bumps = (fbm(x * 0.15, z * 0.15) - 0.5) * 0.5 * smoothstep(0, 4, d);
    return -0.15 + bank + Math.max(0, hills) + bumps;
  };

  const depth = (x: number, z: number) => Math.max(0, -height(x, z));

  const spots: ShoreSpot[] = env.spots.map((a) => {
    const nx = Math.cos(a) / L.rx;
    const nz = Math.sin(a) / L.rz;
    const nl = Math.hypot(nx, nz);
    const ox = nx / nl;
    const oz = nz / nl;
    let x = L.cx + L.rx * Math.cos(a);
    let z = L.cz + L.rz * Math.sin(a);
    // move inward until in water, then back out to dry ground
    for (let i = 0; i < 60 && height(x, z) > -0.2; i++) {
      x -= ox * 0.5;
      z -= oz * 0.5;
    }
    for (let i = 0; i < 80 && height(x, z) < 0.35; i++) {
      x += ox * 0.4;
      z += oz * 0.4;
    }
    x += ox * 0.6;
    z += oz * 0.6;
    const yaw = Math.atan2(ox, oz); // facing -outward
    return { x, z, ground: height(x, z), yaw };
  });

  return { env, height, depth, spots };
}

export interface Placement {
  x: number;
  y: number;
  z: number;
  s: number;
  r: number;
  /** extra random value */
  v: number;
}

export interface Layout {
  weedBeds: { x: number; z: number; r: number }[];
  plants: Placement[];
  rocks: Placement[];
  boulders: Placement[];
  shoreRocks: Placement[];
  reeds: Placement[];
  lilies: Placement[];
  coral: Placement[];
  trees: Placement[];
  /** points fish associate with cover */
  structure: { x: number; z: number }[];
}

export function createLayout(t: Terrain, quality: 'low' | 'medium' | 'high'): Layout {
  const env = t.env;
  const L = env.lake;
  const rand = mulberry32(env.id.charCodeAt(0) * 9973 + env.id.length * 31);
  const q = quality === 'low' ? 0.45 : quality === 'medium' ? 0.75 : 1;
  const U = env.underwater;

  const lakePoint = (maxR = 0.95) => {
    // sample within bounding ellipse but keep reef/river within a playable window near the player
    const cxz = env.id === 'reef' || env.id === 'river' ? 90 : 0;
    if (cxz) {
      const x = (rand() - 0.5) * cxz * 2;
      const z = env.id === 'reef' ? -rand() * 85 : L.cz + (rand() - 0.5) * L.rz * 2 * maxR;
      return { x, z };
    }
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * maxR;
    return { x: L.cx + Math.cos(a) * L.rx * r, z: L.cz + Math.sin(a) * L.rz * r };
  };

  const nearSpot = (x: number, z: number, d: number) => t.spots.some((s) => (s.x - x) ** 2 + (s.z - z) ** 2 < d * d);

  const weedBeds: Layout['weedBeds'] = [];
  const bedCount = Math.max(4, Math.round(U.plants / 22));
  for (let i = 0, tries = 0; i < bedCount && tries < 2000; tries++) {
    const p = lakePoint();
    const dpt = t.depth(p.x, p.z);
    if (dpt > 0.7 && dpt < (env.id === 'reef' ? 9 : 4.5)) {
      weedBeds.push({ x: p.x, z: p.z, r: 2.5 + rand() * 4 });
      i++;
    }
  }

  const plants: Placement[] = [];
  const plantN = Math.round(U.plants * q);
  for (let i = 0, tries = 0; i < plantN && tries < plantN * 20; tries++) {
    const b = weedBeds[Math.floor(rand() * weedBeds.length)];
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * b.r;
    const x = b.x + Math.cos(a) * r;
    const z = b.z + Math.sin(a) * r;
    const h = t.height(x, z);
    if (h > -0.5) continue;
    plants.push({ x, y: h, z, s: Math.min(-h - 0.2, 0.6 + rand() * 2.2), r: rand() * Math.PI * 2, v: rand() });
    i++;
  }

  const rocks: Placement[] = [];
  const rockN = Math.round(U.rocks * q);
  for (let i = 0, tries = 0; i < rockN && tries < rockN * 20; tries++) {
    const p = lakePoint(1.0);
    const h = t.height(p.x, p.z);
    if (h > -0.1) continue;
    rocks.push({ x: p.x, y: h, z: p.z, s: 0.15 + rand() * rand() * 0.9, r: rand() * 6.28, v: rand() });
    i++;
  }

  const boulders: Placement[] = [];
  for (let i = 0, tries = 0; i < U.boulders && tries < 3000; tries++) {
    const p = lakePoint(0.9);
    const h = t.height(p.x, p.z);
    if (h > -1 || h < -7) continue;
    boulders.push({ x: p.x, y: h, z: p.z, s: 0.8 + rand() * 1.4, r: rand() * 6.28, v: rand() });
    i++;
  }

  const shoreRocks: Placement[] = [];
  for (let i = 0, tries = 0; i < 160 * q && tries < 6000; tries++) {
    const a = rand() * Math.PI * 2;
    const rr = 0.97 + rand() * 0.12;
    let x = L.cx + Math.cos(a) * L.rx * rr;
    let z = L.cz + Math.sin(a) * L.rz * rr;
    if (env.id === 'reef' || env.id === 'river') {
      x = (rand() - 0.5) * 240;
      z = env.id === 'reef' ? 4 + rand() * 12 - 6 : L.cz + (rand() < 0.5 ? -1 : 1) * (L.rz + rand() * 4 - 1.5);
    }
    const h = t.height(x, z);
    if (h < -0.6 || h > 2.5 || nearSpot(x, z, 3.5)) continue;
    shoreRocks.push({ x, y: h, z, s: 0.3 + rand() * rand() * 1.4, r: rand() * 6.28, v: rand() });
    i++;
  }

  const reeds: Placement[] = [];
  const reedN = Math.round(U.reeds * q);
  for (let i = 0, tries = 0; i < reedN && tries < reedN * 40; tries++) {
    const a = rand() * Math.PI * 2;
    const rr = 0.9 + rand() * 0.14;
    let x = L.cx + Math.cos(a) * L.rx * rr;
    let z = L.cz + Math.sin(a) * L.rz * rr;
    if (env.id === 'river') {
      x = (rand() - 0.5) * 200;
      z = L.cz + (rand() < 0.5 ? -1 : 1) * (L.rz - rand() * 2);
    }
    const h = t.height(x, z);
    if (h < -0.9 || h > 0.25 || nearSpot(x, z, 4)) continue;
    reeds.push({ x, y: h, z, s: 1.2 + rand() * 1.3, r: rand() * 6.28, v: rand() });
    i++;
  }

  const lilies: Placement[] = [];
  for (let i = 0, tries = 0; i < U.lilies * q && tries < 5000; tries++) {
    const b = weedBeds[Math.floor(rand() * weedBeds.length)];
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * b.r * 1.3;
    const x = b.x + Math.cos(a) * r;
    const z = b.z + Math.sin(a) * r;
    const d = t.depth(x, z);
    if (d < 0.4 || d > 3) continue;
    lilies.push({ x, y: 0, z, s: 0.25 + rand() * 0.35, r: rand() * 6.28, v: rand() });
    i++;
  }

  const coral: Placement[] = [];
  if (U.coral) {
    const coralN = Math.round(420 * q);
    for (let i = 0, tries = 0; i < coralN && tries < coralN * 20; tries++) {
      const useBed = rand() < 0.75 && weedBeds.length;
      let x: number;
      let z: number;
      if (useBed) {
        const b = weedBeds[Math.floor(rand() * weedBeds.length)];
        const a = rand() * Math.PI * 2;
        const r = Math.sqrt(rand()) * b.r * 1.6;
        x = b.x + Math.cos(a) * r;
        z = b.z + Math.sin(a) * r;
      } else {
        const p = lakePoint();
        x = p.x;
        z = p.z;
      }
      const h = t.height(x, z);
      if (h > -2) continue;
      coral.push({ x, y: h, z, s: Math.min(0.3 + rand() * 1.1, (-h - 0.5) / 1.6), r: rand() * 6.28, v: rand() });
      i++;
    }
  }

  const trees: Placement[] = [];
  const treeN = Math.round(env.trees.count * q);
  for (let i = 0, tries = 0; i < treeN && tries < treeN * 30; tries++) {
    let x: number;
    let z: number;
    if (env.id === 'reef') {
      x = (rand() - 0.5) * 260;
      z = 8 + rand() * 60;
    } else if (env.id === 'river') {
      x = (rand() - 0.5) * 380;
      z = L.cz + (rand() < 0.5 ? -1 : 1) * (L.rz + 3 + rand() * 120);
    } else {
      const a = rand() * Math.PI * 2;
      const rr = 1.06 + Math.pow(rand(), 1.6) * 2.4;
      x = L.cx + Math.cos(a) * L.rx * rr;
      z = L.cz + Math.sin(a) * L.rz * rr;
    }
    const h = t.height(x, z);
    if (h < (env.id === 'reef' ? 0.5 : 0.45) || nearSpot(x, z, env.id === 'reef' ? 7 : 5.5)) continue;
    if (Math.hypot(x, z) > 190) continue;
    trees.push({ x, y: h, z, s: 0.7 + rand() * 0.7, r: rand() * 6.28, v: rand() });
    i++;
  }

  const structure = [
    ...weedBeds.map((b) => ({ x: b.x, z: b.z })),
    ...boulders.map((b) => ({ x: b.x, z: b.z })),
  ];

  return { weedBeds, plants, rocks, boulders, shoreRocks, reeds, lilies, coral, trees, structure };
}
