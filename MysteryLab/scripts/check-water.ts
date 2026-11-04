import { waterLevels } from '../src/levels/water';
import { flow, parseGrid, diffTiles } from '../src/puzzles/water/engine';
let bad = 0;
for (const L of waterLevels) {
  const g0 = parseGrid(L.data.grid), gs = parseGrid(L.data.solution);
  const ok = !flow(L.data, g0).solved && flow(L.data, gs).solved && diffTiles(g0, gs).length <= L.par;
  if (!ok) bad++;
  console.log(ok ? 'ok ' : 'BAD', L.id, 'par', L.par, 'diff', diffTiles(g0, gs).length);
}
console.log(bad ? `${bad} problem levels` : 'all water levels solvable');
