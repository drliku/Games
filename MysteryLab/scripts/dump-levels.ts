import { ALL_LEVELS } from '../src/levels';
import { parseGrid, rotStates } from '../src/puzzles/water/engine';
import { solve } from '../src/puzzles/light/engine';
const out = ALL_LEVELS.map((L: any) => {
  const base = { id: L.id, lab: L.lab, par: L.par, index: L.index };
  if (L.lab === 'light') { const init = L.data.mirrors.map((m: any) => m.step); const mov = L.data.mirrors.filter((m: any) => !m.fixed).length; return { ...base, init, sol: mov <= 4 ? solve(L.data, init) : L.data.solution }; }
  if (L.lab === 'magnet') return { ...base, sol: L.data.solution };
  if (L.lab === 'water') {
    const g = parseGrid(L.data.grid), s = parseGrid(L.data.solution); const clicks: any[] = [];
    g.forEach((row, r) => row.forEach((t, c) => { const u = s[r][c]; if (!t || !u) return;
      if (t.k === 'V') { if (t.open !== u.open) clicks.push({ r, c, n: 1 }); return; }
      const n = ((u.r - t.r) % 4 + 4) % 4; const eff = rotStates(t.k) === 2 ? n % 2 : n; if (eff) clicks.push({ r, c, n: eff }); }));
    return { ...base, clicks };
  }
  return { ...base, sol: L.data.solution, switches: L.data.closeSwitches ?? L.data.parts.filter((p: any) => p.kind === 'switch').map((p: any) => p.id) };
});
console.log(JSON.stringify(out));
