import * as THREE from 'three';
import { CONFIG } from '../config';
import type { EventBus } from '../core/EventBus';
import { DEG2RAD } from '../core/math';
import { fbm, Random } from '../core/Random';
import type { InteractionSystem } from '../interaction/InteractionSystem';
import { CollisionWorld } from '../physics/Collision';
import { patchMaterial, toonMaterial, windToonMaterial } from '../render/materials';
import { buildAirfieldGrounds, type AirfieldGrounds } from './AirfieldGrounds';
import { Assembler, type WorldContext } from './Builder';
import { buildDinoMuseum } from './buildings/DinoMuseum';
import { buildMicroLab } from './buildings/MicroLab';
import { buildObservatory } from './buildings/Observatory';
import { buildTeethMuseum } from './buildings/TeethMuseum';
import type { BuildingInfo } from './buildings/types';
import { Ground } from './Ground';
import { HERO_TREE_KINDS, type HeroTreeSpot } from './HeroTrees';
import { buildIsland } from './Island';
import { buildLake } from './Lakes';
import {
  BUILDINGS, beachWidth, coastDistance, FORESTS, isReserved, LAKES, lakeDistance, MAX_COAST_RADIUS, pathDistance, pierSpot, places, PLAZA, POND,
  sampledPaths, type Place,
} from './Layout';
import { ChunkedBatch } from './MeshBatch';
import * as P from './Props';
import { buildRanchGrounds, type RanchGrounds } from './RanchGrounds';
import { InstancedScatter, propTemplate } from './Scatter';

/** Occupied circles in a coarse grid, so "is this spot free?" stays fast with thousands of props. */
class SpotGrid {
  private cells = new Map<string, Array<{ x: number; z: number; r: number }>>();
  private maxR = 0;
  private readonly cell = 8;

  add(x: number, z: number, r: number): void {
    const key = `${Math.floor(x / this.cell)},${Math.floor(z / this.cell)}`;
    let list = this.cells.get(key);
    if (!list) this.cells.set(key, (list = []));
    list.push({ x, z, r });
    this.maxR = Math.max(this.maxR, r);
  }

  /** True if a circle at (x,z) with radius r doesn't overlap anything (scaled by `k`). */
  free(x: number, z: number, r: number, k = 1): boolean {
    const reach = r + this.maxR;
    for (let cx = Math.floor((x - reach) / this.cell); cx <= Math.floor((x + reach) / this.cell); cx++) {
      for (let cz = Math.floor((z - reach) / this.cell); cz <= Math.floor((z + reach) / this.cell); cz++) {
        const list = this.cells.get(`${cx},${cz}`);
        if (list) for (const o of list) if (Math.hypot(o.x - x, o.z - z) < (o.r + r) * k) return false;
      }
    }
    return true;
  }
}

/** A tree/bush/rock dot for the map. */
export interface MapDot {
  x: number;
  z: number;
  r: number;
  kind: 'tree' | 'pine' | 'blossom' | 'bush' | 'rock' | 'palm';
}

/**
 * Discovery Island. Builds terrain, buildings and decorations, registers
 * colliders + interactables, and animates ambient details.
 */
export class World {
  readonly root = new THREE.Group();
  readonly collision = new CollisionWorld();
  readonly buildings: BuildingInfo[] = [];
  readonly ground: Ground;
  private updaters: WorldContext['updaters'] = [];
  private occupied = new SpotGrid();
  private scatter = new InstancedScatter();
  /** Extra walkable rectangles (building interiors). */
  readonly walkableAreas: Array<{ x0: number; x1: number; z0: number; z1: number }> = [];
  /** Every tree, bush and rock (for drawing the map). */
  readonly mapDots: MapDot[] = [];
  /** Where the big modelled trees go (they stream in later, see HeroTrees). */
  readonly heroTreeSpots: HeroTreeSpot[] = [];
  readonly places: Place[] = places();

  /** Paddock furniture the horses steer around, and where the cowboy hangs out. */
  ranchGrounds!: RanchGrounds;
  airfield!: AirfieldGrounds;
  private pierRect: { x: number; z: number; rot: number; len: number; halfW: number } | null = null;

  constructor(private interactions: InteractionSystem, private bus: EventBus) {
    this.root.name = 'world';
    this.ground = new Ground();
    this.root.add(buildIsland(this.ground));

    const rng = new Random(CONFIG.world.seed);
    const rand = () => rng.next();
    const dynamicRoot = new THREE.Group();
    dynamicRoot.name = 'dynamic';
    const ctx: WorldContext = {
      solid: new ChunkedBatch('static-solid', false, rand),
      structures: new ChunkedBatch('buildings', false, rand),
      foliage: new ChunkedBatch('static-foliage', true, rand),
      glow: new ChunkedBatch('static-glow', false, rand),
      collision: this.collision,
      interactions,
      rng,
      dynamicRoot,
      updaters: this.updaters,
    };

    this.defineTemplates();
    this.buildBuildings(ctx);
    this.buildVillage(ctx);
    for (const lake of LAKES) {
      buildLake(ctx, lake, lake.id !== 'lily-lake');
    }
    this.airfield = buildAirfieldGrounds(ctx, this.bus);
    this.buildRoadside(ctx);
    this.scatterNature(ctx);

    // Everything that can stand between the camera and the player gets the
    // dithered see-through cutout.
    const cut = { cutout: true };
    const solid = (ctx.solid as ChunkedBatch).build(patchMaterial(toonMaterial({ vertexColors: true }), cut));
    // Buildings never dither away: the camera is kept outside them instead.
    const structures = (ctx.structures as ChunkedBatch).build(toonMaterial({ vertexColors: true }));
    const foliage = (ctx.foliage as ChunkedBatch).build(windToonMaterial({ vertexColors: true }));
    const glow = (ctx.glow as ChunkedBatch).build(patchMaterial(new THREE.MeshBasicMaterial({ vertexColors: true }), cut));
    for (const g of [solid, structures, foliage]) {
      if (!g) continue;
      g.traverse((o) => {
        o.castShadow = true;
        o.receiveShadow = true;
      });
      this.root.add(g);
    }
    if (glow) this.root.add(glow);
    this.root.add(this.scatter.build());
    this.root.add(dynamicRoot);
    dynamicRoot.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (!(o as THREE.InstancedMesh).isInstancedMesh && !mesh.userData.noShadow) mesh.castShadow = true;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      if (mesh.userData.noCut || mesh.parent?.userData.noCut) return;
      for (const m of mats) if (!(m as THREE.ShaderMaterial).isShaderMaterial) patchMaterial(m, cut);
    });

    this.collision.boundary = (x, z) => this.boundary(x, z);
  }

  update(time: number, dt: number): void {
    for (const u of this.updaters) u(time, dt);
  }

  surfaceAt(x: number, z: number) {
    return this.ground.surfaceAt(x, z);
  }

  dispose(): void {
    this.root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
        m.dispose();
      }
    });
    this.ground.dispose();
    this.collision.clear();
    this.root.removeFromParent();
  }

  // ---------------------------------------------------------------------------

  /** Instanced templates for the scattered vegetation (a few variants each). */
  private defineTemplates(): void {
    const mat = windToonMaterial({ vertexColors: true });
    const def = (id: string, make: Parameters<typeof propTemplate>[0], seed: number) => this.scatter.define(id, propTemplate(make, seed, mat), mat);
    def('round-a', (c) => P.roundTree(c, 0, 0, 1, 'green'), 11);
    def('round-b', (c) => P.roundTree(c, 0, 0, 1, 'green'), 23);
    def('blossom', (c) => P.roundTree(c, 0, 0, 1, 'blossom'), 31);
    def('autumn', (c) => P.roundTree(c, 0, 0, 1, 'autumn'), 41);
    def('fruit', (c) => P.roundTree(c, 0, 0, 1, 'fruit'), 53);
    def('pine-a', (c) => P.pineTree(c, 0, 0, 1), 61);
    def('pine-b', (c) => P.pineTree(c, 0, 0, 1), 67);
    def('bush-a', (c) => P.bush(c, 0, 0, 1, true, false), 71);
    def('bush-b', (c) => P.bush(c, 0, 0, 1, true, true), 79);
    def('rock-a', (c) => P.rock(c, 0, 0, 1, true), 83);
    def('rock-b', (c) => P.rock(c, 0, 0, 1, true), 97);
    def('palm', (c) => P.palmTree(c, 0, 0, 1, 0.8), 101);
  }

  private buildBuildings(ctx: WorldContext): void {
    const builders = {
      'dino-museum': buildDinoMuseum,
      'microbiology-lab': buildMicroLab,
      'space-observatory': buildObservatory,
      'teeth-museum': buildTeethMuseum,
    } as const;
    for (const site of BUILDINGS) {
      const info = builders[site.id](ctx, site);
      this.buildings.push(info);
      this.interactions.add({
        id: info.id,
        label: info.label,
        verb: 'enter',
        x: info.entrance.x,
        z: info.entrance.z,
        radius: info.interactRadius,
        onInteract: () => this.bus.emit('enter-building', { buildingId: info.id, label: info.label }),
      });
    }
  }

  /** Hand-placed village dressing: plaza, garden, meadow, beach. */
  private buildVillage(ctx: WorldContext): void {
    const occupy = (x: number, z: number, r: number) => this.occupied.add(x, z, r);

    // Plaza
    P.fountain(ctx, PLAZA.x, PLAZA.z);
    occupy(0, 0, 2.5);
    const facingCenter = (a: number) => Math.atan2(-Math.cos(a), -Math.sin(a));
    for (const deg of [85, 202, 309]) {
      const a = deg * DEG2RAD;
      const x = Math.cos(a) * 4.3;
      const z = Math.sin(a) * 4.3;
      P.bench(ctx, x, z, facingCenter(a));
    }
    for (const deg of [14, 153, 250]) {
      const a = deg * DEG2RAD;
      P.lampPost(ctx, Math.cos(a) * 5.25, Math.sin(a) * 5.25);
    }
    // Flower beds hugging the plaza between paths
    for (const deg of [65, 100, 160, 195, 245, 300, 320, 20]) {
      const a = deg * DEG2RAD;
      for (let i = 0; i < 6; i++) {
        const aa = a + ctx.rng.range(-0.12, 0.12);
        const rr = PLAZA.radius + ctx.rng.range(0.5, 1.3);
        P.flower(ctx, Math.cos(aa) * rr, Math.sin(aa) * rr);
      }
    }

    // Lamps along the main paths
    for (const [x, z] of [[-7.4, -2.7], [2.9, -8.4], [-6.0, -8.6], [11.8, 1.6], [11.6, 10.0], [8.0, -1.0], [-6.2, 9.4]]) {
      P.lampPost(ctx, x, z);
      occupy(x, z, 0.5);
    }

    // Welcome sign near the spawn point
    const signX = 3.4;
    const signZ = 8.0;
    P.signpost(ctx, signX, signZ, Math.PI / 4);
    occupy(signX, signZ, 0.6);
    this.interactions.add({
      id: 'welcome-sign',
      label: 'the Welcome Sign',
      verb: 'read',
      x: signX + 0.5,
      z: signZ + 0.5,
      radius: 1.0,
      onInteract: () =>
        this.bus.emit('read-sign', {
          title: 'Welcome Sign',
          pages: [
            'Welcome to Discovery Island! Visit the Dinosaur Museum, the Teeth Museum, the Microbiology Lab and the Observatory right here in the village.',
            'Follow the stone road north to the Jet Airfield, the forest trail west to Willow Lake and the Whispering Woods, or the beach road south-east to the pier.',
            'Lost? Press Tab (or click the minimap) to open the island map.',
          ],
        }),
    });

    // Pond garden (east)
    this.ranchGrounds = buildRanchGrounds(ctx);

    P.pond(ctx, POND.x, POND.z, POND.radius);
    occupy(POND.x, POND.z, POND.radius + 1);
    P.bench(ctx, 11.4, -9.9, Math.atan2(POND.x - 11.4, POND.z + 9.9));
    occupy(11.4, -9.9, 1.1);
    P.roundTree(ctx, 17.6, -9.6, 1.0, 'blossom');
    P.roundTree(ctx, 16.6, -2.6, 0.85, 'blossom');
    P.roundTree(ctx, 12.6, -12.6, 0.9, 'fruit');
    for (const [x, z] of [[17.6, -9.6], [16.6, -2.6], [12.6, -12.6]]) occupy(x, z, 1.6);
    for (let i = 0; i < 22; i++) {
      const a = ctx.rng.range(0, Math.PI * 2);
      const d = POND.radius + ctx.rng.range(1.0, 2.6);
      const x = POND.x + Math.cos(a) * d;
      const z = POND.z + Math.sin(a) * d;
      if (pathDistance(x, z).dist > 0.3) P.flower(ctx, x, z);
    }

    // Meadow (south-west): well, fenced vegetable patch, crates
    P.well(ctx, -13.4, 13.2);
    occupy(-13.4, 13.2, 1.3);
    const fx0 = -8.6, fz0 = 12.0, fx1 = -3.8, fz1 = 16.2;
    P.fenceRun(ctx, fx0, fz0, fx1, fz0);
    P.fenceRun(ctx, fx1, fz0, fx1, fz1);
    P.fenceRun(ctx, fx1, fz1, fx0, fz1);
    P.fenceRun(ctx, fx0, fz1, fx0, fz0 + 1.4);
    P.veggiePatch(ctx, fx0 + 0.2, fz0 + 0.3, fx1 - 0.2, fz1 - 0.3);
    occupy((fx0 + fx1) / 2, (fz0 + fz1) / 2, 3.4);
    P.crate(ctx, -10.0, 15.6, 0.7, 0.3);
    P.crate(ctx, -10.6, 16.3, 0.55, 0.9);
    P.barrel(ctx, -9.6, 16.6);
    occupy(-10.2, 16.1, 1.4);

    // Beach + pier (south-east, bottom of the screen)
    const pier = pierSpot();
    const { x: px, z: pz, rot: pierRot } = pier;
    P.pier(ctx, px, pz, pierRot);
    this.pierRect = { x: px, z: pz, rot: pierRot, len: 5.4, halfW: 1.0 };
    occupy(px, pz, 2.0);
    P.barrel(ctx, px - 2.0, pz + 0.6);
    P.crate(ctx, px + 0.6, pz - 2.0, 0.65, 0.5);
    P.palmTree(ctx, px - 3.4, pz - 1.0, 1.0, 0.8);
    P.palmTree(ctx, px - 0.6, pz - 3.6, 0.9, 0.7);
    for (const [x, z] of [[px - 3.4, pz - 1.0], [px - 0.6, pz - 3.6], [px - 2.0, pz + 0.6], [px + 0.6, pz - 2.0]]) occupy(x, z, 1.4);
    // A little beach hangout: benches and a lifeguard-style lookout.
    P.bench(ctx, px - 7.5, pz - 2.5, pierRot + Math.PI);
    P.bench(ctx, px - 2.5, pz - 7.5, pierRot + Math.PI);
    occupy(px - 7.5, pz - 2.5, 1.2);
    occupy(px - 2.5, pz - 7.5, 1.2);

    // Bushes lining the museum and lab
    for (const [x, z] of [[-9.6, -4.6], [-9.6, 3.6], [-9.8, 5.0], [-9.7, -6.0], [-4.4, -12.6], [5.6, -12.8], [6.0, -17.4]]) {
      P.bush(ctx, x, z, 0.9, true, ctx.rng.next() > 0.6);
      occupy(x, z, 0.9);
    }
    // Observatory: a ring of pines behind it and mushrooms in the shade
    for (const [x, z, s] of [[-22.5, -12.5, 1.1], [-21.0, -20.6, 1.25], [-13.0, -23.2, 1.15], [-18.3, -23.0, 1.0], [-23.6, -16.8, 1.0]]) {
      P.pineTree(ctx, x, z, s);
      occupy(x, z, 1.8);
    }
    for (const [x, z] of [[-9.7, -13.0], [-8.9, -12.4], [-12.6, -8.8]]) P.mushroom(ctx, x, z, 1.2);
  }

  /** Lamp posts and direction signs along the long roads. */
  private buildRoadside(ctx: WorldContext): void {
    const longRoads = new Set(['to-airfield', 'to-woods', 'to-sunrise-lake', 'to-lily-lake', 'to-sequoias', 'to-beach']);
    for (const { def, pts } of sampledPaths()) {
      if (!longRoads.has(def.id)) continue;
      let travelled = 0;
      let side = 1;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const len = Math.hypot(b.x - a.x, b.z - a.z);
        travelled += len;
        if (travelled < 22 || Math.hypot(b.x, b.z) < 26) continue;
        travelled = 0;
        side = -side;
        const nx = (-(b.z - a.z) / len) * side;
        const nz = ((b.x - a.x) / len) * side;
        const off = def.width / 2 + 0.7;
        const x = b.x + nx * off;
        const z = b.z + nz * off;
        if (coastDistance(x, z) > -2 || lakeDistance(x, z).dist < 1 || !this.occupied.free(x, z, 0.5)) continue;
        P.lampPost(ctx, x, z);
        this.occupied.add(x, z, 0.6);
      }
    }

    // Direction signs at the junctions where the long roads leave the village.
    const signs: Array<{ x: number; z: number; rot: number; text: string }> = [
      { x: 10.6, z: -3.6, rot: -0.35, text: 'JET AIRFIELD ▲' },
      { x: -13.2, z: 9.6, rot: 0.9, text: '◀ WILLOW LAKE' },
      { x: -7.4, z: 11.2, rot: 0.2, text: 'LILY LAKE ▼' },
      { x: 30.4, z: 24.6, rot: -0.7, text: 'SUNRISE LAKE ▲' },
      { x: 32.6, z: 29.8, rot: -0.7, text: 'BEACH & PIER ▶' },
      { x: -20, z: 53.6, rot: 0.0, text: '◀ SEQUOIA GROVE' },
    ];
    for (const s of signs) {
      if (!this.occupied.free(s.x, s.z, 0.5)) continue;
      const a = new Assembler(ctx, s.x, s.z, s.rot);
      a.box(P.PALETTE.woodDark, 0, 0, 0, 0.16, 2.1, 0.16);
      a.box(P.PALETTE.woodDark, 0, 1.38, 0.02, 2.5, 0.7, 0.1);
      a.sign(s.text, 0, 1.73, 0.08, 2.36, 0.56, '#f1d9a8', '#5a3e2b');
      a.sign(s.text, 0, 1.73, -0.04, 2.36, 0.56, '#f1d9a8', '#5a3e2b', Math.PI);
      a.colliderCircle(0, 0, 0.25);
      this.occupied.add(s.x, s.z, 0.8);
    }
  }

  /**
   * Seeded scatter for trees, rocks, flowers and grass. Density comes from
   * regions: a ring of woods around the village, forests, groves (noise),
   * the coast; open fields in between.
   */
  private scatterNature(ctx: WorldContext): void {
    const rng = ctx.rng;
    const free = (x: number, z: number, r: number) => !isReserved(x, z, r) && this.occupied.free(x, z, r);
    const forestAt = (x: number, z: number) => FORESTS.find((f) => Math.hypot(x - f.x, z - f.z) < f.r * (0.85 + 0.3 * fbm(x * 0.05, z * 0.05, 2, 5)));
    const addTree = (id: string, x: number, z: number, s: number, kind: MapDot['kind'], collider: number) => {
      this.scatter.add(id, x, z, rng.range(0, Math.PI * 2), s, rng.range(0.92, 1.06));
      ctx.collision.addCircle(x, z, collider * s);
      this.occupied.add(x, z, 1.1 * s);
      this.mapDots.push({ x, z, r: 1.3 * s, kind });
    };

    // --- Hero trees (modelled, loaded later): forests first, then a few landmarks in the fields.
    const heroPick = (forestId: string | undefined, x: number, z: number) => {
      const kinds = HERO_TREE_KINDS;
      const pool =
        forestId === 'sequoia-grove' ? kinds.filter((k) => k.role === 'giant' || k.role === 'conifer')
        : forestId === 'blossom-orchard' ? kinds.filter((k) => k.role === 'blossom')
        : forestId === 'pine-ridge' ? kinds.filter((k) => k.role === 'conifer')
        : forestId === 'whispering-woods' ? kinds.filter((k) => k.role !== 'blossom' && k.role !== 'giant')
        : kinds.filter((k) => k.role === 'broadleaf' || (z < 0 && k.role === 'conifer') || (x > 20 && z > 20 && k.role === 'blossom'));
      return pool[Math.floor(rng.next() * pool.length)];
    };
    const placeHero = (x: number, z: number, forestId?: string) => {
      const kind = heroPick(forestId, x, z);
      if (!kind) return false;
      const h = kind.height * rng.range(0.8, 1.15);
      const r = kind.crown * (h / kind.height);
      if (!free(x, z, r * 0.55)) return false;
      this.heroTreeSpots.push({ kind: kind.file, x, z, rot: rng.range(0, Math.PI * 2), height: h });
      ctx.collision.addCircle(x, z, kind.trunk * (h / kind.height));
      this.occupied.add(x, z, r * 0.55);
      this.mapDots.push({ x, z, r: r * 0.8, kind: kind.role === 'conifer' || kind.role === 'giant' ? 'pine' : kind.role === 'blossom' ? 'blossom' : 'tree' });
      return true;
    };
    for (const f of FORESTS) {
      const n = Math.round((f.r * f.r) / 60);
      for (let i = 0, placed = 0; i < n * 4 && placed < n; i++) {
        const a = rng.range(0, Math.PI * 2);
        const d = Math.sqrt(rng.next()) * f.r;
        if (placeHero(f.x + Math.cos(a) * d, f.z + Math.sin(a) * d, f.id)) placed++;
      }
    }
    for (let i = 0, placed = 0; i < 400 && placed < 40; i++) {
      const a = rng.range(0, Math.PI * 2);
      const d = rng.range(36, MAX_COAST_RADIUS);
      const x = Math.cos(a) * d;
      const z = Math.sin(a) * d;
      if (coastDistance(x, z) > -10 || forestAt(x, z)) continue;
      if (placeHero(x, z)) placed++;
    }

    // --- Procedural trees over the whole island.
    const cell = 2.7;
    const R = MAX_COAST_RADIUS + 2;
    for (let gx = -R; gx <= R; gx += cell) {
      for (let gz = -R; gz <= R; gz += cell) {
        const x = gx + rng.range(-0.9, 0.9);
        const z = gz + rng.range(-0.9, 0.9);
        const coast = coastDistance(x, z);
        if (coast > -2.2) continue;
        const r = Math.hypot(x, z);
        const forest = forestAt(x, z);
        const grove = fbm(x * 0.03 + 40, z * 0.03 - 12, 3, 91);
        let p: number;
        if (r < 21) p = 0;
        else if (r < 34) p = 0.55; // the village's ring of woods
        else if (forest) p = forest.id === 'blossom-orchard' ? 0.25 : 0.5;
        else if (coast > -9) p = 0.4;
        else p = THREE.MathUtils.smoothstep(grove, 0.5, 0.68) * 0.65 + 0.03;
        if (z < -30 && Math.abs(x) < 104) p *= 0.25; // keep the airfield open
        if (rng.next() > p) continue;

        const s = rng.range(0.85, 1.3);
        if (!free(x, z, 1.15 * s)) continue;
        const roll = rng.next();
        const angle = Math.atan2(z, x);
        const sunnyCoast = coast > -9 && angle > -0.3 && angle < 2.2; // south-east beaches
        if (coast > -beachWidth(angle) - 0.5 && (!sunnyCoast || roll > 0.55)) continue; // only palms on the sand
        const northish = z < -10 || (forest && forest.id === 'pine-ridge');
        if (sunnyCoast && roll < 0.55) addTree('palm', x, z, s, 'palm', 0.32);
        else if (forest?.id === 'blossom-orchard') addTree(roll < 0.75 ? 'blossom' : 'fruit', x, z, s, 'blossom', 0.38);
        else if (northish && roll < 0.55) addTree(roll < 0.28 ? 'pine-a' : 'pine-b', x, z, s, 'pine', 0.32);
        else if (forest && roll < 0.45) addTree(roll < 0.22 ? 'pine-a' : 'pine-b', x, z, s, 'pine', 0.32);
        else if (x - z > 30 && roll < 0.2) addTree('blossom', x, z, s, 'blossom', 0.38);
        else if (fbm(x * 0.02, z * 0.02, 2, 7) > 0.6 && roll < 0.5) addTree('autumn', x, z, s, 'tree', 0.38);
        else if (roll < 0.1) addTree('fruit', x, z, s, 'tree', 0.38);
        else addTree(roll < 0.55 ? 'round-a' : 'round-b', x, z, s, 'tree', 0.38);
      }
    }

    // --- Rocks, bushes, flowers, mushrooms, grass.
    const randomSpot = (minR: number, maxR: number) => {
      const a = rng.range(0, Math.PI * 2);
      const d = Math.sqrt(rng.range((minR / R) ** 2, (maxR / R) ** 2)) * R;
      return { x: Math.cos(a) * d, z: Math.sin(a) * d };
    };
    for (let i = 0; i < 520; i++) {
      const { x, z } = randomSpot(6, R);
      const s = rng.range(0.6, 1.4);
      if (!free(x, z, 0.7 * s)) continue;
      this.scatter.add(rng.next() < 0.5 ? 'rock-a' : 'rock-b', x, z, rng.range(0, Math.PI * 2), s, rng.range(0.92, 1.06));
      ctx.collision.addCircle(x, z, 0.55 * s, 0.55 * s);
      this.occupied.add(x, z, 0.7 * s);
      this.mapDots.push({ x, z, r: 0.7 * s, kind: 'rock' });
    }
    for (let i = 0; i < 900; i++) {
      const { x, z } = randomSpot(8, R);
      const s = rng.range(0.7, 1.15);
      if (!free(x, z, 0.75 * s)) continue;
      this.scatter.add(rng.next() < 0.75 ? 'bush-a' : 'bush-b', x, z, rng.range(0, Math.PI * 2), s, rng.range(0.92, 1.06));
      ctx.collision.addCircle(x, z, 0.55 * s);
      this.occupied.add(x, z, 0.75 * s);
      this.mapDots.push({ x, z, r: 0.75 * s, kind: 'bush' });
    }

    // Flower clusters (decorative, walk-through): busiest near the village.
    for (let i = 0; i < 420; i++) {
      const { x: cx, z: cz } = i < 60 ? randomSpot(6, 30) : randomSpot(20, R);
      if (!free(cx, cz, 0.6)) continue;
      const color = rng.pick(P.PALETTE.flowers);
      const n = rng.int(4, 8);
      for (let k = 0; k < n; k++) {
        const x = cx + rng.range(-0.9, 0.9);
        const z = cz + rng.range(-0.9, 0.9);
        if (!isReserved(x, z, 0)) P.flower(ctx, x, z, rng.next() > 0.25 ? color : undefined);
      }
    }

    // Mushrooms in the shade of the woods.
    for (let i = 0; i < 160; i++) {
      const f = i < 40 ? null : rng.pick(FORESTS);
      const { x, z } = f
        ? { x: f.x + rng.range(-f.r, f.r), z: f.z + rng.range(-f.r, f.r) }
        : randomSpot(21, 34);
      if (coastDistance(x, z) > -3 || !free(x, z, 0.3)) continue;
      P.mushroom(ctx, x, z, rng.range(0.7, 1.2));
    }

    // Grass tufts everywhere on grass (denser near the village).
    for (let i = 0; i < 4200; i++) {
      const { x, z } = i < 500 ? randomSpot(5, 32) : randomSpot(10, R);
      if (coastDistance(x, z) > -2.5 || this.surfaceAt(x, z) !== 'grass' || lakeDistance(x, z).dist < 2) continue;
      if (!this.occupied.free(x, z, 0, 0.6)) continue;
      P.grassTuft(ctx, x, z);
    }
  }

  /**
   * Walkable area as a signed distance (positive = outside) with outward
   * normal: the island (minus a beach margin) without the lakes, plus the pier deck.
   */
  private boundary(x: number, z: number): { outside: number; nx: number; nz: number } {
    // Interiors (built away from the island) are walkable inside their footprint; their walls are colliders.
    for (const a of this.walkableAreas) {
      if (x > a.x0 && x < a.x1 && z > a.z0 && z < a.z1) return { outside: -10, nx: 0, nz: 0 };
    }
    const margin = 1.0;
    const len = Math.hypot(x, z) || 1;
    let island = { outside: coastDistance(x, z) + margin, nx: x / len, nz: z / len };

    // Lakes: keep to the shore (pushed back out away from the middle).
    const lake = lakeDistance(x, z);
    if (lake.lake && lake.dist < 3) {
      const out = 0.4 - lake.dist;
      if (out > island.outside) {
        const dx = lake.lake.x - x;
        const dz = lake.lake.z - z;
        const l = Math.hypot(dx, dz) || 1;
        island = { outside: out, nx: dx / l, nz: dz / l };
      }
    }

    const pr = this.pierRect;
    if (!pr) return island;

    // Pier deck in its local space (+Z = out to sea).
    const c = Math.cos(pr.rot);
    const s = Math.sin(pr.rot);
    const dx = x - pr.x;
    const dz = z - pr.z;
    const lx = dx * c - dz * s;
    const lz = dx * s + dz * c;
    const zMin = -1.5;
    const zMax = pr.len - 0.55;
    const cz = (zMin + zMax) / 2;
    const qx = Math.abs(lx) - pr.halfW;
    const qz = Math.abs(lz - cz) - (zMax - zMin) / 2;
    let gx: number;
    let gz: number;
    let sd: number;
    if (qx > 0 || qz > 0) {
      const ox = Math.max(qx, 0);
      const oz = Math.max(qz, 0);
      sd = Math.hypot(ox, oz);
      gx = (ox * Math.sign(lx)) / (sd || 1);
      gz = (oz * Math.sign(lz - cz)) / (sd || 1);
    } else {
      sd = Math.max(qx, qz);
      if (qx > qz) {
        gx = Math.sign(lx) || 1;
        gz = 0;
      } else {
        gx = 0;
        gz = Math.sign(lz - cz) || 1;
      }
    }
    if (sd >= island.outside) return island;
    return { outside: sd, nx: gx * c + gz * s, nz: -gx * s + gz * c };
  }
}
