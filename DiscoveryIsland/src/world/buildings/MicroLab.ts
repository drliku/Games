import * as THREE from 'three';
import { Assembler, Geo, type WorldContext } from '../Builder';
import type { BuildingSite } from '../Layout';
import type { BuildingInfo } from './types';

const C = {
  slab: 0xd5e4e0,
  wall: 0xf0f7f4,
  stripe: 0x7cc9c0,
  roof: 0xcfe8e4,
  tower: 0xe2f0ff,
  dome: 0xb8a6e8,
  glass: 0xa8e6f0,
  frame: 0x6c7a91,
  scope: 0x9a90d6,
  scopeLight: 0xf7f5ff,
  metal: 0x8a93a8,
};

/** Rounded science lab: porthole windows, bubbling tanks and a giant microscope on the roof. */
export function buildMicroLab(ctx: WorldContext, site: BuildingSite): BuildingInfo {
  const a = new Assembler(ctx, site.x, site.z, site.rotY, ctx.structures);

  a.box(C.slab, -0.2, 0, -0.3, 9.4, 0.22, 6.2);

  // Main block
  a.box(C.wall, 0.8, 0.22, -0.3, 7, 3.4, 5.6);
  a.box(C.stripe, 0.8, 2.45, -0.3, 7.08, 0.35, 5.68);
  a.box(C.roof, 0.8, 3.62, -0.3, 7.4, 0.25, 6.0);
  // Rounded corners
  for (const [cx, cz] of [[-2.7, 2.5], [4.3, 2.5], [4.3, -3.1]]) a.cyl(C.wall, cx, 0.22, cz, 0.35, 3.4, 10);

  // Tower with dome (flask-like silhouette)
  a.cyl(C.tower, -3.1, 0.22, -0.5, 1.7, 4.4, 16);
  a.cyl(C.stripe, -3.1, 3.3, -0.5, 1.74, 0.3, 16);
  a.part(ctx.structures, Geo.hemi(16), C.dome, -3.1, 4.62, -0.5, 3.6, 2.6, 3.6, 0, 0, 0, { flat: false });
  a.part(ctx.structures, Geo.sphere(8, 6), C.stripe, -3.1, 6.0, -0.5, 0.45, 0.45, 0.45, 0, 0, 0, { flat: false });

  // Porthole windows
  const porthole = (x: number, y: number, z: number, r: number) => {
    a.part(ctx.structures, Geo.cyl(12), C.glass, x, y, z, r * 2, 0.1, r * 2, Math.PI / 2, 0, 0, { flat: false });
    a.part(ctx.structures, Geo.torus(12), C.frame, x, y, z + 0.04, r * 2.1, r * 2.1, r * 2.1);
  };
  porthole(-3.1, 2.6, 1.2, 0.42);
  porthole(-1.4, 1.75, 2.52, 0.48);
  porthole(3.2, 1.75, 2.52, 0.48);

  // Sliding glass door + canopy
  a.box(C.frame, 0.8, 0.22, 2.48, 1.95, 2.55, 0.12);
  a.box(C.glass, 0.8, 0.22, 2.56, 1.6, 2.35, 0.06);
  a.box(C.frame, 0.8, 0.22, 2.6, 0.06, 2.35, 0.04);
  a.box(C.stripe, 0.8, 2.85, 2.95, 2.6, 0.14, 1.0);

  // Rooftop sign board on two posts
  for (const px of [-0.8, 2.4]) a.box(C.frame, px, 3.87, 2.2, 0.12, 0.5, 0.12);
  a.box(C.frame, 0.8, 4.2, 2.18, 4.2, 1.15, 0.12);
  a.sign('MICROBIOLOGY\nLAB', 0.8, 4.775, 2.25, 4.0, 1.0, '#7cc9c0', '#ffffff');

  // Giant microscope sculpture on the roof
  {
    const y = 3.87;
    const ox = 2.6;
    const oz = -1.1;
    a.box(C.scope, ox, y, oz, 1.5, 0.3, 1.2);
    a.part(ctx.structures, Geo.box(), C.scope, ox + 0.45, y + 1.05, oz, 0.4, 1.7, 0.45, 0, 0, 0.2);
    a.box(C.scopeLight, ox - 0.1, y + 0.9, oz, 0.95, 0.1, 0.85);
    a.part(ctx.structures, Geo.cyl(10), C.scopeLight, ox - 0.05, y + 1.9, oz, 0.5, 1.5, 0.5, 0, 0, 0.35, { flat: false });
    a.part(ctx.structures, Geo.cyl(10), C.scope, ox - 0.33, y + 2.7, oz, 0.36, 0.45, 0.36, 0, 0, 0.35, { flat: false });
    a.part(ctx.structures, Geo.cyl(8), C.metal, ox + 0.2, y + 1.15, oz, 0.22, 0.4, 0.22, 0, 0, 0.35);
  }
  // Roof vents
  a.cyl(C.metal, -0.8, 3.87, -2.0, 0.22, 0.6, 8);
  a.cyl(C.metal, 0.2, 3.87, -2.2, 0.16, 0.45, 8);

  // Decorations (not part of the shell) can dither out of the camera's way like other props.
  const p = new Assembler(ctx, site.x, site.z, site.rotY);

  // Bubbling specimen tanks flanking the door
  const tanks: Array<{ x: number; z: number }> = [];
  for (const tx of [-0.6, 2.2]) {
    const tz = 3.35;
    p.cyl(C.metal, tx, 0, tz, 0.42, 0.25, 12);
    p.cyl(0x6fd9a8, tx, 0.25, tz, 0.2, 0.08, 10, ctx.glow); // glowing liquid floor
    p.cyl(C.metal, tx, 1.65, tz, 0.42, 0.18, 12);
    p.colliderCircle(tx, tz, 0.45);
    tanks.push(p.toWorld(tx, tz));
  }
  addTanks(ctx, tanks);

  // Giant cell model on the lawn
  {
    const ox = -5.6;
    const oz = 3.4;
    p.cyl(0xd8d2e6, ox, 0, oz, 0.55, 0.45, 10);
    p.part(ctx.solid, Geo.sphere(14, 10), 0xffb8cc, ox, 1.35, oz, 1.8, 1.6, 1.8, 0, 0, 0, { flat: false });
    p.part(ctx.solid, Geo.sphere(10, 8), 0xb46fd6, ox + 0.25, 1.5, oz + 0.55, 0.75, 0.75, 0.75, 0, 0, 0, { flat: false });
    for (const [px, py, pz] of [[-0.5, 1.7, 0.6], [0.6, 1.1, 0.55], [-0.35, 1.0, 0.7]]) {
      p.part(ctx.solid, Geo.sphere(6, 4), 0x8fdcb0, ox + px, py, oz + pz, 0.32, 0.18, 0.18);
    }
    p.colliderCircle(ox, oz, 1.0);
  }

  // The low slab is a step you walk onto; the block, corners and tower are walls.
  a.colliderBox(-0.2, -0.3, 9.4, 6.2, 0, 0.22);
  a.colliderBox(0.8, -0.3, 7.1, 5.7);
  for (const [cx, cz] of [[-2.7, 2.5], [4.3, 2.5], [4.3, -3.1]]) a.colliderCircle(cx, cz, 0.38);
  a.colliderCircle(-3.1, -0.5, 1.75);
  a.cameraBlockBox(0.8, -0.3, 7.1, 5.7);
  a.cameraBlockCircle(-3.1, -0.5, 1.75);

  // On the slab, right in front of the sliding door.
  const entrance = a.toWorld(0.8, 3.3);
  return { id: site.id, label: site.label, entrance, facing: site.rotY + Math.PI, interactRadius: 1.5 };
}

/** See-through specimen tanks with rising bubbles. */
function addTanks(ctx: WorldContext, tanks: Array<{ x: number; z: number }>): void {
  const glassGeo = new THREE.CylinderGeometry(0.36, 0.36, 1.4, 14, 1, true);
  const glassMat = new THREE.MeshBasicMaterial({
    color: 0x9ff0c8,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (const t of tanks) {
    const glass = new THREE.Mesh(glassGeo, glassMat);
    glass.position.set(t.x, 0.95, t.z);
    glass.renderOrder = 2;
    ctx.dynamicRoot.add(glass);
  }

  const perTank = 7;
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.07, 0), mat, perTank * tanks.length);
  ctx.dynamicRoot.add(mesh);
  const m = new THREE.Matrix4();
  ctx.updaters.push((t) => {
    let i = 0;
    tanks.forEach((tank, ti) => {
      for (let b = 0; b < perTank; b++) {
        const phase = (t * 0.45 + b / perTank + ti * 0.37) % 1;
        const wob = Math.sin(t * 5 + b * 2) * 0.1;
        const s = 0.7 + 0.5 * Math.sin(b * 7.1);
        m.makeScale(s, s, s);
        m.setPosition(tank.x + wob + (b % 3 - 1) * 0.1, 0.35 + phase * 1.25, tank.z + ((b * 13) % 3 - 1) * 0.1);
        mesh.setMatrixAt(i++, m);
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
  });
}
