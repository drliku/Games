import * as THREE from 'three';
import type { EventBus } from '../core/EventBus';
import { toonMaterial } from '../render/materials';
import { planeSlots, type PlaneSlot } from './AirfieldData';
import { Assembler, Geo, trs, type WorldContext } from './Builder';
import { AIRFIELD } from './Layout';
import * as P from './Props';

const C = {
  hangar: 0xd9dde6,
  hangarRib: 0xb9c0cf,
  hangarDoor: 0x8fa3bf,
  door2: 0x7d92b0,
  coral: 0xf2776b,
  navy: 0x26305a,
  tower: 0xf3efe6,
  glass: 0x9fd6ea,
  roof: 0x5b6378,
  yellow: 0xf2c94c,
  white: 0xfafafa,
};

export interface AirfieldGrounds {
  /** Where each jet is parked (the models stream in later, see AirfieldPlanes). */
  slots: PlaneSlot[];
}

/**
 * The static half of the airfield: runway (with markings), parking lines,
 * hangars, control tower, visitor centre, the walkway with benches and lamps,
 * and a plaque in front of every jet.
 */
export function buildAirfieldGrounds(ctx: WorldContext, bus: EventBus): AirfieldGrounds {
  const A = AIRFIELD;
  buildRunway(ctx);

  const slots = planeSlots();
  for (const s of slots) {
    const dir = s.row === 'north' ? 1 : -1; // nose direction along Z
    // Yellow lead-in line under the centre line, and a stop bar at the nose.
    ctx.solid.add(Geo.box(), trs(s.x, 0.012, (s.z + A.walkZ) / 2 - dir * 2, 0.32, 0.02, Math.abs(A.walkZ - s.z) + s.length / 2 - 2), C.yellow, { jitter: 0 });
    ctx.solid.add(Geo.box(), trs(s.noseX, 0.012, s.noseZ + dir * 1.2, 3.2, 0.02, 0.32), C.yellow, { jitter: 0 });
    // Fuselage collider (you can walk under the wings).
    const width = Math.max(2.0, s.length * (s.def.file === 11 ? 0.085 : 0.1));
    ctx.collision.addBox(s.x, s.z, width, s.length * 0.9, 0);

    // Plaque on the walkway side of the nose.
    const px = s.noseX + 2.2;
    const pz = s.noseZ + dir * 2.6;
    const a = new Assembler(ctx, px, pz, s.row === 'north' ? 0 : Math.PI);
    a.box(C.navy, 0, 0, 0, 0.14, 0.95, 0.14);
    a.part(ctx.solid, Geo.box(), C.navy, 0, 1.05, 0, 0.9, 0.06, 0.6, -0.55, 0, 0);
    const plate = a.sign(`${s.def.country.toUpperCase()}\n${shortName(s.def.name)}`, 0, 1.08, 0.04, 0.82, 0.5, '#f2776b', '#ffffff');
    plate.matrix.multiply(new THREE.Matrix4().makeRotationX(-0.55));
    a.colliderCircle(0, 0, 0.25);
    ctx.interactions.add({
      id: `plane-${s.def.file}`,
      label: shortName(s.def.name),
      verb: 'read about',
      x: px,
      z: pz + dir * 0.6,
      radius: 1.3,
      onInteract: () =>
        bus.emit('read-sign', {
          title: s.def.name,
          pages: [
            `${s.def.country} · length ${s.def.length} m · wingspan ${s.def.span} m. That's ${Math.round(s.def.length / 1.8)} explorers lined up nose to tail!`,
            ...s.def.facts,
          ],
        }),
    });
  }

  // Walkway between the rows: benches and lamps.
  for (let x = -84; x <= 84; x += 28) {
    P.lampPost(ctx, x, A.walkZ - 3.2);
    P.lampPost(ctx, x + 14, A.walkZ + 3.2);
    P.bench(ctx, x + 7, A.walkZ - 2.8, 0);
    P.bench(ctx, x + 21, A.walkZ + 2.8, Math.PI);
  }

  for (const h of A.hangars) buildHangar(ctx, h.x, h.z, h.w, h.d, A.hangars.indexOf(h) + 1);
  buildTower(ctx, A.tower.x, A.tower.z);
  buildVisitorCentre(ctx, bus, A.terminal.x, A.terminal.z);
  buildWindsock(ctx, A.runway.x0 - 6, A.runway.z1 + 4);
  buildWindsock(ctx, A.runway.x1 + 6, A.runway.z1 + 4);

  return { slots };
}

function shortName(name: string): string {
  return name.replace(/^(General Dynamics|Lockheed|Mikoyan|Sukhoi|Grumman|Convair|Tupolev|North American)\s+/, '').replace(/\s+".*"$/, '');
}

/** Asphalt strip with a canvas texture for the markings. */
function buildRunway(ctx: WorldContext): void {
  const r = AIRFIELD.runway;
  const w = r.x1 - r.x0;
  const d = r.z1 - r.z0;
  const tw = 2048;
  const th = Math.round((tw * d) / w);
  const canvas = document.createElement('canvas');
  canvas.width = tw;
  canvas.height = th;
  const g = canvas.getContext('2d')!;
  const u = tw / w; // px per unit
  g.fillStyle = '#5d6170';
  g.fillRect(0, 0, tw, th);
  // Speckled asphalt.
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)';
    g.fillRect(Math.random() * tw, Math.random() * th, 2, 2);
  }
  g.fillStyle = '#f4f4f0';
  // Side stripes
  g.fillRect(0, 0.6 * u, tw, 0.45 * u);
  g.fillRect(0, th - 1.05 * u, tw, 0.45 * u);
  // Centre-line dashes
  for (let x = 16 * u; x < tw - 16 * u; x += 9 * u) g.fillRect(x, th / 2 - 0.2 * u, 5 * u, 0.4 * u);
  // Threshold "piano keys" and touchdown bars at both ends
  for (const end of [0, 1]) {
    const x0 = end ? tw - 4.5 * u : 1.5 * u;
    for (let i = 0; i < 8; i++) {
      const y = (1.8 + i * 1.85) * u;
      g.fillRect(x0, y, 3 * u, 0.9 * u);
    }
    for (const off of [22, 34]) {
      const x = end ? tw - (off + 6) * u : off * u;
      g.fillRect(x, th / 2 - 4.2 * u, 6 * u, 1.1 * u);
      g.fillRect(x, th / 2 + 3.1 * u, 6 * u, 1.1 * u);
    }
  }
  // Runway numbers, read when landing: "09" on the west end, "27" on the east end.
  g.font = `900 ${Math.round(6.5 * u)}px "Arial Narrow", Arial, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.save();
  g.translate(10 * u, th / 2);
  g.rotate(Math.PI / 2);
  g.fillText('09', 0, 0);
  g.restore();
  g.save();
  g.translate(tw - 10 * u, th / 2);
  g.rotate(-Math.PI / 2);
  g.fillText('27', 0, 0);
  g.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const mat = toonMaterial({ map: tex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set((r.x0 + r.x1) / 2, 0.015, (r.z0 + r.z1) / 2);
  mesh.receiveShadow = true;
  mesh.name = 'runway';
  mesh.userData.noCut = true;
  mesh.userData.noShadow = true;
  ctx.dynamicRoot.add(mesh);

  // Edge lights
  for (let x = r.x0 + 2; x <= r.x1 - 2; x += 12) {
    for (const z of [r.z0 + 0.4, r.z1 - 0.4]) {
      ctx.solid.add(Geo.cyl(6), trs(x, 0.12, z, 0.22, 0.24, 0.22), 0x55596a);
      ctx.glow.add(Geo.box(), trs(x, 0.3, z, 0.18, 0.14, 0.18), x < r.x0 + 10 || x > r.x1 - 10 ? 0x9cff8a : 0xfff2b0);
    }
  }
}

function buildHangar(ctx: WorldContext, x: number, z: number, w: number, d: number, n: number): void {
  // Local frame: front (+Z) faces east toward the apron. Local width = world depth.
  const a = new Assembler(ctx, x, z, Math.PI / 2, ctx.structures);
  const width = d;
  const depth = w;
  const wallH = 2.2;
  const archH = 11;
  a.box(C.hangarRib, 0, 0, 0, width, wallH, depth);
  a.part(ctx.structures, Geo.halfCyl(16), C.hangar, 0, wallH, 0, width, archH * 2, depth, 0, 0, 0, { flat: false });
  // Ribs over the arch
  for (let i = -2; i <= 2; i++) {
    a.part(ctx.structures, Geo.halfCyl(16), C.hangarRib, 0, wallH, (i * depth) / 5, width + 0.3, archH * 2 + 0.3, 0.35, 0, 0, 0, { flat: false });
  }
  // Big sliding doors + number
  const doorW = width - 3;
  const doorH = wallH + archH * 0.72;
  for (let i = 0; i < 4; i++) {
    a.box(i % 2 ? C.hangarDoor : C.door2, -doorW / 2 + doorW / 8 + (i * doorW) / 4, 0, depth / 2 + 0.12, doorW / 4 - 0.1, doorH, 0.25);
  }
  a.box(C.navy, 0, doorH, depth / 2 + 0.15, doorW + 0.4, 0.5, 0.3);
  a.sign(`HANGAR ${n}`, 0, doorH + 2.4, depth / 2 + 0.05, 7, 1.6, '#26305a', '#f2776b');
  a.colliderBox(0, 0, width, depth + 0.6);
  a.cameraBlockBox(0, 0, width, depth + 0.6);
}

function buildTower(ctx: WorldContext, x: number, z: number): void {
  const a = new Assembler(ctx, x, z, -Math.PI / 2, ctx.structures);
  a.box(C.tower, 0, 0, 0, 7, 3.2, 7);
  a.box(C.coral, 0, 3.2, 0, 7.2, 0.3, 7.2);
  a.cyl(C.tower, 0, 3.4, 0, 1.9, 14, 12);
  for (const y of [7, 11, 15]) a.cyl(C.coral, 0, y, 0, 1.95, 0.35, 12);
  a.cyl(C.roof, 0, 17.4, 0, 3.6, 0.5, 12);
  a.cyl(C.glass, 0, 17.9, 0, 3.4, 2.8, 12);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    a.box(C.navy, Math.cos(ang) * 3.35, 17.9, Math.sin(ang) * 3.35, 0.2, 2.8, 0.2);
  }
  a.cyl(C.roof, 0, 20.7, 0, 3.9, 0.45, 12);
  a.cyl(C.navy, 0, 21.15, 0, 0.12, 4, 6);
  a.part(ctx.glow, Geo.sphere(6, 4), 0xff5a4f, 0, 25.3, 0, 0.45, 0.45, 0.45);
  a.box(C.navy, 0, 0, 3.55, 1.6, 2.4, 0.1); // door
  a.colliderBox(0, 0, 7.2, 7.2);
  a.cameraBlockBox(0, 0, 7.2, 7.2);
}

function buildVisitorCentre(ctx: WorldContext, bus: EventBus, x: number, z: number): void {
  // Front faces west, toward the apron.
  const a = new Assembler(ctx, x, z, -Math.PI / 2, ctx.structures);
  const W = 18;
  const D = 10;
  a.box(0xe9e4d8, 0, 0, 0, W + 0.6, 0.3, D + 0.6);
  a.box(C.tower, 0, 0.3, 0, W, 5, D);
  a.box(C.glass, 0, 0.6, D / 2 + 0.02, W - 3, 3.4, 0.08);
  for (let i = -3; i <= 3; i++) a.box(C.navy, (i * (W - 3)) / 6, 0.6, D / 2 + 0.07, 0.15, 3.4, 0.08);
  a.box(C.coral, 0, 5.3, 0, W + 1.4, 0.5, D + 1.4);
  a.box(C.roof, 0, 5.8, 0, W + 1, 0.3, D + 1);
  a.sign('AIRFIELD VISITOR CENTRE', 0, 4.65, D / 2 + 0.06, 10, 0.9, '#26305a', '#ffffff');
  a.box(C.navy, 0, 0.3, D / 2 + 0.1, 2.2, 3.0, 0.1);
  a.colliderBox(0, 0, W + 0.6, D + 0.6);
  a.cameraBlockBox(0, 0, W + 0.6, D + 0.6);
  const door = a.toWorld(0, D / 2 + 1.6);
  ctx.interactions.add({
    id: 'visitor-centre',
    label: 'the Visitor Centre',
    verb: 'read',
    x: door.x,
    z: door.z,
    radius: 1.6,
    onInteract: () =>
      bus.emit('read-sign', {
        title: 'Airfield Visitor Centre',
        pages: [
          'Welcome to the Jet Airfield! Fifteen famous jets from the Cold War era are parked along the walkway, all at their real size.',
          'The longest is the Tu-22M bomber at 42.5 m. The fastest, the SR-71 Blackbird, flew at over 3,500 km/h. Walk up to the plaque at each nose to learn more.',
          `Compare yourself: you are 1.8 m tall, so the Blackbird is about ${Math.round(32.7 / 1.8)} of you long!`,
        ],
      }),
  });
}

function buildWindsock(ctx: WorldContext, x: number, z: number): void {
  const a = new Assembler(ctx, x, z);
  a.cyl(C.navy, 0, 0, 0, 0.1, 5, 6);
  a.part(ctx.solid, Geo.torus(10), C.navy, 0, 5, 0.25, 0.9, 0.9, 0.9);
  for (let i = 0; i < 4; i++) {
    a.part(ctx.foliage, Geo.cyl(10), i % 2 ? C.white : 0xff8a3d, 0, 4.98, 0.6 + i * 0.6, 0.85 - i * 0.12, 0.6, 0.85 - i * 0.12, Math.PI / 2 - 0.15, 0, 0, {
      swayBase: 4.4,
      swayHeight: 1.5,
      swayScale: 1.2,
    });
  }
  a.colliderCircle(0, 0, 0.2);
}
