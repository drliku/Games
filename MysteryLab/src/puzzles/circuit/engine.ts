import { Vec } from '../../core/types';

export type PartKind = 'battery' | 'bulb' | 'switch';
export interface Part { id: string; kind: PartKind; x: number; y: number; closed?: boolean; label?: string }
export type Wire = [string, string]; // terminal ids, e.g. ["bat.a", "b1.b"]

export interface CircuitGoal {
  lit?: string[];       // bulbs that must glow (any brightness)
  bright?: string[];    // bulbs that must glow at full brightness
  dim?: string[];       // bulbs that must glow, but below full brightness (series)
  dark?: string[];      // bulbs that must stay off
  controls?: { sw: string; bulbs: string[]; others?: string[] }[]; // opening `sw` turns `bulbs` off and leaves `others` on
  cases?: { set: Record<string, boolean>; lit?: string[]; dark?: string[] }[]; // switch logic table (AND / OR)
}
export interface CircuitData {
  parts: Part[];
  wires: Wire[];        // pre-placed wires (cannot be removed)
  goal: CircuitGoal;
  solution: Wire[];     // wires the player adds (for hints and tests)
  closeSwitches?: string[]; // switches to close in the solution (default: all of them)
}

export const VOLTS = 9;
const R_BULB = 10, R_WIRE = 0.01, R_INT = 0.1, G_LEAK = 1e-6;
const P_NOMINAL = (VOLTS * VOLTS) / R_BULB;
export const LIT = 0.08, BRIGHT = 0.7;
const SHORT_AMPS = 10;

/** Terminal offsets per part kind. Battery: a = +, b = −. */
const TERM: Record<PartKind, { a: Vec; b: Vec }> = {
  battery: { a: { x: 0, y: -66 }, b: { x: 0, y: 66 } },
  bulb: { a: { x: -26, y: 58 }, b: { x: 26, y: 58 } },
  switch: { a: { x: -56, y: 0 }, b: { x: 56, y: 0 } },
};

export interface Terminal { id: string; part: Part; end: 'a' | 'b'; x: number; y: number }

export function terminals(parts: Part[]): Terminal[] {
  return parts.flatMap((p) => (['a', 'b'] as const).map((end) => ({
    id: `${p.id}.${end}`, part: p, end, x: p.x + TERM[p.kind][end].x, y: p.y + TERM[p.kind][end].y,
  })));
}

export const wireKey = (w: Wire) => [w[0], w[1]].sort().join('|');
export const sameWire = (a: Wire, b: Wire) => wireKey(a) === wireKey(b);

export interface Analysis {
  brightness: Record<string, number>; // per bulb, 0..~1
  wireAmps: number[];                 // signed current along each wire (index matches input array)
  short: boolean;
  batteryAmps: number;
}

/** Nodal analysis: every terminal is a node; the battery's − terminal is ground. */
export function analyze(parts: Part[], wires: Wire[]): Analysis {
  const terms = terminals(parts);
  const bat = parts.find((p) => p.kind === 'battery')!;
  const ground = `${bat.id}.b`;
  const nodes = terms.map((t) => t.id).filter((id) => id !== ground);
  const idx = new Map(nodes.map((id, i) => [id, i]));
  const n = nodes.length;
  const G = Array.from({ length: n }, () => new Array(n).fill(0));
  const I = new Array(n).fill(0);
  const stamp = (a: string, b: string, g: number) => {
    const i = idx.get(a), j = idx.get(b);
    if (i !== undefined) G[i][i] += g;
    if (j !== undefined) G[j][j] += g;
    if (i !== undefined && j !== undefined) { G[i][j] -= g; G[j][i] -= g; }
  };
  for (let i = 0; i < n; i++) G[i][i] += G_LEAK;
  for (const p of parts) {
    const a = `${p.id}.a`, b = `${p.id}.b`;
    if (p.kind === 'bulb') stamp(a, b, 1 / R_BULB);
    if (p.kind === 'switch' && p.closed) stamp(a, b, 1 / R_WIRE);
    if (p.kind === 'battery') { // Norton equivalent of a 9 V cell with small internal resistance
      stamp(a, b, 1 / R_INT);
      const ia = idx.get(a); if (ia !== undefined) I[ia] += VOLTS / R_INT;
    }
  }
  for (const [a, b] of wires) if (a !== b) stamp(a, b, 1 / R_WIRE);

  const V = gauss(G, I);
  const volt = (id: string) => (id === ground ? 0 : V[idx.get(id)!]);
  const brightness: Record<string, number> = {};
  for (const p of parts) if (p.kind === 'bulb') {
    const i = (volt(`${p.id}.a`) - volt(`${p.id}.b`)) / R_BULB;
    brightness[p.id] = (i * i * R_BULB) / P_NOMINAL;
  }
  const vb = volt(`${bat.id}.a`);
  const batteryAmps = (VOLTS - vb) / R_INT;
  const wireAmps = wires.map(([a, b]) => (volt(a) - volt(b)) / R_WIRE);
  return { brightness, wireAmps, short: batteryAmps > SHORT_AMPS, batteryAmps };
}

function gauss(A0: number[][], b0: number[]): number[] {
  const n = b0.length;
  const A = A0.map((r) => r.slice());
  const b = b0.slice();
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
    [A[c], A[piv]] = [A[piv], A[c]]; [b[c], b[piv]] = [b[piv], b[c]];
    const d = A[c][c];
    if (Math.abs(d) < 1e-15) continue;
    for (let r = c + 1; r < n; r++) {
      const f = A[r][c] / d;
      if (!f) continue;
      for (let k = c; k < n; k++) A[r][k] -= f * A[c][k];
      b[r] -= f * b[c];
    }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = b[r];
    for (let k = r + 1; k < n; k++) s -= A[r][k] * x[k];
    x[r] = Math.abs(A[r][r]) < 1e-15 ? 0 : s / A[r][r];
  }
  return x;
}

export interface GoalCheck { solved: boolean; short: boolean; reasons: string[] }

export function checkGoal(d: CircuitData, parts: Part[], wires: Wire[]): GoalCheck {
  const all = [...d.wires, ...wires];
  const res = analyze(parts, all);
  const reasons: string[] = [];
  if (res.short) reasons.push('short');
  const g = d.goal;
  for (const b of g.lit ?? []) if (res.brightness[b] < LIT) reasons.push(`${b} dark`);
  for (const b of g.bright ?? []) if (res.brightness[b] < BRIGHT) reasons.push(`${b} dim`);
  for (const b of g.dim ?? []) if (res.brightness[b] < LIT || res.brightness[b] >= BRIGHT) reasons.push(`${b} ${res.brightness[b] < LIT ? 'dark' : 'tooBright'}`);
  for (const b of g.dark ?? []) if (res.brightness[b] >= LIT) reasons.push(`${b} shouldBeDark`);
  (g.cases ?? []).forEach((c, ci) => {
    const set = parts.map((p) => (p.kind === 'switch' && p.id in c.set ? { ...p, closed: c.set[p.id] } : p));
    const r2 = analyze(set, all);
    const ok = (c.lit ?? []).every((b) => r2.brightness[b] >= LIT) && (c.dark ?? []).every((b) => r2.brightness[b] < LIT) && !r2.short;
    if (!ok) reasons.push(`case${ci} logic`);
  });
  for (const c of g.controls ?? []) {
    const opened = parts.map((p) => (p.id === c.sw ? { ...p, closed: false } : p));
    const r2 = analyze(opened, all);
    const sw = parts.find((p) => p.id === c.sw);
    if (!sw?.closed) reasons.push(`${c.sw} open`);
    for (const b of c.bulbs) if (r2.brightness[b] >= LIT) reasons.push(`${c.sw} doesn't control ${b}`);
    for (const b of c.others ?? []) if (r2.brightness[b] < LIT) reasons.push(`${c.sw} also turns off ${b}`);
  }
  return { solved: reasons.length === 0, short: res.short, reasons };
}
