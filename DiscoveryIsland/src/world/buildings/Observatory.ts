import * as THREE from 'three';
import { toonMaterial } from '../../render/materials';
import { Assembler, Geo, trs, type WorldContext } from '../Builder';
import { MeshBatch } from '../MeshBatch';
import type { BuildingSite } from '../Layout';
import type { BuildingInfo } from './types';

const C = {
  patio: 0xe6dfd4,
  patioRim: 0xcfc6ba,
  base: 0xcfc6d8,
  wall: 0xf1e8f7,
  band: 0x9b8cc9,
  dome: 0xbccbe8,
  slit: 0x3c4066,
  scope: 0x4a4f7a,
  gold: 0xf2c75c,
  door: 0x4a4f7a,
  glass: 0xbfe0ff,
};

/** Round observatory with a slowly turning telescope dome. */
export function buildObservatory(ctx: WorldContext, site: BuildingSite): BuildingInfo {
  const a = new Assembler(ctx, site.x, site.z, site.rotY, ctx.structures);

  a.cyl(C.patioRim, 0, 0, 0, 5.35, 0.05, 28);
  a.cyl(C.patio, 0, 0, 0, 5.15, 0.07, 28);

  // Tower
  a.cyl(C.base, 0, 0, 0, 3.7, 0.35, 20);
  a.cyl(C.wall, 0, 0.35, 0, 3.3, 3.2, 20);
  a.cyl(C.band, 0, 2.9, 0, 3.36, 0.32, 20);
  a.cyl(C.band, 0, 3.4, 0, 3.42, 0.16, 20);

  // Round windows around the tower
  for (const ang of [-1.1, 1.1, 2.3, -2.3, Math.PI]) {
    const wx = Math.sin(ang) * 3.28;
    const wz = Math.cos(ang) * 3.28;
    a.part(ctx.structures, Geo.cyl(10), C.glass, wx, 1.9, wz, 0.75, 0.1, 0.75, Math.PI / 2, ang, 0, { flat: false });
    a.part(ctx.structures, Geo.torus(10), C.band, wx, 1.9, wz, 0.78, 0.78, 0.78, 0, ang, 0);
  }
  // Painted stars on the wall
  for (const [ang, y, s] of [[0.6, 1.2, 0.3], [-0.7, 2.4, 0.22], [1.6, 2.5, 0.25], [-1.7, 1.1, 0.28]]) {
    a.part(ctx.structures, Geo.octa(), C.gold, Math.sin(ang) * 3.32, y, Math.cos(ang) * 3.32, s, s, s * 0.4, 0, ang, Math.PI / 4);
  }

  // Entry vestibule with barrel roof
  a.box(C.wall, 0, 0.07, 3.55, 2.5, 2.88, 1.8);
  a.box(C.base, 0, 0.07, 4.75, 1.6, 0.15, 0.55); // doorstep
  a.part(ctx.structures, Geo.halfCyl(12), C.band, 0, 2.95, 3.6, 2.8, 1.3, 2.0, 0, 0, 0, { flat: false });
  a.box(C.band, 0, 0.35, 4.46, 1.5, 2.15, 0.06);
  a.box(C.door, 0, 0.35, 4.5, 1.2, 2.0, 0.06);
  a.part(ctx.structures, Geo.octa(), C.gold, 0, 1.75, 4.56, 0.32, 0.32, 0.1);
  a.box(C.band, 0, 2.85, 4.56, 3.6, 1.1, 0.1);
  a.sign('SPACE\nOBSERVATORY', 0, 3.4, 4.62, 3.4, 0.95, '#4a4f7a', '#f2c75c');

  // Decorations (not part of the shell) can dither out of the camera's way like other props.
  const p = new Assembler(ctx, site.x, site.z, site.rotY);

  // Planet sculpture + small telescope on the patio
  p.cyl(C.base, 3.5, 0.07, 3.1, 0.45, 0.65, 10);
  p.part(ctx.solid, Geo.sphere(14, 10), 0xf5a97f, 3.5, 1.5, 3.1, 1.4, 1.4, 1.4, 0, 0, 0, { flat: false });
  p.part(ctx.solid, Geo.torus(16), 0xf6d37a, 3.5, 1.5, 3.1, 2.2, 2.2, 1.0, 1.2, 0, 0.3);
  p.colliderCircle(3.5, 3.1, 0.75);

  // Small tripod telescope: three splayed legs, a head and a tube aimed at the sky.
  {
    const tx = -3.5;
    const tz = 3.1;
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2 + 0.3;
      const lx = Math.sin(ang) * 0.32;
      const lz = Math.cos(ang) * 0.32;
      // Splay: feet outward, tops leaning in toward the head.
      p.part(ctx.solid, Geo.cyl(4), C.wall, tx + lx, 0.6, tz + lz, 0.09, 1.25, 0.09, -Math.cos(ang) * 0.28, 0, Math.sin(ang) * 0.28);
    }
    p.part(ctx.solid, Geo.sphere(6, 4), C.slit, tx, 1.22, tz, 0.3, 0.3, 0.3);
    p.part(ctx.solid, Geo.cyl(8), C.scope, tx + 0.15, 1.5, tz + 0.15, 0.32, 1.3, 0.32, 0.75, Math.PI / 4, 0, { flat: false });
    p.part(ctx.solid, Geo.cyl(8), C.gold, tx + 0.15, 1.5, tz + 0.15, 0.36, 0.1, 0.36, 0.75, Math.PI / 4, 0, { flat: false });
    p.colliderCircle(tx, tz, 0.45);
  }

  // Turning dome: own mesh so it can rotate.
  const dome = new MeshBatch('observatory-dome', false, () => ctx.rng.next());
  const R = 3.35;
  dome.add(Geo.hemi(20), trs(0, 0, 0, R * 2, R * 2, R * 2), C.dome, { flat: false, jitter: 0 });
  for (let deg = 12; deg <= 86; deg += 12) {
    const th = (deg * Math.PI) / 180;
    dome.add(Geo.box(), trs(0, R * Math.sin(th), R * Math.cos(th), 0.95, 0.75, 0.12, -th, 0, 0), C.slit, { jitter: 0 });
  }
  dome.add(Geo.cyl(10), trs(0, 2.3, 1.75, 0.85, 3.6, 0.85, Math.PI / 4, 0, 0), C.scope, { flat: false });
  dome.add(Geo.cyl(10), trs(0, 3.2, 2.65, 0.98, 0.18, 0.98, Math.PI / 4, 0, 0), C.gold, { flat: false });
  dome.add(Geo.cyl(10), trs(0, 2.45, 1.9, 0.98, 0.14, 0.98, Math.PI / 4, 0, 0), C.gold, { flat: false });
  dome.add(Geo.cyl(4), trs(0, R + 0.4, 0, 0.08, 0.8, 0.08), C.gold);
  dome.add(Geo.sphere(8, 6), trs(0, R + 0.85, 0, 0.42, 0.42, 0.42), C.gold, { flat: false });
  const domeMesh = dome.build(toonMaterial({ vertexColors: true }))!;
  domeMesh.castShadow = true;
  domeMesh.receiveShadow = true;
  domeMesh.userData.noCut = true;
  const domePivot = new THREE.Group();
  domePivot.position.set(site.x, 3.56, site.z);
  domePivot.rotation.y = site.rotY;
  domePivot.add(domeMesh);
  ctx.dynamicRoot.add(domePivot);
  ctx.updaters.push((t) => {
    domeMesh.rotation.y = Math.sin(t * 0.12) * 0.6;
  });

  // Walkable: patio (0.07) → stone plinth ring around the tower (0.35) and the doorstep (0.22).
  a.colliderCircle(0, 0, 5.15, 0.07);
  a.colliderCircle(0, 0, 3.7, 0.35);
  a.colliderBox(0, 4.75, 1.6, 0.55, 0, 0.22);
  // Walls: tower + vestibule.
  a.colliderCircle(0, 0, 3.33);
  a.colliderBox(0, 3.55, 2.6, 1.9);
  a.cameraBlockCircle(0, 0, 3.33);
  a.cameraBlockBox(0, 3.55, 2.6, 1.9);

  const entrance = a.toWorld(0, 5.3);
  return { id: site.id, label: site.label, entrance, facing: site.rotY + Math.PI, interactRadius: 1.5 };
}
