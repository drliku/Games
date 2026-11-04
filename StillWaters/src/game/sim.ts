import * as THREE from 'three';
import type { EnvironmentId, FishingState, Quality, Species } from './types';
import { ENVIRONMENTS } from './data/environments';
import { SPECIES_BY_ID, speciesFor, weightFromLength } from './data/species';
import { createLayout, createTerrain, type Layout, type Terrain } from './terrain';
import { mulberry32 } from './math';

export type FishMode =
  | 'wander'
  | 'school'
  | 'approach'
  | 'chase'
  | 'inspect'
  | 'bite'
  | 'hooked'
  | 'flee'
  | 'jump'
  | 'landing'
  | 'held'
  | 'released';

export interface Fish {
  id: number;
  species: Species;
  lengthCm: number;
  lengthM: number;
  weightKg: number;
  pos: THREE.Vector3;
  yaw: number;
  pitch: number;
  speed: number;
  targetSpeed: number;
  target: THREE.Vector3;
  mode: FishMode;
  modeTime: number;
  modeDur: number;
  cooldown: number;
  leader: Fish | null;
  offset: THREE.Vector3;
  swimPhase: number;
  tailAmp: number;
  visible: boolean;
  orbit: number;
  interest: number;
  vy: number;
  /** heading the fish rolls/banks to */
  roll: number;
  /** bobs when grubbing on the bottom */
  grub: number;
}

export interface Ripple {
  x: number;
  z: number;
  t: number;
  strength: number;
}

export interface FightState {
  stamina: number;
  runT: number;
  runDur: number;
  runDir: number;
  intensity: number;
  depth: number;
  breakT: number;
  slackT: number;
  jumpCd: number;
  lastFlash: number;
}

export interface FishingSim {
  state: FishingState;
  stateTime: number;
  charge: number;
  castDist: number;
  castFrom: THREE.Vector3;
  castTo: THREE.Vector3;
  flightDur: number;
  landAnchor: THREE.Vector3;
  hook: THREE.Vector3;
  bobber: THREE.Vector3;
  hookInWater: boolean;
  lureSpeed: number;
  tension: number;
  lineOut: number;
  engaged: Fish | null;
  biteWindow: number;
  nibble: number;
  rodTip: THREE.Vector3;
  reel: number;
  fight: FightState;
  landFrom: THREE.Vector3;
  /** strike/whip animation 0..1 */
  whip: number;
}

export interface InputState {
  down: boolean;
  pressed: boolean;
  released: boolean;
  wheel: number;
  retrieve: boolean;
}

export interface PlayerState {
  x: number;
  z: number;
  ground: number;
  yaw: number;
  pitch: number;
  targetX: number;
  targetZ: number;
  targetGround: number;
  spotYaw: number;
  moving: boolean;
  eye: THREE.Vector3;
  forward: THREE.Vector3;
}

export interface Sim {
  envId: EnvironmentId;
  terrain: Terrain;
  layout: Layout;
  fish: Fish[];
  time: number;
  fishing: FishingSim;
  input: InputState;
  player: PlayerState;
  ripples: Ripple[];
  rippleCursor: number;
  /** focus point for the underwater camera */
  camFocus: THREE.Vector3;
  orbitYaw: number;
  orbitPitch: number;
  /** increments whenever the environment is rebuilt */
  version: number;
}

const MAX_RIPPLES = 12;

function makeFishing(): FishingSim {
  return {
    state: 'IDLE',
    stateTime: 0,
    charge: 0,
    castDist: 0,
    castFrom: new THREE.Vector3(),
    castTo: new THREE.Vector3(),
    flightDur: 1,
    landAnchor: new THREE.Vector3(),
    hook: new THREE.Vector3(),
    bobber: new THREE.Vector3(),
    hookInWater: false,
    lureSpeed: 0,
    tension: 0,
    lineOut: 0,
    engaged: null,
    biteWindow: 1,
    nibble: 0,
    rodTip: new THREE.Vector3(0, 2, 0),
    reel: 0,
    fight: { stamina: 1, runT: 0, runDur: 2, runDir: 0, intensity: 0.5, depth: 1, breakT: 0, slackT: 0, jumpCd: 0, lastFlash: 0 },
    landFrom: new THREE.Vector3(),
    whip: 0,
  };
}

export const sim: Sim = {
  envId: 'mountain',
  terrain: null as unknown as Terrain,
  layout: null as unknown as Layout,
  fish: [],
  time: 0,
  fishing: makeFishing(),
  input: { down: false, pressed: false, released: false, wheel: 0, retrieve: false },
  player: {
    x: 0, z: 0, ground: 0, yaw: 0, pitch: -0.12, targetX: 0, targetZ: 0, targetGround: 0, spotYaw: 0, moving: false,
    eye: new THREE.Vector3(), forward: new THREE.Vector3(0, 0, -1),
  },
  ripples: Array.from({ length: MAX_RIPPLES }, () => ({ x: 0, z: 0, t: -100, strength: 0 })),
  rippleCursor: 0,
  camFocus: new THREE.Vector3(),
  orbitYaw: 0,
  orbitPitch: 0.05,
  version: 0,
};

export const EYE_HEIGHT = 1.65;

export function addRipple(x: number, z: number, strength = 1) {
  const r = sim.ripples[sim.rippleCursor];
  r.x = x;
  r.z = z;
  r.t = sim.time;
  r.strength = strength;
  sim.rippleCursor = (sim.rippleCursor + 1) % MAX_RIPPLES;
}

export function randomLengthCm(sp: Species, rand: () => number) {
  // skewed toward smaller fish, occasional trophies
  const t = Math.pow(rand(), 1.8);
  return sp.lengthCm[0] + (sp.lengthCm[1] - sp.lengthCm[0]) * t;
}

export function loadEnvironment(id: EnvironmentId, quality: Quality, spotIndex = 0) {
  const env = ENVIRONMENTS[id];
  const terrain = createTerrain(env);
  const layout = createLayout(terrain, quality);
  sim.envId = id;
  sim.terrain = terrain;
  sim.layout = layout;
  sim.fishing = makeFishing();
  sim.version++;

  const rand = mulberry32((Date.now() & 0xffff) + 17);
  const fish: Fish[] = [];
  let nextId = 1;
  for (const entry of speciesFor(id, env.species)) {
    const sp = SPECIES_BY_ID[entry.id];
    let leader: Fish | null = null;
    for (let i = 0; i < entry.count; i++) {
      const lengthCm = randomLengthCm(sp, rand);
      const f: Fish = {
        id: nextId++,
        species: sp,
        lengthCm,
        lengthM: lengthCm / 100,
        weightKg: weightFromLength(sp, lengthCm),
        pos: new THREE.Vector3(),
        yaw: rand() * Math.PI * 2,
        pitch: 0,
        speed: sp.speed * 0.5,
        targetSpeed: sp.speed * 0.5,
        target: new THREE.Vector3(),
        mode: 'wander',
        modeTime: 0,
        modeDur: 10,
        cooldown: rand() * 10,
        leader: null,
        offset: new THREE.Vector3((rand() - 0.5) * 2.4, (rand() - 0.5) * 0.6, (rand() - 0.5) * 2.4),
        swimPhase: rand() * 10,
        tailAmp: 0.05,
        visible: true,
        orbit: rand() * Math.PI * 2,
        interest: 0,
        vy: 0,
        roll: 0,
        grub: 0,
      };
      // small groups of 3-5 for schooling species
      if (sp.schooling) {
        if (!leader || i % 4 === 0) {
          leader = f;
        } else {
          f.leader = leader;
          f.mode = 'school';
        }
      }
      fish.push(f);
    }
  }
  sim.fish = fish;
  placeFishRandomly(rand);
  setSpot(spotIndex, true);
}

function placeFishRandomly(rand: () => number) {
  const t = sim.terrain;
  for (const f of sim.fish) {
    if (f.leader) continue;
    for (let i = 0; i < 400; i++) {
      const p = randomWaterPoint(rand);
      const d = t.depth(p.x, p.z);
      if (d > Math.max(1, f.species.depth[0])) {
        f.pos.set(p.x, -Math.min(d - 0.4, (f.species.depth[0] + f.species.depth[1]) / 2), p.z);
        break;
      }
    }
    f.target.copy(f.pos);
  }
  for (const f of sim.fish) {
    if (!f.leader) continue;
    f.pos.copy(f.leader.pos).add(f.offset);
    const d = t.depth(f.pos.x, f.pos.z);
    f.pos.y = Math.max(-Math.max(0.3, d - 0.3), Math.min(-0.3, f.pos.y));
  }
}

/** random point inside the playable water area */
export function randomWaterPoint(rand: () => number = Math.random): { x: number; z: number } {
  const env = ENVIRONMENTS[sim.envId];
  const L = env.lake;
  if (env.id === 'reef') return { x: (rand() - 0.5) * 150, z: -4 - rand() * 75 };
  if (env.id === 'river') return { x: (rand() - 0.5) * 140, z: L.cz + (rand() - 0.5) * L.rz * 1.7 };
  const a = rand() * Math.PI * 2;
  const r = Math.sqrt(rand()) * 0.92;
  return { x: L.cx + Math.cos(a) * L.rx * r, z: L.cz + Math.sin(a) * L.rz * r };
}

export function inPlayableArea(x: number, z: number): boolean {
  if (sim.envId === 'reef') return Math.abs(x) < 85 && z > -90;
  if (sim.envId === 'river') return Math.abs(x) < 80;
  return true;
}

export function setSpot(i: number, instant = false) {
  const spots = sim.terrain.spots;
  const s = spots[((i % spots.length) + spots.length) % spots.length];
  const p = sim.player;
  p.targetX = s.x;
  p.targetZ = s.z;
  p.targetGround = s.ground;
  p.spotYaw = s.yaw;
  if (instant) {
    p.x = s.x;
    p.z = s.z;
    p.ground = s.ground;
    p.yaw = s.yaw;
    p.pitch = -0.14;
    p.moving = false;
  } else {
    p.moving = true;
  }
}

export function setFishingState(s: FishingState) {
  sim.fishing.state = s;
  sim.fishing.stateTime = 0;
}
