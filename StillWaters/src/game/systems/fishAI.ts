import * as THREE from 'three';
import { sim, randomWaterPoint, inPlayableArea, addRipple, type Fish } from '../sim';
import { useGame } from '../store';
import { BAITS, LINES } from '../data/equipment';
import { ENVIRONMENTS } from '../data/environments';
import { angleDiff, clamp } from '../math';
import { audio } from '../audio';
import type { Species } from '../types';
import { onFishBite } from './fishing';

const tmp = new THREE.Vector3();
const tmp2 = new THREE.Vector3();

export interface Conditions {
  time: ReturnType<typeof useGame.getState>['time'];
  weather: ReturnType<typeof useGame.getState>['weather'];
  wind: number;
}

/** how active a species is right now (0..~1.3) */
export function activityOf(sp: Species, c: Conditions): number {
  let a = sp.activity[c.time];
  if (c.weather === 'cloudy') a *= 1.12;
  if (c.weather === 'rain') a *= 1.22;
  a *= 1 + c.wind * 0.25 * sp.likesMoving;
  if (c.time === 'afternoon' && c.weather === 'clear') a *= 1 - 0.25 * sp.wariness;
  return a;
}

/** preferred depth range adjusted for light levels */
function depthRange(sp: Species, c: Conditions): [number, number] {
  let shift = 0;
  if (c.time === 'afternoon' && c.weather === 'clear') shift = 1;
  if (c.time === 'night' || c.time === 'sunset') shift = -0.5;
  if (c.weather !== 'clear') shift -= 0.3;
  return [Math.max(0.3, sp.depth[0] + shift), Math.max(0.8, sp.depth[1] + shift)];
}

/** attractiveness of the current bait presentation to a particular fish (0..1+) */
export function attractiveness(f: Fish, c: Conditions): number {
  const g = useGame.getState();
  const sp = f.species;
  const bait = BAITS[g.bait];
  const fs = sim.fishing;
  const moving = fs.lureSpeed > 0.15;
  let a = sp.baits[g.bait];
  if (a <= 0) return 0;

  if (bait.kind === 'lure') {
    a *= moving ? 0.55 + 0.6 * sp.likesMoving : g.bait === 'softplastic' ? 0.45 : 0.15;
  } else {
    a *= moving ? 0.35 + 0.5 * sp.likesMoving : 1 - 0.3 * sp.likesMoving;
  }

  const hookDepth = -fs.hook.y;
  const [d0, d1] = depthRange(sp, c);
  const off = hookDepth < d0 ? d0 - hookDepth : hookDepth > d1 ? hookDepth - d1 : 0;
  a *= Math.max(0.25, Math.exp(-off / 1.6));

  const bedDepth = sim.terrain.depth(fs.hook.x, fs.hook.z);
  const onBottom = bedDepth - hookDepth < 0.35;
  a *= onBottom ? 0.6 + 0.65 * sp.bottom : 1.1 - 0.45 * sp.bottom;

  a *= 1 - LINES[g.line].visibility * sp.wariness * 0.75;
  a *= activityOf(sp, c);
  return clamp(a, 0, 1.4);
}

function conditions(): Conditions {
  const g = useGame.getState();
  return { time: g.time, weather: g.weather, wind: g.wind };
}

function setMode(f: Fish, mode: Fish['mode'], dur = 0) {
  f.mode = mode;
  f.modeTime = 0;
  f.modeDur = dur;
}

function pickWanderTarget(f: Fish, c: Conditions) {
  const sp = f.species;
  const [d0, d1] = depthRange(sp, c);
  const t = sim.terrain;
  let best: { x: number; z: number } | null = null;
  for (let i = 0; i < 24; i++) {
    let p: { x: number; z: number };
    if (sp.structure > 0.5 && Math.random() < sp.structure && sim.layout.structure.length) {
      const s = sim.layout.structure[Math.floor(Math.random() * sim.layout.structure.length)];
      p = { x: s.x + (Math.random() - 0.5) * 8, z: s.z + (Math.random() - 0.5) * 8 };
    } else if (Math.random() < 0.4) {
      // patrol the drop-off along the near shoreline, where the angler stands
      const pl = sim.player;
      const a = pl.yaw + Math.PI + (Math.random() - 0.5) * 2.6;
      const r = 8 + Math.random() * 30;
      p = { x: pl.x + Math.sin(a) * r, z: pl.z + Math.cos(a) * r };
    } else {
      // roam locally rather than across the whole lake
      const r = 6 + Math.random() * 18;
      const a = Math.random() * Math.PI * 2;
      p = { x: f.pos.x + Math.cos(a) * r, z: f.pos.z + Math.sin(a) * r };
      if (Math.random() < 0.15) p = randomWaterPoint();
    }
    if (!inPlayableArea(p.x, p.z)) continue;
    const d = t.depth(p.x, p.z);
    if (d < 0.7) continue;
    best = p;
    if (d >= d0) break;
  }
  if (!best) best = randomWaterPoint();
  const bed = t.depth(best.x, best.z);
  let y: number;
  if (sp.bottom > 0.7) y = -(bed - 0.35);
  else y = -clamp(d0 + Math.random() * (d1 - d0), 0.35, Math.max(0.35, bed - 0.35));
  f.target.set(best.x, y, best.z);
  const act = activityOf(sp, c);
  f.targetSpeed = sp.speed * (0.35 + 0.45 * Math.random()) * (0.6 + 0.4 * Math.min(1, act)) * (0.7 + f.lengthM);
  f.modeDur = 6 + Math.random() * 14;
}

/** steer towards target with limited turn rate */
function steer(f: Fish, tx: number, ty: number, tz: number, turnRate: number, dt: number) {
  const dx = tx - f.pos.x;
  const dz = tz - f.pos.z;
  const dy = ty - f.pos.y;
  const desiredYaw = Math.atan2(dx, dz);
  const dyaw = angleDiff(f.yaw, desiredYaw);
  const maxTurn = turnRate * dt;
  const turn = clamp(dyaw, -maxTurn, maxTurn);
  f.yaw += turn;
  f.roll = clamp(-turn / Math.max(dt, 1e-4) * 0.12, -0.5, 0.5);
  const horiz = Math.hypot(dx, dz);
  const desiredPitch = clamp(Math.atan2(dy, Math.max(horiz, 0.5)), -0.6, 0.6);
  f.pitch += clamp(desiredPitch - f.pitch, -dt * 1.2, dt * 1.2);
}

function integrate(f: Fish, dt: number, keepInWater = true) {
  const flow = ENVIRONMENTS[sim.envId].flow;
  const cp = Math.cos(f.pitch);
  f.pos.x += Math.sin(f.yaw) * cp * f.speed * dt + flow[0] * 0.18 * dt;
  f.pos.z += Math.cos(f.yaw) * cp * f.speed * dt + flow[1] * 0.18 * dt;
  f.pos.y += Math.sin(f.pitch) * f.speed * dt;
  if (keepInWater) constrain(f);
}

function constrain(f: Fish) {
  const bed = sim.terrain.depth(f.pos.x, f.pos.z);
  const minY = -(bed - 0.12 - f.lengthM * 0.15);
  if (f.pos.y < minY) f.pos.y = minY;
  if (f.pos.y > -0.15) f.pos.y = -0.15;
}

/** look ahead for shallows/shore and turn away */
function avoid(f: Fish, dt: number) {
  const look = 1.2 + f.speed * 2.5;
  const ax = f.pos.x + Math.sin(f.yaw) * look;
  const az = f.pos.z + Math.cos(f.yaw) * look;
  const d = sim.terrain.depth(ax, az);
  if (d < 0.6 || -f.pos.y > d - 0.1 || !inPlayableArea(ax, az)) {
    // turn toward the deeper side
    const l = sim.terrain.depth(f.pos.x + Math.sin(f.yaw + 0.8) * look, f.pos.z + Math.cos(f.yaw + 0.8) * look);
    const r = sim.terrain.depth(f.pos.x + Math.sin(f.yaw - 0.8) * look, f.pos.z + Math.cos(f.yaw - 0.8) * look);
    f.yaw += (l > r ? 1 : -1) * 2.2 * dt;
    if (d < 0.35) f.speed *= 0.96;
    return true;
  }
  return false;
}

function hookIsFishable(): boolean {
  const fs = sim.fishing;
  return fs.state === 'LINE_IN_WATER' && fs.hookInWater && fs.hook.y < -0.15 && useGame.getState().panel === null;
}

/** fish sensing radius for the current bait */
function senseRadius(f: Fish): number {
  const g = useGame.getState();
  const bait = BAITS[g.bait];
  const moving = sim.fishing.lureSpeed > 0.15;
  const clarity = ENVIRONMENTS[sim.envId].water.clarity;
  // a stationary bait's scent trail spreads the longer it soaks
  const soak = moving ? 0 : Math.min(1.6, sim.fishing.stateTime / 20) * bait.scent;
  return f.species.senseRadius * (0.7 + bait.scent * (moving ? 0.15 : 0.35) + bait.flash * (moving ? 0.7 : 0.1) + soak * 0.8) * (1.15 - clarity * 0.3);
}

function engagedCount(): number {
  let n = 0;
  for (const f of sim.fish) if (f.mode === 'approach' || f.mode === 'inspect' || f.mode === 'chase' || f.mode === 'bite') n++;
  return n;
}

/** frighten fish near a point (e.g. splash) */
export function scareFish(x: number, z: number, radius: number) {
  for (const f of sim.fish) {
    if (f.mode === 'hooked' || f.mode === 'held' || f.mode === 'landing' || f.mode === 'bite') continue;
    const d = Math.hypot(f.pos.x - x, f.pos.z - z);
    if (d < radius && Math.random() < f.species.wariness + 0.2) {
      startFlee(f, x, z, 2 + Math.random() * 2);
    }
  }
}

export function startFlee(f: Fish, fromX: number, fromZ: number, dur: number) {
  setMode(f, 'flee', dur);
  f.yaw = Math.atan2(f.pos.x - fromX, f.pos.z - fromZ) + (Math.random() - 0.5) * 0.6;
  f.target.set(f.pos.x + Math.sin(f.yaw) * 12, f.pos.y - 0.5, f.pos.z + Math.cos(f.yaw) * 12);
  f.cooldown = Math.max(f.cooldown, 12 + Math.random() * 15);
}

export function releaseFishFromHook(f: Fish, cooldown = 30) {
  startFlee(f, sim.player.x, sim.player.z, 3);
  f.cooldown = cooldown;
  f.visible = true;
}

export function updateFish(dt: number) {
  const c = conditions();
  const fs = sim.fishing;
  const fishable = hookIsFishable();
  const busy = engagedCount();
  const hook = fs.hook;

  for (const f of sim.fish) {
    const sp = f.species;
    f.modeTime += dt;
    if (f.cooldown > 0) f.cooldown -= dt;
    let turnRate = 1.6;

    switch (f.mode) {
      case 'wander': {
        const dist = tmp.copy(f.target).sub(f.pos).length();
        if (dist < 1.5 || f.modeTime > f.modeDur) {
          f.modeTime = 0;
          pickWanderTarget(f, c);
        }
        // carp and other bottom feeders pause to grub
        if (sp.bottom > 0.8 && Math.random() < dt * 0.05) {
          f.targetSpeed = 0.05;
          f.grub = 3;
        }
        if (f.grub > 0) {
          f.grub -= dt;
          f.pitch += (-0.5 - f.pitch) * dt * 2;
        }
        steer(f, f.target.x, f.target.y, f.target.z, turnRate, dt);
        break;
      }
      case 'school': {
        const L = f.leader!;
        if (!L || L.mode === 'hooked' || L.mode === 'held' || L.mode === 'landing') {
          f.leader = null;
          setMode(f, 'wander');
          break;
        }
        const cy = Math.cos(L.yaw);
        const sy = Math.sin(L.yaw);
        const tx = L.pos.x + f.offset.x * cy + f.offset.z * sy;
        const tz = L.pos.z - f.offset.x * sy + f.offset.z * cy;
        const ty = L.pos.y + f.offset.y;
        const d = Math.hypot(tx - f.pos.x, tz - f.pos.z);
        f.targetSpeed = L.speed * (d > 1.5 ? 1.5 : d < 0.4 ? 0.6 : 1);
        if (L.mode === 'flee') f.targetSpeed = L.speed * 1.1;
        steer(f, tx, ty, tz, 2.4, dt);
        break;
      }
      case 'approach': {
        if (!fishable) {
          setMode(f, f.leader ? 'school' : 'wander');
          break;
        }
        tmp2.set(hook.x + Math.sin(f.orbit) * 0.7, hook.y, hook.z + Math.cos(f.orbit) * 0.7);
        const d = tmp2.distanceTo(f.pos);
        f.targetSpeed = sp.speed * 0.7;
        steer(f, tmp2.x, tmp2.y, tmp2.z, 2.2, dt);
        if (fs.lureSpeed > 0.25 && sp.likesMoving > 0.5) setMode(f, 'chase', 6);
        else if (d < 0.6) setMode(f, 'inspect', 2 + Math.random() * 4);
        else if (f.modeTime > 14) setMode(f, 'wander');
        break;
      }
      case 'chase': {
        if (!fishable) {
          setMode(f, 'wander');
          break;
        }
        const d = f.pos.distanceTo(hook);
        f.targetSpeed = sp.speed * (1.8 + f.lengthM);
        steer(f, hook.x, hook.y, hook.z, 3.2, dt);
        if (fs.lureSpeed < 0.1 && d < 2.5) {
          setMode(f, 'inspect', 1.5 + Math.random() * 2);
        } else if (d < 0.45) {
          const a = attractiveness(f, c);
          if (Math.random() < clamp(a * 1.15, 0.12, 0.95)) {
            setMode(f, 'bite', 0);
            onFishBite(f, true);
          } else {
            // followed and turned away at the last moment
            startFlee(f, hook.x, hook.z, 1.5);
            f.cooldown = 15 + Math.random() * 20;
          }
        } else if (f.modeTime > f.modeDur) {
          setMode(f, 'wander');
          f.cooldown = 10;
        }
        break;
      }
      case 'inspect': {
        if (!fishable) {
          setMode(f, 'wander');
          break;
        }
        f.orbit += dt * 0.6;
        const r = 0.35 + 0.2 * Math.sin(f.modeTime * 0.9);
        tmp2.set(hook.x + Math.sin(f.orbit) * r, hook.y + Math.sin(f.modeTime * 1.3) * 0.08, hook.z + Math.cos(f.orbit) * r);
        f.targetSpeed = sp.speed * 0.22;
        steer(f, tmp2.x, tmp2.y, tmp2.z, 2.5, dt);
        // point at the bait while hovering
        const toHook = Math.atan2(hook.x - f.pos.x, hook.z - f.pos.z);
        f.yaw += angleDiff(f.yaw, toHook) * dt * 2;
        // nibble the bait occasionally
        if (f.pos.distanceTo(hook) < 0.55 && Math.random() < dt * 1.4) {
          fs.nibble = Math.max(fs.nibble, 0.4 + Math.random() * 0.6);
        }
        if (fs.lureSpeed > 0.5 && sp.wariness > 0.6 && Math.random() < dt * 2) {
          startFlee(f, hook.x, hook.z, 1.5);
          break;
        }
        if (fs.lureSpeed > 0.25 && sp.likesMoving > 0.5) {
          setMode(f, 'chase', 5);
          break;
        }
        if (f.modeTime > f.modeDur) {
          const a = attractiveness(f, c);
          if (Math.random() < clamp(a * 1.05, 0.1, 0.92)) {
            setMode(f, 'bite', 0);
            onFishBite(f, false);
          } else {
            setMode(f, 'wander');
            f.cooldown = 25 + Math.random() * 30;
            pickWanderTarget(f, c);
          }
        }
        break;
      }
      case 'bite': {
        // hold onto the bait and swim slowly away / down
        f.targetSpeed = sp.speed * 0.35;
        const away = Math.atan2(f.pos.x - sim.player.x, f.pos.z - sim.player.z);
        f.yaw += angleDiff(f.yaw, away + Math.sin(f.modeTime * 2) * 0.5) * dt * 1.5;
        f.pitch = -0.25;
        break;
      }
      case 'flee': {
        f.targetSpeed = sp.speed * (2.2 + f.lengthM);
        turnRate = 3;
        if (f.modeTime > f.modeDur) {
          setMode(f, f.leader ? 'school' : 'wander');
          pickWanderTarget(f, c);
        }
        break;
      }
      case 'released': {
        f.targetSpeed = sp.speed * 1.8;
        f.pitch = -0.35;
        if (f.modeTime > 3) {
          setMode(f, 'wander');
          pickWanderTarget(f, c);
        }
        break;
      }
      case 'jump': {
        f.vy -= 9.8 * dt;
        f.pos.y += f.vy * dt;
        f.pos.x += Math.sin(f.yaw) * f.speed * dt;
        f.pos.z += Math.cos(f.yaw) * f.speed * dt;
        f.pitch = Math.atan2(f.vy, f.speed);
        if (f.pos.y < -0.1 && f.vy < 0) {
          addRipple(f.pos.x, f.pos.z, 1.2);
          audio.splash(0.6 + f.lengthM, panFor(f.pos.x, f.pos.z));
          setMode(f, 'wander');
          f.pitch = -0.4;
        }
        f.swimPhase += dt * 20;
        continue;
      }
      case 'hooked':
      case 'landing':
      case 'held':
        // controlled by the fishing system
        continue;
    }

    // sensing the bait
    if (fishable && f.cooldown <= 0 && (f.mode === 'wander' || f.mode === 'school') && busy < 2) {
      const d = f.pos.distanceTo(hook);
      const R = senseRadius(f);
      if (d < R) {
        const a = attractiveness(f, c);
        if (Math.random() < a * 0.5 * dt * (1.3 - d / R)) {
          setMode(f, 'approach');
          f.orbit = Math.atan2(f.pos.x - hook.x, f.pos.z - hook.z);
          f.leader = null;
        } else if (Math.random() < dt * 0.05) {
          f.cooldown = 4; // not interested for now
        }
      }
    }

    // spontaneous surface jumps (feeding on insects)
    if (f.mode === 'wander' && f.pos.y > -1.2 && sp.jumps > 0.2 && Math.random() < dt * 0.004 * sp.jumps * (c.time === 'sunset' || c.time === 'morning' ? 2 : 1)) {
      setMode(f, 'jump');
      f.vy = 3 + Math.random() * 1.5;
      f.speed = Math.max(f.speed, 1.5);
      addRipple(f.pos.x, f.pos.z, 0.8);
      audio.splash(0.4, panFor(f.pos.x, f.pos.z));
      continue;
    }

    f.speed += (f.targetSpeed - f.speed) * Math.min(1, dt * 1.5);
    avoid(f, dt);
    integrate(f, dt);
    f.swimPhase += dt * (3 + f.speed * 9 / Math.max(0.3, f.lengthM + 0.3));
    f.tailAmp = 0.04 + Math.min(0.12, f.speed * 0.07);
    f.roll *= 1 - Math.min(1, dt * 3);
  }
}

export function panFor(x: number, z: number): number {
  const p = sim.player;
  const dx = x - p.x;
  const dz = z - p.z;
  const rel = angleDiff(p.yaw, Math.atan2(-dx, -dz));
  return clamp(-rel, -1, 1);
}

export { integrate as integrateFish, constrain as constrainFish, setMode as setFishMode };
