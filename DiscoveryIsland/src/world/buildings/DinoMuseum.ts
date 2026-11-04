import { Assembler, Geo, type WorldContext } from '../Builder';
import type { BuildingSite } from '../Layout';
import type { BuildingInfo } from './types';

const C = {
  wall: 0xf4e3ba,
  plinth: 0xe3d3b4,
  column: 0xfbf3df,
  roof: 0x6fb6a8,
  roofTrim: 0x5ea395,
  door: 0x7a4b3a,
  doorFrame: 0xd9c49a,
  glass: 0xbfe6f5,
  dino: 0x8fcf7a,
  dinoDark: 0x6fb862,
  stone: 0xd6cfc4,
  bone: 0xfffaf0,
};

/** Classical-style museum with columns, a dinosaur statue and a fossil emblem. */
export function buildDinoMuseum(ctx: WorldContext, site: BuildingSite): BuildingInfo {
  const a = new Assembler(ctx, site.x, site.z, site.rotY, ctx.structures);

  // Base + steps
  a.box(C.plinth, 0, 0, 0.3, 10.6, 0.45, 8.0);
  a.box(C.plinth, 0, 0, 4.55, 4.2, 0.3, 0.5);
  a.box(C.plinth, 0, 0, 4.95, 3.8, 0.15, 0.4);

  // Main hall
  a.box(C.wall, 0, 0.45, -0.7, 10, 3.6, 5.6);
  a.box(C.roofTrim, 0, 0.45, -0.7, 10.08, 0.25, 5.68);

  // Portico columns
  for (const x of [-3.4, -1.3, 1.3, 3.4]) {
    a.box(C.column, x, 0.45, 3.6, 0.75, 0.2, 0.75);
    a.cyl(C.column, x, 0.65, 3.6, 0.28, 3.2, 10);
    a.box(C.column, x, 3.8, 3.6, 0.8, 0.25, 0.8);
  }

  // Entablature + pediment roof
  a.box(C.column, 0, 4.05, 0.3, 10.6, 0.85, 8.0);
  a.box(C.roofTrim, 0, 4.85, 0.3, 10.8, 0.12, 8.2);
  a.part(ctx.structures, Geo.prism(), C.roof, 0, 4.97, 0.3, 10.8, 1.9, 8.2);
  a.part(ctx.structures, Geo.prism(), C.column, 0, 5.08, 4.46, 8.6, 1.4, 0.1);

  // Fossil emblem on the pediment: a cartoon bone.
  a.part(ctx.structures, Geo.cyl(6), C.bone, 0, 5.6, 4.56, 0.18, 1.2, 0.18, 0, 0, Math.PI / 2);
  for (const sx of [-0.62, 0.62]) {
    for (const sy of [-0.1, 0.1]) a.part(ctx.structures, Geo.sphere(6, 4), C.bone, sx, 5.6 + sy, 4.56, 0.26, 0.26, 0.2);
  }

  // Door with arched top
  a.box(C.doorFrame, 0, 0.45, 2.12, 2.0, 2.5, 0.2);
  a.part(ctx.structures, Geo.halfCyl(10), C.doorFrame, 0, 2.95, 2.12, 2.0, 1.9, 0.2);
  a.box(C.door, 0, 0.45, 2.22, 1.5, 2.4, 0.12);
  a.part(ctx.structures, Geo.halfCyl(10), C.door, 0, 2.85, 2.22, 1.5, 1.4, 0.12);
  a.box(0x5e382b, 0, 0.45, 2.3, 0.06, 2.4, 0.04);
  a.part(ctx.structures, Geo.sphere(5, 4), 0xf2c75c, -0.25, 1.65, 2.32, 0.1, 0.1, 0.1);
  a.part(ctx.structures, Geo.sphere(5, 4), 0xf2c75c, 0.25, 1.65, 2.32, 0.1, 0.1, 0.1);

  // Windows: front and sides
  for (const x of [-2.35, 2.35]) {
    a.box(C.doorFrame, x, 1.2, 2.12, 0.95, 1.6, 0.14);
    a.box(C.glass, x, 1.3, 2.18, 0.7, 1.4, 0.06);
  }
  for (const side of [-1, 1]) {
    for (const z of [-2.4, 0.4]) {
      a.box(C.doorFrame, side * 5.02, 1.2, z, 0.14, 1.6, 1.2);
      a.box(C.glass, side * 5.08, 1.3, z, 0.06, 1.4, 0.95);
    }
  }

  // Banners on the outer columns (dino footprint motif)
  for (const [x, col] of [[-3.4, 0x8fcf7a], [3.4, 0xf3a56b]] as const) {
    a.box(col, x, 1.6, 4.0, 0.62, 1.5, 0.05);
    a.box(0xffffff, x, 2.25, 4.04, 0.24, 0.22, 0.02);
    for (const t of [-0.12, 0, 0.12]) a.box(0xffffff, x + t, 2.5, 4.04, 0.07, 0.12, 0.02);
  }

  a.sign('DINOSAUR MUSEUM', 0, 4.47, 4.32, 7.6, 0.72, '#6fb6a8', '#fffaf0');

  // Decorations (not part of the shell) can dither out of the camera's way like other props.
  const p = new Assembler(ctx, site.x, site.z, site.rotY);

  // Long-neck dinosaur statue on a pedestal
  {
    const ox = -7.8;
    const oz = 2.6;
    p.box(C.stone, ox, 0, oz, 3.8, 0.5, 1.9);
    const y0 = 0.5;
    p.part(ctx.solid, Geo.sphere(12, 8), C.dino, ox, y0 + 1.15, oz, 2.0, 1.25, 1.2, 0, 0, 0, { flat: false });
    for (const [lx, lz] of [[0.6, 0.38], [0.6, -0.38], [-0.6, 0.38], [-0.6, -0.38]]) {
      p.cyl(C.dinoDark, ox + lx, y0, oz + lz, 0.23, 0.95, 8);
    }
    p.part(ctx.solid, Geo.cyl(8), C.dino, ox + 1.15, y0 + 2.2, oz, 0.42, 1.9, 0.42, 0, 0, -0.55, { flat: false });
    p.part(ctx.solid, Geo.sphere(10, 7), C.dino, ox + 1.7, y0 + 3.1, oz, 0.75, 0.48, 0.48, 0, 0, -0.15, { flat: false });
    for (const side of [-1, 1]) p.part(ctx.solid, Geo.sphere(5, 4), 0x2b2b38, ox + 1.88, y0 + 3.2, oz + side * 0.2, 0.09, 0.11, 0.06);
    p.part(ctx.solid, Geo.cone(8), C.dino, ox - 1.7, y0 + 0.95, oz, 0.55, 2.0, 0.55, 0, 0, Math.PI / 2 + 0.3, { flat: false });
    for (const [sx, sy, sz] of [[0.2, 1.7, 0.3], [-0.4, 1.75, -0.2], [0.1, 1.85, -0.35], [-0.6, 1.6, 0.35]]) {
      p.part(ctx.solid, Geo.sphere(6, 4), C.dinoDark, ox + sx, y0 + sy, oz + sz, 0.32, 0.12, 0.32);
    }
    p.colliderBox(ox, oz, 3.8, 1.9, 0, 0.5); // pedestal: jump up onto it
    p.colliderBox(ox - 0.1, oz, 2.4, 1.0); // the dinosaur itself
  }

  // Nest of dinosaur eggs on the other side
  {
    const ox = 7.0;
    const oz = 3.0;
    p.part(ctx.solid, Geo.torus(10), 0xb88a5c, ox, 0.12, oz, 1.4, 1.4, 1.8, Math.PI / 2, 0, 0);
    for (const [ex, ez, tilt] of [[-0.25, 0.1, 0.2], [0.28, -0.05, -0.15], [0.02, -0.3, 0.05]]) {
      p.part(ctx.solid, Geo.sphere(8, 6), 0xfff4dc, ox + ex, 0.42, oz + ez, 0.42, 0.6, 0.42, 0, 0, tilt, { flat: false });
      p.part(ctx.solid, Geo.sphere(4, 3), 0x9fd38c, ox + ex + 0.1, 0.55, oz + ez + 0.17, 0.1, 0.1, 0.06);
    }
    p.colliderCircle(ox, oz, 0.85);
  }

  // Walkable plinth + porch, reached by the two front steps (0.15 → 0.3 → 0.45).
  a.colliderBox(0, 0.3, 10.6, 8.0, 0, 0.45);
  a.colliderBox(0, 4.55, 4.2, 0.5, 0, 0.3);
  a.colliderBox(0, 4.95, 3.8, 0.4, 0, 0.15);
  // Walls of the hall and the four columns.
  a.colliderBox(0, -0.6, 10, 5.8);
  a.cameraBlockBox(0, -0.6, 10, 5.8);
  for (const x of [-3.4, -1.3, 1.3, 3.4]) a.colliderCircle(x, 3.6, 0.38);

  // Stand on the porch in front of the door.
  const entrance = a.toWorld(0, 3.0);
  return { id: site.id, label: site.label, entrance, facing: site.rotY + Math.PI, interactRadius: 1.5 };
}
