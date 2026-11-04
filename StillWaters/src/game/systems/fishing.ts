import * as THREE from 'three';
import { sim, setFishingState, addRipple, EYE_HEIGHT, type Fish, setSpot } from '../sim';
import { useGame } from '../store';
import { RODS, LINES } from '../data/equipment';
import { ENVIRONMENTS } from '../data/environments';
import { angleDiff, clamp, damp, waveHeight } from '../math';
import { audio } from '../audio';
import type { FishingState, CatchRecord } from '../types';
import { scareFish, startFlee, releaseFishFromHook, panFor, setFishMode, constrainFish } from './fishAI';

const v1 = new THREE.Vector3();
const v2 = new THREE.Vector3();
let wheelImpulse = 0;

function go(s: FishingState) {
  setFishingState(s);
  if (useGame.getState().phase !== s) useGame.setState({ phase: s });
}

const toast = (t: string, tone: 'info' | 'good' | 'bad' = 'info') => useGame.getState().toast(t, tone);

export function addWheel(delta: number) {
  wheelImpulse = Math.min(1.2, wheelImpulse + Math.abs(delta) * 0.004);
}

export function resetFishing() {
  const fs = sim.fishing;
  if (fs.engaged) releaseFishFromHook(fs.engaged, 10);
  fs.engaged = null;
  fs.tension = 0;
  fs.charge = 0;
  fs.hookInWater = false;
  go('IDLE');
}

export function changeSpot(dir: number) {
  const fs = sim.fishing;
  if (fs.state !== 'IDLE') {
    toast('Reel in before moving to another spot (press R).');
    return;
  }
  const g = useGame.getState();
  const n = sim.terrain.spots.length;
  const i = (((g.spotIndex + dir) % n) + n) % n;
  useGame.setState({ spotIndex: i });
  setSpot(i);
}

/** called by the AI when a fish takes the bait */
export function onFishBite(f: Fish, strike: boolean) {
  const fs = sim.fishing;
  const g = useGame.getState();
  fs.engaged = f;
  const techMul = g.technique === 'bottom' ? 1.15 : g.technique === 'lure' ? 0.85 : 1;
  fs.biteWindow = f.species.biteWindow * techMul;
  fs.nibble = 1;
  go('BITE');
  audio.plop();
  if (g.technique === 'float') addRipple(fs.bobber.x, fs.bobber.z, 0.5);
  if (strike && Math.random() < 0.35) {
    startFight(f);
    toast('It slammed the lure and hooked itself!', 'good');
  }
}

function startFight(f: Fish) {
  const fs = sim.fishing;
  const p = sim.player;
  fs.engaged = f;
  setFishMode(f, 'hooked');
  const F = fs.fight;
  F.stamina = 1;
  F.runT = 0;
  F.runDur = 0;
  F.breakT = 0;
  F.slackT = 0;
  F.jumpCd = 1.5;
  F.intensity = 0.8;
  F.depth = -f.pos.y;
  fs.lineOut = Math.hypot(f.pos.x - p.x, f.pos.z - p.z) + 0.3;
  fs.tension = 0.35;
  fs.whip = 1;
  go('HOOKED');
  audio.splash(0.5, panFor(f.pos.x, f.pos.z));
  addRipple(f.pos.x, f.pos.z, 1);
  toast('Fish on! Reel in — watch the line tension.', 'good');
}

function lineBroke() {
  const fs = sim.fishing;
  audio.snap();
  toast('Snap! The line broke. Ease off when tension is high.', 'bad');
  if (fs.engaged) releaseFishFromHook(fs.engaged, 40);
  fs.engaged = null;
  fs.tension = 0;
  fs.hookInWater = false;
  go('IDLE');
}

function fishEscaped(msg: string) {
  const fs = sim.fishing;
  toast(msg, 'bad');
  if (fs.engaged) releaseFishFromHook(fs.engaged, 30);
  fs.engaged = null;
  fs.tension = 0;
  go('RETRIEVING');
}

function startRetrieve() {
  const fs = sim.fishing;
  if (fs.engaged && fs.state === 'BITE') startFlee(fs.engaged, fs.hook.x, fs.hook.z, 2);
  fs.engaged = null;
  go('RETRIEVING');
}

/** player chooses to release the caught fish */
export function releaseCaughtFish() {
  const fs = sim.fishing;
  if (fs.state !== 'CAUGHT' || !fs.engaged) return;
  const f = fs.engaged;
  f.visible = true;
  setFishMode(f, 'held');
  // find a nearby water point in front of the player
  const p = sim.player;
  const dx = -Math.sin(p.yaw);
  const dz = -Math.cos(p.yaw);
  let x = p.x;
  let z = p.z;
  for (let i = 0; i < 40; i++) {
    x += dx * 0.4;
    z += dz * 0.4;
    if (sim.terrain.depth(x, z) > 0.6) break;
  }
  fs.landFrom.copy(f.pos);
  fs.castTo.set(x, -0.15, z);
  useGame.setState({ caught: null });
  go('RELEASED');
}

function holdPoint(out: THREE.Vector3, len = 0.5) {
  const p = sim.player;
  // hold big fish further away so a 3 m giant does not fill the whole screen
  const big = Math.max(0, len - 0.6);
  return out.copy(p.eye).addScaledVector(p.forward, 0.9 + big * 0.9).add(v2.set(0, -0.28 - big * 0.25, 0));
}

function castDirection(out: THREE.Vector3) {
  const y = sim.player.yaw;
  return out.set(-Math.sin(y), 0, -Math.cos(y));
}

function doCast() {
  const fs = sim.fishing;
  const g = useGame.getState();
  const rod = RODS[g.rod];
  const p = sim.player;
  const charge = clamp(fs.charge, 0, 1);
  const dist = 4 + Math.pow(charge, 1.1) * (rod.castRange - 4);
  const dir = castDirection(v1);
  // wind pushes the cast sideways a little
  const side = (Math.random() - 0.5) * g.wind * 3;
  let target: THREE.Vector3 | null = null;
  const probe = (d: number) => {
    const x = p.x + dir.x * d - dir.z * side * (d / dist);
    const z = p.z + dir.z * d + dir.x * side * (d / dist);
    return sim.terrain.depth(x, z) > 0.45 ? new THREE.Vector3(x, 0, z) : null;
  };
  // fall short onto the nearest water, or carry over a shallow bank on a weak cast
  for (let d = dist; d >= 3 && !target; d -= 0.5) target = probe(d);
  for (let d = dist; d <= dist + 10 && !target; d += 0.5) target = probe(d);
  fs.charge = 0;
  if (!target) {
    toast('Face the water to cast.');
    go('IDLE');
    return;
  }
  fs.castDist = Math.hypot(target.x - p.x, target.z - p.z);
  fs.castFrom.copy(fs.rodTip);
  fs.castTo.copy(target);
  fs.flightDur = 0.55 + fs.castDist / 26;
  fs.whip = 1;
  fs.hookInWater = false;
  fs.lureSpeed = 0;
  go('CASTING');
  audio.cast();
}

function landBait() {
  const fs = sim.fishing;
  const g = useGame.getState();
  fs.hook.copy(fs.castTo);
  fs.bobber.copy(fs.castTo);
  fs.landAnchor.copy(fs.castTo);
  fs.hookInWater = true;
  const size = g.technique === 'bottom' ? 1.0 : g.technique === 'lure' ? 0.55 : 0.7;
  addRipple(fs.castTo.x, fs.castTo.z, size);
  audio.splash(size * 0.8, panFor(fs.castTo.x, fs.castTo.z));
  scareFish(fs.castTo.x, fs.castTo.z, 2.2 + size);
  go('LINE_IN_WATER');
}

function updateLineInWater(dt: number) {
  const fs = sim.fishing;
  const g = useGame.getState();
  const p = sim.player;
  const t = sim.terrain;
  const flow = ENVIRONMENTS[sim.envId].flow;
  const bed = t.depth(fs.hook.x, fs.hook.z);
  const prevX = fs.hook.x;
  const prevZ = fs.hook.z;

  const towards = (speed: number) => {
    const dx = p.x - fs.hook.x;
    const dz = p.z - fs.hook.z;
    const l = Math.hypot(dx, dz) || 1;
    fs.hook.x += (dx / l) * speed * dt;
    fs.hook.z += (dz / l) * speed * dt;
  };

  if (g.technique === 'float') {
    if (fs.reel > 0) towards(1.1 * fs.reel);
    else if (flow[0] || flow[1]) {
      const drift = Math.hypot(fs.hook.x - fs.landAnchor.x, fs.hook.z - fs.landAnchor.z);
      if (drift < 12 && t.depth(fs.hook.x + flow[0], fs.hook.z + flow[1]) > 0.5) {
        fs.hook.x += flow[0] * 0.5 * dt;
        fs.hook.z += flow[1] * 0.5 * dt;
      }
    }
    const target = -Math.max(0.2, Math.min(g.floatDepth, bed - 0.15));
    fs.hook.y = fs.hook.y > target ? Math.max(target, fs.hook.y - 0.7 * dt) : Math.min(target, fs.hook.y + 0.5 * dt);
    fs.bobber.x = fs.hook.x;
    fs.bobber.z = fs.hook.z;
  } else if (g.technique === 'bottom') {
    if (fs.reel > 0) towards(0.8 * fs.reel);
    const target = -(bed - 0.06);
    fs.hook.y = Math.max(target, fs.hook.y - 1.3 * dt);
    if (fs.hook.y < target) fs.hook.y = target;
  } else {
    const rod = RODS[g.rod];
    if (fs.reel > 0) {
      towards(rod.reelSpeed * 0.6 * fs.reel);
      fs.hook.y += (-0.7 - fs.hook.y) * Math.min(1, dt * 0.8);
    } else {
      const target = -Math.max(0.3, Math.min(bed - 0.3, 3.5));
      fs.hook.y = Math.max(target, fs.hook.y - 0.45 * dt);
    }
    // keep above the bed
    if (fs.hook.y < -(bed - 0.1)) fs.hook.y = -(bed - 0.1);
  }

  const moved = Math.hypot(fs.hook.x - prevX, fs.hook.z - prevZ) / Math.max(dt, 1e-4);
  fs.lureSpeed = damp(fs.lureSpeed, fs.reel > 0 ? moved : 0, 8, dt);
  if (fs.reel > 0) audio.reel(moved, sim.time);

  fs.nibble *= Math.exp(-dt * 7);
  const hd = Math.hypot(fs.hook.x - p.x, fs.hook.z - p.z);
  if (hd < 3.2 || t.depth(fs.hook.x, fs.hook.z) < 0.15) {
    go('RETRIEVING');
  }
}

function updateBite(dt: number) {
  const fs = sim.fishing;
  const f = fs.engaged;
  if (!f) {
    go('LINE_IN_WATER');
    return;
  }
  // fish swims slowly off with the bait
  const cp = Math.cos(f.pitch);
  f.speed = f.species.speed * 0.35;
  f.pos.x += Math.sin(f.yaw) * cp * f.speed * dt;
  f.pos.z += Math.cos(f.yaw) * cp * f.speed * dt;
  f.pos.y += Math.sin(f.pitch) * f.speed * dt;
  constrainFish(f);
  f.swimPhase += dt * 9;
  mouth(f, fs.hook);
  fs.nibble = 1;

  if (sim.input.pressed) {
    const g = useGame.getState();
    const rod = RODS[g.rod];
    const reaction = fs.stateTime / fs.biteWindow;
    const chance = rod.hookSet * (1 - 0.35 * reaction);
    fs.whip = 1;
    if (Math.random() < chance) {
      startFight(f);
    } else {
      startFlee(f, fs.hook.x, fs.hook.z, 2.5);
      fs.engaged = null;
      toast('Missed! The hook didn’t set.', 'bad');
      go('LINE_IN_WATER');
    }
    return;
  }
  if (fs.stateTime > fs.biteWindow) {
    setFishMode(f, 'wander');
    f.cooldown = 20 + Math.random() * 20;
    fs.engaged = null;
    toast('Too slow — the fish let go of the bait.');
    go('LINE_IN_WATER');
  }
}

function mouth(f: Fish, out: THREE.Vector3) {
  const cp = Math.cos(f.pitch);
  out.set(
    f.pos.x + Math.sin(f.yaw) * cp * f.lengthM * 0.5,
    f.pos.y + Math.sin(f.pitch) * f.lengthM * 0.5,
    f.pos.z + Math.cos(f.yaw) * cp * f.lengthM * 0.5,
  );
}

function updateFight(dt: number) {
  const fs = sim.fishing;
  const f = fs.engaged;
  if (!f) {
    go('IDLE');
    return;
  }
  const g = useGame.getState();
  const rod = RODS[g.rod];
  const line = LINES[g.line];
  const sp = f.species;
  const p = sim.player;
  const F = fs.fight;
  const reeling = fs.reel > 0.05;

  F.runT += dt;
  F.jumpCd -= dt;
  const awayYaw = Math.atan2(f.pos.x - p.x, f.pos.z - p.z);
  let airborne = f.mode === 'jump';

  if (F.runT > F.runDur && !airborne) {
    F.runT = 0;
    F.runDur = 1.2 + Math.random() * 2.8;
    F.intensity = (0.3 + Math.random() * 0.8) * (0.35 + 0.65 * F.stamina);
    const r = Math.random();
    if (r < 0.6) F.runDir = awayYaw + (Math.random() - 0.5) * 1.6;
    else if (r < 0.85) F.runDir = awayYaw + (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random() * 0.6);
    else F.runDir = awayYaw + Math.PI + (Math.random() - 0.5);
    F.depth = sp.depth[0] + Math.random() * (sp.depth[1] - sp.depth[0]);
    if (reeling && F.intensity > 0.6) fs.tension += 0.12 * F.intensity;
    // acrobatic species leap when hooked
    if (sp.jumps > 0 && F.jumpCd <= 0 && F.intensity > 0.5 && Math.random() < sp.jumps * 0.45 * F.stamina) {
      f.mode = 'jump';
      f.vy = 3.2 + Math.random() * 1.6;
      F.jumpCd = 5;
      airborne = true;
      addRipple(f.pos.x, f.pos.z, 1.2);
      audio.splash(0.8 + f.lengthM, panFor(f.pos.x, f.pos.z));
      if (fs.tension > 0.85 && Math.random() < 0.3) {
        fishEscaped('The fish leapt and threw the hook!');
        return;
      }
    }
  }

  // avoid running aground
  const look = 2;
  if (sim.terrain.depth(f.pos.x + Math.sin(F.runDir) * look, f.pos.z + Math.cos(F.runDir) * look) < 0.5 && fs.lineOut > 4) {
    F.runDir += angleDiff(F.runDir, awayYaw) * dt * 3;
  }

  f.yaw += clamp(angleDiff(f.yaw, F.runDir), -3 * dt, 3 * dt);
  const speedFish = sp.speed * (0.8 + Math.min(f.lengthM, 1.3)) * (0.5 + 1.5 * F.intensity) * (0.35 + 0.65 * F.stamina);
  const vx = Math.sin(f.yaw) * speedFish;
  const vz = Math.cos(f.yaw) * speedFish;
  const D = Math.hypot(f.pos.x - p.x, f.pos.z - p.z) || 1;
  const ax = (f.pos.x - p.x) / D;
  const az = (f.pos.z - p.z) / D;
  const awayFactor = (vx * ax + vz * az) / Math.max(speedFish, 1e-3);

  // fish can pull in bursts of roughly twice their body weight
  // very large fish pull hard but not linearly with weight, and an exhausted giant can be led in
  const wEff = f.weightKg <= 8 ? f.weightKg : 8 + Math.sqrt(f.weightKg - 8) * 2;
  const fishForce = wEff * sp.fight * 2.2 * (0.3 + F.intensity) * (0.1 + 0.9 * F.stamina) + 0.2;
  const forceOnLine = fishForce * clamp(0.25 + 0.75 * awayFactor, 0.05, 1);
  const breakStrength = line.strength * rod.flex;
  const waterDrag = 0.15 * Math.min(f.weightKg, 12);
  let load = reeling ? forceOnLine * 1.1 + rod.reelLoad * 1.6 * fs.reel + waterDrag : forceOnLine * 0.5;
  if (airborne) load *= 0.15;
  let target = load / breakStrength;
  // the reel's drag slips above ~80% of breaking strain; cranking against it still adds tension
  const DRAG = 0.8;
  let slip = 0;
  if (target > DRAG) {
    slip = target - DRAG;
    target = reeling ? DRAG + Math.min(slip, 1) * 0.5 : DRAG;
  }
  // brief grace right after the hook-set so a big fish cannot snap the line instantly
  if (fs.state === 'HOOKED' && fs.stateTime < 1) target = Math.min(target, 0.9);
  fs.tension = damp(fs.tension, target, 6, dt);

  // line in/out
  if (reeling) {
    const gain = rod.reelSpeed * fs.reel * dt * (1 - 0.75 * clamp(forceOnLine / breakStrength, 0, 1));
    fs.lineOut = Math.max(0.5, fs.lineOut - gain);
    audio.reel(gain / dt, sim.time);
  }
  if ((awayFactor > 0 && !reeling) || slip > 0) {
    const out = speedFish * Math.max(0.2, awayFactor) * dt * (0.6 + Math.min(1, slip) * 0.8);
    fs.lineOut += out;
    audio.drag(out / dt, sim.time);
  }
  const spool = line.id === 'heavy' ? 220 : line.id === 'medium' ? 160 : 120;
  if (fs.lineOut > spool) {
    fishEscaped('The fish stripped almost all your line — and broke free.');
    return;
  }

  // move fish
  if (airborne) {
    f.vy -= 9.8 * dt;
    f.pos.y += f.vy * dt;
    f.pos.x += vx * 0.4 * dt;
    f.pos.z += vz * 0.4 * dt;
    f.pitch = Math.atan2(f.vy, 1.5);
    if (f.pos.y < -0.1 && f.vy < 0) {
      f.mode = 'hooked';
      f.pitch = -0.3;
      addRipple(f.pos.x, f.pos.z, 1.3);
      audio.splash(0.9 + f.lengthM, panFor(f.pos.x, f.pos.z));
    }
  } else {
    f.pos.x += vx * dt;
    f.pos.z += vz * dt;
    const ty = -Math.min(F.depth, Math.max(0.3, sim.terrain.depth(f.pos.x, f.pos.z) - 0.2));
    f.pos.y += (ty - f.pos.y) * Math.min(1, dt * 0.9);
    f.pitch = clamp((ty - f.pos.y) * 0.6, -0.5, 0.5);
    constrainFish(f);
  }
  const D2 = Math.hypot(f.pos.x - p.x, f.pos.z - p.z);
  if (D2 > fs.lineOut) {
    const k = fs.lineOut / D2;
    f.pos.x = p.x + (f.pos.x - p.x) * k;
    f.pos.z = p.z + (f.pos.z - p.z) * k;
    if (!airborne) constrainFish(f);
  }
  f.swimPhase += dt * (7 + F.intensity * 16);
  f.tailAmp = 0.1 + 0.1 * F.intensity;
  f.speed = speedFish;
  mouth(f, fs.hook);

  // stamina
  const drain = (0.012 + 0.07 * fs.tension + (reeling ? 0.02 : 0)) / (0.5 + 0.5 * sp.fight) * (1.6 / (1 + Math.min(f.weightKg, 16) * 0.25));
  F.stamina = Math.max(0.02, F.stamina - drain * dt);

  if (fs.tension > 1) {
    F.breakT += dt;
    if (F.breakT > 0.6) {
      lineBroke();
      return;
    }
  } else F.breakT = Math.max(0, F.breakT - dt);

  if (fs.tension < 0.08 && !airborne) {
    F.slackT += dt;
    if (F.slackT > 1.8 && Math.random() < dt * 0.5) {
      fishEscaped('Too much slack — the fish shook free.');
      return;
    }
  } else F.slackT = Math.max(0, F.slackT - dt * 2);

  if (fs.state === 'HOOKED' && fs.stateTime > 0.8) go('REELING');

  if (D2 < 2.6 && !airborne) {
    fs.landFrom.copy(f.pos);
    setFishMode(f, 'landing');
    go('LANDING');
    audio.splash(0.6 + f.lengthM, 0);
    addRipple(f.pos.x, f.pos.z, 1);
  }
}

function updateLanding() {
  const fs = sim.fishing;
  const f = fs.engaged!;
  const p = sim.player;
  const t = clamp(fs.stateTime / 1.4, 0, 1);
  const e = t * t * (3 - 2 * t);
  holdPoint(v1, f.lengthM);
  f.pos.lerpVectors(fs.landFrom, v1, e);
  f.pos.y += Math.sin(Math.PI * t) * 0.5;
  f.yaw = p.yaw + Math.PI / 2;
  f.pitch = 0;
  f.swimPhase += 0.35;
  f.tailAmp = 0.16;
  fs.tension = damp(fs.tension, 0.25, 4, 0.016);
  mouth(f, fs.hook);
  if (t >= 1) {
    setFishMode(f, 'held');
    f.visible = false;
    fs.tension = 0;
    go('CAUGHT');
    audio.chime();
    const g = useGame.getState();
    const rec: CatchRecord = {
      id: f.id, speciesId: f.species.id, lengthCm: f.lengthCm, weightKg: f.weightKg,
      time: Date.now(), environment: sim.envId, bait: g.bait,
    };
    const { isNew, prevBestCm } = g.recordCatch(f.species.id, f.lengthCm, f.weightKg);
    useGame.setState({
      caught: { entityId: f.id, speciesId: f.species.id, lengthCm: f.lengthCm, weightKg: f.weightKg, isNew, prevBestCm },
      log: [rec, ...g.log].slice(0, 100),
    });
  }
}

function updateReleased() {
  const fs = sim.fishing;
  const f = fs.engaged;
  if (!f) {
    go('IDLE');
    return;
  }
  const T = 0.75;
  if (fs.stateTime < T) {
    const t = fs.stateTime / T;
    holdPoint(v1, f.lengthM);
    f.pos.lerpVectors(v1, fs.castTo, t * t);
    f.pos.y += Math.sin(Math.PI * t) * 0.25;
    f.swimPhase += 0.3;
    f.tailAmp = 0.12;
    f.yaw = sim.player.yaw + Math.PI / 2;
  } else if (f.mode === 'held') {
    const p = sim.player;
    f.pos.copy(fs.castTo);
    f.yaw = Math.atan2(-Math.sin(p.yaw), -Math.cos(p.yaw));
    f.speed = 1.2;
    setFishMode(f, 'released');
    f.cooldown = 90;
    addRipple(f.pos.x, f.pos.z, 1.1);
    audio.splash(0.7, 0);
    toast(`The ${f.species.name.toLowerCase()} swims back into the depths.`, 'good');
  }
  if (fs.stateTime > 1.8) {
    fs.engaged = null;
    fs.hookInWater = false;
    go('IDLE');
  }
}

function updateRetrieve(dt: number) {
  const fs = sim.fishing;
  const tip = fs.rodTip;
  v1.copy(tip).sub(fs.hook);
  const d = v1.length();
  if (d < 1) {
    fs.hookInWater = false;
    go('IDLE');
    return;
  }
  const speed = Math.min(d, 14 * dt);
  // drag along the surface until near the bank, then lift
  fs.hook.addScaledVector(v1.normalize(), speed);
  if (fs.hook.y < 0 && d > 4) fs.hook.y = Math.min(0, fs.hook.y + dt * 2);
  fs.bobber.copy(fs.hook);
  audio.reel(4, sim.time);
}

function updatePlayer(dt: number) {
  const p = sim.player;
  if (p.moving) {
    p.x = damp(p.x, p.targetX, 2.5, dt);
    p.z = damp(p.z, p.targetZ, 2.5, dt);
    p.ground = damp(p.ground, p.targetGround, 2.5, dt);
    p.yaw += angleDiff(p.yaw, p.spotYaw) * Math.min(1, dt * 2.5);
    if (Math.hypot(p.x - p.targetX, p.z - p.targetZ) < 0.03) p.moving = false;
  }
  p.eye.set(p.x, p.ground + EYE_HEIGHT, p.z);
  const cp = Math.cos(p.pitch);
  p.forward.set(-Math.sin(p.yaw) * cp, Math.sin(p.pitch), -Math.cos(p.yaw) * cp);
}

/** main fishing update, called once per frame before the fish AI */
export function updateFishing(dt: number) {
  const fs = sim.fishing;
  const input = sim.input;
  const g = useGame.getState();
  fs.stateTime += dt;
  updatePlayer(dt);

  const uiBlocked = g.panel !== null || !g.started;
  wheelImpulse = Math.max(0, wheelImpulse - dt * 2.2);
  fs.reel = uiBlocked ? 0 : Math.max(input.down ? 1 : 0, Math.min(1, wheelImpulse));
  fs.whip = Math.max(0, fs.whip - dt * 3);

  if (input.retrieve) {
    input.retrieve = false;
    if (fs.state === 'LINE_IN_WATER' || fs.state === 'BITE') startRetrieve();
    else if (fs.state === 'CHARGING') {
      fs.charge = 0;
      go('IDLE');
    } else if (fs.state === 'HOOKED' || fs.state === 'REELING') toast('A fish is on! Reel it in — or let the line go slack to lose it.');
  }

  switch (fs.state) {
    case 'IDLE': {
      v1.copy(fs.rodTip).add(v2.set(Math.sin(sim.time * 1.3) * 0.03, -0.45, Math.cos(sim.time * 1.1) * 0.03));
      fs.hook.copy(v1);
      fs.bobber.copy(v1).add(v2.set(0, 0.25, 0));
      fs.tension = damp(fs.tension, 0, 4, dt);
      if (input.pressed && !uiBlocked && !sim.player.moving) {
        fs.charge = 0;
        go('CHARGING');
      }
      break;
    }
    case 'CHARGING': {
      fs.charge = Math.min(1, fs.charge + dt / 1.25);
      v1.copy(fs.rodTip).add(v2.set(0, -0.45, 0));
      fs.hook.copy(v1);
      fs.bobber.copy(v1).add(v2.set(0, 0.25, 0));
      if (!input.down || uiBlocked) doCast();
      break;
    }
    case 'CASTING': {
      const s = clamp(fs.stateTime / fs.flightDur, 0, 1);
      const arc = Math.max(2, fs.castDist * 0.3);
      fs.bobber.lerpVectors(fs.castFrom, fs.castTo, s);
      fs.bobber.y += arc * 4 * s * (1 - s);
      fs.hook.copy(fs.bobber).add(v2.set(0, -0.3 * s, 0));
      if (s >= 1) landBait();
      break;
    }
    case 'LINE_IN_WATER':
      updateLineInWater(dt);
      break;
    case 'BITE':
      updateBite(dt);
      break;
    case 'HOOKED':
    case 'REELING':
      updateFight(dt);
      break;
    case 'LANDING':
      updateLanding();
      break;
    case 'CAUGHT':
      break;
    case 'RELEASED':
      updateReleased();
      break;
    case 'RETRIEVING':
      updateRetrieve(dt);
      break;
  }

  // bobber floats on waves
  if ((fs.state === 'LINE_IN_WATER' || fs.state === 'BITE') && g.technique === 'float') {
    const w = waveHeight(fs.bobber.x, fs.bobber.z, sim.time, g.wind);
    if (fs.state === 'BITE') {
      fs.bobber.x = damp(fs.bobber.x, fs.hook.x, 3, dt);
      fs.bobber.z = damp(fs.bobber.z, fs.hook.z, 3, dt);
      fs.bobber.y = damp(fs.bobber.y, -0.28, 10, dt);
    } else {
      fs.bobber.y = w - fs.nibble * 0.07 + Math.sin(sim.time * 1.7) * 0.004;
    }
  }

  input.pressed = false;
  input.released = false;
}
