/**
 * Sanity checks for the puzzle logic:
 *  - every shipped level has exactly one solution,
 *  - the solution passes the rule validator,
 *  - following hints from an empty board always reaches the solution,
 *  - daily puzzles generate quickly.
 *
 *   npm run verify-levels
 */
import { dailyPuzzle } from '../src/logic/daily';
import { buildGraph } from '../src/logic/graph';
import { findHint } from '../src/logic/hint';
import { LEVELS } from '../src/logic/levels';
import { validate } from '../src/logic/rules';
import { solve } from '../src/logic/solver';
import type { Puzzle } from '../src/logic/types';

let failures = 0;

function check(label: string, p: Puzzle) {
  const g = buildGraph(p);
  const t0 = performance.now();
  const r = solve(p, g, 2);
  const ms = performance.now() - t0;
  if (r.count !== 1 || !r.solution) {
    console.error(`✗ ${label}: ${r.count} solutions`);
    failures++;
    return;
  }
  if (!validate(p, g, r.solution).complete) {
    console.error(`✗ ${label}: solution fails validation`);
    failures++;
    return;
  }
  // Empty board is not complete.
  if (validate(p, g, g.edges.map(() => 0)).complete) {
    console.error(`✗ ${label}: empty board validates`);
    failures++;
  }
  // Play the whole puzzle by following hints only.
  const bridges = g.edges.map(() => 0);
  let steps = 0;
  let logical = 0;
  for (;;) {
    const h = findHint(p, g, r.solution, bridges);
    if (!h) break;
    if (!h.message.startsWith("Here's a step")) logical++;
    bridges[h.edge] = h.target;
    if (++steps > 200) break;
  }
  const done = validate(p, g, bridges).complete;
  if (!done) {
    console.error(`✗ ${label}: hints did not reach the solution`);
    failures++;
    return;
  }
  console.log(
    `✓ ${label}: ${p.islands.length} islands, unique (${ms.toFixed(1)} ms), ${steps} hint steps (${logical} reasoned)`,
  );
}

for (const l of LEVELS) check(`Level ${l.number}`, l.puzzle);

for (let d = 0; d < 14; d++) {
  const date = new Date(Date.UTC(2026, 9, 1 + d)).toISOString().slice(0, 10);
  const t0 = performance.now();
  const p = dailyPuzzle(date);
  const ms = performance.now() - t0;
  check(`Daily ${date} (generated in ${ms.toFixed(0)} ms)`, p);
}

if (failures) {
  console.error(`\n${failures} failure(s)`);
  process.exit(1);
}
console.log('\nAll checks passed.');
