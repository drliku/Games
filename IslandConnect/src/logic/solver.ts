import type { Graph, Puzzle } from './types';

/**
 * Each edge carries an interval [lo, hi] of possible bridge counts.
 * The solver narrows these intervals with logical rules and only
 * guesses (branches) when the rules get stuck.
 */
export interface Domain {
  lo: Int8Array;
  hi: Int8Array;
}

export type Reason = 'capacity' | 'connect' | 'isolation';

/** Called whenever a rule raises an edge's minimum (i.e. a bridge becomes certain). */
export type RaiseListener = (edge: number, newLo: number, reason: Reason, island: number) => void;

export function cloneDomain(d: Domain): Domain {
  return { lo: d.lo.slice(), hi: d.hi.slice() };
}

export function initialDomain(p: Puzzle, g: Graph): Domain {
  const lo = new Int8Array(g.edges.length);
  const hi = new Int8Array(g.edges.length);
  const many = p.islands.length > 2;
  for (const e of g.edges) {
    const na = p.islands[e.a].n;
    const nb = p.islands[e.b].n;
    let h = Math.min(2, na, nb);
    // Two islands that would complete each other form a closed pair,
    // cutting themselves off from the rest of the network.
    if (many && na === nb && na <= 2) h = Math.min(h, na - 1);
    hi[e.id] = h;
  }
  return { lo, hi };
}

function makeFind(parent: Int32Array) {
  return (i: number): number => {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  };
}

function countComponents(n: number, g: Graph, use: (e: number) => boolean): { count: number; root: Int32Array } {
  const parent = new Int32Array(n);
  for (let i = 0; i < n; i++) parent[i] = i;
  const find = makeFind(parent);
  let count = n;
  for (const e of g.edges) {
    if (!use(e.id)) continue;
    const ra = find(e.a);
    const rb = find(e.b);
    if (ra !== rb) {
      parent[ra] = rb;
      count--;
    }
  }
  const root = new Int32Array(n);
  for (let i = 0; i < n; i++) root[i] = find(i);
  return { count, root };
}

/**
 * Connectivity reasoning, run once the local rules reach a fixpoint.
 * Returns -1 on contradiction, 1 if a deduction was made, 0 otherwise.
 */
function connectivity(need: number[], g: Graph, d: Domain, onRaise?: RaiseListener): -1 | 0 | 1 {
  const n = need.length;
  if (n <= 1) return 0;
  const { lo, hi } = d;

  // 1. Everything that could still be built must be able to join all islands.
  const possible = countComponents(n, g, (e) => hi[e] > 0);
  if (possible.count > 1) return -1;

  // 2. A finished group of islands that isn't the whole map is a dead end.
  const fixed = countComponents(n, g, (e) => lo[e] > 0);
  if (fixed.count > 1) {
    const open = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      let sumLo = 0;
      for (const e of g.incident[i]) sumLo += lo[e];
      if (sumLo < need[i]) open[fixed.root[i]] = 1;
    }
    for (let i = 0; i < n; i++) {
      if (fixed.root[i] === i && !open[i]) return -1;
    }
  }

  // 3. A connection that is the only route between two parts must be built.
  let changed: 0 | 1 = 0;
  for (const e of g.edges) {
    if (lo[e.id] > 0 || hi[e.id] === 0) continue;
    const without = countComponents(n, g, (f) => f !== e.id && hi[f] > 0);
    if (without.count > 1) {
      lo[e.id] = 1;
      onRaise?.(e.id, 1, 'connect', e.a);
      changed = 1;
    }
  }
  return changed;
}

/** Narrows the domain to a fixpoint. Returns false if a contradiction is found. */
export function propagate(need: number[], g: Graph, d: Domain, onRaise?: RaiseListener): boolean {
  const { lo, hi } = d;
  let changed = true;
  while (changed) {
    changed = false;

    for (const e of g.edges) {
      if (lo[e.id] === 0) continue;
      for (const f of g.crossings[e.id]) {
        if (hi[f] > 0) {
          if (lo[f] > 0) return false;
          hi[f] = 0;
          changed = true;
        }
      }
    }

    for (let i = 0; i < need.length; i++) {
      const inc = g.incident[i];
      let sumLo = 0;
      let sumHi = 0;
      for (const e of inc) {
        sumLo += lo[e];
        sumHi += hi[e];
      }
      if (sumLo > need[i] || sumHi < need[i]) return false;
      for (const e of inc) {
        const nl = Math.max(lo[e], need[i] - (sumHi - hi[e]));
        const nh = Math.min(hi[e], need[i] - (sumLo - lo[e]));
        if (nl > nh) return false;
        if (nl !== lo[e] || nh !== hi[e]) {
          if (nl > lo[e]) onRaise?.(e, nl, 'capacity', i);
          sumLo += nl - lo[e];
          sumHi += nh - hi[e];
          lo[e] = nl;
          hi[e] = nh;
          changed = true;
        }
      }
    }

    if (!changed) {
      const r = connectivity(need, g, d, onRaise);
      if (r < 0) return false;
      changed = r > 0;
    }
  }
  return true;
}

export function isFixed(d: Domain): boolean {
  for (let e = 0; e < d.lo.length; e++) if (d.lo[e] !== d.hi[e]) return false;
  return true;
}

export interface SolveResult {
  /** Number of solutions found (capped at `maxSolutions`). */
  count: number;
  solution: number[] | null;
  /** Branching points visited; 0 means pure logic was enough. */
  guesses: number;
}

export function solve(p: Puzzle, g: Graph, maxSolutions = 2, start?: Domain): SolveResult {
  const need = p.islands.map((i) => i.n);
  let count = 0;
  let solution: number[] | null = null;
  let guesses = 0;

  const rec = (d: Domain) => {
    if (count >= maxSolutions) return;
    if (!propagate(need, g, d)) return;

    // Branch on the undecided edge whose islands have the fewest open options.
    let best = -1;
    let bestScore = Infinity;
    for (const e of g.edges) {
      if (d.lo[e.id] === d.hi[e.id]) continue;
      let score = 0;
      for (const f of g.incident[e.a]) if (d.lo[f] !== d.hi[f]) score++;
      for (const f of g.incident[e.b]) if (d.lo[f] !== d.hi[f]) score++;
      if (score < bestScore) {
        bestScore = score;
        best = e.id;
      }
    }

    if (best < 0) {
      count++;
      if (!solution) solution = Array.from(d.lo);
      return;
    }

    guesses++;
    for (let v = d.hi[best]; v >= d.lo[best]; v--) {
      const next = cloneDomain(d);
      next.lo[best] = v;
      next.hi[best] = v;
      rec(next);
      if (count >= maxSolutions) return;
    }
  };

  rec(start ? cloneDomain(start) : initialDomain(p, g));
  return { count, solution, guesses };
}

/**
 * One round of "what if?" reasoning: try each remaining option on its own and
 * discard the ones that quickly lead to a contradiction.
 * Returns the first edge whose minimum was raised, or -1.
 */
export function trialStep(need: number[], g: Graph, d: Domain): number {
  for (const e of g.edges) {
    const id = e.id;
    if (d.lo[id] === d.hi[id]) continue;
    const test = cloneDomain(d);
    test.hi[id] = test.lo[id];
    if (!propagate(need, g, test)) {
      d.lo[id] = d.lo[id] + 1;
      return id;
    }
  }
  return -1;
}

/**
 * Difficulty grade:
 * 0 = solvable by direct deductions only,
 * 1 = needs simple "what if?" reasoning,
 * 2 = needs deeper search.
 * -1 = contradiction (not a valid puzzle).
 */
export function grade(p: Puzzle, g: Graph): { grade: number; trials: number } {
  const need = p.islands.map((i) => i.n);
  const d = initialDomain(p, g);
  if (!propagate(need, g, d)) return { grade: -1, trials: 0 };
  let trials = 0;
  while (!isFixed(d)) {
    // Also try lowering maxima so that any eliminable option counts.
    let progressed = trialStep(need, g, d) >= 0;
    if (!progressed) {
      for (const e of g.edges) {
        const id = e.id;
        if (d.lo[id] === d.hi[id]) continue;
        const test = cloneDomain(d);
        test.lo[id] = test.hi[id];
        if (!propagate(need, g, test)) {
          d.hi[id] = d.hi[id] - 1;
          progressed = true;
          break;
        }
      }
    }
    if (!progressed) return { grade: 2, trials };
    trials++;
    if (!propagate(need, g, d)) return { grade: -1, trials };
  }
  return { grade: trials > 0 ? 1 : 0, trials };
}
