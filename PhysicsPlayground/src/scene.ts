import type { JointDef, ObjDef, Scene } from './types';
import { STATIC_COLOR, makeObj } from './physics/catalog';
import { uid } from './utils/math';

export const DEFAULT_SETTINGS = { gravity: 1, gravityAngle: 0 };

export function makeGround(): ObjDef {
  return makeObj(
    { kind: 'box', name: 'Ground', x: 0, y: 420, w: 3200, h: 40, isStatic: true, color: STATIC_COLOR },
    'stone',
  );
}

export function blankScene(withGround = true): Scene {
  return {
    version: 1,
    objects: withGround ? [makeGround()] : [],
    joints: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

/** Basic validation for imported / stored scenes. */
export function parseScene(data: unknown): Scene | null {
  if (!data || typeof data !== 'object') return null;
  const s = data as Partial<Scene>;
  if (!Array.isArray(s.objects) || !Array.isArray(s.joints)) return null;
  const objects = s.objects.filter(
    (o): o is ObjDef =>
      !!o && typeof o.id === 'string' && typeof o.kind === 'string' && Number.isFinite(o.x) && Number.isFinite(o.y),
  );
  const ids = new Set(objects.map((o) => o.id));
  const joints = s.joints.filter(
    (j): j is JointDef =>
      !!j && typeof j.id === 'string' && (j.a === null || ids.has(j.a)) && (j.b === null || ids.has(j.b)),
  );
  return {
    version: 1,
    objects,
    joints,
    settings: { ...DEFAULT_SETTINGS, ...(s.settings ?? {}) },
  };
}

/**
 * Copies objects (and joints fully inside the copied set) with fresh ids, offset by dx/dy.
 * Joints anchored to the background are copied too, with their world point offset.
 */
export function cloneObjects(
  scene: Scene,
  ids: string[],
  dx: number,
  dy: number,
): { objects: ObjDef[]; joints: JointDef[] } {
  const map = new Map<string, string>();
  const objects: ObjDef[] = [];
  for (const o of scene.objects) {
    if (!ids.includes(o.id)) continue;
    const nid = uid('o');
    map.set(o.id, nid);
    objects.push({ ...o, id: nid, x: o.x + dx, y: o.y + dy });
  }
  const joints: JointDef[] = [];
  for (const j of scene.joints) {
    const aIn = j.a === null || map.has(j.a);
    const bIn = j.b === null || map.has(j.b);
    if (!aIn || !bIn) continue;
    if (j.a === null && j.b === null) continue;
    if ((j.a && !map.has(j.a)) || (j.b && !map.has(j.b))) continue;
    joints.push({
      ...j,
      id: uid('j'),
      a: j.a ? map.get(j.a)! : null,
      b: j.b ? map.get(j.b)! : null,
      pa: j.a ? j.pa : { x: j.pa.x + dx, y: j.pa.y + dy },
      pb: j.b ? j.pb : { x: j.pb.x + dx, y: j.pb.y + dy },
      pulley: j.pulley ? { x: j.pulley.x + dx, y: j.pulley.y + dy } : undefined,
    });
  }
  return { objects, joints };
}

export function sceneBounds(scene: Scene) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const extent = (o: ObjDef) => {
    let ext = Math.max(o.r ?? 0, Math.abs(o.w ?? 0) / 2, (o.h ?? 0) / 2, 20) * (o.scale ?? 1);
    if (o.points) for (const p of o.points) ext = Math.max(ext, Math.hypot(p.x, p.y) * (o.scale ?? 1));
    return ext;
  };
  // Huge fixed objects (grounds, floors) only count vertically so they don't dominate framing.
  const huge = (o: ObjDef) => o.isStatic && extent(o) > 700;
  const main = scene.objects.filter((o) => !huge(o));
  for (const o of main.length ? main : scene.objects) {
    const ext = Math.min(extent(o), 900);
    minX = Math.min(minX, o.x - ext);
    maxX = Math.max(maxX, o.x + ext);
    minY = Math.min(minY, o.y - Math.min(ext, 400));
    maxY = Math.max(maxY, o.y + Math.min(ext, 400));
  }
  for (const o of scene.objects) {
    if (!huge(o) || !main.length) continue;
    const top = o.y - Math.min(o.h ?? 40, 200) / 2;
    if (o.x - Math.abs(o.w ?? 0) / 2 < maxX && o.x + Math.abs(o.w ?? 0) / 2 > minX) maxY = Math.max(maxY, top + 30);
  }
  if (!Number.isFinite(minX)) return null;
  return { minX, minY, maxX, maxY };
}
