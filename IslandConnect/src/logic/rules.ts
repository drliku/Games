import type { Bridges, Graph, Puzzle } from './types';

export function islandSums(p: Puzzle, g: Graph, bridges: Bridges): number[] {
  const sums = p.islands.map(() => 0);
  for (const e of g.edges) {
    const c = bridges[e.id] ?? 0;
    sums[e.a] += c;
    sums[e.b] += c;
  }
  return sums;
}

/** True when building on this edge would cross an existing bridge. */
export function isCrossBlocked(g: Graph, bridges: Bridges, edgeId: number): boolean {
  return g.crossings[edgeId].some((f) => (bridges[f] ?? 0) > 0);
}

/** Union-find connected components over edges with at least one bridge. */
export function componentIds(islandCount: number, g: Graph, bridges: Bridges): number[] {
  const parent = Array.from({ length: islandCount }, (_, i) => i);
  const find = (i: number): number => {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  };
  for (const e of g.edges) {
    if ((bridges[e.id] ?? 0) > 0) parent[find(e.a)] = find(e.b);
  }
  return parent.map((_, i) => find(i));
}

export interface Validation {
  sums: number[];
  satisfied: boolean[];
  over: boolean[];
  allSatisfied: boolean;
  noCrossings: boolean;
  connected: boolean;
  complete: boolean;
}

/** Full rule check. A puzzle is complete only if every rule holds. */
export function validate(p: Puzzle, g: Graph, bridges: Bridges): Validation {
  const sums = islandSums(p, g, bridges);
  const satisfied = p.islands.map((isl) => sums[isl.id] === isl.n);
  const over = p.islands.map((isl) => sums[isl.id] > isl.n);
  const allSatisfied = satisfied.every(Boolean);

  let noCrossings = true;
  for (const e of g.edges) {
    if ((bridges[e.id] ?? 0) > 2 || (bridges[e.id] ?? 0) < 0) noCrossings = false;
    if ((bridges[e.id] ?? 0) > 0 && isCrossBlocked(g, bridges, e.id)) noCrossings = false;
  }

  const comp = componentIds(p.islands.length, g, bridges);
  const connected = comp.every((c) => c === comp[0]);

  return {
    sums,
    satisfied,
    over,
    allSatisfied,
    noCrossings,
    connected,
    complete: allSatisfied && noCrossings && connected,
  };
}
