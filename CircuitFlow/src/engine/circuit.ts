// Electrical circuit solver.
//
// Model (a deliberate simplification, explained to players in the Learn panel):
//  - Wires and closed switches are ideal conductors (zero resistance).
//  - Every bulb is an identical 1 Ω resistor.
//  - The battery is an ideal 1 V source between its + and − terminals.
//  - If + and − are joined through conductors alone, that is a short circuit.
//    Real batteries would push a dangerous current; in the game a protective
//    cut-out trips and nothing lights.
//
// Algorithm:
//  1. Every tile side is a "port". Conductors (wires, closed switches) merge
//     their ports; touching open sides of neighbouring tiles merge too. The
//     resulting union-find sets are electrical nodes.
//  2. Bulbs become resistors between two nodes; the battery fixes
//     V(+) = 1 and V(−) = 0.
//  3. Kirchhoff's current law is solved for every node connected to the
//     battery (a small Laplacian system). A bulb is lit when the voltage
//     across it is non-zero, so a bulb connected on one side only, or
//     bypassed by a wire, stays dark.

import { bit, dirsOf, has, neighbor, opposite, rotateDir, rotateMask } from './grid';

export type TileKind = 'empty' | 'wire' | 'battery' | 'bulb' | 'switch';

export interface TileDef {
  kind: TileKind;
  /** Connection mask at rotation 0. */
  base: number;
  /** Locked tiles can't be rotated (batteries, switches, fixed pieces). */
  locked: boolean;
  /** Battery only: direction of the + terminal at rotation 0. */
  plus?: number;
}

export interface Layout {
  w: number;
  h: number;
  tiles: TileDef[];
}

export type CircuitStatus = 'solved' | 'partial' | 'open' | 'short' | 'empty';

export interface EvalResult {
  status: CircuitStatus;
  /** All bulbs lit and no short circuit. */
  ok: boolean;
  short: boolean;
  bulbCount: number;
  litCount: number;
  /** Bulbs whose two terminals are wired together (bypassed / shorted out). */
  bypassedBulbs: number;
  /** Per cell: voltage across a bulb (0..1). */
  brightness: number[];
  lit: boolean[];
  /** Per cell, world-space sides that carry current. */
  live: number[];
  /** Per cell, world-space sides connected to a battery terminal (may carry no current). */
  charged: number[];
}

export const LIT_THRESHOLD = 0.01;

class UnionFind {
  private p: Int32Array;
  constructor(n: number) {
    this.p = new Int32Array(n);
    for (let i = 0; i < n; i++) this.p[i] = i;
  }
  find(x: number): number {
    while (this.p[x] !== x) {
      this.p[x] = this.p[this.p[x]];
      x = this.p[x];
    }
    return x;
  }
  union(a: number, b: number): void {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) this.p[ra] = rb;
  }
}

export function openMask(t: TileDef, rot: number): number {
  return t.kind === 'empty' ? 0 : rotateMask(t.base, rot);
}

/** Solve A·x = b in place with partial pivoting. */
function solveLinear(A: number[][], b: number[]): number[] {
  const n = b.length;
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(A[r][col]) > Math.abs(A[piv][col])) piv = r;
    if (Math.abs(A[piv][col]) < 1e-12) continue;
    [A[col], A[piv]] = [A[piv], A[col]];
    [b[col], b[piv]] = [b[piv], b[col]];
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = A[r][col] / A[col][col];
      if (f === 0) continue;
      for (let c = col; c < n; c++) A[r][c] -= f * A[col][c];
      b[r] -= f * b[col];
    }
  }
  return b.map((v, i) => (Math.abs(A[i][i]) < 1e-12 ? 0 : v / A[i][i]));
}

interface BulbInfo {
  cell: number;
  da: number;
  db: number;
  a: number;
  b: number;
}

export function evaluate(layout: Layout, rot: readonly number[], closed: readonly boolean[]): EvalResult {
  const { w, h, tiles } = layout;
  const n = w * h;
  const masks = tiles.map((t, i) => openMask(t, rot[i] ?? 0));
  const isConductor = (c: number) =>
    tiles[c].kind === 'wire' || (tiles[c].kind === 'switch' && !!closed[c]);

  const port = (c: number, d: number) => c * 4 + d;
  const uf = new UnionFind(n * 4);

  for (let c = 0; c < n; c++) {
    if (!isConductor(c)) continue;
    const ds = dirsOf(masks[c]);
    for (let i = 1; i < ds.length; i++) uf.union(port(c, ds[0]), port(c, ds[i]));
  }

  // Adjacent tiles connect only when both facing sides are open.
  interface Link {
    c: number;
    d: number;
    nb: number;
  }
  const links: Link[] = [];
  for (let c = 0; c < n; c++) {
    for (const d of [1, 2]) {
      if (!has(masks[c], d)) continue;
      const nb = neighbor(w, h, c, d);
      if (nb >= 0 && has(masks[nb], opposite(d))) {
        uf.union(port(c, d), port(nb, opposite(d)));
        links.push({ c, d, nb });
      }
    }
  }

  const brightness = new Array<number>(n).fill(0);
  const lit = new Array<boolean>(n).fill(false);
  const live = new Array<number>(n).fill(0);
  const charged = new Array<number>(n).fill(0);

  let battery = -1;
  const bulbs: BulbInfo[] = [];
  for (let c = 0; c < n; c++) {
    const t = tiles[c];
    if (t.kind === 'battery') battery = c;
    if (t.kind === 'bulb') {
      const [da, db] = dirsOf(masks[c]);
      bulbs.push({ cell: c, da, db, a: uf.find(port(c, da)), b: uf.find(port(c, db)) });
    }
  }

  const base = {
    bulbCount: bulbs.length,
    brightness,
    lit,
    live,
    charged,
  };
  if (battery < 0) {
    return { ...base, status: 'empty', ok: false, short: false, litCount: 0, bypassedBulbs: 0 };
  }

  const bt = tiles[battery];
  const plusD = rotateDir(bt.plus ?? dirsOf(bt.base)[0], rot[battery] ?? 0);
  const minusD = dirsOf(masks[battery]).find((d) => d !== plusD)!;
  const pNode = uf.find(port(battery, plusD));
  const nNode = uf.find(port(battery, minusD));
  const short = pNode === nNode;

  // Resistor graph: nodes joined by bulbs.
  const adj = new Map<number, number[]>();
  bulbs.forEach((bl, i) => {
    if (bl.a === bl.b) return;
    for (const x of [bl.a, bl.b]) {
      if (!adj.has(x)) adj.set(x, []);
      adj.get(x)!.push(i);
    }
  });
  const reach = (start: number): Set<number> => {
    const seen = new Set<number>([start]);
    const stack = [start];
    while (stack.length) {
      const x = stack.pop()!;
      for (const i of adj.get(x) ?? []) {
        const y = bulbs[i].a === x ? bulbs[i].b : bulbs[i].a;
        if (!seen.has(y)) {
          seen.add(y);
          stack.push(y);
        }
      }
    }
    return seen;
  };
  const fromP = reach(pNode);
  const fromN = reach(nNode);

  for (let c = 0; c < n; c++) {
    for (const d of dirsOf(masks[c])) {
      const r = uf.find(port(c, d));
      if (fromP.has(r) || fromN.has(r)) charged[c] |= bit(d);
    }
  }

  let litCount = 0;
  if (!short && fromP.has(nNode)) {
    const V = new Map<number, number>([
      [pNode, 1],
      [nNode, 0],
    ]);
    const unknown = [...fromP].filter((x) => x !== pNode && x !== nNode);
    const idx = new Map(unknown.map((x, i) => [x, i] as const));
    const k = unknown.length;
    const A = Array.from({ length: k }, () => new Array<number>(k).fill(0));
    const rhs = new Array<number>(k).fill(0);
    for (const bl of bulbs) {
      if (bl.a === bl.b || !fromP.has(bl.a)) continue;
      for (const [x, y] of [
        [bl.a, bl.b],
        [bl.b, bl.a],
      ]) {
        const i = idx.get(x);
        if (i === undefined) continue;
        A[i][i] += 1;
        const j = idx.get(y);
        if (j !== undefined) A[i][j] -= 1;
        else rhs[i] += V.get(y)!;
      }
    }
    const sol = solveLinear(A, rhs);
    unknown.forEach((x, i) => V.set(x, sol[i]));
    for (const bl of bulbs) {
      if (!fromP.has(bl.a)) continue;
      const dv = Math.abs(V.get(bl.a)! - V.get(bl.b)!);
      brightness[bl.cell] = dv;
      if (dv > LIT_THRESHOLD) {
        lit[bl.cell] = true;
        litCount++;
      }
    }
  }

  const bypassedBulbs = bulbs.filter((bl) => bl.a === bl.b && (fromP.has(bl.a) || fromN.has(bl.a))).length;

  markLive();

  const ok = !short && bulbs.length > 0 && litCount === bulbs.length;
  const status: CircuitStatus = short ? 'short' : ok ? 'solved' : litCount > 0 ? 'partial' : 'open';
  return { ...base, status, ok, short, litCount, bypassedBulbs };

  // Which wire segments actually carry current? Build a graph whose vertices
  // are conductor tiles and component terminals, anchor it at terminals that
  // carry current, prune dangling branches, keep what remains reachable.
  function markLive(): void {
    const anchors = new Set<number>();
    const vertexOf = (c: number, d: number) => (isConductor(c) ? c : n + port(c, d));
    if (short || litCount > 0) {
      anchors.add(vertexOf(battery, plusD));
      anchors.add(vertexOf(battery, minusD));
    }
    if (!short) {
      for (const bl of bulbs) {
        if (!lit[bl.cell]) continue;
        anchors.add(vertexOf(bl.cell, bl.da));
        anchors.add(vertexOf(bl.cell, bl.db));
      }
    }
    if (anchors.size === 0) return;

    interface Edge {
      u: number;
      v: number;
      link?: Link;
    }
    const edges: Edge[] = links.map((l) => ({
      u: vertexOf(l.c, l.d),
      v: vertexOf(l.nb, opposite(l.d)),
      link: l,
    }));
    // Internal edges through current-carrying components keep the graph connected.
    if (litCount > 0 || short) edges.push({ u: vertexOf(battery, plusD), v: vertexOf(battery, minusD) });
    for (const bl of bulbs) if (lit[bl.cell]) edges.push({ u: vertexOf(bl.cell, bl.da), v: vertexOf(bl.cell, bl.db) });

    const inc = new Map<number, number[]>();
    edges.forEach((e, i) => {
      for (const x of [e.u, e.v]) {
        if (!inc.has(x)) inc.set(x, []);
        inc.get(x)!.push(i);
      }
    });
    const deg = new Map<number, number>();
    for (const [x, es] of inc) deg.set(x, es.length);
    const edgeAlive = new Array<boolean>(edges.length).fill(true);
    const removed = new Set<number>();
    const queue = [...inc.keys()].filter((x) => !anchors.has(x) && deg.get(x)! <= 1);
    while (queue.length) {
      const x = queue.pop()!;
      if (removed.has(x)) continue;
      removed.add(x);
      for (const ei of inc.get(x) ?? []) {
        if (!edgeAlive[ei]) continue;
        edgeAlive[ei] = false;
        const e = edges[ei];
        const y = e.u === x ? e.v : e.u;
        deg.set(y, deg.get(y)! - 1);
        if (!anchors.has(y) && !removed.has(y) && deg.get(y)! <= 1) queue.push(y);
      }
    }
    const reached = new Set<number>();
    const stack = [...anchors];
    stack.forEach((a) => reached.add(a));
    while (stack.length) {
      const x = stack.pop()!;
      for (const ei of inc.get(x) ?? []) {
        if (!edgeAlive[ei]) continue;
        const e = edges[ei];
        const y = e.u === x ? e.v : e.u;
        if (!reached.has(y)) {
          reached.add(y);
          stack.push(y);
        }
      }
    }
    edges.forEach((e, i) => {
      if (!edgeAlive[i] || !e.link || !reached.has(e.u)) return;
      live[e.link.c] |= bit(e.link.d);
      live[e.link.nb] |= bit(opposite(e.link.d));
    });
  }
}
