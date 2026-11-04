import { cloneDomain, initialDomain, propagate, type Reason } from './solver';
import type { Bridges, Graph, Puzzle } from './types';

export interface Hint {
  kind: 'add' | 'remove';
  edge: number;
  /** Bridge count the edge should have after following the hint. */
  target: number;
  /** Island the reasoning focuses on, if any. */
  focus: number | null;
  message: string;
}

function addMessage(reason: Reason | 'trial' | 'reveal', p: Puzzle, island: number | null, target: number): string {
  const what = target === 2 ? 'a double bridge' : 'a bridge';
  switch (reason) {
    case 'capacity': {
      const n = island === null ? 0 : p.islands[island].n;
      return `The ${n} can't reach its total without ${what} here.`;
    }
    case 'connect':
      return `This is the only route left that links these islands to the rest of the network. Build ${what} here.`;
    case 'isolation':
      return `Without ${what} here, a group of islands would be cut off.`;
    case 'trial':
      return `Try leaving this gap empty and you'll hit a dead end a few moves later. It needs ${what}.`;
    default:
      return `Here's a step from the solution: ${what} goes here.`;
  }
}

/**
 * Finds one logically valid next move for the player's current position.
 * Wrong bridges are pointed out first; otherwise the same reasoning rules the
 * solver uses are applied on top of the player's bridges.
 */
export function findHint(p: Puzzle, g: Graph, solution: number[], bridges: Bridges): Hint | null {
  for (const e of g.edges) {
    if ((bridges[e.id] ?? 0) > solution[e.id]) {
      return {
        kind: 'remove',
        edge: e.id,
        target: solution[e.id],
        focus: null,
        message:
          solution[e.id] === 0
            ? "This bridge doesn't belong in the solution. Tap it until it disappears."
            : 'This connection only needs a single bridge. Tap it to reduce it.',
      };
    }
  }
  if (g.edges.every((e) => (bridges[e.id] ?? 0) === solution[e.id])) return null;

  const need = p.islands.map((i) => i.n);
  const d = initialDomain(p, g);
  for (const e of g.edges) d.lo[e.id] = Math.max(d.lo[e.id], bridges[e.id] ?? 0);

  let found: { edge: number; target: number; reason: Reason; island: number } | null = null;
  const ok = propagate(need, g, d, (edge, newLo, reason, island) => {
    if (!found && newLo > (bridges[edge] ?? 0)) found = { edge, target: newLo, reason, island };
  });

  if (ok && found) {
    const f = found as { edge: number; target: number; reason: Reason; island: number };
    const target = Math.max(f.target, d.lo[f.edge]);
    return {
      kind: 'add',
      edge: f.edge,
      target,
      focus: f.reason === 'capacity' ? f.island : null,
      message: addMessage(f.reason, p, f.island, target),
    };
  }

  if (ok) {
    // "What if" reasoning: an option that leads straight to a contradiction is ruled out.
    for (const e of g.edges) {
      const id = e.id;
      if (d.lo[id] === d.hi[id]) continue;
      const test = cloneDomain(d);
      test.hi[id] = test.lo[id];
      if (!propagate(need, g, test)) {
        const target = d.lo[id] + 1;
        return { kind: 'add', edge: id, target, focus: null, message: addMessage('trial', p, null, target) };
      }
    }
  }

  // Fallback: reveal a solution bridge, preferring one next to existing work.
  let best = -1;
  let bestScore = -1;
  for (const e of g.edges) {
    if ((bridges[e.id] ?? 0) >= solution[e.id]) continue;
    let score = 0;
    for (const f of [...g.incident[e.a], ...g.incident[e.b]]) score += bridges[f] ?? 0;
    if (score > bestScore) {
      bestScore = score;
      best = e.id;
    }
  }
  if (best < 0) return null;
  return {
    kind: 'add',
    edge: best,
    target: solution[best],
    focus: null,
    message: addMessage('reveal', p, null, solution[best]),
  };
}
