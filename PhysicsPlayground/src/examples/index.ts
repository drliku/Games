import type { JointDef, MaterialId, ObjDef, Scene } from '../types';
import { LIBRARY_BY_ID, STATIC_COLOR, makeJoint, makeObj, type ObjInit } from '../physics/catalog';
import { DEFAULT_SETTINGS, makeGround } from '../scene';
import { gearTeeth } from '../physics/bodyFactory';

const obj = (init: ObjInit, material: MaterialId = 'wood'): ObjDef => makeObj(init, material);
const solid = (x: number, y: number, w: number, h: number, name = 'Platform'): ObjDef =>
  obj({ kind: 'box', name, x, y, w, h, isStatic: true, color: STATIC_COLOR }, 'stone');

/** Ramp whose bottom-left (or bottom-right when flipped) corner sits at (x, bottom). */
function ramp(left: number, bottom: number, w: number, h: number, flip = false): ObjDef {
  const sw = flip ? -w : w;
  const ox = left + w / 2;
  const oy = bottom - h / 2;
  return obj({ kind: 'ramp', name: 'Ramp', x: ox + sw / 6, y: oy + h / 6, w: sw, h, isStatic: true, color: STATIC_COLOR }, 'stone');
}

const scene = (objects: ObjDef[], joints: JointDef[] = []): Scene => ({
  version: 1,
  objects,
  joints,
  settings: { ...DEFAULT_SETTINGS },
});

function car(): Scene {
  const ground = makeGround();
  const objects: ObjDef[] = [ground];
  objects.push(ramp(-60, 400, 260, 70));
  objects.push(solid(290, 365, 180, 70, 'Plateau'));
  objects.push(ramp(380, 400, 220, 70, true));
  // crates to smash
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3 - (r > 1 ? 1 : 0); c++) {
      objects.push(obj({ kind: 'box', name: 'Crate', x: 820 + c * 42 + (r > 1 ? 21 : 0), y: 379 - r * 42, w: 40, h: 40, color: '#f59e0b' }));
    }
  }
  objects.push(obj({ kind: 'ball', name: 'Beach ball', x: 1100, y: 360, r: 34, color: '#ec4899' }, 'bouncy'));
  const prefab = LIBRARY_BY_ID.car.create({ x: -420, y: 352 });
  return scene([...objects, ...prefab.objects], prefab.joints);
}

function bridge(): Scene {
  const left = solid(-350, 550, 300, 300, 'Cliff');
  const right = solid(350, 550, 300, 300, 'Cliff');
  const floor = solid(0, 950, 2400, 40, 'Valley floor');
  const objects: ObjDef[] = [floor, left, right];
  const joints: JointDef[] = [];
  const n = 8;
  const span = 400;
  const pw = span / n;
  const planks: ObjDef[] = [];
  for (let i = 0; i < n; i++) {
    planks.push(obj({ kind: 'box', name: 'Bridge plank', x: -200 + pw / 2 + i * pw, y: 406, w: pw - 2, h: 12, color: '#b45309' }));
  }
  objects.push(...planks);
  joints.push(makeJoint('hinge', left.id, planks[0].id, { x: 150, y: -144 }, { x: -pw / 2, y: 0 }));
  for (let i = 0; i < n - 1; i++) {
    joints.push(makeJoint('hinge', planks[i].id, planks[i + 1].id, { x: pw / 2, y: 0 }, { x: -pw / 2, y: 0 }));
  }
  joints.push(makeJoint('hinge', planks[n - 1].id, right.id, { x: pw / 2, y: 0 }, { x: -150, y: -144 }));
  // a couple of loads
  const prefab = LIBRARY_BY_ID.car.create({ x: -400, y: 352 });
  prefab.joints.forEach((j) => (j.motorSpeed = 30));
  objects.push(obj({ kind: 'box', name: 'Weight', x: 420, y: 378, w: 44, h: 44, color: '#475569' }, 'metal'));
  return scene([...objects, ...prefab.objects], [...joints, ...prefab.joints]);
}

function pendulums(): Scene {
  const objects: ObjDef[] = [makeGround()];
  const joints: JointDef[] = [];
  objects.push(solid(0, 93, 260, 12, 'Frame'));
  const L = 200;
  for (let i = 0; i < 5; i++) {
    const px = -80 + i * 40;
    const ang = i === 0 ? (50 * Math.PI) / 180 : 0;
    const ball = obj(
      {
        kind: 'ball',
        name: 'Cradle ball',
        x: px - Math.sin(ang) * L,
        y: 100 + Math.cos(ang) * L,
        r: 20,
        color: '#94a3b8',
        restitution: 1,
        friction: 0,
        airFriction: 0,
      },
      'metal',
    );
    objects.push(ball);
    joints.push(makeJoint('rod', null, ball.id, { x: px, y: 100 }, { x: 0, y: 0 }, { length: L }));
  }
  // Double pendulum
  const b1 = obj({ kind: 'ball', name: 'Upper bob', x: 520, y: 100, r: 16, color: '#ef4444', airFriction: 0 }, 'metal');
  const b2 = obj({ kind: 'ball', name: 'Lower bob', x: 640, y: 100, r: 16, color: '#f59e0b', airFriction: 0 }, 'metal');
  objects.push(b1, b2);
  joints.push(makeJoint('rod', null, b1.id, { x: 400, y: 100 }, { x: 0, y: 0 }, { length: 120 }));
  joints.push(makeJoint('rod', b1.id, b2.id, { x: 0, y: 0 }, { x: 0, y: 0 }, { length: 120 }));
  // Spring pendulum
  const box = obj({ kind: 'box', name: 'Spring mass', x: -450, y: 280, w: 44, h: 44, color: '#10b981' });
  objects.push(box);
  joints.push(makeJoint('spring', null, box.id, { x: -450, y: 100 }, { x: 0, y: -22 }, { length: 110, stiffness: 0.02, damping: 0.005 }));
  // Rope swing
  const swing = obj({ kind: 'ball', name: 'Swing', x: -230, y: 200, r: 18, color: '#8b5cf6' }, 'rubber');
  objects.push(swing);
  joints.push(makeJoint('rope', null, swing.id, { x: -300, y: 60 }, { x: 0, y: 0 }, { length: 170 }));
  return scene(objects, joints);
}

function dominoes(): Scene {
  const objects: ObjDef[] = [makeGround()];
  objects.push(solid(-170, 210, 560, 20, 'Shelf'));
  objects.push(ramp(-710, 200, 260, 140, true));
  objects.push(obj({ kind: 'ball', name: 'Starter ball', x: -690, y: 30, r: 18, color: '#ef4444' }, 'metal'));
  for (let i = 0; i < 16; i++) {
    objects.push(obj({ kind: 'box', name: 'Domino', x: -380 + i * 32, y: 168, w: 12, h: 64, color: '#f8fafc' }));
  }
  // The last domino stands at the very edge of the shelf and topples onto the explosives below.
  objects.push(
    obj({ kind: 'tnt', name: 'Explosive', x: 150, y: 382, w: 36, h: 36, color: '#dc2626', power: 70, blastRadius: 240, trigger: 'impact', fuse: 3 }),
  );
  objects.push(
    obj({ kind: 'tnt', name: 'Explosive', x: 190, y: 382, w: 36, h: 36, color: '#dc2626', power: 70, blastRadius: 240, trigger: 'impact', fuse: 3 }),
  );
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 2; c++) {
      objects.push(obj({ kind: 'box', name: 'Crate', x: 300 + c * 42, y: 379 - r * 42, w: 40, h: 40, color: '#f59e0b' }));
    }
  }
  return scene(objects);
}

function catapult(): Scene {
  const objects: ObjDef[] = [makeGround()];
  const joints: JointDef[] = [];
  objects.push(obj({ kind: 'polygon', name: 'Pivot', sides: 3, r: 30, x: 0, y: 385, isStatic: true, color: STATIC_COLOR }, 'stone'));
  const arm = obj({ kind: 'box', name: 'Throwing arm', x: 60, y: 347, w: 320, h: 12, color: '#b45309' });
  const lip = obj({ kind: 'box', name: 'Lip', x: 214, y: 329, w: 8, h: 24, color: '#b45309' });
  const ball = obj({ kind: 'ball', name: 'Projectile', x: 195, y: 327, r: 13, color: '#ef4444' }, 'metal');
  const weight = obj({ kind: 'box', name: 'Drop weight', x: -88, y: -200, w: 54, h: 54, color: '#475569' }, 'metal');
  objects.push(arm, lip, ball, weight);
  joints.push(makeJoint('hinge', null, arm.id, { x: 0, y: 347 }, { x: -60, y: 0 }));
  joints.push(makeJoint('weld', arm.id, lip.id, { x: 154, y: -6 }, { x: 0, y: 12 }));
  // Target pyramid
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5 - r; c++) {
      objects.push(obj({ kind: 'box', name: 'Block', x: -430 + c * 42 + r * 21, y: 379 - r * 42, w: 40, h: 40, color: ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#06b6d4'][r] }));
    }
  }
  return scene(objects, joints);
}

function gears(): Scene {
  const objects: ObjDef[] = [makeGround()];
  const joints: JointDef[] = [];
  const mk = (x: number, y: number, r: number, angle: number, color: string) => {
    const g = obj({ kind: 'gear', name: 'Gear', x, y, r, angle, color }, 'metal');
    objects.push(g);
    return g;
  };
  const rA = 40;
  const rB = 28;
  const rC = 52;
  const nB = gearTeeth(rB);
  const nC = gearTeeth(rC);
  const A = mk(-150, 150, rA, 0, '#f59e0b');
  const B = mk(-150 + rA + rB + 10, 150, rB, Math.PI - Math.PI / nB, '#10b981');
  const cx = -150 + rA + rB + 10 + rB + rC + 10;
  const C = mk(cx, 150, rC, Math.PI - Math.PI / nC, '#6366f1');
  joints.push(makeJoint('hinge', null, A.id, { x: A.x, y: A.y }, { x: 0, y: 0 }, { motor: true, motorSpeed: 15, motorTorque: 100 }));
  joints.push(makeJoint('hinge', null, B.id, { x: B.x, y: B.y }, { x: 0, y: 0 }));
  joints.push(makeJoint('hinge', null, C.id, { x: C.x, y: C.y }, { x: 0, y: 0 }));
  // Balls drop onto the turning gears
  for (let i = 0; i < 6; i++) {
    objects.push(obj({ kind: 'ball', name: 'Ball', x: cx - 60 + i * 26, y: -40 - i * 30, r: 11 }, 'rubber'));
  }
  // Spinner off to the side
  const spinner = LIBRARY_BY_ID.motor.create({ x: -500, y: 300 });
  objects.push(...spinner.objects);
  joints.push(...spinner.joints);
  for (let i = 0; i < 4; i++) objects.push(obj({ kind: 'box', name: 'Box', x: -560 + i * 40, y: 200, w: 30, h: 30 }));
  return scene(objects, joints);
}

function forces(): Scene {
  const objects: ObjDef[] = [makeGround()];
  objects.push(
    obj({ kind: 'fan', name: 'Fan', x: -560, y: 330, w: 36, h: 70, isStatic: true, color: '#0ea5e9', strength: 70, range: 520, enabled: true }, 'metal'),
  );
  for (let i = 0; i < 6; i++) {
    objects.push(obj({ kind: 'ball', name: 'Balloon', x: -420 + i * 50, y: 380, r: 18, density: 0.00025 }, 'plastic'));
  }
  objects.push(
    obj({ kind: 'fan', name: 'Updraft', x: 300, y: 380, w: 30, h: 90, angle: -Math.PI / 2, isStatic: true, color: '#0ea5e9', strength: 60, range: 380, enabled: true }, 'metal'),
  );
  for (let i = 0; i < 4; i++) {
    const b = obj({ kind: 'ball', name: 'Balloon', x: 285 + (i % 2) * 30, y: 300 - i * 45, r: 16, color: '#f472b6' }, 'plastic');
    objects.push(b);
  }
  objects.push(
    obj({ kind: 'magnet', name: 'Attractor', x: -40, y: 170, r: 22, isStatic: true, color: '#8b5cf6', strength: 70, range: 320, enabled: true }, 'metal'),
  );
  for (let i = 0; i < 8; i++) {
    objects.push(obj({ kind: 'box', name: 'Cube', x: -200 + i * 45, y: 340, w: 22, h: 22 }, 'metal'));
  }
  // Balloons are very light so the air can carry them.
  objects.forEach((o) => {
    if (o.name === 'Balloon') o.density = 0.00025;
  });
  return scene(objects);
}

export interface Example {
  id: string;
  name: string;
  description: string;
  build: () => Scene;
}

export const EXAMPLES: Example[] = [
  { id: 'car', name: 'Motor car', description: 'A two-wheel-drive car, a jump and crates to smash.', build: car },
  { id: 'bridge', name: 'Rope bridge', description: 'Hinged planks spanning a gap. Will it hold?', build: bridge },
  { id: 'pendulum', name: 'Pendulum lab', description: "Newton's cradle, a chaotic double pendulum, a spring and a swing.", build: pendulums },
  { id: 'dominoes', name: 'Domino machine', description: 'A chain reaction ending with a bang.', build: dominoes },
  { id: 'catapult', name: 'Catapult', description: 'A falling weight flings a ball at a pyramid.', build: catapult },
  { id: 'gears', name: 'Gear train', description: 'A motor driving meshing gears, plus a spinner.', build: gears },
  { id: 'forces', name: 'Wind & attraction', description: 'Fans push light balloons; an attractor pulls cubes.', build: forces },
];
