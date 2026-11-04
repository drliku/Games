import { circuitLevels } from '../src/levels/circuit';
import { checkGoal } from '../src/puzzles/circuit/engine';
let bad = 0;
for (const L of circuitLevels) {
  const close = L.data.closeSwitches ?? L.data.parts.filter((p) => p.kind === 'switch').map((p) => p.id);
  const parts = L.data.parts.map((p) => (close.includes(p.id) ? { ...p, closed: true } : p));
  const init = checkGoal(L.data, L.data.parts, []).solved;
  const sol = checkGoal(L.data, parts, L.data.solution);
  const ok = !init && sol.solved && L.data.solution.length <= L.par;
  if (!ok) bad++;
  console.log(ok ? 'ok ' : 'BAD', L.id, 'par', L.par, ok ? '' : JSON.stringify(sol.reasons));
}
console.log(bad ? `${bad} problem levels` : 'all circuit levels solvable');
