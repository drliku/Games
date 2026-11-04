import { Assembler, Geo, type WorldContext } from './Builder';
import { RANCH } from './Layout';

export interface Stall {
  /** Where the horse stands and which way it faces (toward the aisle). */
  x: number;
  z: number;
  yaw: number;
  name: string;
  /** Spot in the aisle in front of the stall door (for petting). */
  doorX: number;
  doorZ: number;
}

export interface RanchGrounds {
  stalls: Stall[];
  /** Where the cowboy paces outside the stable entrance. */
  patrol: [{ x: number; z: number }, { x: number; z: number }];
}

const HORSE_NAMES = [
  'Biscuit', 'Clover', 'Maple', 'Pepper', 'Willow', 'Juniper', 'Hazel', 'Ginger',
  'Tumbleweed', 'Daisy', 'Shadow', 'Comet', 'Sunny', 'Pebble', 'Cocoa',
];

const STALL_W = 1.9;
const RED = 0xc95b4f;
const RED_DARK = 0xa94a40;
const TRIM = 0xfff4e4;
const WOOD = 0xb98a5e;
const WOOD_DARK = 0x8d6446;
const ROOF = 0x6f7d91;
const STRAW = 0xe6cd86;
const HAY = 0xf2cf6b;

/**
 * Shed-row stable: two rows of stalls facing an open aisle (open to the sky so
 * the over-the-shoulder camera always fits). Each stall has a back wall,
 * partitions, a straw floor, a half door with a name plate and a sloped roof.
 */
export function buildRanchGrounds(ctx: WorldContext): RanchGrounds {
  const { x0, x1, z0, z1, aisleZ0, aisleZ1 } = RANCH;
  const stalls: Stall[] = [];

  // Row A (north) faces +Z; row B (south) faces −Z. Row B's last slot is the feed room.
  const rows = [
    { back: z0, door: aisleZ0, dir: 1, count: 8 },
    { back: z1, door: aisleZ1, dir: -1, count: 7 },
  ];

  for (const row of rows) {
    const depth = Math.abs(row.door - row.back);
    const midZ = (row.back + row.door) / 2;
    const len = x1 - x0;
    const a = new Assembler(ctx, (x0 + x1) / 2, midZ, 0);
    const toward = (d: number) => row.dir * d; // local offset toward the aisle

    // Straw floor + back wall with a white trim band.
    a.box(STRAW, 0, 0, 0, len, 0.04, depth);
    a.box(RED, 0, 0, toward(-depth / 2), len + 0.2, 3.05, 0.16, 0, ctx.structures);
    a.box(TRIM, 0, 2.95, toward(-depth / 2 + 0.09), len + 0.2, 0.12, 0.04, 0, ctx.structures);

    // Sloped roof over the back of the stalls (high at the back, low toward the aisle).
    const roofDepth = depth * 0.8;
    const tilt = Math.atan2(0.5, roofDepth);
    a.part(ctx.solid, Geo.box(), ROOF, 0, 2.9, toward(-depth / 2 + roofDepth / 2 - 0.1), len + 0.5, 0.12, roofDepth + 0.3, row.dir * tilt, 0, 0);
    a.part(ctx.solid, Geo.box(), 0x5d6a7e, 0, 2.84, toward(-depth / 2 + roofDepth / 2 - 0.1), len + 0.52, 0.06, roofDepth + 0.32, row.dir * tilt, 0, 0);

    // Header beam along the stall fronts carrying the name plates.
    a.box(WOOD_DARK, 0, 2.5, toward(depth / 2 - 0.06), len, 0.24, 0.14);

    for (let i = 0; i <= 8; i++) {
      const px = -len / 2 + i * STALL_W;
      const isEnd = i === 0 || i === 8;
      // Partition between stalls (ends are full barn walls).
      a.box(isEnd ? RED : WOOD, px, 0, 0, 0.12, isEnd ? 2.75 : 1.7, depth, 0, isEnd ? ctx.structures : ctx.solid);
      // Front post holding the header.
      a.box(WOOD_DARK, px, 0, toward(depth / 2 - 0.06), 0.16, 2.6, 0.16);
    }

    for (let i = 0; i < 8; i++) {
      const sx = -len / 2 + (i + 0.5) * STALL_W;
      const doorZ = toward(depth / 2 - 0.06);
      const feedRoom = row.count === 7 && i === 7;
      const doorH = feedRoom ? 2.3 : 1.15;
      // Stall door: red with a white "Z" brace (the classic barn look).
      a.box(feedRoom ? RED_DARK : RED, sx, 0.05, doorZ, STALL_W - 0.22, doorH, 0.08);
      const face = doorZ + toward(0.05);
      a.part(ctx.solid, Geo.box(), TRIM, sx, 0.05 + doorH - 0.08, face, STALL_W - 0.22, 0.09, 0.02);
      a.part(ctx.solid, Geo.box(), TRIM, sx, 0.13, face, STALL_W - 0.22, 0.09, 0.02);
      a.part(ctx.solid, Geo.box(), TRIM, sx, 0.05 + doorH / 2, face, 0.09, Math.hypot(STALL_W - 0.3, doorH - 0.2), 0.02, 0, 0, Math.atan2(STALL_W - 0.3, doorH - 0.2) * row.dir);

      const name = feedRoom ? 'FEED' : HORSE_NAMES[stalls.length];
      a.sign(name, sx, 2.5, toward(depth / 2 + 0.02), 1.0, 0.24, feedRoom ? '#8d5a3b' : '#fff4e4', feedRoom ? '#fff4e4' : '#7a4434', row.dir > 0 ? 0 : Math.PI);
      if (feedRoom) continue;

      // Horse stands lengthwise, nose just behind the half door.
      const world = a.toWorld(sx, toward(depth / 2 - 1.45));
      const door = a.toWorld(sx, toward(depth / 2 + 0.7));
      stalls.push({ x: world.x, z: world.z, yaw: row.dir > 0 ? 0 : Math.PI, name, doorX: door.x, doorZ: door.z });
    }

    // Player can't enter stalls: back wall, ends and the line of doors are walls.
    a.colliderBox(0, toward(-depth / 2), len + 0.2, 0.3);
    a.colliderBox(0, toward(depth / 2 - 0.06), len, 0.3);
    a.colliderBox(-len / 2, 0, 0.3, depth);
    a.colliderBox(len / 2, 0, 0.3, depth);
    a.cameraBlockBox(0, toward(-depth / 2), len + 0.2, 0.3);
  }

  // East end: a wall across the aisle with hay bales and a water barrel in front.
  {
    const aw = aisleZ1 - aisleZ0;
    const a = new Assembler(ctx, x1, (aisleZ0 + aisleZ1) / 2, Math.PI / 2);
    a.box(RED, 0, 0, 0, aw + 0.2, 2.75, 0.16, 0, ctx.structures);
    a.box(TRIM, 0, 1.0, -0.1, 1.4, 1.0, 0.04);
    a.box(0x9fd3e6, 0, 1.08, -0.11, 1.2, 0.84, 0.04);
    a.colliderBox(0, 0, aw + 0.2, 0.3);
    a.cameraBlockBox(0, 0, aw + 0.2, 0.3);

    const h = new Assembler(ctx, x1 - 0.9, (aisleZ0 + aisleZ1) / 2, Math.PI / 2);
    h.box(HAY, -0.6, 0, 0, 1.1, 0.6, 0.7);
    h.box(HAY, 0.6, 0, 0, 1.1, 0.6, 0.7);
    h.box(0xe8c25e, 0, 0.6, 0, 1.1, 0.6, 0.7, 0.3);
    h.colliderBox(-0.6, 0, 1.1, 0.7, 0, 0.6);
    h.colliderBox(0.6, 0, 1.1, 0.7, 0, 0.6);
    h.colliderBox(0, 0, 0.9, 0.6, 0.3, 1.2);
  }

  // Entrance arch over the west end of the aisle, facing the village.
  {
    const gz = (aisleZ0 + aisleZ1) / 2;
    const span = aisleZ1 - aisleZ0 + 0.4;
    const a = new Assembler(ctx, x0 - 0.35, gz, -Math.PI / 2);
    for (const side of [-1, 1]) {
      a.box(WOOD_DARK, side * (span / 2), 0, 0, 0.28, 3.3, 0.28);
      a.part(ctx.solid, Geo.cone(4), WOOD_DARK, side * (span / 2), 3.38, 0, 0.42, 0.3, 0.42, 0, Math.PI / 4, 0);
      a.colliderCircle(side * (span / 2), 0, 0.22);
    }
    a.box(WOOD_DARK, 0, 3.05, 0, span + 0.9, 0.24, 0.3);
    a.box(0xf3e2c0, 0, 2.35, 0.05, span - 0.3, 0.62, 0.08);
    // A free-standing arch, not a building wall: let it fade when it hides the player.
    a.sign('HORSE RANCH', 0, 2.66, 0.11, span - 0.45, 0.5, '#8d5a3b', '#fff3dc').userData.noCut = false;
  }

  return {
    stalls,
    patrol: [
      { x: x0 - 1.9, z: aisleZ0 - 1.4 },
      { x: x0 - 1.9, z: aisleZ1 + 2.4 },
    ],
  };
}
