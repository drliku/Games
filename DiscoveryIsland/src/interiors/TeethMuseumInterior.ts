import * as THREE from 'three';
import { loadCharacter } from '../character/CharacterLoader';
import { modelUrl } from '../core/assets';
import { Random } from '../core/Random';
import type { InteractionSystem } from '../interaction/InteractionSystem';
import type { CollisionWorld } from '../physics/Collision';
import { patchMaterial, toonMaterial, windToonMaterial } from '../render/materials';
import { Assembler, Geo, type WorldContext } from '../world/Builder';
import { MeshBatch } from '../world/MeshBatch';
import { addPlaque, M, prepareStatic, tileTexture, type Interior, type InteriorHooks } from './common';

/** Built far from the island (and from the dinosaur hall at x 0). */
const O = { x: 400, z: 900 };
const HALL = { w: 44, d: 36, wallH: 10 };

interface ToothDef {
  file: number;
  name: string;
  size: string;
  /** Real size of the tooth's longest side, in metres. */
  metres: number;
}

/** Real-size teeth, smallest to largest (from the video "Comparing Animal Teeth Sizes"). */
const TEETH: ToothDef[] = [
  { file: 3, name: 'Mouse', size: '3–5 mm', metres: 0.004 },
  { file: 7, name: 'Piranha', size: '5–8 mm', metres: 0.0065 },
  { file: 13, name: 'Rat', size: '1–1.5 cm', metres: 0.0125 },
  { file: 15, name: 'Rabbit', size: '1.5–2 cm', metres: 0.0175 },
  { file: 14, name: 'Beaver', size: '2–2.5 cm', metres: 0.0225 },
  { file: 17, name: 'Human', size: '2.5–3 cm', metres: 0.0275 },
  { file: 12, name: 'Gorilla', size: '4–5 cm', metres: 0.045 },
  { file: 11, name: 'Lion', size: '5–5.5 cm', metres: 0.0525 },
  { file: 1, name: 'Tiger', size: '6–7.5 cm', metres: 0.0675 },
  { file: 8, name: 'Great White Shark', size: '6.5–7.5 cm', metres: 0.07 },
  { file: 9, name: 'Orca', size: '7.5–10 cm', metres: 0.0875 },
  { file: 2, name: 'Sabertooth Cat', size: '15–20 cm', metres: 0.175 },
  { file: 18, name: 'Sperm Whale', size: '15–20 cm', metres: 0.175 },
  { file: 6, name: 'T. rex', size: '17 cm', metres: 0.17 },
  { file: 10, name: 'Megalodon', size: '17.8 cm', metres: 0.178 },
  { file: 4, name: 'Livyatan', size: '36 cm', metres: 0.36 },
];

const TUSKS: ToothDef[] = [
  { file: 5, name: 'Woolly Mammoth Tusk', size: 'over 4 m', metres: 4.2 },
  { file: 16, name: 'Mastodon Tusk', size: '5.02 m', metres: 5.02 },
];

const SMALL_FACTS = [
  'Every tooth in this museum is shown at its real-life size, starting with a mouse tooth smaller than a grain of rice.',
  'The tiniest teeth get a magnifying glass so you can see them up close. The number tells you how much bigger they look.',
  'Mice, rats and beavers have front teeth that never stop growing. Beaver teeth are orange because their enamel contains iron, which makes it extra tough.',
  'Your own teeth are covered in enamel, the hardest material in the human body!',
];

const BIG_FACTS = [
  'These are the giants: from a lion and a tiger up to the 36 cm tooth of Livyatan, a prehistoric whale that hunted other whales.',
  'Sharks like the great white and the giant Megalodon replace their teeth all their lives, going through thousands of them.',
  'A T. rex tooth, root included, could be as long as a banana. Its teeth had tiny saw-like edges for slicing meat.',
];

const TUSK_FACTS = [
  'Tusks are teeth too! They are giant front teeth, called incisors, made of ivory.',
  'Woolly mammoth tusks could grow more than 4 metres long, curving round in a spiral.',
  'The longest tusk ever found belonged to an extinct mastodon from Greece: just over 5 metres long!',
];

const C = {
  wall: 0xfbf7f2,
  gum: 0xf3a1b0,
  gumDark: 0xd97e90,
  mint: 0x8fd9c8,
  table: 0x7a5a8c,
  felt: 0x3d6d8a,
};

/**
 * The Teeth Museum: real-size teeth from a mouse to a prehistoric whale on two
 * display tables, and two giant tusks standing at the back of the hall.
 */
export class TeethMuseumInterior implements Interior {
  readonly id = 'teeth-museum';
  readonly title = 'Teeth Museum';
  readonly loadingStatus = 'Polishing the teeth…';
  readonly root = new THREE.Group();
  readonly area = { x0: O.x - HALL.w / 2, x1: O.x + HALL.w / 2, z0: O.z - HALL.d / 2, z1: O.z + HALL.d / 2 };
  readonly spawn = { x: O.x, z: O.z + HALL.d / 2 - 5.0, yaw: Math.PI };
  readonly doorway = { x: O.x, z: O.z + HALL.d / 2 - 0.55 };
  readonly loadingTips = [
    'Tip: stand at a plaque and press E to read about the teeth.',
    'Every tooth here is shown at real-life size, compared with you!',
    'The smallest tooth is a 4 mm mouse tooth; the biggest is a 36 cm whale tooth.',
    'Did you know? A mastodon tusk over 5 metres long is the longest ever found.',
  ];
  readonly progress = { done: 0, total: 0 };

  private loading: Promise<void> | null = null;
  private spinners: THREE.Object3D[] = [];
  private updaters: Array<(t: number, dt: number) => void> = [];
  private toothSpots: Array<{ x: number; z: number; y: number }> = [];
  private tuskSpots: Array<{ x: number; z: number; y: number }> = [];

  constructor(
    private collision: CollisionWorld,
    private interactions: InteractionSystem,
    private hooks: InteriorHooks,
  ) {
    this.root.name = 'teeth-museum-interior';
    this.root.visible = false;
    this.buildShell();
  }

  get loaded(): boolean {
    return this.progress.total > 0 && this.progress.done >= this.progress.total;
  }

  load(): Promise<void> {
    this.loading ??= this.loadExhibits();
    return this.loading;
  }

  update(time: number, dt: number): void {
    if (!this.root.visible) return;
    for (const u of this.updaters) u(time, dt);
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
    this.root.removeFromParent();
  }

  // ---------------------------------------------------------------------------

  private buildShell(): void {
    const rng = new Random(5151);
    const rand = () => rng.next();
    const dynamicRoot = new THREE.Group();
    const batches = {
      solid: new MeshBatch('teeth-props', false, rand),
      structures: new MeshBatch('teeth-shell', false, rand),
      foliage: new MeshBatch('teeth-plants', true, rand),
      glow: new MeshBatch('teeth-glow', false, rand),
    };
    const ctx: WorldContext = {
      ...batches,
      collision: this.collision,
      interactions: this.interactions,
      rng,
      dynamicRoot,
      updaters: this.updaters,
    };
    const hall = new Assembler(ctx, O.x, O.z, 0, ctx.structures);
    const hw = HALL.w / 2;
    const hd = HALL.d / 2;

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(HALL.w, HALL.d),
      toonMaterial({ map: tileTexture(HALL.w / 2, HALL.d / 2, ['#f4f7fb', '#e8eef5', '#eef3f8', '#f8fafc'], '#c9d6e3') }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(O.x, 0.005, O.z);
    floor.receiveShadow = true;
    this.root.add(floor);

    // Walls: white with a pink "gum" band and mint trim; doorway in the south wall.
    const wall = (x: number, z: number, w: number, d: number) => {
      hall.box(C.wall, x, 0, z, w, HALL.wallH, d);
      hall.colliderBox(x, z, w, d);
      hall.cameraBlockBox(x, z, w, d);
    };
    const door = 3.2;
    wall(0, -hd - 0.25, HALL.w + 1, 0.5);
    wall(-hw - 0.25, 0, 0.5, HALL.d + 1);
    wall(hw + 0.25, 0, 0.5, HALL.d + 1);
    const halfW = hw + 0.5 - door / 2;
    const halfX = (hw + 0.5 + door / 2) / 2;
    wall(-halfX, hd + 0.25, halfW, 0.5);
    wall(halfX, hd + 0.25, halfW, 0.5);
    hall.box(C.wall, 0, 4.0, hd + 0.25, door + 0.2, HALL.wallH - 4.0, 0.5);
    for (const [x, z, w, d] of [
      [0, -hd + 0.02, HALL.w, 0.06],
      [-hw + 0.02, 0, 0.06, HALL.d],
      [hw - 0.02, 0, 0.06, HALL.d],
      [-(hw + door / 2) / 2, hd - 0.02, hw - door / 2, 0.06],
      [(hw + door / 2) / 2, hd - 0.02, hw - door / 2, 0.06],
    ] as const) {
      hall.box(C.gum, x, 0, z, w, 1.2, d);
      hall.box(C.gumDark, x, 1.2, z, w, 0.1, d);
      hall.box(C.mint, x, HALL.wallH - 0.5, z, w, 0.5, d);
    }
    for (let x = -hw + 6; x <= hw - 6; x += 6) hall.box(0xdff3ff, x, 6, -hd + 0.05, 3, 2.4, 0.06, 0, ctx.glow);
    hall.box(C.mint, -door / 2 - 0.15, 0, hd, 0.3, 4.0, 0.7);
    hall.box(C.mint, door / 2 + 0.15, 0, hd, 0.3, 4.0, 0.7);
    hall.part(ctx.glow, Geo.box(), 0xe9fbff, 0, 2.0, hd + 0.45, door, 4.0, 0.05);
    hall.cameraBlockBox(0, hd + 0.25, door + 0.4, 0.5);
    hall.colliderBox(0, hd + 0.25, door + 0.4, 0.5);

    hall.sign('TEETH MUSEUM', 0, 8.2, -hd + 0.08, 12, 1.6, '#f3a1b0', '#ffffff');

    // Two display tables: the small teeth at the back, the big ones in front.
    this.buildTable(ctx, TEETH.slice(0, 8), -9, 0, 'SMALL TEETH\nTINY TO HUMAN-SIZE', 'teeth-small', 'about small teeth', 'Small Teeth', SMALL_FACTS);
    this.buildTable(ctx, TEETH.slice(8), 1, 8, 'BIG TEETH\nFROM LIONS TO WHALES', 'teeth-big', 'about big teeth', 'Big Teeth', BIG_FACTS);
    this.buildTusks(ctx);
    this.buildDecor(ctx);

    this.interactions.add({
      id: 'teeth-exit',
      label: 'the Teeth Museum',
      verb: 'leave',
      x: O.x,
      z: O.z + hd - 0.8,
      radius: 1.3,
      onInteract: () => this.hooks.leave(),
    });

    const cut = { cutout: true };
    const shell = batches.structures.build(toonMaterial({ vertexColors: true }));
    const props = batches.solid.build(patchMaterial(toonMaterial({ vertexColors: true }), cut));
    const plants = batches.foliage.build(windToonMaterial({ vertexColors: true }));
    const glow = batches.glow.build(new THREE.MeshBasicMaterial({ vertexColors: true }));
    if (shell) {
      shell.receiveShadow = true;
      this.root.add(shell);
    }
    for (const m of [props, plants]) {
      if (!m) continue;
      m.castShadow = true;
      m.receiveShadow = true;
      this.root.add(m);
    }
    if (glow) this.root.add(glow);
    this.root.add(dynamicRoot);
  }

  /** A display table along X with its teeth in a row, labels facing the visitors (+Z). */
  private buildTable(
    ctx: WorldContext,
    teeth: ToothDef[],
    z: number,
    firstIndex: number,
    plaqueText: string,
    id: string,
    label: string,
    title: string,
    facts: string[],
  ): void {
    const step = 2.6;
    const len = (teeth.length - 1) * step + 3;
    const x0 = -((teeth.length - 1) * step) / 2;
    const top = 0.95;
    const t = new Assembler(ctx, O.x, O.z + z, 0);
    t.box(C.table, 0, 0, 0, len, top - 0.06, 2.6);
    t.box(C.felt, 0, top - 0.06, 0, len + 0.1, 0.06, 2.7);
    t.colliderBox(0, 0, len + 0.1, 2.7);

    const glassMat = new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.2, depthWrite: false });
    const glassGeo = new THREE.SphereGeometry(0.3, 16, 10);
    teeth.forEach((tooth, i) => {
      const x = x0 + i * step;
      this.toothSpots[firstIndex + i] = { x: O.x + x, z: O.z + z - 0.2, y: top };
      const magnify = tooth.metres < 0.05 ? Math.round(0.34 / tooth.metres) : 0;
      const kicker = magnify ? `${tooth.size} · magnifier ×${magnify}` : tooth.size;
      const lab = new Assembler(ctx, O.x + x, O.z + z + 1.36, 0);
      const sign = lab.sign(`${kicker}\n${tooth.name.toUpperCase()}`, 0, 0.55, 0, 1.8, 0.5, '#3d6d8a', '#fff4dc');
      sign.userData.noCut = false;
      if (magnify) {
        const m = new Assembler(ctx, O.x + x, O.z + z - 0.75, 0);
        m.cyl(0xb08d57, 0, top, 0, 0.04, 0.95, 6);
        m.part(ctx.solid, Geo.box(), 0xb08d57, 0, top + 0.95, 0.3, 0.04, 0.04, 0.6);
        m.part(ctx.solid, Geo.torus(16), 0xb08d57, 0, top + 1.25, 0.55, 0.66, 0.66, 0.66);
        const glass = new THREE.Mesh(glassGeo, glassMat);
        glass.position.set(O.x + x, top + 1.25, O.z + z - 0.2);
        glass.renderOrder = 2;
        ctx.dynamicRoot.add(glass);
      }
    });
    addPlaque(ctx, this.interactions, this.hooks, { x: O.x - len / 2 - 2.2, z: O.z + z + 1.2, yaw: 0 }, plaqueText, id, label, title, facts, {
      post: 0x3d6d8a,
      bg: '#3d6d8a',
      fg: '#fff4dc',
    });
  }

  /** The two giant tusks stand upright at the back corners. */
  private buildTusks(ctx: WorldContext): void {
    const spots = [
      { x: -15.5, z: -12 },
      { x: 15.5, z: -12 },
    ];
    spots.forEach((s, i) => {
      const a = new Assembler(ctx, O.x + s.x, O.z + s.z, 0);
      a.cyl(0xd6cfc4, 0, 0, 0, 1.9, 0.35, 20);
      a.cyl(0xc4bcb0, 0, 0.35, 0, 1.95, 0.05, 20);
      a.colliderCircle(0, 0, 2.0);
      this.tuskSpots.push({ x: O.x + s.x, z: O.z + s.z, y: 0.4 });
      const tusk = TUSKS[i];
      const lab = new Assembler(ctx, O.x + s.x, O.z + s.z + 2.3, 0);
      lab.box(0x5d4636, 0, 0, 0, 0.1, 0.5, 0.1);
      const sign = lab.sign(`${tusk.size}\n${tusk.name.toUpperCase()}`, 0, 0.8, 0.06, 1.9, 0.55, '#5d4636', '#fff4dc');
      sign.userData.noCut = false;
    });
    addPlaque(ctx, this.interactions, this.hooks, { x: O.x + 15.5, z: O.z - 6.5, yaw: 0 }, 'TUSKS ARE TEETH\nGIANT TUSKS', 'teeth-tusks', 'about giant tusks', 'Giant Tusks', TUSK_FACTS);
  }

  /** A giant cartoon molar and a toothbrush by the entrance, plus benches and plants. */
  private buildDecor(ctx: WorldContext): void {
    const hd = HALL.d / 2;
    const hw = HALL.w / 2;
    // Molar statue on a pedestal.
    const m = new Assembler(ctx, O.x - 14, O.z + 9, 0.4);
    m.cyl(C.mint, 0, 0, 0, 1.4, 0.5, 16);
    m.part(ctx.solid, Geo.sphere(14, 10), 0xffffff, 0, 2.0, 0, 2.2, 2.0, 2.0, 0, 0, 0, { flat: false });
    for (const [x, z] of [[-0.55, -0.5], [0.55, -0.5], [-0.55, 0.5], [0.55, 0.5]]) {
      m.part(ctx.solid, Geo.sphere(10, 8), 0xffffff, x, 2.85, z, 0.9, 0.7, 0.9, 0, 0, 0, { flat: false });
    }
    for (const x of [-0.5, 0.5]) m.part(ctx.solid, Geo.cone(10), 0xffffff, x, 0.95, 0, 0.7, 1.0, 0.7, Math.PI, 0, 0, { flat: false });
    for (const x of [-0.42, 0.42]) m.part(ctx.solid, Geo.sphere(6, 4), 0x2b2b38, x, 2.25, 1.0, 0.18, 0.24, 0.1);
    m.part(ctx.solid, Geo.torus(12), 0xe0607a, 0, 1.75, 1.0, 0.45, 0.3, 0.3, 0, 0, Math.PI);
    m.colliderCircle(0, 0, 1.5);
    // Giant toothbrush leaning on a stand.
    const b = new Assembler(ctx, O.x + 14, O.z + 9, -0.3);
    b.cyl(C.mint, 0, 0, 0, 1.2, 0.4, 16);
    b.part(ctx.solid, Geo.box(), 0x6fb6e8, 0, 2.4, 0, 0.45, 4.2, 0.3, 0, 0, 0.2);
    b.part(ctx.solid, Geo.box(), 0xffffff, -0.55, 4.25, 0.05, 0.7, 0.9, 0.5, 0, 0, 0.2);
    for (let k = 0; k < 4; k++) b.part(ctx.solid, Geo.box(), k % 2 ? 0x8fd9c8 : 0xffffff, -0.95, 3.95 + k * 0.2, 0.05, 0.4, 0.16, 0.45, 0, 0, 0.2);
    b.colliderCircle(0, 0, 1.3);

    for (const [x, z] of [[-6, 13], [6, 13]]) {
      const s = new Assembler(ctx, O.x + x, O.z + z, 0);
      s.box(0xb98a5e, 0, 0.42, 0, 2.6, 0.1, 0.6);
      for (const sx of [-1.1, 1.1]) s.box(0x5b5f73, sx, 0, 0, 0.1, 0.42, 0.5);
      s.colliderBox(0, 0, 2.7, 0.7, 0, 0.52);
    }
    for (const [x, z] of [[-hw + 1.4, hd - 2], [hw - 1.4, hd - 2], [-hw + 1.4, -hd + 1.4], [hw - 1.4, -hd + 1.4]]) {
      const p = new Assembler(ctx, O.x + x, O.z + z);
      p.cyl(0xc77d5a, 0, 0, 0, 0.55, 0.8, 10);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        p.part(ctx.foliage, Geo.ico(1), 0x6db866, Math.cos(a) * 0.3, 1.25 + k * 0.14, Math.sin(a) * 0.3, 0.95, 0.95, 0.95, 0, a, 0, { swayBase: 0.8, swayHeight: 1.4, swayScale: 0.4 });
      }
      p.colliderCircle(0, 0, 0.6);
    }
  }

  private async loadExhibits(): Promise<void> {
    const jobs: Array<() => Promise<void>> = [];
    TEETH.forEach((tooth, i) => jobs.push(() => this.placeTooth(tooth, this.toothSpots[i], tooth.metres < 0.05)));
    TUSKS.forEach((tusk, i) => jobs.push(() => this.placeTooth(tusk, this.tuskSpots[i], false)));
    this.progress.total = jobs.length;
    const queue = [...jobs];
    await Promise.all(
      Array.from({ length: 4 }, async () => {
        while (queue.length) {
          try {
            await queue.shift()!();
          } catch (err) {
            console.warn('[teeth] an exhibit failed to load', err);
          }
          this.progress.done++;
        }
      }),
    );
    console.info('[teeth] exhibits ready');
  }

  /** Real-size tooth or tusk; tiny teeth also get an enlarged copy inside the magnifier. */
  private async placeTooth(def: ToothDef, spot: { x: number; z: number; y: number }, magnify: boolean): Promise<void> {
    const { model } = await loadCharacter(modelUrl(`assets/museum/tooth${def.file}.glb`));
    prepareStatic(model);
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const longest = Math.max(size.x, size.y, size.z);
    const centre = box.getCenter(new THREE.Vector3());

    const realScale = (def.metres * M) / longest;
    const real = new THREE.Group();
    model.scale.setScalar(realScale);
    model.position.set(-centre.x * realScale, -box.min.y * realScale, -centre.z * realScale);
    real.add(model);
    real.position.set(spot.x, spot.y, spot.z);
    this.root.add(real);

    if (magnify) {
      const bigScale = (0.34 * M) / longest;
      const copy = model.clone();
      copy.scale.setScalar(bigScale);
      copy.position.set(-centre.x * bigScale, -centre.y * bigScale, -centre.z * bigScale);
      const lens = new THREE.Group();
      lens.add(copy);
      lens.position.set(spot.x, spot.y + 1.25, spot.z);
      this.root.add(lens);
      this.spinners.push(lens);
      if (this.spinners.length === 1) this.updaters.push((_t, dt) => this.spinners.forEach((s) => (s.rotation.y += dt * 0.6)));
    }
  }
}
