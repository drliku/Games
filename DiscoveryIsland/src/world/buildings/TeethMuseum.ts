import { Assembler, Geo, type WorldContext } from '../Builder';
import type { BuildingSite } from '../Layout';
import type { BuildingInfo } from './types';

const C = {
  wall: 0xfbf7f2,
  plinth: 0xe6e0e8,
  gum: 0xf3a1b0,
  gumDark: 0xd97e90,
  mint: 0x8fd9c8,
  mintDark: 0x6fbfac,
  door: 0x6fb6e8,
  doorFrame: 0xffffff,
  glass: 0xbfe6f5,
  tooth: 0xffffff,
};

/** A bright white museum with pink "gum" trim and a giant smiling tooth on the roof. */
export function buildTeethMuseum(ctx: WorldContext, site: BuildingSite): BuildingInfo {
  const a = new Assembler(ctx, site.x, site.z, site.rotY, ctx.structures);

  // Base + steps
  a.box(C.plinth, 0, 0, 0.3, 10.6, 0.45, 8.0);
  a.box(C.plinth, 0, 0, 4.55, 4.2, 0.3, 0.5);
  a.box(C.plinth, 0, 0, 4.95, 3.8, 0.15, 0.4);

  // Hall, gum band and flat mint roof
  a.box(C.wall, 0, 0.45, -0.7, 10, 4.0, 6);
  a.box(C.gum, 0, 4.45, -0.7, 10.2, 0.6, 6.2);
  for (let x = -4.5; x <= 4.5; x += 1.5) a.part(ctx.structures, Geo.sphere(8, 5), C.gumDark, x, 4.45, 2.42, 0.9, 0.5, 0.3);
  a.box(C.mint, 0, 5.05, -0.7, 10.6, 0.3, 6.6);
  a.box(C.mintDark, 0, 0.45, 2.31, 10.02, 0.4, 0.04);

  // Giant smiling molar on the roof
  {
    const y = 5.35;
    const z = -0.9;
    a.part(ctx.structures, Geo.sphere(16, 12), C.tooth, 0, y + 1.6, z, 3.2, 2.6, 2.8, 0, 0, 0, { flat: false });
    for (const [x, dz] of [[-0.8, -0.7], [0.8, -0.7], [-0.8, 0.7], [0.8, 0.7]]) {
      a.part(ctx.structures, Geo.sphere(12, 8), C.tooth, x, y + 2.75, z + dz, 1.3, 1.0, 1.3, 0, 0, 0, { flat: false });
    }
    for (const x of [-0.75, 0.75]) a.part(ctx.structures, Geo.cone(10), C.tooth, x, y + 0.55, z, 1.0, 1.1, 1.0, Math.PI, 0, 0, { flat: false });
    for (const x of [-0.6, 0.6]) {
      a.part(ctx.structures, Geo.sphere(8, 6), 0x2b2b38, x, y + 1.95, z + 1.38, 0.26, 0.36, 0.12);
      a.part(ctx.structures, Geo.sphere(6, 4), 0xffffff, x + 0.06, y + 2.05, z + 1.44, 0.08, 0.1, 0.04);
      a.part(ctx.structures, Geo.sphere(8, 5), 0xffb3c1, x * 1.6, y + 1.5, z + 1.3, 0.4, 0.22, 0.1);
    }
    // Smile: little beads along a downward curve.
    for (let i = 0; i <= 6; i++) {
      const t = (i / 6 - 0.5) * 2;
      a.part(ctx.structures, Geo.sphere(6, 4), 0x2b2b38, t * 0.42, y + 1.62 - (1 - t * t) * 0.2, z + 1.42 - t * t * 0.05, 0.14, 0.12, 0.08);
    }
    // A sparkle, because it's very clean.
    a.part(ctx.glow, Geo.octa(), 0xfff6a8, 1.9, y + 3.1, z + 0.6, 0.45, 0.7, 0.12);
  }

  // Door with a rounded top
  a.box(C.doorFrame, 0, 0.45, 2.32, 2.0, 2.5, 0.2);
  a.part(ctx.structures, Geo.halfCyl(10), C.doorFrame, 0, 2.95, 2.32, 2.0, 1.9, 0.2);
  a.box(C.door, 0, 0.45, 2.42, 1.5, 2.4, 0.12);
  a.part(ctx.structures, Geo.halfCyl(10), C.door, 0, 2.85, 2.42, 1.5, 1.4, 0.12);
  a.box(0x4f8fc0, 0, 0.45, 2.5, 0.06, 2.4, 0.04);

  // Round "porthole" windows
  for (const x of [-3.2, 3.2]) {
    a.part(ctx.structures, Geo.cyl(16), C.mint, x, 2.3, 2.34, 1.4, 0.14, 1.4, Math.PI / 2, 0, 0, { flat: false });
    a.part(ctx.structures, Geo.cyl(16), C.glass, x, 2.3, 2.4, 1.1, 0.06, 1.1, Math.PI / 2, 0, 0, { flat: false });
  }
  for (const side of [-1, 1]) {
    for (const z of [-2.4, 0.6]) {
      a.part(ctx.structures, Geo.cyl(16), C.mint, side * 5.02, 2.3, z, 1.3, 0.14, 1.3, 0, 0, Math.PI / 2, { flat: false });
      a.part(ctx.structures, Geo.cyl(16), C.glass, side * 5.08, 2.3, z, 1.0, 0.06, 1.0, 0, 0, Math.PI / 2, { flat: false });
    }
  }

  a.sign('TEETH MUSEUM', 0, 3.85, 2.36, 6.4, 0.7, '#f3a1b0', '#ffffff');

  // Decorations beside the porch (they dither out of the camera's way like other props).
  const p = new Assembler(ctx, site.x, site.z, site.rotY);
  // Giant toothbrush on a stand
  {
    const ox = -7.4;
    const oz = 2.8;
    p.cyl(C.mint, ox, 0, oz, 0.9, 0.4, 14);
    p.part(ctx.solid, Geo.box(), 0x6fb6e8, ox, 2.2, oz, 0.38, 3.8, 0.28, 0, 0, 0.18);
    p.part(ctx.solid, Geo.box(), 0xffffff, ox - 0.5, 3.95, oz, 0.6, 0.8, 0.44, 0, 0, 0.18);
    for (let k = 0; k < 4; k++) p.part(ctx.solid, Geo.box(), k % 2 ? 0x8fd9c8 : 0xffffff, ox - 0.88, 3.7 + k * 0.18, oz, 0.36, 0.14, 0.4, 0, 0, 0.18);
    p.colliderCircle(ox, oz, 0.95);
  }
  // Giant toothpaste tube
  {
    const ox = 7.4;
    const oz = 2.8;
    p.part(ctx.solid, Geo.cyl(14), 0xffffff, ox, 0.55, oz, 1.1, 2.4, 1.1, 0, 0.3, Math.PI / 2, { flat: false });
    p.part(ctx.solid, Geo.box(), 0xffffff, ox - 1.25, 0.55, oz, 0.2, 0.9, 1.1, 0, 0.3, 0);
    p.part(ctx.solid, Geo.cyl(14), 0xe0607a, ox + 0.65, 0.55, oz, 1.12, 0.8, 1.12, 0, 0.3, Math.PI / 2, { flat: false });
    p.part(ctx.solid, Geo.cyl(10), C.mint, ox + 1.4, 0.55, oz, 0.5, 0.35, 0.5, 0, 0.3, Math.PI / 2, { flat: false });
    // A blob of striped paste squeezed out.
    p.part(ctx.solid, Geo.sphere(10, 8), 0xffffff, ox + 1.85, 0.3, oz, 0.6, 0.4, 0.5, 0, 0, 0, { flat: false });
    p.part(ctx.solid, Geo.sphere(8, 6), 0x8fd9c8, ox + 1.9, 0.45, oz, 0.4, 0.25, 0.3, 0, 0, 0, { flat: false });
    p.colliderBox(ox, oz, 3.4, 1.2, 0.3);
  }

  // Walkable plinth + porch, reached by the two front steps.
  a.colliderBox(0, 0.3, 10.6, 8.0, 0, 0.45);
  a.colliderBox(0, 4.55, 4.2, 0.5, 0, 0.3);
  a.colliderBox(0, 4.95, 3.8, 0.4, 0, 0.15);
  a.colliderBox(0, -0.7, 10, 6);
  a.cameraBlockBox(0, -0.7, 10, 6);

  const entrance = a.toWorld(0, 3.4);
  return { id: site.id, label: site.label, entrance, facing: site.rotY + Math.PI, interactRadius: 1.5 };
}
