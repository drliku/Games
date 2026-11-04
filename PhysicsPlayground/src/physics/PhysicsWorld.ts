import Matter from 'matter-js';
import type { JointDef, ObjDef, Scene, SceneSettings, Vec } from '../types';
import { applyTrueInertia, createBody, bodyPlugin } from './bodyFactory';
import { TAU, clamp, dist, distToSegment, rotate, sub, toWorld } from '../utils/math';

const { Engine, Composite, Body, Bodies, Constraint, Query, Events, Detector } = Matter;

export const BASE_DT = 1000 / 60;
/** Matter.js loses energy when sub-stepped, so we use one 1/60 s step and extra constraint iterations. */
const SUBSTEPS = 1;
const TORQUE_K = 3;
/** Maps the 0.001–0.5 stiffness setting to Hooke's constant (force per px). */
const SPRING_K = 0.005;
const OUT_OF_BOUNDS = { minX: -15000, maxX: 15000, minY: -10000, maxY: 5000 };

// ─── Per-pair collision filtering ────────────────────────────────────────────
// Objects joined by hinges/welds (and rope segments with their end objects) should not
// collide with each other. Matter only supports group/category filtering, so we extend
// Detector.canCollide (it is looked up dynamically every step) with an exclusion set.

interface OwnedFilter extends Matter.ICollisionFilter {
  owner?: string;
  excl?: Set<string>;
}

const pairKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

const baseCanCollide = Detector.canCollide;
Detector.canCollide = (fa: OwnedFilter, fb: OwnedFilter) => {
  if (fa.owner && fb.owner && fa.excl && fa.excl === fb.excl) {
    if (fa.owner === fb.owner) return false;
    if (fa.excl.has(pairKey(fa.owner, fb.owner))) return false;
  }
  return baseCanCollide(fa, fb);
};

// ─── Runtime structures ──────────────────────────────────────────────────────

interface ObjRecord {
  def: ObjDef;
  body: Matter.Body;
}

/** Inextensible "max length" connection solved after each step (rope strength and pulleys). */
interface Tether {
  bodyA: Matter.Body | null;
  localA: Vec; // local (unrotated) offset, or world point when bodyA is null
  bodyB: Matter.Body | null;
  localB: Vec;
  via?: Vec;
  maxLen: number;
}

interface Motor {
  bodyA: Matter.Body | null;
  bodyB: Matter.Body;
  rpm: number;
  torque: number;
}

interface JointRuntime {
  def: JointDef;
  constraints: Matter.Constraint[];
  segments: Matter.Body[];
  tether?: Tether;
  motor?: Motor;
  /** Hooke's-law spring applied as forces (Matter constraint stiffness depends on solver iterations). */
  spring?: boolean;
  bodyA: Matter.Body | null;
  bodyB: Matter.Body | null;
  exclusions: string[];
}

export interface Explosion {
  x: number;
  y: number;
  r: number;
  start: number;
  puffs: { dx: number; dy: number; s: number }[];
}

export interface JointGeometry {
  kind: JointDef['kind'];
  a: Vec;
  b: Vec;
  via?: Vec;
  path?: Vec[];
  motorAngle?: number;
}

const GEOMETRY_KEYS: (keyof ObjDef)[] = ['kind', 'w', 'h', 'r', 'sides', 'teeth', 'points', 'closed', 'thickness', 'scale'];
const PHYSICS_KEYS: (keyof ObjDef)[] = ['density', 'friction', 'restitution', 'airFriction', 'isStatic'];

const differs = (a: ObjDef, b: ObjDef, keys: (keyof ObjDef)[]) => keys.some((k) => a[k] !== b[k]);

export class PhysicsWorld {
  readonly engine: Matter.Engine;
  readonly excl = new Set<string>();
  readonly objs = new Map<string, ObjRecord>();
  readonly joints = new Map<string, JointRuntime>();
  readonly destroyed = new Set<string>();

  mode: 'build' | 'play' = 'build';
  simTime = 0;
  explosions: Explosion[] = [];
  trails = new Map<string, Vec[]>();
  netForce = new Map<string, Vec>();
  appliedForce = new Map<string, Vec>();

  private order: string[] = [];
  private prevVel = new Map<string, Vec>();
  private accumulator = 0;
  private tickCount = 0;
  private pendingBlasts: { id: string; at: number }[] = [];
  private grab: { body: Matter.Body; constraint?: Matter.Constraint; offset?: Vec } | null = null;
  private staticBodies: Matter.Body[] = [];
  private timeScale = 1;

  constructor() {
    this.engine = Engine.create({
      positionIterations: 10,
      velocityIterations: 8,
      constraintIterations: 8,
      enableSleeping: false,
    });
    this.engine.gravity.scale = 0.001;
    Events.on(this.engine, 'collisionStart', (e) => this.onCollisionStart(e));
  }

  dispose() {
    Events.off(this.engine, 'collisionStart', undefined as never);
    Composite.clear(this.engine.world, false, true);
    Engine.clear(this.engine);
  }

  // ─── Scene synchronisation ────────────────────────────────────────────────

  /**
   * Brings the Matter world in line with the scene model. Definitions are immutable, so a
   * reference comparison is enough to find what changed. In build mode bodies sit exactly
   * at their definitions; in play mode existing bodies keep their live motion.
   */
  sync(scene: Scene, mode: 'build' | 'play') {
    if (mode !== this.mode) {
      if (mode === 'build') this.resetRuntime();
      else this.beginPlay();
      this.mode = mode;
    }

    const changed = new Set<string>();
    const seen = new Set<string>();
    for (const def of scene.objects) {
      seen.add(def.id);
      if (this.destroyed.has(def.id)) continue;
      const rec = this.objs.get(def.id);
      if (!rec) {
        this.addObject(def);
        changed.add(def.id);
      } else if (rec.def !== def) {
        if (this.updateObject(rec, def)) changed.add(def.id);
      }
    }
    for (const id of [...this.objs.keys()]) {
      if (!seen.has(id)) {
        this.removeObject(id);
        changed.add(id);
      }
    }

    const seenJ = new Set<string>();
    for (const jd of scene.joints) {
      seenJ.add(jd.id);
      const rt = this.joints.get(jd.id);
      const touches = (jd.a && changed.has(jd.a)) || (jd.b && changed.has(jd.b));
      if (!rt || rt.def !== jd || touches) {
        if (rt) this.removeJoint(jd.id);
        this.buildJoint(jd);
      }
    }
    for (const id of [...this.joints.keys()]) if (!seenJ.has(id)) this.removeJoint(id);

    this.refreshInertia();
    this.order = scene.objects.map((o) => o.id);
    this.setGravity(scene.settings);
    this.staticBodies = [...this.objs.values()].filter((r) => r.body.isStatic).map((r) => r.body);
  }

  /** True inertia for free bodies; stabilised inertia for bodies pinned at off-centre points. */
  private refreshInertia() {
    const pinnedOffCentre = new Set<string>();
    for (const rt of this.joints.values()) {
      const d = rt.def;
      if (d.kind === 'pulley') continue;
      if (d.a && (Math.hypot(d.pa.x, d.pa.y) > 2 || d.kind === 'weld')) pinnedOffCentre.add(d.a);
      if (d.b && (Math.hypot(d.pb.x, d.pb.y) > 2 || d.kind === 'weld')) pinnedOffCentre.add(d.b);
    }
    for (const rec of this.objs.values()) {
      if (!rec.body.isStatic) applyTrueInertia(rec.body, pinnedOffCentre.has(rec.def.id));
    }
  }

  setGravity(s: SceneSettings) {
    const a = (s.gravityAngle * Math.PI) / 180;
    this.engine.gravity.x = -Math.sin(a) * s.gravity;
    this.engine.gravity.y = Math.cos(a) * s.gravity;
  }

  /** Throws away all live state so the next sync rebuilds bodies exactly from definitions. */
  private resetRuntime() {
    this.grabEnd();
    for (const id of [...this.joints.keys()]) this.removeJoint(id);
    for (const id of [...this.objs.keys()]) this.removeObject(id);
    this.destroyed.clear();
    this.excl.clear();
    this.explosions = [];
    this.trails.clear();
    this.netForce.clear();
    this.appliedForce.clear();
    this.prevVel.clear();
    this.pendingBlasts = [];
    this.simTime = 0;
    this.accumulator = 0;
  }

  private beginPlay() {
    this.simTime = 0;
    this.accumulator = 0;
    this.prevVel.clear();
    this.trails.clear();
  }

  private addObject(def: ObjDef) {
    const body = createBody(def);
    this.setFilter(body, def.id);
    Composite.add(this.engine.world, body);
    this.objs.set(def.id, { def, body });
  }

  private setFilter(body: Matter.Body, owner: string) {
    const f = body.collisionFilter as OwnedFilter;
    f.owner = owner;
    f.excl = this.excl;
  }

  private removeObject(id: string) {
    const rec = this.objs.get(id);
    if (!rec) return;
    if (this.grab?.body === rec.body) this.grabEnd();
    Composite.remove(this.engine.world, rec.body);
    this.objs.delete(id);
  }

  /** Returns true when the body was rebuilt (so joints attached to it must be rebuilt too). */
  private updateObject(rec: ObjRecord, def: ObjDef): boolean {
    const old = rec.def;
    const body = rec.body;
    const geom = differs(old, def, GEOMETRY_KEYS);
    const phys = differs(old, def, PHYSICS_KEYS);
    const moved = old.x !== def.x || old.y !== def.y || old.angle !== def.angle;

    if (this.mode === 'build') {
      if (geom || phys) {
        this.removeObject(def.id);
        this.addObject(def);
        return true;
      }
      if (moved) {
        Body.setPosition(body, { x: def.x, y: def.y });
        Body.setAngle(body, def.angle);
        rec.def = def;
        return true;
      }
      rec.def = def;
      return false;
    }

    // Play mode: keep live motion where possible.
    if (geom) {
      const pos = moved ? { x: def.x, y: def.y } : { ...body.position };
      const angle = moved ? def.angle : body.angle;
      const vel = Body.getVelocity(body);
      const av = Body.getAngularVelocity(body);
      this.removeObject(def.id);
      this.addObject({ ...def, x: pos.x, y: pos.y, angle });
      const nb = this.objs.get(def.id)!;
      nb.def = def;
      if (!def.isStatic && !moved) {
        Body.setVelocity(nb.body, vel);
        Body.setAngularVelocity(nb.body, av);
      }
      this.staticBodies = [...this.objs.values()].filter((r) => r.body.isStatic).map((r) => r.body);
      return true;
    }
    body.friction = def.friction;
    body.restitution = def.restitution;
    body.frictionAir = def.airFriction;
    body.frictionStatic = def.friction < 0.05 ? 0.1 : 0.5;
    for (const p of body.parts) {
      p.friction = def.friction;
      p.restitution = def.restitution;
    }
    if (old.isStatic !== def.isStatic) Body.setStatic(body, def.isStatic);
    if (!def.isStatic && (old.density !== def.density || old.isStatic !== def.isStatic)) {
      Body.setDensity(body, def.density);
    }
    if (moved) {
      Body.setPosition(body, { x: def.x, y: def.y });
      Body.setAngle(body, def.angle);
      if (!def.isStatic) {
        Body.setVelocity(body, { x: 0, y: 0 });
        Body.setAngularVelocity(body, 0);
      }
    }
    rec.def = def;
    return false;
  }

  // ─── Joints ───────────────────────────────────────────────────────────────

  private anchorWorld(body: Matter.Body | null, local: Vec): Vec {
    return body ? toWorld(local, body.position, body.angle) : local;
  }

  private buildJoint(def: JointDef) {
    const A = def.a ? this.objs.get(def.a)?.body ?? null : null;
    const B = def.b ? this.objs.get(def.b)?.body ?? null : null;
    if ((def.a && !A) || (def.b && !B) || (!A && !B)) return;

    const rt: JointRuntime = { def, constraints: [], segments: [], bodyA: A, bodyB: B, exclusions: [] };
    const wA = this.anchorWorld(A, def.pa);
    const wB = this.anchorWorld(B, def.pb);
    const offsetOn = (body: Matter.Body | null, world: Vec) => (body ? sub(world, body.position) : world);

    const pin = (pa: Vec, pb: Vec, length: number, stiffness: number, damping: number) => {
      const c = Constraint.create({
        bodyA: A ?? undefined,
        pointA: offsetOn(A, pa),
        bodyB: B ?? undefined,
        pointB: offsetOn(B, pb),
        length,
        stiffness,
        damping,
      });
      rt.constraints.push(c);
      return c;
    };

    const exclude = (x: string | null, y: string | null) => {
      if (!x || !y) return;
      const k = pairKey(x, y);
      this.excl.add(k);
      rt.exclusions.push(k);
    };

    switch (def.kind) {
      case 'hinge': {
        pin(wA, wB, 0, def.stiffness, def.damping);
        if (!def.collide) exclude(def.a, def.b);
        if (def.motor && B) rt.motor = { bodyA: A, bodyB: B, rpm: def.motorSpeed ?? 40, torque: def.motorTorque ?? 50 };
        else if (def.motor && A) rt.motor = { bodyA: null, bodyB: A, rpm: -(def.motorSpeed ?? 40), torque: def.motorTorque ?? 50 };
        break;
      }
      case 'weld': {
        const s = 12;
        for (const d of [
          { x: s, y: 0 },
          { x: -s, y: 0 },
          { x: 0, y: s },
        ]) {
          pin({ x: wA.x + d.x, y: wA.y + d.y }, { x: wB.x + d.x, y: wB.y + d.y }, 0, 1, 0);
        }
        if (!def.collide) exclude(def.a, def.b);
        break;
      }
      case 'spring':
        rt.spring = true;
        if (!def.collide) exclude(def.a, def.b);
        break;
      case 'rod':
        pin(wA, wB, Math.max(1, def.length), 1, 0);
        if (!def.collide) exclude(def.a, def.b);
        break;
      case 'rope':
      case 'chain':
        this.buildRope(rt, A, B, wA, wB);
        if (!def.collide) exclude(def.a, def.b);
        break;
      case 'pulley':
        rt.tether = {
          bodyA: A,
          localA: def.pa,
          bodyB: B,
          localB: def.pb,
          via: def.pulley ?? { x: (wA.x + wB.x) / 2, y: Math.min(wA.y, wB.y) - 100 },
          maxLen: def.length,
        };
        break;
    }

    Composite.add(this.engine.world, [...rt.segments, ...rt.constraints]);
    this.joints.set(def.id, rt);
  }

  private buildRope(rt: JointRuntime, A: Matter.Body | null, B: Matter.Body | null, wA: Vec, wB: Vec) {
    const def = rt.def;
    const chain = def.kind === 'chain';
    const L = Math.max(def.length, dist(wA, wB), 10);
    const segLen = chain ? 13 : 11;
    const n = clamp(Math.round(L / segLen), 2, 70);
    const pts = sagCurve(wA, wB, L, n);
    const owner = `rope:${def.id}`;
    const radius = chain ? 4.5 : 3.2;
    for (let i = 1; i < n; i++) {
      const seg = Bodies.circle(pts[i].x, pts[i].y, radius, {
        density: chain ? 0.012 : 0.004,
        friction: 0.6,
        restitution: 0,
        frictionAir: 0.02,
        slop: 0.02,
      }, 8);
      seg.plugin = { jointId: def.id };
      this.setFilter(seg, owner);
      rt.segments.push(seg);
    }
    const segL = L / n;
    const nodes: (Matter.Body | null)[] = [A, ...rt.segments, B];
    for (let i = 0; i < n; i++) {
      const na = nodes[i];
      const nb = nodes[i + 1];
      const pa = i === 0 ? (A ? sub(wA, A.position) : wA) : { x: 0, y: 0 };
      const pb = i === n - 1 ? (B ? sub(wB, B.position) : wB) : { x: 0, y: 0 };
      if (!na && !nb) continue;
      rt.constraints.push(
        Constraint.create({
          bodyA: na ?? undefined,
          pointA: pa,
          bodyB: nb ?? undefined,
          pointB: pb,
          length: segL,
          stiffness: 1,
          damping: 0.05,
        }),
      );
    }
    for (const id of [def.a, def.b]) {
      if (!id) continue;
      const k = pairKey(owner, id);
      this.excl.add(k);
      rt.exclusions.push(k);
    }
    rt.tether = { bodyA: A, localA: def.pa, bodyB: B, localB: def.pb, maxLen: L };
  }

  private removeJoint(id: string) {
    const rt = this.joints.get(id);
    if (!rt) return;
    Composite.remove(this.engine.world, [...rt.constraints, ...rt.segments] as never);
    for (const k of rt.exclusions) this.excl.delete(k);
    if (this.grab && rt.segments.includes(this.grab.body)) this.grabEnd();
    this.joints.delete(id);
    for (const s of rt.segments) this.trails.delete(String(s.id));
  }

  // ─── Simulation ───────────────────────────────────────────────────────────

  /** Advances the simulation by real elapsed time, using a fixed timestep. */
  step(frameMs: number, speed: number) {
    if (this.mode !== 'play') return;
    this.accumulator += Math.min(frameMs, 60);
    let ticks = 0;
    while (this.accumulator >= BASE_DT && ticks < 3) {
      this.accumulator -= BASE_DT;
      this.tick(speed);
      ticks++;
    }
    if (ticks === 3) this.accumulator = 0;
  }

  /** One fixed 1/60 s frame. Slow motion uses Matter's timeScale; fast-forward runs extra frames. */
  tick(speed: number) {
    const repeats = speed > 1 ? Math.round(speed) : 1;
    this.timeScale = Math.min(speed, 1);
    this.engine.timing.timeScale = this.timeScale;
    this.appliedForce.clear();
    for (let r = 0; r < repeats; r++) {
      for (let s = 0; s < SUBSTEPS; s++) this.substep(BASE_DT / SUBSTEPS);
    }
    this.tickCount++;
    this.recordStats();
  }

  private substep(dt: number) {
    this.applyMotors(dt);
    this.applySprings();
    this.applyFields();
    Engine.update(this.engine, dt);
    this.solveTethers();
    this.simTime += (dt * this.timeScale) / 1000;
    this.processTimers();
  }

  private applyMotors(dt: number) {
    const k = (dt / BASE_DT) * this.timeScale;
    for (const rt of this.joints.values()) {
      const m = rt.motor;
      if (!m) continue;
      const A = m.bodyA;
      const B = m.bodyB;
      const iA = A && !A.isStatic ? 1 / A.inertia : 0;
      const iB = !B.isStatic ? 1 / B.inertia : 0;
      if (iA + iB === 0) continue;
      const target = (m.rpm * TAU) / 3600; // rad per base step
      const avA = A ? Body.getAngularVelocity(A) : 0;
      const avB = Body.getAngularVelocity(B);
      const err = target - (avB - avA);
      const maxJ = m.torque * TORQUE_K * k;
      const J = clamp(err / (iA + iB), -maxJ, maxJ);
      if (iB) Body.setAngularVelocity(B, avB + J * iB);
      if (A && iA) Body.setAngularVelocity(A, avA - J * iA);
    }
  }

  /**
   * Damped springs: F = -k·(length - rest) - c·(rate of stretching), applied at the anchor points
   * (so off-centre springs also create torque). Stiffness is clamped for very light objects so the
   * explicit integration stays stable.
   */
  private applySprings() {
    const dt = BASE_DT * this.timeScale;
    for (const rt of this.joints.values()) {
      if (!rt.spring) continue;
      const def = rt.def;
      const A = rt.bodyA;
      const B = rt.bodyB;
      const pA = this.anchorWorld(A, def.pa);
      const pB = this.anchorWorld(B, def.pb);
      const dx = pB.x - pA.x;
      const dy = pB.y - pA.y;
      const d = Math.hypot(dx, dy);
      if (d < 1e-6) continue;
      const n = { x: dx / d, y: dy / d };
      const mA = A && !A.isStatic ? A.mass : Infinity;
      const mB = B && !B.isStatic ? B.mass : Infinity;
      if (mA === Infinity && mB === Infinity) continue;
      const mEff = mA === Infinity ? mB : mB === Infinity ? mA : (mA * mB) / (mA + mB);
      const k = Math.min(def.stiffness * SPRING_K, (0.35 * mEff) / (dt * dt));
      // Relative velocity of the anchor points along the spring (px per ms).
      const pointVel = (b: Matter.Body | null, p: Vec) => {
        if (!b || b.isStatic) return { x: 0, y: 0 };
        const v = Body.getVelocity(b);
        const w = Body.getAngularVelocity(b);
        return { x: (v.x - w * (p.y - b.position.y)) / BASE_DT, y: (v.y + w * (p.x - b.position.x)) / BASE_DT };
      };
      const vA = pointVel(A, pA);
      const vB = pointVel(B, pB);
      const stretchRate = (vB.x - vA.x) * n.x + (vB.y - vA.y) * n.y;
      const c = Math.min(def.damping * 10 * Math.sqrt(k * mEff), (0.5 * mEff) / dt);
      const F = k * (d - Math.max(1, def.length)) + c * stretchRate;
      const f = { x: n.x * F, y: n.y * F };
      if (A && !A.isStatic) Body.applyForce(A, pA, f);
      if (B && !B.isStatic) Body.applyForce(B, pB, { x: -f.x, y: -f.y });
    }
  }

  /** Records forces from fans / attractors for the force overlay (averaged over substeps). */
  private addApplied(id: string, f: Vec) {
    const k = 1 / SUBSTEPS;
    const cur = this.appliedForce.get(id);
    if (cur) {
      cur.x += f.x * k;
      cur.y += f.y * k;
    } else this.appliedForce.set(id, { x: f.x * k, y: f.y * k });
  }

  private applyFields() {
    let bodies: Matter.Body[] | null = null;
    for (const rec of this.objs.values()) {
      const def = rec.def;
      if ((def.kind !== 'fan' && def.kind !== 'magnet') || def.enabled === false) continue;
      bodies ??= Composite.allBodies(this.engine.world).filter((b) => !b.isStatic);
      const src = rec.body;
      const strength = def.strength ?? 50;
      const range = def.range ?? 300;

      if (def.kind === 'fan') {
        const dir = { x: Math.cos(src.angle), y: Math.sin(src.angle) };
        const perp = { x: -dir.y, y: dir.x };
        const front = (def.w ?? 36) / 2;
        const halfH = (def.h ?? 60) / 2;
        for (const b of bodies) {
          if (b === src) continue;
          const rx = b.position.x - src.position.x;
          const ry = b.position.y - src.position.y;
          const along = rx * dir.x + ry * dir.y - front;
          if (along < 0 || along > range) continue;
          const side = rx * perp.x + ry * perp.y;
          const across = Math.abs(side);
          const halfWidth = halfH + 16 + along * 0.18;
          if (across > halfWidth) continue;
          if (this.blocked(src.position, b.position, src)) continue;
          const fall = 1 - along / range;
          const F = strength * 4e-7 * Math.sqrt(b.area) * fall;
          // The air column is fastest in the middle, so it gently pulls objects towards its axis.
          const centre = (-side / halfWidth) * F * 0.35;
          const f = { x: dir.x * F + perp.x * centre, y: dir.y * F + perp.y * centre };
          Body.applyForce(b, b.position, f);
          this.addApplied(this.statKey(b), f);
          if (!src.isStatic) Body.applyForce(src, src.position, { x: -f.x, y: -f.y });
        }
      } else {
        for (const b of bodies) {
          if (b === src) continue;
          const dx = src.position.x - b.position.x;
          const dy = src.position.y - b.position.y;
          const d = Math.hypot(dx, dy);
          if (d > range || d < 1) continue;
          const acc = (strength / 100) * 0.006 * (1 - d / range);
          const F = b.mass * acc;
          const f = { x: (dx / d) * F, y: (dy / d) * F };
          Body.applyForce(b, b.position, f);
          this.addApplied(this.statKey(b), f);
          if (!src.isStatic) Body.applyForce(src, src.position, { x: -f.x, y: -f.y });
        }
      }
    }
  }

  /** True when a static object sits between two points (used so fans do not blow through walls). */
  private blocked(from: Vec, to: Vec, self: Matter.Body) {
    const hits = Query.ray(this.staticBodies, from, to, 1);
    return hits.some((c) => {
      const parent = (c.bodyA ?? (c as unknown as { body: Matter.Body }).body)?.parent;
      return parent && parent !== self;
    });
  }

  /** Position-based inextensible constraint for ropes, chains and pulleys. */
  private solveTethers() {
    for (const rt of this.joints.values()) {
      const t = rt.tether;
      if (!t) continue;
      const A = t.bodyA;
      const B = t.bodyB;
      const pA = this.anchorWorld(A, t.localA);
      const pB = this.anchorWorld(B, t.localB);
      const wA = A && !A.isStatic ? A.inverseMass : 0;
      const wB = B && !B.isStatic ? B.inverseMass : 0;
      if (wA + wB === 0) continue;

      let nA: Vec;
      let nB: Vec;
      let length: number;
      if (t.via) {
        const dA = dist(pA, t.via);
        const dB = dist(pB, t.via);
        if (dA < 1e-6 || dB < 1e-6) continue;
        nA = { x: (t.via.x - pA.x) / dA, y: (t.via.y - pA.y) / dA };
        nB = { x: (t.via.x - pB.x) / dB, y: (t.via.y - pB.y) / dB };
        length = dA + dB;
      } else {
        const d = dist(pA, pB);
        if (d < 1e-6) continue;
        nA = { x: (pB.x - pA.x) / d, y: (pB.y - pA.y) / d };
        nB = { x: -nA.x, y: -nA.y };
        length = d;
      }
      const excess = length - t.maxLen;
      if (excess <= 0) continue;

      const lambda = excess / (wA + wB);
      if (A && wA) Body.translate(A, { x: nA.x * lambda * wA, y: nA.y * lambda * wA });
      if (B && wB) Body.translate(B, { x: nB.x * lambda * wB, y: nB.y * lambda * wB });

      // Remove the velocity that would lengthen the rope further.
      const vA = A ? Body.getVelocity(A) : { x: 0, y: 0 };
      const vB = B ? Body.getVelocity(B) : { x: 0, y: 0 };
      const lengthening = -(vA.x * nA.x + vA.y * nA.y) - (vB.x * nB.x + vB.y * nB.y);
      if (lengthening > 0) {
        const lv = lengthening / (wA + wB);
        if (A && wA) Body.setVelocity(A, { x: vA.x + nA.x * lv * wA, y: vA.y + nA.y * lv * wA });
        if (B && wB) Body.setVelocity(B, { x: vB.x + nB.x * lv * wB, y: vB.y + nB.y * lv * wB });
      }
    }
  }

  private processTimers() {
    for (const rec of this.objs.values()) {
      const d = rec.def;
      if (d.kind === 'tnt' && d.trigger === 'timer' && this.simTime >= (d.fuse ?? 3)) {
        this.explode(d.id);
      }
    }
    if (this.pendingBlasts.length) {
      const due = this.pendingBlasts.filter((p) => p.at <= this.simTime);
      this.pendingBlasts = this.pendingBlasts.filter((p) => p.at > this.simTime);
      for (const p of due) this.explode(p.id);
    }
    // Remove objects that fell out of the world to keep things fast.
    for (const rec of [...this.objs.values()]) {
      const p = rec.body.position;
      if (
        !rec.body.isStatic &&
        (p.y > OUT_OF_BOUNDS.maxY || p.y < OUT_OF_BOUNDS.minY || p.x < OUT_OF_BOUNDS.minX || p.x > OUT_OF_BOUNDS.maxX)
      ) {
        this.destroy(rec.def.id);
      }
    }
  }

  private onCollisionStart(e: Matter.IEventCollision<Matter.Engine>) {
    if (this.mode !== 'play') return;
    for (const pair of e.pairs) {
      const a = pair.bodyA.parent;
      const b = pair.bodyB.parent;
      const va = Body.getVelocity(a);
      const vb = Body.getVelocity(b);
      const impact = Math.hypot(va.x - vb.x, va.y - vb.y);
      for (const body of [a, b]) {
        const id = bodyPlugin(body).objId;
        if (!id) continue;
        const def = this.objs.get(id)?.def;
        if (def?.kind === 'tnt' && (def.trigger ?? 'impact') === 'impact' && impact > 4.5) {
          this.scheduleBlast(id, 0);
        }
      }
    }
  }

  private scheduleBlast(id: string, delay: number) {
    if (this.pendingBlasts.some((p) => p.id === id)) return;
    this.pendingBlasts.push({ id, at: this.simTime + delay });
  }

  /** Detonates an explosive: radial impulse with linear falloff, chain-reacts nearby explosives. */
  explode(id: string) {
    const rec = this.objs.get(id);
    if (!rec || this.destroyed.has(id)) return;
    const def = rec.def;
    const c = { ...rec.body.position };
    const R = def.blastRadius ?? 220;
    const P = (def.power ?? 60) / 100;
    this.destroy(id);

    for (const b of Composite.allBodies(this.engine.world)) {
      if (b.isStatic) continue;
      const dx = b.position.x - c.x;
      const dy = b.position.y - c.y;
      const d = Math.hypot(dx, dy);
      if (d > R) continue;
      const fall = 1 - d / R;
      const otherId = bodyPlugin(b).objId;
      const other = otherId ? this.objs.get(otherId)?.def : undefined;
      if (other?.kind === 'tnt') {
        this.scheduleBlast(other.id, 0.08 + (d / R) * 0.15);
      }
      const n = d > 1 ? { x: dx / d, y: dy / d } : { x: 0, y: -1 };
      const J = P * 0.9 * Math.sqrt(b.area) * fall;
      const dv = Math.min(J / b.mass, 40);
      const v0 = Body.getVelocity(b);
      Body.setVelocity(b, { x: v0.x + n.x * dv, y: v0.y + n.y * dv });
      Body.setAngularVelocity(b, Body.getAngularVelocity(b) + (Math.random() - 0.5) * 0.25 * fall);
    }

    const puffs = Array.from({ length: 16 }, () => {
      const a = Math.random() * TAU;
      const s = 0.4 + Math.random() * 0.6;
      return { dx: Math.cos(a) * s, dy: Math.sin(a) * s, s: 0.5 + Math.random() * 0.8 };
    });
    this.explosions.push({ x: c.x, y: c.y, r: R, start: performance.now(), puffs });
  }

  /** Removes an object from the live simulation only (the construction is untouched). */
  private destroy(id: string) {
    this.destroyed.add(id);
    for (const [jid, rt] of [...this.joints]) {
      if (rt.def.a === id || rt.def.b === id) this.removeJoint(jid);
    }
    this.removeObject(id);
    this.trails.delete(id);
  }

  private statKey(b: Matter.Body) {
    return bodyPlugin(b).objId ?? String(b.id);
  }

  private recordStats() {
    const sample = this.tickCount % 2 === 0;
    for (const rec of this.objs.values()) {
      const b = rec.body;
      if (b.isStatic) continue;
      const id = rec.def.id;
      const vel = Body.getVelocity(b);
      const prev = this.prevVel.get(id);
      if (prev) {
        const fx = (vel.x - prev.x) * b.mass;
        const fy = (vel.y - prev.y) * b.mass;
        const old = this.netForce.get(id) ?? { x: fx, y: fy };
        this.netForce.set(id, { x: old.x + (fx - old.x) * 0.35, y: old.y + (fy - old.y) * 0.35 });
      }
      this.prevVel.set(id, vel);
      if (sample) {
        let tr = this.trails.get(id);
        if (!tr) this.trails.set(id, (tr = []));
        const last = tr[tr.length - 1];
        if (!last || dist(last, b.position) > 1.5) tr.push({ x: b.position.x, y: b.position.y });
        if (tr.length > 60) tr.shift();
      }
    }
  }

  // ─── Queries ──────────────────────────────────────────────────────────────

  body(id: string): Matter.Body | undefined {
    return this.objs.get(id)?.body;
  }

  /** Object ids under a point, topmost first. */
  objectsAt(p: Vec): string[] {
    const bodies = [...this.objs.values()].map((r) => r.body);
    const hits = Query.point(bodies, p)
      .map((b) => bodyPlugin(b).objId!)
      .filter(Boolean);
    const idx = (id: string) => this.order.indexOf(id);
    return [...new Set(hits)].sort((a, b) => idx(b) - idx(a));
  }

  /** Objects whose centre lies inside a world rectangle. */
  objectsInRect(min: Vec, max: Vec): string[] {
    const out: string[] = [];
    for (const rec of this.objs.values()) {
      const b = rec.body.bounds;
      if (b.min.x >= min.x && b.max.x <= max.x && b.min.y >= min.y && b.max.y <= max.y) out.push(rec.def.id);
    }
    return out;
  }

  jointGeometry(id: string): JointGeometry | null {
    const rt = this.joints.get(id);
    if (!rt) return null;
    const def = rt.def;
    const a = this.anchorWorld(rt.bodyA, def.pa);
    const b = this.anchorWorld(rt.bodyB, def.pb);
    const g: JointGeometry = { kind: def.kind, a, b };
    if (rt.segments.length) g.path = [a, ...rt.segments.map((s) => ({ ...s.position })), b];
    if (rt.tether?.via) g.via = rt.tether.via;
    if (def.kind === 'hinge') g.motorAngle = rt.bodyB?.angle ?? rt.bodyA?.angle ?? 0;
    return g;
  }

  jointAt(p: Vec, tol: number): string | null {
    let best: string | null = null;
    let bestD = tol;
    for (const id of this.joints.keys()) {
      const g = this.jointGeometry(id)!;
      let d: number;
      if (g.kind === 'hinge' || g.kind === 'weld') d = Math.min(dist(p, g.b), dist(p, g.a)) * 0.8;
      else {
        const pts = g.path ?? (g.via ? [g.a, g.via, g.b] : [g.a, g.b]);
        d = Infinity;
        for (let i = 1; i < pts.length; i++) d = Math.min(d, distToSegment(p, pts[i - 1], pts[i]));
      }
      if (d < bestD) {
        bestD = d;
        best = id;
      }
    }
    return best;
  }

  /** Joint definitions as seen by the current runtime (includes broken ones as missing). */
  hasJoint(id: string) {
    return this.joints.has(id);
  }

  // ─── Grabbing (play mode) ─────────────────────────────────────────────────

  grabStart(id: string, p: Vec, paused: boolean): boolean {
    const body = this.body(id);
    if (!body || body.isStatic) return false;
    this.grabEnd();
    if (paused) {
      this.grab = { body, offset: sub(p, body.position) };
    } else {
      const constraint = Constraint.create({
        pointA: { ...p },
        bodyB: body,
        pointB: sub(p, body.position),
        length: 0,
        stiffness: 0.15,
        damping: 0.1,
      });
      Composite.add(this.engine.world, constraint);
      this.grab = { body, constraint };
    }
    return true;
  }

  grabMove(p: Vec) {
    const g = this.grab;
    if (!g) return;
    if (g.constraint) {
      g.constraint.pointA = { ...p };
    } else if (g.offset) {
      Body.setPosition(g.body, sub(p, g.offset));
      Body.setVelocity(g.body, { x: 0, y: 0 });
      Body.setAngularVelocity(g.body, 0);
    }
  }

  grabEnd() {
    if (this.grab?.constraint) Composite.remove(this.engine.world, this.grab.constraint);
    this.grab = null;
  }

  get grabbing() {
    return this.grab;
  }

  /** World position of a grab constraint's two ends (for drawing the drag line). */
  grabLine(): { a: Vec; b: Vec } | null {
    const g = this.grab;
    if (!g?.constraint) return null;
    const b = g.body;
    return { a: g.constraint.pointA, b: { x: b.position.x + g.constraint.pointB.x, y: b.position.y + g.constraint.pointB.y } };
  }

  velocityOf(id: string): Vec {
    const b = this.body(id);
    if (!b || b.isStatic) return { x: 0, y: 0 };
    return Body.getVelocity(b);
  }

  /** Speed in px per base step. */
  speedOf(id: string): number {
    const b = this.body(id);
    if (!b || b.isStatic) return 0;
    const v = Body.getVelocity(b);
    return Math.hypot(v.x, v.y);
  }
}

/** Points along a hanging curve between a and b with total length L (n segments, n+1 points). */
export function sagCurve(a: Vec, b: Vec, L: number, n: number): Vec[] {
  const d = dist(a, b);
  const curveAt = (h: number, t: number): Vec => ({
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t + 4 * h * t * (1 - t),
  });
  const SAMPLES = 64;
  const measure = (h: number) => {
    let total = 0;
    let prev = curveAt(h, 0);
    for (let i = 1; i <= SAMPLES; i++) {
      const p = curveAt(h, i / SAMPLES);
      total += dist(prev, p);
      prev = p;
    }
    return total;
  };
  let h = 0;
  if (L > d * 1.001) {
    let lo = 0;
    let hi = L;
    for (let i = 0; i < 30; i++) {
      const mid = (lo + hi) / 2;
      if (measure(mid) < L) lo = mid;
      else hi = mid;
    }
    h = lo;
  }
  // Resample by arc length.
  const dense: Vec[] = [];
  for (let i = 0; i <= SAMPLES * 2; i++) dense.push(curveAt(h, i / (SAMPLES * 2)));
  const cum = [0];
  for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + dist(dense[i - 1], dense[i]));
  const total = cum[cum.length - 1];
  const out: Vec[] = [];
  let j = 1;
  for (let k = 0; k <= n; k++) {
    const target = (total * k) / n;
    while (j < cum.length - 1 && cum[j] < target) j++;
    const t = cum[j] - cum[j - 1] > 0 ? (target - cum[j - 1]) / (cum[j] - cum[j - 1]) : 0;
    out.push({ x: dense[j - 1].x + (dense[j].x - dense[j - 1].x) * t, y: dense[j - 1].y + (dense[j].y - dense[j - 1].y) * t });
  }
  return out;
}

export const rotateVec = rotate;
