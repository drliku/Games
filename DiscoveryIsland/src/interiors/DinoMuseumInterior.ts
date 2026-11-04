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

export type { InteriorHooks } from './common';

/** The hall is built far away from the (big) island; this is its centre. */
const O = { x: 0, z: 900 };
/** Big enough for real-size sauropods (the tallest stands about 14 m). */
const HALL = { w: 96, d: 72, wallH: 18 };
interface DinoModel {
  file: number;
  /** Real standing height in metres (as given in the source video). */
  height: number;
  x: number;
  z: number;
  yaw: number;
}

interface Exhibit {
  title: string;
  /** Short size line on the plaque, e.g. "5–6 m tall". */
  sizeLabel: string;
  models: DinoModel[];
  /** Plinth (local hall coordinates). */
  plinth: { x: number; z: number; w: number; d: number; h: number; style: 'stone' | 'diorama' };
  /** Plaque position (stands in front of the plinth) and its facing. */
  plaque: { x: number; z: number; yaw: number };
  facts: string[];
}

const E = Math.PI / 2; // head toward +X
const W = -Math.PI / 2; // head toward −X
const N = Math.PI; // head toward −Z (north)

/**
 * Exhibit plan. Model files are dino1–dino19 from the Dinos folder; species
 * and heights follow The Brain Maze video "Tallest Dinosaurs Size Comparison".
 */
const EXHIBITS: Exhibit[] = [
  {
    title: 'Sauropods',
    sizeLabel: 'up to 15 m tall',
    models: [
      { file: 5, height: 14, x: -12, z: -8, yaw: E - 0.15 }, // Argentinosaurus
      { file: 3, height: 13, x: 11, z: -9, yaw: W + 0.15 }, // Patagotitan
      { file: 1, height: 12, x: 13, z: 4, yaw: W - 0.2 }, // Brachiosaurus
      { file: 2, height: 11, x: -9, z: 4, yaw: E + 0.2 }, // Dreadnoughtus
      { file: 4, height: 7, x: 2, z: 11, yaw: E }, // Apatosaurus
      { file: 6, height: 6, x: -19, z: -13, yaw: E + 0.1 }, // Diplodocus
    ],
    plinth: { x: 0, z: -6, w: 52, d: 30, h: 0.35, style: 'diorama' },
    plaque: { x: 0, z: 10.8, yaw: 0 },
    facts: [
      'This herd shows some of the biggest animals ever to walk on land: Argentinosaurus, Patagotitan, Dreadnoughtus, Brachiosaurus, Apatosaurus and Diplodocus.',
      'Argentinosaurus may have been more than 30 metres long and weighed as much as ten elephants.',
      'Brachiosaurus had front legs longer than its back legs, so it stood tall like a giraffe and could reach treetops more than 12 metres up.',
    ],
  },
  {
    title: 'Spinosaurus',
    sizeLabel: '5–6 m tall',
    models: [{ file: 7, height: 5.5, x: 0, z: 0, yaw: E }],
    plinth: { x: -38, z: -30, w: 12, d: 7, h: 0.5, style: 'stone' },
    plaque: { x: -38, z: -25.6, yaw: 0 },
    facts: [
      'Spinosaurus had a huge sail on its back, held up by very long spines growing from its backbone.',
      'At around 14 metres long, it is one of the longest meat-eating dinosaurs ever found, even longer than T. rex.',
      'It ate lots of fish, and scientists think it spent much of its time in and around rivers.',
    ],
  },
  {
    title: 'Deinocheirus',
    sizeLabel: '4–5 m tall',
    models: [{ file: 8, height: 4.5, x: 0, z: 0, yaw: W }],
    plinth: { x: -23.5, z: -30, w: 11, d: 7, h: 0.5, style: 'stone' },
    plaque: { x: -23.5, z: -25.6, yaw: 0 },
    facts: [
      "Deinocheirus means 'terrible hand': its arms were about 2.4 metres long!",
      'For almost 50 years scientists knew it only from those giant arms. The rest of its skeleton was finally described in 2014.',
      'It had a duck-like bill and a tall hump on its back, and it ate both plants and fish.',
    ],
  },
  {
    title: 'Therizinosaurus',
    sizeLabel: '4–5 m tall',
    models: [{ file: 9, height: 4.5, x: 0, z: 0, yaw: E }],
    plinth: { x: -11, z: -30, w: 8.5, d: 7, h: 0.5, style: 'stone' },
    plaque: { x: -11, z: -25.6, yaw: 0 },
    facts: [
      'Therizinosaurus had the longest claws of any animal we know of, up to about a metre long!',
      'Although it belonged to the meat-eater family, it probably ate plants, using its claws to pull down branches.',
      'With its feathers, long neck and big belly, it looked a bit like a giant, feathery ground sloth.',
    ],
  },
  {
    title: 'Allosaurus',
    sizeLabel: '3–3.5 m tall',
    models: [{ file: 11, height: 3.25, x: 0, z: 0, yaw: W }],
    plinth: { x: 1, z: -30, w: 10, d: 7, h: 0.5, style: 'stone' },
    plaque: { x: 1, z: -25.6, yaw: 0 },
    facts: [
      'Allosaurus was the top predator of the Late Jurassic, about 150 million years ago, long before T. rex appeared.',
      'It had bony crests above its eyes and three-fingered hands with sharp, curved claws.',
      'Grown-ups were around 8 to 9 metres long.',
    ],
  },
  {
    title: 'Parasaurolophus',
    sizeLabel: '3–4 m tall',
    models: [{ file: 12, height: 3.5, x: 0, z: 0, yaw: E }],
    plinth: { x: 13.5, z: -30, w: 9, d: 7, h: 0.5, style: 'stone' },
    plaque: { x: 13.5, z: -25.6, yaw: 0 },
    facts: [
      'Parasaurolophus had a long, hollow crest curving back from its head.',
      'Air blown through the crest may have made deep, trombone-like calls to other members of its herd.',
      'It was a plant-eating duck-billed dinosaur that lived about 75 million years ago.',
    ],
  },
  {
    title: 'Stegosaurus',
    sizeLabel: '3–4 m tall',
    models: [{ file: 13, height: 3.5, x: 0, z: 0, yaw: W }],
    plinth: { x: 25, z: -30, w: 8.5, d: 7, h: 0.5, style: 'stone' },
    plaque: { x: 25, z: -25.6, yaw: 0 },
    facts: [
      "Stegosaurus had two rows of bony plates along its back and four tail spikes, nicknamed the 'thagomizer'.",
      'Its brain was surprisingly small for such a big animal, about the size of a lime.',
      'It lived in the Late Jurassic, around 150 million years ago.',
    ],
  },
  {
    title: 'Triceratops',
    sizeLabel: '2.1–3 m tall',
    models: [{ file: 10, height: 2.55, x: 0, z: 0, yaw: E }],
    plinth: { x: 36, z: -30, w: 7, d: 7, h: 0.5, style: 'stone' },
    plaque: { x: 36, z: -25.6, yaw: 0 },
    facts: [
      "Triceratops means 'three-horned face'.",
      'It lived at the very end of the age of dinosaurs, about 68 to 66 million years ago, alongside Tyrannosaurus rex.',
      'Its big bony frill may have been used for display, to show off to other Triceratops.',
    ],
  },
  {
    title: 'Carnotaurus',
    sizeLabel: '2.5–3 m tall',
    models: [{ file: 15, height: 2.75, x: 0, z: 0, yaw: N }],
    plinth: { x: -42, z: -14, w: 6, d: 9, h: 0.5, style: 'stone' },
    plaque: { x: -37.6, z: -14, yaw: E },
    facts: [
      "Carnotaurus means 'meat-eating bull', named for the two horns above its eyes.",
      "Its arms were even tinier than T. rex's: little stubs that were almost no use at all.",
      'It had long, strong legs and may have been one of the fastest big meat-eaters.',
    ],
  },
  {
    title: 'Ankylosaurus',
    sizeLabel: '1.7–2.2 m tall',
    models: [{ file: 14, height: 1.95, x: 0, z: 0, yaw: 0 }],
    plinth: { x: -42, z: -2, w: 6, d: 8.5, h: 0.5, style: 'stone' },
    plaque: { x: -37.6, z: -2, yaw: E },
    facts: [
      'Ankylosaurus was covered in bony armour plates, like a living tank.',
      'Its tail ended in a heavy bony club that it could swing at attackers.',
      'It lived at the very end of the Cretaceous, about 68 to 66 million years ago.',
    ],
  },
  {
    title: 'Dilophosaurus',
    sizeLabel: '1.8–2.2 m tall',
    models: [{ file: 16, height: 2.0, x: 0, z: 0, yaw: N }],
    plinth: { x: -42, z: 9, w: 6, d: 6.5, h: 0.5, style: 'stone' },
    plaque: { x: -37.6, z: 9, yaw: E },
    facts: [
      "Dilophosaurus means 'two-crested lizard', for the pair of thin crests on its head.",
      'It lived in the Early Jurassic, about 193 million years ago, and grew to around 7 metres long.',
      'In films it spits venom and has a neck frill, but no fossil has ever shown either!',
    ],
  },
  {
    title: 'Protoceratops',
    sizeLabel: '0.7–0.9 m tall',
    models: [{ file: 17, height: 0.8, x: 0, z: 0, yaw: E + 0.4 }],
    plinth: { x: -26, z: 24, w: 3, d: 3, h: 0.6, style: 'stone' },
    plaque: { x: -23.9, z: 24, yaw: E },
    facts: [
      'Protoceratops was a sheep-sized plant-eater with a bony frill and a parrot-like beak.',
      "One famous fossil, the 'Fighting Dinosaurs', shows a Protoceratops and a Velociraptor buried together mid-fight!",
      'It lived in the deserts of Mongolia about 75 million years ago.',
    ],
  },
  {
    title: 'Velociraptor',
    sizeLabel: '0.5–0.7 m tall',
    models: [{ file: 18, height: 0.6, x: 0, z: 0, yaw: E - 0.5 }],
    plinth: { x: -19, z: 24, w: 2.6, d: 2.6, h: 0.7, style: 'stone' },
    plaque: { x: -17, z: 24, yaw: E },
    facts: [
      'The real Velociraptor was only about the size of a turkey, around 2 metres long including its tail. This one is life-size!',
      "We know it had feathers: its arm bone has 'quill knobs', where big feathers were attached.",
      "Each foot had a large curved 'killing claw' that it held up off the ground.",
    ],
  },
  {
    title: 'Compsognathus',
    sizeLabel: '0.3–0.4 m tall',
    models: [{ file: 19, height: 0.35, x: 0, z: 0, yaw: E - 0.4 }],
    plinth: { x: -12.5, z: 24, w: 2.4, d: 2.4, h: 0.7, style: 'stone' },
    plaque: { x: -10.6, z: 24, yaw: E },
    facts: [
      'Compsognathus was about the size of a chicken: around a metre long, and most of that was tail.',
      'It lived about 150 million years ago in what is now Germany and France.',
      'One fossil was found with a small lizard in its stomach, its last meal!',
    ],
  },
];

/**
 * The Dinosaur Museum's exhibit hall, everything at real-world scale. The
 * shell (walls, floor, plinths, plaques) is built immediately; the 19
 * dinosaurs stream in the first time the player enters. (The teeth have their
 * own building now: see TeethMuseumInterior.)
 */
export class DinoMuseumInterior implements Interior {
  readonly id = 'dino-museum';
  readonly title = 'Dinosaur Museum';
  readonly loadingStatus = 'Dusting off the fossils…';
  readonly root = new THREE.Group();
  /** Walkable footprint (world coordinates) for the collision boundary. */
  readonly area = { x0: O.x - HALL.w / 2, x1: O.x + HALL.w / 2, z0: O.z - HALL.d / 2, z1: O.z + HALL.d / 2 };
  /** Where control returns after walking in, facing into the hall. */
  readonly spawn = { x: O.x, z: O.z + HALL.d / 2 - 5.0, yaw: Math.PI };
  /** Standing in the doorway, inside (where entering / leaving walks start and end). */
  readonly doorway = { x: O.x, z: O.z + HALL.d / 2 - 0.55 };
  /** Shown on the loading card while the exhibits arrive. */
  readonly loadingTips = [
    'Tip: stand at a plaque and press E to read about each dinosaur.',
    'Everything in the museum is shown at real-life size, compared with you!',
    'Argentinosaurus stood about as tall as a four-storey building.',
    'Looking for the teeth? They have their own Teeth Museum in the village now.',
    'Did you know? Velociraptor was only about the size of a turkey!',
  ];
  /** Exhibits loaded so far / in total (total is 0 until loading starts). */
  readonly progress = { done: 0, total: 0 };

  private loading: Promise<void> | null = null;
  private updaters: Array<(t: number, dt: number) => void> = [];

  constructor(
    private collision: CollisionWorld,
    private interactions: InteractionSystem,
    private hooks: InteriorHooks,
  ) {
    this.root.name = 'dino-museum-interior';
    this.root.visible = false;
    this.buildShell();
  }

  get loaded(): boolean {
    return this.progress.total > 0 && this.progress.done >= this.progress.total;
  }

  /** Starts (once) loading the exhibits; resolves when all have arrived. */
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
    const rng = new Random(4242);
    const rand = () => rng.next();
    const dynamicRoot = new THREE.Group();
    const batches = {
      solid: new MeshBatch('museum-props', false, rand),
      structures: new MeshBatch('museum-shell', false, rand),
      foliage: new MeshBatch('museum-plants', true, rand),
      glow: new MeshBatch('museum-glow', false, rand),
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
    const CREAM = 0xf4e6c8;
    const TEAL = 0x6fb6a8;
    const TEAL_DARK = 0x4f9488;

    // Floor: polished tiles.
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(HALL.w, HALL.d), toonMaterial({ map: tileTexture(HALL.w / 2, HALL.d / 2) }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(O.x, 0.005, O.z);
    floor.receiveShadow = true;
    this.root.add(floor);

    // Walls with a teal dado band, cornice and pilasters; doorway in the south wall.
    const wall = (x: number, z: number, w: number, d: number) => {
      hall.box(CREAM, x, 0, z, w, HALL.wallH, d);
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
    hall.box(CREAM, 0, 4.0, hd + 0.25, door + 0.2, HALL.wallH - 4.0, 0.5);
    for (const [x, z, w, d] of [
      [0, -hd + 0.02, HALL.w, 0.06],
      [-hw + 0.02, 0, 0.06, HALL.d],
      [hw - 0.02, 0, 0.06, HALL.d],
      [-(hw + door / 2) / 2, hd - 0.02, hw - door / 2, 0.06],
      [(hw + door / 2) / 2, hd - 0.02, hw - door / 2, 0.06],
    ] as const) {
      hall.box(TEAL, x, 0, z, w, 1.1, d);
      hall.box(TEAL_DARK, x, 1.1, z, w, 0.1, d);
      hall.box(TEAL, x, HALL.wallH - 0.6, z, w, 0.6, d);
    }
    for (let x = -hw + 4; x <= hw - 4; x += 8) hall.box(0xfbf3df, x, 0, -hd + 0.2, 0.8, HALL.wallH, 0.4);
    for (let z = -hd + 5; z <= hd - 5; z += 8) {
      hall.box(0xfbf3df, -hw + 0.2, 0, z, 0.4, HALL.wallH, 0.8);
      hall.box(0xfbf3df, hw - 0.2, 0, z, 0.4, HALL.wallH, 0.8);
    }
    for (let x = -hw + 8; x <= hw - 8; x += 8) hall.box(0xbfe6f5, x, 10.5, -hd + 0.05, 4, 4, 0.06, 0, ctx.glow);
    hall.box(0xd9c49a, -door / 2 - 0.15, 0, hd, 0.3, 4.0, 0.7);
    hall.box(0xd9c49a, door / 2 + 0.15, 0, hd, 0.3, 4.0, 0.7);
    hall.part(ctx.glow, Geo.box(), 0xe9fbff, 0, 2.0, hd + 0.45, door, 4.0, 0.05);
    // The camera must not slip out through the doorway, and leaving is done with E.
    hall.cameraBlockBox(0, hd + 0.25, door + 0.4, 0.5);
    hall.colliderBox(0, hd + 0.25, door + 0.4, 0.5);

    hall.sign('DINOSAUR HALL', 0, 15.4, -hd + 0.08, 16, 2.0, '#6fb6a8', '#fffaf0');

    EXHIBITS.forEach((ex, i) => this.buildExhibit(ctx, ex, i));

    // Benches and plants.
    for (const [x, z] of [[-6, 15], [6, 15], [-30, 15], [30, 15]]) {
      const b = new Assembler(ctx, O.x + x, O.z + z, 0);
      b.box(0xb98a5e, 0, 0.42, 0, 2.6, 0.1, 0.6);
      for (const sx of [-1.1, 1.1]) b.box(0x5b5f73, sx, 0, 0, 0.1, 0.42, 0.5);
      b.colliderBox(0, 0, 2.7, 0.7, 0, 0.52);
    }
    for (const [x, z] of [[-hw + 1.4, hd - 3], [-hw + 1.4, -hd + 1.4], [hw - 1.4, -hd + 1.4], [-8, hd - 1.4], [8, hd - 1.4]]) {
      const p = new Assembler(ctx, O.x + x, O.z + z);
      p.cyl(0xc77d5a, 0, 0, 0, 0.55, 0.8, 10);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        p.part(ctx.foliage, Geo.ico(1), 0x6db866, Math.cos(a) * 0.3, 1.25 + k * 0.14, Math.sin(a) * 0.3, 0.95, 0.95, 0.95, 0, a, 0, { swayBase: 0.8, swayHeight: 1.4, swayScale: 0.4 });
      }
      p.colliderCircle(0, 0, 0.6);
    }

    this.interactions.add({
      id: 'museum-exit',
      label: 'the museum',
      verb: 'leave',
      x: O.x,
      z: O.z + hd - 0.8,
      radius: 1.3,
      onInteract: () => this.hooks.leave(),
    });

    // Bake the batches: the shell doesn't cast shadows (no long wall shadows across the hall).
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

  private buildExhibit(ctx: WorldContext, ex: Exhibit, index: number): void {
    const p = ex.plinth;
    const a = new Assembler(ctx, O.x + p.x, O.z + p.z, 0);
    if (p.style === 'diorama') {
      // Grassy island with rocks and ferns, ringed by a rope barrier.
      a.box(0xb8a48c, 0, 0, 0, p.w, p.h, p.d);
      a.box(0x8fca6c, 0, p.h, 0, p.w - 0.4, 0.05, p.d - 0.4);
      const r = ctx.rng;
      for (let k = 0; k < 40; k++) {
        const fx = r.range(-p.w / 2 + 1, p.w / 2 - 1);
        const fz = r.range(-p.d / 2 + 1, p.d / 2 - 1);
        if (k % 3 === 0) a.part(ctx.solid, Geo.dodeca(), 0xa9a6b8, fx, p.h + 0.25, fz, 1.2, 0.8, 1.0, 0, r.range(0, 6), 0);
        else a.part(ctx.foliage, Geo.cone(5), 0x5fa86a, fx, p.h + 0.6, fz, 0.9, 1.2, 0.9, 0, r.range(0, 6), 0, { swayBase: p.h, swayHeight: 1.4, swayScale: 0.5 });
      }
      const m = 0.9;
      const posts: Array<[number, number]> = [];
      const nx = 14;
      const nz = 8;
      for (let i = 0; i <= nx; i++) {
        const x = -p.w / 2 - m + (i / nx) * (p.w + 2 * m);
        posts.push([x, -p.d / 2 - m], [x, p.d / 2 + m]);
      }
      for (let i = 1; i < nz; i++) {
        const z = -p.d / 2 - m + (i / nz) * (p.d + 2 * m);
        posts.push([-p.w / 2 - m, z], [p.w / 2 + m, z]);
      }
      for (const [x, z] of posts) {
        a.cyl(0xd4af37, x, 0, z, 0.06, 0.95, 6);
        a.part(ctx.solid, Geo.sphere(6, 4), 0xd4af37, x, 1.0, z, 0.16, 0.16, 0.16);
      }
      for (const z of [-p.d / 2 - m, p.d / 2 + m]) a.box(0xc0392b, 0, 0.82, z, p.w + 2 * m, 0.07, 0.07);
      for (const x of [-p.w / 2 - m, p.w / 2 + m]) a.box(0xc0392b, x, 0.82, 0, 0.07, 0.07, p.d + 2 * m);
      a.colliderBox(0, 0, p.w + 2 * m + 0.2, p.d + 2 * m + 0.2);
    } else {
      a.box(0xd6cfc4, 0, 0, 0, p.w, p.h, p.d);
      a.box(0xc4bcb0, 0, p.h, 0, p.w + 0.1, 0.06, p.d + 0.1);
      a.colliderBox(0, 0, p.w + 0.1, p.d + 0.1);
    }
    this.plaque(ctx, ex.plaque, `${ex.sizeLabel}\n${ex.title.toUpperCase()}`, `museum-exhibit-${index}`, `about ${ex.title}`, ex.title, ex.facts);
  }

  private plaque(ctx: WorldContext, at: { x: number; z: number; yaw: number }, text: string, id: string, label: string, title: string, facts: string[]): void {
    addPlaque(ctx, this.interactions, this.hooks, { x: O.x + at.x, z: O.z + at.z, yaw: at.yaw }, text, id, label, title, facts);
  }

  private async loadExhibits(): Promise<void> {
    const jobs: Array<() => Promise<void>> = [];
    for (const ex of EXHIBITS) for (const m of ex.models) jobs.push(() => this.placeDino(ex, m));
    this.progress.total = jobs.length;
    const queue = [...jobs];
    await Promise.all(
      Array.from({ length: 4 }, async () => {
        while (queue.length) {
          try {
            await queue.shift()!();
          } catch (err) {
            console.warn('[museum] an exhibit failed to load', err);
          }
          this.progress.done++;
        }
      }),
    );
    console.info('[museum] exhibits ready');
  }

  /** Scales a dinosaur to its real height (relative to the 1.8 m player). */
  private async placeDino(ex: Exhibit, m: DinoModel): Promise<void> {
    const { model } = await loadCharacter(modelUrl(`assets/museum/dino${m.file}.glb`));
    prepareStatic(model);
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const scale = (m.height * M) / size.y;
    const holder = new THREE.Group();
    holder.add(model);
    model.scale.setScalar(scale);
    const centre = box.getCenter(new THREE.Vector3());
    model.position.set(-centre.x * scale, -box.min.y * scale, -centre.z * scale);
    const top = ex.plinth.h + (ex.plinth.style === 'diorama' ? 0.05 : 0.06);
    holder.position.set(O.x + ex.plinth.x + m.x, top, O.z + ex.plinth.z + m.z);
    holder.rotation.y = m.yaw;
    this.root.add(holder);
  }
}
