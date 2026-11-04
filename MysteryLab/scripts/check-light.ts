import { lightLevels } from '../src/levels/light';
import { solve, trace, movesNeeded } from '../src/puzzles/light/engine';
let bad = 0;
for (const L of lightLevels) {
  const init = L.data.mirrors.map((m) => m.step);
  const movable = L.data.mirrors.filter((m) => !m.fixed).length;
  const sol = movable <= 4 ? solve(L.data, init) : L.data.solution ?? solve(L.data, init);
  const ok = !trace(L.data, init).hitTarget && !!sol && trace(L.data, sol).hitTarget && movesNeeded(init, sol) <= L.par;
  if (!ok) bad++;
  console.log(ok ? 'ok ' : 'BAD', L.id, 'par', L.par, 'solution moves', sol && movesNeeded(init, sol));
}
console.log(bad ? `${bad} problem levels` : 'all light levels solvable');
