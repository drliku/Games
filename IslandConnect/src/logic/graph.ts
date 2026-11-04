import type { Edge, Graph, LevelSpec, Puzzle } from './types';

export function pairKey(a: number, b: number): number {
  return a < b ? a * 1024 + b : b * 1024 + a;
}

export function puzzleFromSpec(id: string, spec: LevelSpec): Puzzle {
  return {
    id,
    width: spec.w,
    height: spec.h,
    islands: spec.islands.map(([x, y, n], i) => ({ id: i, x, y, n })),
  };
}

/**
 * Builds every potential connection: each island links to the nearest island
 * to its right and below (left/up are covered by the other island).
 */
export function buildGraph(p: Puzzle): Graph {
  const at = new Map<number, number>();
  const key = (x: number, y: number) => y * 1024 + x;
  for (const isl of p.islands) at.set(key(isl.x, isl.y), isl.id);

  const edges: Edge[] = [];
  for (const isl of p.islands) {
    for (let x = isl.x + 1; x < p.width; x++) {
      const j = at.get(key(x, isl.y));
      if (j !== undefined) {
        edges.push({ id: edges.length, a: isl.id, b: j, horizontal: true });
        break;
      }
    }
    for (let y = isl.y + 1; y < p.height; y++) {
      const j = at.get(key(isl.x, y));
      if (j !== undefined) {
        edges.push({ id: edges.length, a: isl.id, b: j, horizontal: false });
        break;
      }
    }
  }

  const incident: number[][] = p.islands.map(() => []);
  const pairIndex = new Map<number, number>();
  for (const e of edges) {
    incident[e.a].push(e.id);
    incident[e.b].push(e.id);
    pairIndex.set(pairKey(e.a, e.b), e.id);
  }

  const crossings: number[][] = edges.map(() => []);
  for (const h of edges) {
    if (!h.horizontal) continue;
    const A = p.islands[h.a];
    const B = p.islands[h.b];
    for (const v of edges) {
      if (v.horizontal) continue;
      const C = p.islands[v.a];
      const D = p.islands[v.b];
      if (A.x < C.x && C.x < B.x && C.y < A.y && A.y < D.y) {
        crossings[h.id].push(v.id);
        crossings[v.id].push(h.id);
      }
    }
  }

  return { edges, incident, crossings, pairIndex };
}

export function edgeBetween(g: Graph, a: number, b: number): number | undefined {
  return g.pairIndex.get(pairKey(a, b));
}
