import { magnetLevels } from '../src/levels/magnet';
import { simulate, validDrop } from '../src/puzzles/magnet/engine';
let bad = 0;
for (const L of magnetLevels) {
  const r = simulate(L.data, L.data.solution);
  const ok = r.result === 'goal' && L.data.solution.every((p) => validDrop(L.data, p)) && L.data.solution.length <= L.par;
  if (!ok) bad++;
  console.log(ok ? 'ok ' : 'BAD', L.id, 'par', L.par, 'drops', L.data.solution.length);
}
console.log(bad ? `${bad} problem levels` : 'all magnet levels solvable');
