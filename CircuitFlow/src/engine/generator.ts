// Puzzle generation: build a working circuit first, verify it with the
// electrical solver, then scramble tile orientations.
//
//  1. Grow a random closed loop on the grid (start from a 2×2 ring and push
//     edges outward). The battery sits on the loop.
//  2. Put bulbs on the loop (series).
//  3. Add branches between two loop cells that straddle a bulb, each holding
//     its own bulb (parallel).
//  4. Optionally replace straight wires with switches that must be closed,
//     and add "trap" branches with a switch that would short-circuit part of
//     the loop if closed.
//  5. Verify with the solver: the solution lights every bulb with no short;
//     flipping any switch breaks it. Otherwise reject and retry.
//  6. Fill free cells with decoy pieces, scramble rotatable tiles, and make
//     sure the starting position is not already solved.

import { evaluate, type Layout, type TileDef, type TileKind } from './circuit';
import { bit, dirBetween, isStraight, neighbor, popcount, rotateMask, turnsTo } from './grid';
import { Rng } from './rng';

export type Role = 'none' | 'essential' | 'trap' | 'decoy';

export interface GenConfig {
  w: number;
  h: number;
  /** How many times the starting 2×2 loop is grown (loop length = 4 + 2·loop). */
  loop: number;
  /** Bulbs placed on the main loop. */
  series: number;
  /** Extra branches, each with a bulb, wired in parallel to part of the loop. */
  parallel: number;
  /** Switches that must be closed. */
  switches: number;
  /** Branches with a switch that would short part of the circuit if closed. */
  traps: number;
  /** Fraction of free cells filled with decoy pieces (0..1). */
  decoys: number;
  /** Scramble only this many circuit tiles (gentle early levels). Default: all. */
  scramble?: number;
  /** Bulbs can be rotated (default true). */
  rotatableBulbs?: boolean;
  /** Allow four-way cross pieces among decoys. */
  cross?: boolean;
}

export interface Puzzle {
  id: string;
  seed: number;
  w: number;
  h: number;
  tiles: TileDef[];
  role: Role[];
  initialRot: number[];
  initialClosed: boolean[];
  /** Mask each circuit tile must show in the reference solution (-1 = don't care). */
  solutionMask: number[];
  solutionClosed: boolean[];
  /** Circuit cells ordered by distance from the battery (used by hints). */
  order: number[];
  /** Number of moves the reference solution needs from the start. */
  par: number;
  config: GenConfig;
  /** True if the generator had to simplify the requested config. */
  relaxed: boolean;
}

export const layoutOf = (p: Puzzle): Layout => ({ w: p.w, h: p.h, tiles: p.tiles });

const MIN_BRIGHTNESS = 0.1;

interface Circuit {
  mask: number[];
  kind: TileKind[];
  role: Role[];
  battery: number;
  plus: number;
}

function buildCircuit(cfg: GenConfig, rng: Rng): Circuit | null {
  const { w, h } = cfg;
  const n = w * h;
  const used = new Array<boolean>(n).fill(false);
  const mask = new Array<number>(n).fill(0);
  const kind = new Array<TileKind>(n).fill('empty');
  const role = new Array<Role>(n).fill('none');
  const id = (x: number, y: number) => y * w + x;
  const dir = (a: number, b: number) => dirBetween(w, a, b);

  // 1. Main loop.
  const x0 = rng.int(w - 1);
  const y0 = rng.int(h - 1);
  let cyc = [id(x0, y0), id(x0 + 1, y0), id(x0 + 1, y0 + 1), id(x0, y0 + 1)];
  cyc.forEach((c) => (used[c] = true));
  for (let s = 0; s < cfg.loop; s++) {
    let grown = false;
    for (let a = 0; a < 60 && !grown; a++) {
      const i = rng.int(cyc.length);
      const u = cyc[i];
      const v = cyc[(i + 1) % cyc.length];
      const d = dir(u, v);
      for (const p of rng.shuffle([(d + 1) & 3, (d + 3) & 3])) {
        const u2 = neighbor(w, h, u, p);
        const v2 = neighbor(w, h, v, p);
        if (u2 >= 0 && v2 >= 0 && !used[u2] && !used[v2]) {
          cyc.splice(i + 1, 0, u2, v2);
          used[u2] = used[v2] = true;
          grown = true;
          break;
        }
      }
    }
    if (!grown) return null;
  }
  const L = cyc.length;
  for (let k = 0; k < L; k++) {
    const c = cyc[k];
    mask[c] = bit(dir(c, cyc[(k + 1) % L])) | bit(dir(c, cyc[(k - 1 + L) % L]));
    kind[c] = 'wire';
    role[c] = 'essential';
  }

  // Battery, preferably on a straight piece of the loop.
  const straight = cyc.map((_, k) => k).filter((k) => isStraight(mask[cyc[k]]));
  const bi = straight.length ? rng.pick(straight) : rng.int(L);
  cyc = [...cyc.slice(bi), ...cyc.slice(0, bi)];
  const battery = cyc[0];
  kind[battery] = 'battery';
  const plus = dir(battery, cyc[1]);

  // 2. Series bulbs on the loop.
  const bulbIdx: number[] = [];
  const branches = cfg.parallel + cfg.traps;
  const inner = cyc.map((_, k) => k).filter((k) => k >= 2 && k <= L - 2);
  if (branches > 0) {
    if (!inner.length) return null;
    bulbIdx.push(rng.pick(inner));
  }
  const rest = rng.shuffle(cyc.map((_, k) => k).filter((k) => k >= 1 && !bulbIdx.includes(k)));
  while (bulbIdx.length < cfg.series) {
    const k = rest.pop();
    if (k === undefined) return null;
    bulbIdx.push(k);
  }
  for (const k of bulbIdx) kind[cyc[k]] = 'bulb';

  const isPlain = (c: number) => kind[c] === 'wire' && popcount(mask[c]) === 2;

  const findPath = (a: number, b: number): number[] | null => {
    const prev = new Map<number, number>();
    const queue: number[] = [];
    for (const d of rng.shuffle([0, 1, 2, 3])) {
      const s = neighbor(w, h, a, d);
      if (s >= 0 && !used[s] && !prev.has(s)) {
        prev.set(s, -1);
        queue.push(s);
      }
    }
    for (let qi = 0; qi < queue.length; qi++) {
      const cur = queue[qi];
      for (let d = 0; d < 4; d++) {
        if (neighbor(w, h, cur, d) === b) {
          const path = [cur];
          let p = prev.get(cur)!;
          while (p !== -1) {
            path.unshift(p);
            p = prev.get(p)!;
          }
          return path;
        }
      }
      for (const d of rng.shuffle([0, 1, 2, 3])) {
        const nb = neighbor(w, h, cur, d);
        if (nb >= 0 && !used[nb] && !prev.has(nb)) {
          prev.set(nb, cur);
          queue.push(nb);
        }
      }
    }
    return null;
  };

  // 3/4. Branches across a bulb on the loop.
  const addBranch = (withBulb: boolean, withSwitch: boolean, branchRole: Role): boolean => {
    const spans = rng.shuffle(bulbIdx.filter((k) => k >= 2 && k <= L - 2));
    for (const k of spans) {
      const pairs: [number, number][] = [];
      for (let i = 1; i < k; i++)
        for (let j = k + 1; j < L; j++) if (isPlain(cyc[i]) && isPlain(cyc[j])) pairs.push([i, j]);
      rng.shuffle(pairs);
      for (const [i, j] of pairs.slice(0, 40)) {
        const a = cyc[i];
        const b = cyc[j];
        const path = findPath(a, b);
        if (!path) continue;
        if (path.length < (withBulb ? 1 : 0) + (withSwitch ? 1 : 0)) continue;
        const seq = [a, ...path, b];
        const pm = path.map((c, t) => bit(dir(c, seq[t])) | bit(dir(c, seq[t + 2])));
        let bulbAt = -1;
        let switchAt = -1;
        if (withSwitch) {
          const opts = path.map((_, t) => t).filter((t) => isStraight(pm[t]));
          if (!opts.length) continue;
          switchAt = rng.pick(opts);
        }
        if (withBulb) {
          const opts = path.map((_, t) => t).filter((t) => t !== switchAt);
          if (!opts.length) continue;
          bulbAt = opts[Math.floor(opts.length / 2)];
        }
        path.forEach((c, t) => {
          used[c] = true;
          mask[c] = pm[t];
          kind[c] = t === bulbAt ? 'bulb' : t === switchAt ? 'switch' : 'wire';
          role[c] = branchRole;
        });
        mask[a] |= bit(dir(a, path[0]));
        mask[b] |= bit(dir(b, path[path.length - 1]));
        return true;
      }
    }
    return false;
  };

  for (let i = 0; i < cfg.parallel; i++) if (!addBranch(true, false, 'essential')) return null;
  for (let i = 0; i < cfg.traps; i++) if (!addBranch(false, true, 'trap')) return null;

  // Series switches on straight circuit wires.
  const switchable = rng.shuffle(
    mask.map((_, c) => c).filter((c) => role[c] === 'essential' && kind[c] === 'wire' && isStraight(mask[c])),
  );
  for (let i = 0; i < cfg.switches; i++) {
    const c = switchable.pop();
    if (c === undefined) return null;
    kind[c] = 'switch';
  }

  return { mask, kind, role, battery, plus };
}

function tilesFor(cfg: GenConfig, circ: Circuit): TileDef[] {
  return circ.kind.map((k, c) => {
    const base = circ.mask[c];
    switch (k) {
      case 'empty':
        return { kind: 'empty', base: 0, locked: true };
      case 'battery':
        return { kind: 'battery', base, locked: true, plus: circ.plus };
      case 'switch':
        return { kind: 'switch', base, locked: true };
      case 'bulb':
        return { kind: 'bulb', base, locked: cfg.rotatableBulbs === false };
      default:
        return { kind: 'wire', base, locked: false };
    }
  });
}

/** Verify the reference solution is a genuine, non-trivial circuit. */
export function verifySolution(layout: Layout, solutionClosed: boolean[]): boolean {
  const zero = new Array<number>(layout.tiles.length).fill(0);
  const res = evaluate(layout, zero, solutionClosed);
  if (!res.ok || res.bulbCount === 0) return false;
  for (let c = 0; c < layout.tiles.length; c++) {
    if (layout.tiles[c].kind === 'bulb' && res.brightness[c] < MIN_BRIGHTNESS) return false;
  }
  // Every switch must matter: flipping it has to break the circuit.
  for (let c = 0; c < layout.tiles.length; c++) {
    if (layout.tiles[c].kind !== 'switch') continue;
    const flipped = solutionClosed.slice();
    flipped[c] = !flipped[c];
    if (evaluate(layout, zero, flipped).ok) return false;
  }
  return true;
}

function circuitOrder(w: number, h: number, tiles: TileDef[], role: Role[], start: number): number[] {
  const seen = new Set([start]);
  const order = [start];
  for (let i = 0; i < order.length; i++) {
    const c = order[i];
    for (let d = 0; d < 4; d++) {
      if (!((tiles[c].base >> d) & 1)) continue;
      const nb = neighbor(w, h, c, d);
      if (nb >= 0 && !seen.has(nb) && (role[nb] === 'essential' || role[nb] === 'trap')) {
        seen.add(nb);
        order.push(nb);
      }
    }
  }
  return order;
}

function tryGenerate(cfg: GenConfig, rng: Rng, id: string, seed: number, relaxed: boolean): Puzzle | null {
  const circ = buildCircuit(cfg, rng);
  if (!circ) return null;
  const { w, h } = cfg;
  const n = w * h;
  const tiles = tilesFor(cfg, circ);
  const role = circ.role.slice();
  const solutionClosed = tiles.map((t, c) => t.kind === 'switch' && role[c] === 'essential');
  const layout: Layout = { w, h, tiles };
  if (!verifySolution(layout, solutionClosed)) return null;

  // Decoys can never touch the solved circuit: circuit tiles only open toward
  // each other in the solution, so decoys can't spoil it.
  for (let c = 0; c < n; c++) {
    if (tiles[c].kind !== 'empty' || !rng.chance(cfg.decoys)) continue;
    const r = rng.next();
    const shape = r < 0.36 ? 5 : r < 0.78 ? 3 : cfg.cross && r > 0.95 ? 15 : 7;
    tiles[c] = { kind: 'wire', base: shape, locked: false };
    role[c] = 'decoy';
  }

  const solutionMask = tiles.map((t, c) => (role[c] === 'essential' || role[c] === 'trap' ? t.base : -1));
  const rotatable = tiles.map((_, c) => c).filter((c) => tiles[c].kind !== 'empty' && !tiles[c].locked);
  const wrongTurns = (c: number) => [1, 2, 3].filter((k) => rotateMask(tiles[c].base, k) !== tiles[c].base);
  const essentialRot = rotatable.filter((c) => role[c] === 'essential' && wrongTurns(c).length > 0);
  const initialClosed = tiles.map((t, c) => t.kind === 'switch' && role[c] === 'trap');

  for (let attempt = 0; attempt < 30; attempt++) {
    const initialRot = new Array<number>(n).fill(0);
    if (cfg.scramble === undefined) {
      for (const c of rotatable) {
        const wrong = wrongTurns(c);
        initialRot[c] = role[c] === 'essential' && wrong.length && rng.chance(0.85) ? rng.pick(wrong) : rng.int(4);
      }
    } else {
      for (const c of rotatable) if (role[c] !== 'essential') initialRot[c] = rng.int(4);
      for (const c of rng.shuffle(essentialRot.slice()).slice(0, cfg.scramble)) initialRot[c] = rng.pick(wrongTurns(c));
    }
    if (evaluate(layout, initialRot, initialClosed).ok) continue;

    // Par: moves needed for the reference solution.
    const cost = (c: number) => Math.abs(turnsTo(tiles[c].base, initialRot[c], solutionMask[c]) ?? 0);
    let par = 0;
    const fixed = initialRot.slice();
    for (const c of rotatable) {
      if (role[c] !== 'essential') continue;
      par += cost(c);
      fixed[c] = 0;
    }
    par += tiles.filter((t, c) => t.kind === 'switch' && initialClosed[c] !== solutionClosed[c]).length;
    if (!evaluate(layout, fixed, solutionClosed).ok) {
      for (const c of rotatable) if (role[c] === 'trap') par += cost(c);
    }

    return {
      id,
      seed,
      w,
      h,
      tiles,
      role,
      initialRot,
      initialClosed,
      solutionMask,
      solutionClosed,
      order: circuitOrder(w, h, tiles, role, circ.battery),
      par,
      config: cfg,
      relaxed,
    };
  }
  return null;
}

/** Deterministically generate a solvable puzzle; simplifies the config only if it can't fit. */
export function generatePuzzle(config: GenConfig, seed: number, id = `p${seed}`): Puzzle {
  const rng = new Rng(seed);
  let cfg = { ...config };
  let relaxed = false;
  for (let round = 0; round < 40; round++) {
    for (let attempt = 0; attempt < 250; attempt++) {
      const p = tryGenerate(cfg, rng, id, seed, relaxed);
      if (p) return p;
    }
    relaxed = true;
    if (cfg.traps > 0) cfg = { ...cfg, traps: cfg.traps - 1 };
    else if (cfg.parallel > 0) cfg = { ...cfg, parallel: cfg.parallel - 1 };
    else if (cfg.switches > 0) cfg = { ...cfg, switches: cfg.switches - 1 };
    else if (cfg.series > 1) cfg = { ...cfg, series: cfg.series - 1 };
    else if (cfg.loop > 0) cfg = { ...cfg, loop: cfg.loop - 1 };
  }
  throw new Error(`Could not generate puzzle ${id}`);
}

/** Endless-mode config for a given board size. */
export function zenConfig(size: number, rng: Rng): GenConfig {
  const area = size * size;
  return {
    w: size,
    h: size,
    loop: Math.max(1, Math.floor(area * 0.2) + rng.int(2) - 1),
    series: 1 + rng.int(size >= 6 ? 3 : 2),
    parallel: size >= 5 ? rng.int(size >= 7 ? 3 : 2) + (size >= 6 ? 1 : 0) : rng.int(2),
    switches: size >= 5 ? rng.int(size >= 7 ? 3 : 2) : 0,
    traps: size >= 6 ? rng.int(2) : 0,
    decoys: 0.5 + rng.next() * 0.35,
    cross: size >= 6,
  };
}

export function zenPuzzle(size: number, seed: number): Puzzle {
  const rng = new Rng(seed ^ 0x5bd1e995);
  return generatePuzzle(zenConfig(size, rng), seed, `zen-${size}-${seed}`);
}
