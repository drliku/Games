import * as THREE from 'three';
import { loadCharacter } from '../character/CharacterLoader';
import { CONFIG } from '../config';
import { modelUrl } from '../core/assets';
import { Random } from '../core/Random';
import type { InteractionSystem } from '../interaction/InteractionSystem';
import type { CollisionWorld } from '../physics/Collision';
import type { QuestLog } from '../quests/QuestLog';
import { patchMaterial, toonMaterial } from '../render/materials';
import { RANCH } from '../world/Layout';
import type { RanchGrounds, Stall } from '../world/RanchGrounds';
import { Cowboy } from './Cowboy';
import { Horse, type HorseWorld } from './Horse';
import { analyzeQuadruped, createQuadrupedClips, type QuadrupedInfo } from './QuadrupedRig';

const PET_LINES = [
  (n: string) => `${n} nuzzles your hand. It seems to like you!`,
  (n: string) => `${n} gives a happy snort and swishes its tail.`,
  (n: string) => `${n} leans over the door for more pats.`,
  (n: string) => `${n} nods its head, as if to say hello.`,
];

// ---- Side quest: Comet's Great Escape ---------------------------------------

const QUEST = 'runaway-horse';
const QUEST_TITLE = "Comet's Great Escape";
const RUNAWAY = 'Comet';
/** Where Comet ran off to: a meadow west of Sunrise Lake. */
const RUNAWAY_SPOT = { x: 64, z: 14 };
/** Just outside the stable arch, and where a lent horse waits for the player. */
const GATE = { x: RANCH.x0 - 1.2, z: (RANCH.aisleZ0 + RANCH.aisleZ1) / 2 };
const PARKING = { x: RANCH.x0 - 3.4, z: RANCH.aisleZ1 + 1.9, yaw: -Math.PI / 2 };

type Stage = 'new' | 'find' | 'lead' | 'report' | 'done';

export interface RanchHooks {
  /** Show a multi-page conversation; `onEnd` runs when it closes. */
  converse: (speaker: string, lines: string[], onEnd: () => void) => void;
  message: (title: string, text: string) => void;
  /** Climb onto a horse / get off it (the game moves the player). */
  mount: (horse: Horse) => void;
  dismount: () => void;
  riding: () => Horse | null;
}

/**
 * The horse stable: loads the 15 horses (one per stall) and the cowboy in the
 * background, runs their behaviour, the pet / talk interactions and Dusty's
 * side quest (find his runaway horse; borrow it to ride afterwards).
 */
export class Ranch {
  readonly root = new THREE.Group();
  readonly horses: Horse[] = [];
  cowboy: Cowboy | null = null;
  /** The horse the player may ride (lent by Dusty after the quest), or null. */
  lent: Horse | null = null;
  private rng = new Random(CONFIG.world.seed + 7);
  private dynamic: Array<{ x: number; z: number; r: number }> = [];
  private world: HorseWorld;
  private petCount = 0;
  private comet: Horse | null = null;
  private cometStall: Stall | null = null;
  private stuckTimer = 0;
  /** The player's recent footsteps while leading Comet: he walks the same way round obstacles. */
  private trail: THREE.Vector3[] = [];
  private trailTarget = new THREE.Vector3();

  constructor(
    private grounds: RanchGrounds,
    private collision: CollisionWorld,
    private interactions: InteractionSystem,
    private player: THREE.Vector3,
    private hooks: RanchHooks,
    private quests: QuestLog,
  ) {
    this.root.name = 'ranch';
    this.world = {
      bounds: { x0: RANCH.x0, x1: RANCH.x1, z0: RANCH.z0, z1: RANCH.z1 },
      obstacles: [],
      herd: this.horses,
      player,
      rng: () => this.rng.next(),
      collision,
    };
    // Mid-quest progress resumes at "find him" (he ran off again overnight!).
    if (this.stage === 'lead') this.stage = 'find';
    this.refreshQuest();
  }

  private get stage(): Stage {
    return this.quests.stage(QUEST, 'new') as Stage;
  }

  private set stage(s: Stage) {
    this.quests.setStage(QUEST, s);
  }

  /** Loads everything; horses appear in their stalls one by one as they arrive. */
  async load(): Promise<void> {
    const stalls = this.grounds.stalls;
    const loads = CONFIG.assets.horses.slice(0, stalls.length).map((url, i) => () => this.loadHorse(url, stalls[i]));
    loads.push(() => this.loadCowboy());
    // A few at a time keeps the main thread responsive.
    const queue = [...loads];
    const workers = Array.from({ length: 3 }, async () => {
      while (queue.length) {
        const job = queue.shift()!;
        try {
          await job();
        } catch (err) {
          console.warn('[ranch] a model failed to load', err);
        }
      }
    });
    await Promise.all(workers);
    console.info(`[ranch] ${this.horses.length} horses${this.cowboy ? ' + cowboy' : ''} ready`);
  }

  update(dt: number): void {
    for (const h of this.horses) h.update(dt, this.world);
    this.dynamic.length = 0;
    if (this.cowboy) {
      this.cowboy.update(dt, this.player);
      this.dynamic.push({ x: this.cowboy.x, z: this.cowboy.z, r: 0.38 });
      const cb = this.interactions.get('cowboy');
      if (cb) {
        cb.x = this.cowboy.x;
        cb.z = this.cowboy.z;
      }
    }
    const comet = this.comet;
    if (comet) {
      // Out of the stall (and not carrying the player): solid, and reachable for E.
      const outside = comet.x < RANCH.x0 - 0.5 || comet.x > RANCH.x1 + 0.5 || comet.z < RANCH.z0 - 0.5 || comet.z > RANCH.z1 + 0.5;
      if (outside && comet.mode !== 'ridden') {
        comet.bodyCircles(this.dynamic, this.dynamic.length);
      }
      const it = this.interactions.get('comet');
      if (it) {
        it.x = comet.x + Math.sin(comet.yaw) * 0.9;
        it.z = comet.z + Math.cos(comet.yaw) * 0.9;
        it.radius = outside && comet.mode !== 'ridden' && comet.mode !== 'path' ? 1.4 : -99;
        it.verb = this.stage === 'done' ? 'ride' : this.stage === 'lead' ? 'pet' : 'lead';
      }
      this.questTick(dt, comet);
    }
    this.collision.dynamic = this.dynamic;
  }

  /** Restart: whoever is out comes home (or back to the meadow, mid-quest). */
  reset(): void {
    if (this.hooks.riding()) this.hooks.dismount();
    const comet = this.comet;
    if (comet && this.cometStall) {
      if (this.stage === 'lead') this.stage = 'find';
      if (this.stage === 'new' || this.stage === 'find') this.sendToMeadow(comet);
      else comet.place(this.cometStall.x, this.cometStall.z, this.cometStall.yaw);
    }
    this.setLent(null);
    this.refreshQuest();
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
    this.collision.dynamic = [];
    this.root.removeFromParent();
  }

  /** The lent horse, if it's parked within reach (for the ride key). */
  mountableNear(x: number, z: number): Horse | null {
    const h = this.lent;
    if (!h || h.mode === 'ridden' || h.mode === 'path') return null;
    return Math.hypot(h.x - x, h.z - z) < 3.2 ? h : null;
  }

  // ---------------------------------------------------------------------------

  private async loadHorse(url: string, stall: Stall): Promise<void> {
    const loaded = await loadCharacter(modelUrl(url));
    const info = analyzeQuadruped(loaded.model);
    if (!info) {
      console.warn(`[ranch] couldn't work out the skeleton of ${url}; skipped`);
      return;
    }
    const clips = createQuadrupedClips(loaded.model, info);
    this.prepare(loaded.model);
    const scale = 1.18 + (this.rng.next() - 0.5) * 0.08;
    const back = measureBack(loaded.model, info);
    const horse = new Horse(loaded.model, info, clips, scale, stall.x, stall.z, stall.yaw, () => this.rng.next());
    horse.wander = false;
    horse.backHeight = back * scale;
    this.horses.push(horse);
    this.root.add(horse.root);

    if (stall.name === RUNAWAY) this.setupComet(horse, stall);

    this.interactions.add({
      id: `horse-${stall.name}`,
      label: stall.name,
      verb: 'pet',
      x: stall.doorX,
      z: stall.doorZ,
      radius: 0.8,
      onInteract: () => {
        if (horse === this.comet && Math.hypot(horse.x - stall.x, horse.z - stall.z) > 1) {
          this.hooks.message(`${stall.name}'s stall`, `${stall.name}'s stall is empty! The door has been kicked open. Dusty might know where ${stall.name} went.`);
          return;
        }
        horse.pet(this.player);
        this.hooks.message(stall.name, PET_LINES[this.petCount++ % PET_LINES.length](stall.name));
      },
    });
  }

  private async loadCowboy(): Promise<void> {
    const loaded = await loadCharacter(modelUrl(CONFIG.assets.cowboy));
    this.prepare(loaded.model);
    const cowboy = new Cowboy(loaded, this.grounds.patrol);
    this.cowboy = cowboy;
    this.root.add(cowboy.root);
    this.interactions.add({
      id: 'cowboy',
      label: 'Dusty the Cowboy',
      verb: 'talk to',
      x: cowboy.x,
      z: cowboy.z,
      radius: 1.6,
      onInteract: () => {
        cowboy.talking = true;
        const { lines, after } = this.dustyLines(cowboy);
        this.hooks.converse('Dusty the Cowboy', lines, () => {
          cowboy.talking = false;
          after?.();
        });
      },
    });
    this.refreshQuest();
  }

  // ---- Quest ---------------------------------------------------------------

  private setupComet(horse: Horse, stall: Stall): void {
    this.comet = horse;
    this.cometStall = stall;
    this.addSaddle(horse);
    if (this.stage === 'new' || this.stage === 'find') this.sendToMeadow(horse);
    this.interactions.add({
      id: 'comet',
      label: RUNAWAY,
      verb: 'lead',
      x: horse.x,
      z: horse.z,
      radius: -99,
      onInteract: () => this.interactComet(horse),
    });
    this.refreshQuest();
  }

  private sendToMeadow(horse: Horse): void {
    const s = RUNAWAY_SPOT;
    horse.place(s.x, s.z, this.rng.next() * Math.PI * 2);
    horse.wander = true;
    horse.bounds = { x0: s.x - 6, x1: s.x + 6, z0: s.z - 6, z1: s.z + 6 };
  }

  private interactComet(horse: Horse): void {
    if (this.stage === 'done') {
      if (this.lent === horse) this.hooks.mount(horse);
      return;
    }
    if (this.stage === 'lead') {
      horse.pet(this.player);
      this.hooks.message(RUNAWAY, `${RUNAWAY} nuzzles your shoulder. He's ready to go home with you!`);
      return;
    }
    // Found him (with or without talking to Dusty first): he follows you home.
    const firstTime = this.stage === 'new';
    this.stage = 'lead';
    horse.wander = false;
    horse.bounds = null;
    this.trail = [];
    horse.follow(this.trailTarget.set(horse.x, 0, horse.z));
    if (firstTime) this.quests.toast('New quest', QUEST_TITLE);
    this.hooks.message(
      RUNAWAY,
      firstTime
        ? `There's a tag on his halter: "${RUNAWAY}, Discovery Island Ranch". He seems happy to see you, and starts to follow you. Better take him home!`
        : `You found ${RUNAWAY}! He gives a happy whinny and starts to follow you. Lead him back to the ranch.`,
    );
    this.refreshQuest();
  }

  private dustyLines(cowboy: Cowboy): { lines: string[]; after?: () => void } {
    const stage = this.stage;
    if (stage === 'new') {
      return {
        lines: [
          "Howdy, partner! Name's Dusty, and this here's the Discovery Island Ranch. We look after fifteen horses.",
          `But I'm in a real pickle today. ${RUNAWAY}, my fastest horse, kicked open his stall door this morning and bolted!`,
          `Last I saw, he was galloping east, toward Sunrise Lake. Could you find him and bring him home? Walk up to him and press E to lead him back here.`,
        ],
        after: () => {
          cowboy.skipIntro();
          if (this.stage !== 'new') return;
          this.stage = 'find';
          this.quests.toast('New quest', QUEST_TITLE);
          this.refreshQuest();
        },
      };
    }
    if (stage === 'find') {
      return { lines: [`${RUNAWAY} was last seen heading east, toward Sunrise Lake. Look for him grazing in the meadow, then press E to lead him home.`] };
    }
    if (stage === 'lead') {
      return { lines: [`You found ${RUNAWAY}! Bring him on into the stable. He'll trot right into his stall.`] };
    }
    if (stage === 'report') {
      return {
        lines: [
          `${RUNAWAY}! You're home, you rascal! Partner, I can't thank you enough.`,
          `${RUNAWAY}'s taken a real shine to you. Why don't you take him for a ride? I've saddled him up, and he'll wait for you by the gate.`,
          'Press E next to him to climb on, hold Shift to gallop and press R to hop off. Just bring him back to me when you are done!',
        ],
        after: () => {
          this.stage = 'done';
          this.quests.toast('Quest complete!', `Reward: ride ${RUNAWAY}`);
          this.lendComet();
          this.refreshQuest();
        },
      };
    }
    // Done: lending and returning the horse.
    const comet = this.comet;
    if (comet && this.lent === comet) {
      const near = Math.hypot(comet.x - cowboy.x, comet.z - cowboy.z) < 10;
      if (near) {
        return {
          lines: [`Thanks for bringing ${RUNAWAY} back! I'll put him in his stall. Come and borrow him any time.`],
          after: () => this.returnComet(),
        };
      }
      return { lines: [`Having fun out there? Bring ${RUNAWAY} back to me whenever you're done riding.`] };
    }
    return {
      lines: [...cowboy.nextConversation(), `Oh, and ${RUNAWAY}'s saddled up if you'd like another ride. He'll be waiting by the gate!`],
      after: () => this.lendComet(),
    };
  }

  private lendComet(): void {
    const comet = this.comet;
    const stall = this.cometStall;
    if (!comet || !stall || this.lent === comet) return;
    this.setLent(comet);
    comet.walkPath(
      [
        { x: stall.x, z: stall.doorZ },
        { x: stall.x, z: GATE.z },
        GATE,
        PARKING,
      ],
      undefined,
      PARKING.yaw,
    );
  }

  private returnComet(): void {
    const comet = this.comet;
    const stall = this.cometStall;
    if (!comet || !stall) return;
    if (this.hooks.riding() === comet) this.hooks.dismount();
    this.setLent(null);
    this.walkIntoStall(comet, stall);
  }

  private walkIntoStall(horse: Horse, stall: Stall): void {
    horse.wander = false;
    horse.bounds = null;
    horse.walkPath(
      [
        { x: GATE.x - 1, z: GATE.z },
        GATE,
        { x: stall.x, z: GATE.z },
        { x: stall.x, z: stall.doorZ },
        { x: stall.x, z: stall.z },
      ],
      undefined,
      stall.yaw,
    );
  }

  private setLent(horse: Horse | null): void {
    this.lent = horse;
    const saddle = this.comet?.root.getObjectByName('saddle');
    if (saddle) saddle.visible = horse !== null;
  }

  /** Per-frame quest checks: bringing Comet home, keeping him close, markers. */
  private questTick(dt: number, comet: Horse): void {
    if (this.stage === 'lead' && comet.mode === 'follow') {
      this.followTrail(comet);
      const d = Math.hypot(this.player.x - comet.x, this.player.z - comet.z);
      // Stuck (caught on a tree or a fence while the player walks on): hop round it.
      const stuck = d > 28 || (d > 6 && comet.movedSpeed < 0.25);
      this.stuckTimer = stuck ? this.stuckTimer + dt : 0;
      if (this.stuckTimer > (d > 28 ? 3 : 2)) {
        this.stuckTimer = 0;
        const back = Math.atan2(comet.x - this.player.x, comet.z - this.player.z);
        for (const dist of [4, 6, 3]) {
          const x = this.player.x + Math.sin(back) * dist;
          const z = this.player.z + Math.cos(back) * dist;
          if (this.collision.overlaps(x, z, 0.8)) continue;
          comet.place(x, z, back + Math.PI);
          this.trail = [];
          comet.follow(this.trailTarget.set(x, 0, z));
          break;
        }
      }
      // Home: he's by the arch, or the player is and he's close behind.
      const cometAtGate = Math.hypot(comet.x - GATE.x, comet.z - GATE.z);
      const playerAtGate = Math.hypot(this.player.x - GATE.x, this.player.z - GATE.z);
      if ((cometAtGate < 7 || (playerAtGate < 7 && cometAtGate < 16)) && this.cometStall) {
        this.stage = 'report';
        comet.followGap = null;
        this.walkIntoStall(comet, this.cometStall);
        this.hooks.message(RUNAWAY, `${RUNAWAY} spots his stall and trots right in. Home sweet home! Go and tell Dusty.`);
        this.refreshQuest();
      }
    }
    // Keep moving markers on their target.
    const view = this.quests.active;
    if (view?.id === QUEST && this.stage === 'report' && this.cowboy) {
      this.quests.moveMarker({ x: this.cowboy.x, z: this.cowboy.z, radius: 0 });
    }
  }

  /** Point Comet at the oldest footstep he hasn't reached, and tell him how far behind he is. */
  private followTrail(comet: Horse): void {
    const t = this.trail;
    const last = t[t.length - 1];
    if (!last || Math.hypot(last.x - this.player.x, last.z - this.player.z) > 0.6) t.push(new THREE.Vector3(this.player.x, 0, this.player.z));
    while (t.length > 1 && Math.hypot(t[0].x - comet.x, t[0].z - comet.z) < 1.2) t.shift();
    if (t.length > 400) t.splice(0, t.length - 400);
    let gap = Math.hypot(t[0].x - comet.x, t[0].z - comet.z);
    for (let i = 1; i < t.length; i++) gap += Math.hypot(t[i].x - t[i - 1].x, t[i].z - t[i - 1].z);
    gap += Math.hypot(this.player.x - t[t.length - 1].x, this.player.z - t[t.length - 1].z);
    this.trailTarget.copy(t[0]);
    comet.followGap = gap;
  }

  /** What the HUD shows for this quest right now. */
  private refreshQuest(): void {
    const stage = this.stage;
    if (stage === 'new' || stage === 'done') {
      this.quests.show(null);
      return;
    }
    const objective =
      stage === 'find'
        ? `Find ${RUNAWAY}. He was last seen near Sunrise Lake.`
        : stage === 'lead'
          ? `Lead ${RUNAWAY} back to the Horse Ranch. He follows you!`
          : `Tell Dusty that ${RUNAWAY} is home.`;
    const marker =
      stage === 'find'
        ? { x: RUNAWAY_SPOT.x, z: RUNAWAY_SPOT.z, radius: 12 }
        : stage === 'lead'
          ? { x: GATE.x, z: GATE.z, radius: 0 }
          : this.cowboy
            ? { x: this.cowboy.x, z: this.cowboy.z, radius: 0 }
            : { x: GATE.x, z: GATE.z, radius: 0 };
    this.quests.show({ id: QUEST, title: QUEST_TITLE, objective, marker });
  }

  /** A simple saddle and blanket on the horse's back (shown while it's lent out). */
  private addSaddle(horse: Horse): void {
    const s = new THREE.Group();
    s.name = 'saddle';
    const k = 1 / horse.scale;
    const y = horse.backHeight * k;
    const mat = (color: number) => toonMaterial({ color });
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.62 * k * 1.2, 0.05 * k, 0.75 * k), mat(0xf2776b));
    blanket.position.set(0, y + 0.01 * k, horse.seatOffset * k);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42 * k, 0.12 * k, 0.55 * k), mat(0x7a4b2e));
    seat.position.set(0, y + 0.08 * k, horse.seatOffset * k);
    const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * k, 0.05 * k, 0.16 * k, 8), mat(0x5a3820));
    horn.position.set(0, y + 0.2 * k, (horse.seatOffset + 0.22) * k);
    s.add(blanket, seat, horn);
    s.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        patchMaterial(m.material as THREE.Material, { cutout: true });
      }
    });
    s.visible = this.lent === horse;
    horse.root.add(s);
  }

  /** Shadows, frustum culling with a padded bound, and the see-through cutout. */
  private prepare(model: THREE.Object3D): void {
    model.traverse((o) => {
      const mesh = o as THREE.SkinnedMesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      if (mesh.isSkinnedMesh) {
        mesh.computeBoundingSphere();
        if (mesh.boundingSphere) mesh.boundingSphere.radius *= 1.6;
        mesh.frustumCulled = true;
      }
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) patchMaterial(m, { cutout: true });
    });
  }
}

/** Height of the horse's back above the hooves (model units): a ray cast down between the legs. */
function measureBack(model: THREE.Object3D, info: QuadrupedInfo): number {
  model.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(new THREE.Vector3(info.centre.x, info.height * 3, info.centre.z), new THREE.Vector3(0, -1, 0));
  const hits = ray.intersectObject(model, true);
  return hits.length ? hits[0].point.y : info.legLength * 1.45;
}
