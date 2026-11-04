import type Matter from 'matter-js';
import type { Camera, JointDef, JointKind, ObjDef, Scene, Vec } from '../types';
import { useStore } from '../store/useStore';
import { getWorld } from '../physics/worldInstance';
import { LIBRARY_BY_ID, STATIC_COLOR, makeJoint, makeObj, nextColor } from '../physics/catalog';
import { createBody, strokeToPath } from '../physics/bodyFactory';
import { screenToWorld, zoomAt } from '../render/camera';
import { HANDLE_RADIUS, handlesFor } from '../render/handles';
import type { Preview } from '../render/Renderer';
import { add, clamp, dist, rotate, snap as snapTo, sub, toLocal } from '../utils/math';

const GRID = 25;
const ROT_SNAP = Math.PI / 12;
const TAP_PX = 6;

type Endpoint = { id: string | null; world: Vec; local: Vec };

type Action =
  | { type: 'pan'; start: Vec; cam: Camera }
  | { type: 'pinch'; d0: number; mid0: Vec; cam: Camera }
  | {
      type: 'move';
      ids: string[];
      start: Vec;
      startScreen: Vec;
      orig: Map<string, ObjDef>;
      origJoints: JointDef[];
      moved: boolean;
      tapSelect: string | null;
    }
  | { type: 'rotate'; id: string; center: Vec; a0: number; orig: ObjDef; origJoints: JointDef[] }
  | { type: 'resize'; id: string; center: Vec; d0: number; orig: ObjDef; origJoints: JointDef[] }
  | { type: 'marquee'; a: Vec; b: Vec; additive: boolean }
  | { type: 'grab'; id: string; startScreen: Vec; t0: number; moved: boolean }
  | { type: 'draw'; points: Vec[] }
  | { type: 'joint'; kind: JointKind; from: Endpoint; startScreen: Vec; cur: Vec }
  | { type: 'tap'; startScreen: Vec; world: Vec }
  | { type: 'erase' };

const store = () => useStore.getState();

export class InputController {
  preview: Preview | null = null;
  hoverObj: string | null = null;
  hoverJoint: string | null = null;

  private pointers = new Map<number, Vec>();
  private action: Action | null = null;
  private pulley: { a?: Endpoint; via?: Vec } = {};
  private ghostKey = '';
  private lastPointer: Vec | null = null;
  private lastPointerType = 'mouse';

  constructor(private canvas: HTMLCanvasElement) {
    canvas.addEventListener('pointerdown', this.onDown);
    canvas.addEventListener('pointermove', this.onMove);
    canvas.addEventListener('pointerup', this.onUp);
    canvas.addEventListener('pointercancel', this.onCancel);
    canvas.addEventListener('pointerleave', this.onLeave);
    canvas.addEventListener('wheel', this.onWheel, { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  destroy() {
    const c = this.canvas;
    c.removeEventListener('pointerdown', this.onDown);
    c.removeEventListener('pointermove', this.onMove);
    c.removeEventListener('pointerup', this.onUp);
    c.removeEventListener('pointercancel', this.onCancel);
    c.removeEventListener('pointerleave', this.onLeave);
    c.removeEventListener('wheel', this.onWheel);
  }

  /** Called when the tool changes so half-finished multi-step tools are cleared. */
  resetTool() {
    this.pulley = {};
    this.preview = null;
    this.ghostKey = '';
    this.action = null;
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  private size() {
    return { w: this.canvas.clientWidth, h: this.canvas.clientHeight };
  }

  private screen(e: PointerEvent | WheelEvent): Vec {
    const r = this.canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  private toWorld(s: Vec): Vec {
    const { w, h } = this.size();
    return screenToWorld(s, store().camera, w, h);
  }

  private snapPoint(p: Vec): Vec {
    return store().snap ? { x: snapTo(p.x, GRID), y: snapTo(p.y, GRID) } : p;
  }

  /** Resolves the object (or background) under a point for connecting. Snaps to object centres. */
  private endpointAt(p: Vec, exclude?: string | null): Endpoint {
    const world = getWorld();
    const ids = world.objectsAt(p).filter((id) => id !== exclude);
    const zoom = store().camera.zoom;
    if (ids.length) {
      const body = world.body(ids[0])!;
      let wp = p;
      if (dist(p, body.position) < 12 / zoom) wp = { ...body.position };
      else if (store().snap) wp = this.snapPoint(p);
      return { id: ids[0], world: wp, local: toLocal(wp, body.position, body.angle) };
    }
    const wp = this.snapPoint(p);
    return { id: null, world: wp, local: wp };
  }

  // ─── Pointer events ───────────────────────────────────────────────────────

  private onDown = (e: PointerEvent) => {
    const s = this.screen(e);
    this.lastPointerType = e.pointerType;
    this.pointers.set(e.pointerId, s);
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }

    if (this.pointers.size === 2) {
      // Second finger: abandon the single-pointer action and pinch instead.
      this.finishAction(true);
      const [p1, p2] = [...this.pointers.values()];
      this.action = { type: 'pinch', d0: dist(p1, p2), mid0: { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 }, cam: store().camera };
      return;
    }
    if (this.pointers.size > 2) return;

    const st = store();
    const p = this.toWorld(s);
    const tool = st.tool;

    if (e.button === 1 || e.button === 2 || tool.type === 'pan') {
      this.action = { type: 'pan', start: s, cam: st.camera };
      return;
    }
    if (e.button !== 0) return;

    switch (tool.type) {
      case 'select':
        this.downSelect(p, s, e);
        break;
      case 'place': {
        const item = LIBRARY_BY_ID[tool.item];
        if (!item) return;
        const prefab = item.create(this.snapPoint(p));
        st.addPrefab(prefab);
        if (!e.shiftKey) st.setTool({ type: 'select' });
        this.preview = null;
        this.ghostKey = '';
        break;
      }
      case 'draw':
        this.action = { type: 'draw', points: [p] };
        this.preview = { type: 'stroke', points: [p], isStatic: st.drawStatic, thickness: st.drawThickness };
        break;
      case 'erase':
        st.beginGesture();
        this.action = { type: 'erase' };
        this.eraseAt(p);
        break;
      case 'joint':
        this.downJoint(tool.kind, p, s);
        break;
    }
  };

  private downSelect(p: Vec, s: Vec, e: PointerEvent) {
    const st = store();
    const world = getWorld();
    const zoom = st.camera.zoom;

    // Transform handles of a single selected object (build mode).
    if (st.mode === 'build' && st.selection.objects.length === 1) {
      const id = st.selection.objects[0];
      const body = world.body(id);
      const def = st.scene.objects.find((o) => o.id === id);
      if (body && def) {
        const hd = handlesFor(body, zoom);
        const hitR = (HANDLE_RADIUS + (e.pointerType === 'touch' ? 8 : 3)) / zoom;
        const origJoints = st.scene.joints.filter((j) => j.a === id || j.b === id);
        if (dist(p, hd.rotate) < hitR) {
          st.beginGesture();
          const center = { ...body.position };
          this.action = { type: 'rotate', id, center, a0: Math.atan2(p.y - center.y, p.x - center.x), orig: def, origJoints };
          return;
        }
        if (dist(p, hd.resize) < hitR) {
          st.beginGesture();
          const center = { ...body.position };
          this.action = { type: 'resize', id, center, d0: Math.max(dist(p, center), 1), orig: def, origJoints };
          return;
        }
      }
    }

    const hit = world.objectsAt(p)[0] ?? null;
    if (hit) {
      if (st.mode === 'play') {
        st.select({ objects: [hit] });
        if (world.grabStart(hit, p, !st.running)) {
          this.action = { type: 'grab', id: hit, startScreen: s, t0: performance.now(), moved: false };
        } else {
          this.action = { type: 'tap', startScreen: s, world: p };
        }
        return;
      }
      let ids = st.selection.objects;
      let tapSelect: string | null = null;
      if (e.shiftKey) {
        ids = ids.includes(hit) ? ids.filter((x) => x !== hit) : [...ids, hit];
        st.select({ objects: ids });
        if (!ids.includes(hit)) return;
      } else if (!ids.includes(hit)) {
        ids = [hit];
        st.select({ objects: ids });
      } else {
        tapSelect = hit;
      }
      st.beginGesture();
      const orig = new Map(st.scene.objects.filter((o) => ids.includes(o.id)).map((o) => [o.id, o]));
      this.action = {
        type: 'move',
        ids,
        start: p,
        startScreen: s,
        orig,
        origJoints: st.scene.joints.filter((j) => (j.a && orig.has(j.a)) || (j.b && orig.has(j.b))),
        moved: false,
        tapSelect,
      };
      return;
    }

    const jid = world.jointAt(p, 10 / zoom);
    if (jid) {
      st.select({ joints: [jid] });
      this.action = { type: 'tap', startScreen: s, world: p };
      return;
    }

    if (e.pointerType === 'touch') {
      if (!e.shiftKey) st.clearSelection();
      this.action = { type: 'pan', start: s, cam: st.camera };
      return;
    }
    if (!e.shiftKey) st.clearSelection();
    this.action = { type: 'marquee', a: p, b: p, additive: e.shiftKey };
  }

  private downJoint(kind: JointKind, p: Vec, s: Vec) {
    const st = store();
    if (kind === 'pulley') {
      if (!this.pulley.a) {
        const ep = this.endpointAt(p);
        if (!ep.id) {
          st.showToast('Tap an object to attach the first end of the pulley rope');
          return;
        }
        this.pulley = { a: ep };
        st.setToolHint('Now tap where the pulley wheel should hang');
      } else if (!this.pulley.via) {
        this.pulley.via = this.snapPoint(p);
        st.setToolHint('Finally, tap the second object');
      } else {
        const ep = this.endpointAt(p, this.pulley.a.id);
        if (!ep.id) {
          st.showToast('Tap an object to attach the other end');
          return;
        }
        const a = this.pulley.a;
        const via = this.pulley.via;
        const L = dist(a.world, via) + dist(ep.world, via);
        st.addJoint(makeJoint('pulley', a.id, ep.id, a.local, ep.local, { pulley: via, length: L }));
        this.pulley = {};
        st.setToolHint(null);
      }
      this.updatePulleyPreview(p);
      return;
    }
    this.action = { type: 'joint', kind, from: this.endpointAt(p), startScreen: s, cur: p };
  }

  private onMove = (e: PointerEvent) => {
    const s = this.screen(e);
    this.lastPointerType = e.pointerType;
    if (this.pointers.has(e.pointerId)) this.pointers.set(e.pointerId, s);
    const p = this.toWorld(s);
    this.lastPointer = s;
    const st = store();
    const a = this.action;

    if (!a) {
      this.updateHover(p, e.pointerType);
      return;
    }

    switch (a.type) {
      case 'pan': {
        const z = a.cam.zoom;
        st.setCamera({ x: a.cam.x - (s.x - a.start.x) / z, y: a.cam.y - (s.y - a.start.y) / z });
        break;
      }
      case 'pinch': {
        if (this.pointers.size < 2) break;
        const [p1, p2] = [...this.pointers.values()];
        const d = dist(p1, p2);
        const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
        const { w, h } = this.size();
        const anchor = screenToWorld(a.mid0, a.cam, w, h);
        const zoom = clamp((a.cam.zoom * d) / Math.max(a.d0, 1), 0.15, 4);
        st.setCamera({ zoom, x: anchor.x - (mid.x - w / 2) / zoom, y: anchor.y - (mid.y - h / 2) / zoom });
        break;
      }
      case 'move': {
        if (!a.moved && dist(s, a.startScreen) < TAP_PX) break;
        a.moved = true;
        let dx = p.x - a.start.x;
        let dy = p.y - a.start.y;
        if (st.snap) {
          const first = a.orig.values().next().value as ObjDef;
          dx = snapTo(first.x + dx, GRID) - first.x;
          dy = snapTo(first.y + dy, GRID) - first.y;
        }
        st.setTransient((sc) => this.applyMove(sc, a.orig, a.origJoints, dx, dy));
        break;
      }
      case 'rotate': {
        let da = Math.atan2(p.y - a.center.y, p.x - a.center.x) - a.a0;
        let ang = a.orig.angle + da;
        if (st.snap || e.shiftKey) {
          ang = Math.round(ang / ROT_SNAP) * ROT_SNAP;
          da = ang - a.orig.angle;
        }
        st.setTransient((sc) => ({
          ...sc,
          objects: sc.objects.map((o) => (o.id === a.id ? { ...o, angle: ang } : o)),
          joints: sc.joints.map((j) => {
            const oj = a.origJoints.find((x) => x.id === j.id);
            if (!oj) return j;
            return {
              ...oj,
              pa: oj.a === null ? add(a.center, rotate(sub(oj.pa, a.center), da)) : oj.pa,
              pb: oj.b === null ? add(a.center, rotate(sub(oj.pb, a.center), da)) : oj.pb,
            };
          }),
        }));
        break;
      }
      case 'resize': {
        let f = dist(p, a.center) / a.d0;
        f = clamp(f, 0.1, 20);
        const patch = scaledSize(a.orig, f, st.snap);
        const realF = patch.__f;
        delete (patch as Partial<ObjDef> & { __f?: number }).__f;
        st.setTransient((sc) => ({
          ...sc,
          objects: sc.objects.map((o) => (o.id === a.id ? { ...o, ...patch } : o)),
          joints: sc.joints.map((j) => {
            const oj = a.origJoints.find((x) => x.id === j.id);
            if (!oj) return j;
            const sc2 = (v: Vec) => ({ x: v.x * realF, y: v.y * realF });
            const scW = (v: Vec) => add(a.center, sc2(sub(v, a.center)));
            return {
              ...oj,
              pa: oj.a === a.id ? sc2(oj.pa) : oj.a === null ? scW(oj.pa) : oj.pa,
              pb: oj.b === a.id ? sc2(oj.pb) : oj.b === null ? scW(oj.pb) : oj.pb,
            };
          }),
        }));
        break;
      }
      case 'marquee':
        a.b = p;
        this.preview = { type: 'marquee', a: a.a, b: a.b };
        break;
      case 'grab':
        if (dist(s, a.startScreen) > TAP_PX) a.moved = true;
        getWorld().grabMove(p);
        break;
      case 'draw': {
        const last = a.points[a.points.length - 1];
        if (dist(last, p) > 3 / st.camera.zoom) a.points.push(p);
        this.preview = { type: 'stroke', points: a.points, isStatic: st.drawStatic, thickness: st.drawThickness };
        break;
      }
      case 'joint':
        a.cur = p;
        if (a.kind !== 'hinge' && a.kind !== 'weld') {
          const to = this.endpointAt(p, a.from.id);
          this.preview = { type: 'jointDrag', kind: a.kind, a: a.from.world, b: to.world };
        }
        break;
      case 'erase':
        this.eraseAt(p);
        break;
    }
  };

  private onUp = (e: PointerEvent) => {
    const s = this.screen(e);
    this.pointers.delete(e.pointerId);
    const a = this.action;
    if (a?.type === 'pinch') {
      if (this.pointers.size === 0) this.action = null;
      else {
        // Continue panning with the remaining finger.
        const rest = [...this.pointers.values()][0];
        this.action = { type: 'pan', start: rest, cam: store().camera };
      }
      return;
    }
    if (this.pointers.size > 0) return;
    this.finishAction(false, s, e);
  };

  private onCancel = (e: PointerEvent) => {
    this.pointers.delete(e.pointerId);
    if (this.pointers.size === 0) this.finishAction(true);
  };

  private onLeave = () => {
    if (!this.action) {
      this.hoverObj = null;
      this.hoverJoint = null;
      if (this.preview?.type === 'ghost' || this.preview?.type === 'eraser' || this.preview?.type === 'cursorDot') {
        this.preview = null;
        this.ghostKey = '';
      }
    }
  };

  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    const st = store();
    const s = this.screen(e);
    const { w, h } = this.size();
    if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
      const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015));
      st.setCamera(zoomAt(st.camera, s, st.camera.zoom * factor, w, h));
    } else {
      const z = st.camera.zoom;
      st.setCamera({ x: st.camera.x + e.deltaX / z, y: st.camera.y + e.deltaY / z });
    }
  };

  // ─── Finishing actions ────────────────────────────────────────────────────

  private finishAction(cancelled: boolean, s?: Vec, e?: PointerEvent) {
    const a = this.action;
    this.action = null;
    if (!a) return;
    const st = store();
    const world = getWorld();

    switch (a.type) {
      case 'move': {
        if (a.moved) {
          // Update rest lengths of springs / rods / ropes to the new distances.
          st.setTransient((sc) => fixJointLengths(sc, a.origJoints.map((j) => j.id)));
        } else if (a.tapSelect && !e?.shiftKey && !cancelled) {
          st.select({ objects: [a.tapSelect] });
        }
        st.endGesture();
        break;
      }
      case 'rotate':
      case 'resize':
        st.setTransient((sc) => fixJointLengths(sc, a.origJoints.map((j) => j.id)));
        st.endGesture();
        break;
      case 'erase':
        st.endGesture();
        break;
      case 'marquee': {
        this.preview = null;
        if (cancelled) break;
        const min = { x: Math.min(a.a.x, a.b.x), y: Math.min(a.a.y, a.b.y) };
        const max = { x: Math.max(a.a.x, a.b.x), y: Math.max(a.a.y, a.b.y) };
        if (max.x - min.x < 2 && max.y - min.y < 2) break;
        const ids = world.objectsInRect(min, max);
        st.select({ objects: a.additive ? [...new Set([...st.selection.objects, ...ids])] : ids });
        break;
      }
      case 'grab': {
        world.grabEnd();
        const def = st.scene.objects.find((o) => o.id === a.id);
        if (!cancelled && !a.moved && performance.now() - a.t0 < 400 && def?.kind === 'tnt' && st.running) {
          world.explode(a.id);
        }
        break;
      }
      case 'tap': {
        if (cancelled || !s) break;
        const hit = world.objectsAt(a.world)[0];
        const def = hit ? st.scene.objects.find((o) => o.id === hit) : null;
        if (def?.kind === 'tnt' && st.mode === 'play' && dist(s, a.startScreen) < TAP_PX) world.explode(def.id);
        break;
      }
      case 'draw': {
        this.preview = null;
        if (cancelled) break;
        const path = strokeToPath(a.points, st.drawThickness, st.camera.zoom);
        if (!path) break;
        const isStatic = st.drawStatic;
        const def = makeObj(
          {
            kind: 'path',
            name: isStatic ? 'Drawn surface' : 'Drawn shape',
            ...path,
            thickness: st.drawThickness,
            scale: 1,
            isStatic,
            color: isStatic ? STATIC_COLOR : nextColor(),
          },
          isStatic ? 'stone' : 'wood',
        );
        st.addPrefab({ objects: [def], joints: [] }, false);
        break;
      }
      case 'joint': {
        this.preview = null;
        if (cancelled || !s) break;
        this.completeJoint(a.kind, a.from, a.cur, dist(s, a.startScreen) < TAP_PX);
        break;
      }
    }
  }

  private completeJoint(kind: JointKind, from: Endpoint, cur: Vec, isTap: boolean) {
    const st = store();
    const world = getWorld();
    const tool = st.tool;
    if (kind === 'hinge' || kind === 'weld') {
      const p = from.world;
      const ids = world.objectsAt(p);
      if (!ids.length) {
        st.showToast(kind === 'weld' ? 'Tap where two objects overlap to weld them' : 'Tap on an object to pin it');
        return;
      }
      const motor = tool.type === 'joint' && tool.motor;
      const extra: Partial<JointDef> = motor ? { motor: true, motorSpeed: 40, motorTorque: 60 } : {};
      const top = world.body(ids[0])!;
      const pb = toLocal(p, top.position, top.angle);
      if (ids.length >= 2) {
        const under = world.body(ids[1])!;
        st.addJoint(makeJoint(kind, ids[1], ids[0], toLocal(p, under.position, under.angle), pb, extra));
      } else {
        st.addJoint(makeJoint(kind, null, ids[0], { ...p }, pb, extra));
        if (kind === 'hinge' && !motor) st.showToast('Pinned to the background');
      }
      return;
    }
    if (isTap) {
      st.showToast('Drag from one point to another to connect them');
      return;
    }
    const to = this.endpointAt(cur, from.id);
    if (!from.id && !to.id) {
      st.showToast('Start or end the connection on an object');
      return;
    }
    const L = dist(from.world, to.world);
    if (L < 4) return;
    st.addJoint(makeJoint(kind, from.id, to.id, from.local, to.local, { length: L }));
  }

  private eraseAt(p: Vec) {
    const st = store();
    const world = getWorld();
    const id = world.objectsAt(p)[0];
    if (id) {
      st.setTransient((sc) => ({
        ...sc,
        objects: sc.objects.filter((o) => o.id !== id),
        joints: sc.joints.filter((j) => j.a !== id && j.b !== id),
      }));
      st.select({
        objects: st.selection.objects.filter((x) => x !== id),
        joints: st.selection.joints,
      });
      return;
    }
    const jid = world.jointAt(p, 10 / st.camera.zoom);
    if (jid) st.setTransient((sc) => ({ ...sc, joints: sc.joints.filter((j) => j.id !== jid) }));
  }

  // ─── Hover & previews ─────────────────────────────────────────────────────

  private updateHover(p: Vec, pointerType: string) {
    const st = store();
    const world = getWorld();
    const tool = st.tool;
    if (pointerType === 'touch') return;

    this.hoverObj = null;
    this.hoverJoint = null;
    let cursor = 'default';

    if (tool.type === 'select' || tool.type === 'erase') {
      this.hoverObj = world.objectsAt(p)[0] ?? null;
      if (!this.hoverObj) this.hoverJoint = world.jointAt(p, 10 / st.camera.zoom);
      if (tool.type === 'select') {
        if (st.mode === 'build' && st.selection.objects.length === 1) {
          const body = world.body(st.selection.objects[0]);
          if (body) {
            const hd = handlesFor(body, st.camera.zoom);
            const r = (HANDLE_RADIUS + 3) / st.camera.zoom;
            if (dist(p, hd.rotate) < r) cursor = 'grab';
            else if (dist(p, hd.resize) < r) cursor = 'nwse-resize';
          }
        }
        if (cursor === 'default' && (this.hoverObj || this.hoverJoint)) {
          cursor = st.mode === 'play' ? 'grab' : this.hoverObj ? 'move' : 'pointer';
        }
        this.preview = null;
      } else {
        cursor = 'crosshair';
        this.preview = { type: 'eraser', p, r: 6 / st.camera.zoom };
      }
    } else if (tool.type === 'place') {
      cursor = 'copy';
      const at = this.snapPoint(p);
      const key = `${tool.item}:${Math.round(at.x)}:${Math.round(at.y)}`;
      if (key !== this.ghostKey) {
        this.ghostKey = key;
        const item = LIBRARY_BY_ID[tool.item];
        if (item) {
          const prefab = item.create(at);
          const items: { def: ObjDef; body: Matter.Body }[] = prefab.objects.map((def) => ({ def, body: createBody(def) }));
          this.preview = { type: 'ghost', items, joints: prefab.joints };
        }
      }
    } else if (tool.type === 'draw') {
      cursor = 'crosshair';
    } else if (tool.type === 'joint') {
      cursor = 'crosshair';
      this.hoverObj = world.objectsAt(p)[0] ?? null;
      if (tool.kind === 'pulley') this.updatePulleyPreview(p);
      else this.preview = { type: 'cursorDot', p: this.endpointAt(p).world, kind: tool.kind };
    } else if (tool.type === 'pan') {
      cursor = 'grab';
    }
    this.canvas.style.cursor = cursor;
  }

  private updatePulleyPreview(cursor: Vec) {
    const pts: Vec[] = [];
    if (this.pulley.a) pts.push(this.pulley.a.world);
    if (this.pulley.via) pts.push(this.pulley.via);
    this.preview = pts.length ? { type: 'pulley', points: pts, cursor } : { type: 'cursorDot', p: cursor, kind: 'pulley' };
  }

  /** Re-evaluates hover state (e.g. after zooming) using the last pointer position. */
  refreshHover() {
    if (this.lastPointer && !this.action && this.lastPointerType !== 'touch') {
      this.updateHover(this.toWorld(this.lastPointer), this.lastPointerType);
    }
  }

  get busy() {
    return this.action !== null;
  }

  private applyMove(
    sc: Scene,
    orig: Map<string, ObjDef>,
    origJoints: JointDef[],
    dx: number,
    dy: number,
  ): Scene {
    return {
      ...sc,
      objects: sc.objects.map((o) => {
        const od = orig.get(o.id);
        return od ? { ...o, x: od.x + dx, y: od.y + dy } : o;
      }),
      joints: sc.joints.map((j) => {
        const oj = origJoints.find((x) => x.id === j.id);
        if (!oj) return j;
        // Background anchors follow the object if every attached object is being moved.
        const aMoved = oj.a === null ? oj.b !== null && orig.has(oj.b) : false;
        const bMoved = oj.b === null ? oj.a !== null && orig.has(oj.a) : false;
        const shift = (v: Vec) => ({ x: v.x + dx, y: v.y + dy });
        const moveWorldAnchor = oj.kind === 'hinge' || oj.kind === 'weld';
        return {
          ...oj,
          pa: aMoved && moveWorldAnchor ? shift(oj.pa) : oj.pa,
          pb: bMoved && moveWorldAnchor ? shift(oj.pb) : oj.pb,
          pulley: oj.pulley && oj.a && oj.b && orig.has(oj.a) && orig.has(oj.b) ? shift(oj.pulley) : oj.pulley,
        };
      }),
    };
  }
}

/** Size patch for a uniform resize; also returns the factor actually applied. */
function scaledSize(o: ObjDef, f: number, snapOn: boolean): Partial<ObjDef> & { __f: number } {
  const q = (x: number, min: number) => {
    const v = Math.max(min, x);
    return snapOn ? Math.max(min, Math.round(v / 5) * 5) : Math.round(v * 10) / 10;
  };
  switch (o.kind) {
    case 'ball':
    case 'wheel':
    case 'magnet':
    case 'gear':
    case 'polygon': {
      const r = q((o.r ?? 20) * f, o.kind === 'gear' ? 15 : 4);
      return { r, __f: r / (o.r ?? 20) };
    }
    case 'path': {
      const s = clamp((o.scale ?? 1) * f, 0.1, 20);
      return { scale: s, __f: s / (o.scale ?? 1) };
    }
    default: {
      const w = q((o.w ?? 50) * f, 4);
      const realF = w / (o.w ?? 50);
      return { w, h: Math.max(4, Math.round((o.h ?? 50) * realF * 10) / 10), __f: realF };
    }
  }
}

/** After moving things in build mode, rest lengths follow the new geometry. */
export function fixJointLengths(sc: Scene, jointIds: string[]): Scene {
  if (!jointIds.length) return sc;
  const objs = new Map(sc.objects.map((o) => [o.id, o]));
  const anchor = (id: string | null, p: Vec) => {
    if (!id) return p;
    const o = objs.get(id);
    return o ? add({ x: o.x, y: o.y }, rotate(p, o.angle)) : p;
  };
  return {
    ...sc,
    joints: sc.joints.map((j) => {
      if (!jointIds.includes(j.id)) return j;
      const a = anchor(j.a, j.pa);
      const b = anchor(j.b, j.pb);
      switch (j.kind) {
        case 'rod':
          return { ...j, length: dist(a, b) };
        case 'rope':
        case 'chain':
          return { ...j, length: Math.max(j.length, dist(a, b)) };
        case 'pulley': {
          const via = j.pulley ?? a;
          return { ...j, length: Math.max(j.length, dist(a, via) + dist(b, via)) };
        }
        default:
          return j;
      }
    }),
  };
}
