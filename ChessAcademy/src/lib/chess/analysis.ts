import { Chess } from "chess.js";

/**
 * Small exhaustive searches used to prove puzzle and lesson claims in tests:
 * forced mates and guaranteed material gains.
 *
 * chess.js's public moves() builds full SAN for every move (including a mate
 * check), which makes deep searches far too slow. These helpers use chess.js's
 * internal move generator instead. That API is private, so it is wrapped here
 * and used only by tests and authoring tools, never by the app at runtime.
 */

interface InternalMove {
  color: "w" | "b";
  from: number;
  to: number;
  piece: string;
  captured?: string;
  promotion?: string;
  flags: number;
}

interface Internals {
  _moves(opts: { legal: boolean }): InternalMove[];
  _makeMove(m: InternalMove): void;
  _undoMove(): unknown;
  _isKingAttacked(color: "w" | "b"): boolean;
  turn(): "w" | "b";
}

const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

const fast = (g: Chess) => g as unknown as Internals;

export function algebraic(sq: number): string {
  return "abcdefgh"[sq & 15] + String(8 - (sq >> 4));
}

export function materialBalance(game: Chess): number {
  let score = 0;
  for (const row of game.board()) for (const p of row) if (p) score += (p.color === "w" ? 1 : -1) * VALUE[p.type];
  return score;
}

function legal(g: Internals): InternalMove[] {
  return g._moves({ legal: true });
}

/** Material change (from the mover's view) caused by a move. */
function swing(m: InternalMove): number {
  return (m.captured ? VALUE[m.captured] : 0) + (m.promotion ? VALUE[m.promotion] - 1 : 0);
}

/** Can the side to move force checkmate within `n` of its own moves? */
function mateIn(g: Internals, n: number): boolean {
  if (n <= 0) return false;
  const moves = legal(g);
  for (const m of moves) {
    g._makeMove(m);
    let wins: boolean;
    const replies = legal(g);
    if (replies.length === 0) wins = g._isKingAttacked(g.turn());
    else if (n === 1) wins = false;
    else {
      wins = true;
      for (const r of replies) {
        g._makeMove(r);
        const ok = mateIn(g, n - 1);
        g._undoMove();
        if (!ok) {
          wins = false;
          break;
        }
      }
    }
    g._undoMove();
    if (wins) return true;
  }
  return false;
}

export function hasForcedMate(fen: string, n: number): boolean {
  return mateIn(fast(new Chess(fen)), n);
}

/** Every first move that forces checkmate within `n` moves, as "e2e4"-style strings. */
export function matingKeys(fen: string, n: number): string[] {
  const g = fast(new Chess(fen));
  const keys: string[] = [];
  for (const m of legal(g)) {
    g._makeMove(m);
    const replies = legal(g);
    let ok: boolean;
    if (replies.length === 0) ok = g._isKingAttacked(g.turn());
    else if (n === 1) ok = false;
    else {
      ok = true;
      for (const r of replies) {
        g._makeMove(r);
        const sub = mateIn(g, n - 1);
        g._undoMove();
        if (!sub) {
          ok = false;
          break;
        }
      }
    }
    g._undoMove();
    if (ok) keys.push(algebraic(m.from) + algebraic(m.to) + (m.promotion ?? ""));
  }
  return keys;
}

/** The fewest moves in which the side to move can force mate, up to `max`; null if none. */
export function shortestMate(fen: string, max: number): number | null {
  const g = fast(new Chess(fen));
  for (let n = 1; n <= max; n++) if (mateIn(g, n)) return n;
  return null;
}

/**
 * Alpha-beta minimax of material from `side`'s view over `plies` half-moves.
 * Mate = ±1000, stalemate = 0. Captures are searched first for faster cut-offs.
 */
function minimax(g: Internals, plies: number, side: "w" | "b", material: number, alpha = -Infinity, beta = Infinity): number {
  const moves = legal(g);
  if (moves.length === 0) return g._isKingAttacked(g.turn()) ? (g.turn() === side ? -1000 : 1000) : 0;
  if (plies === 0) return material;
  moves.sort((a, b) => swing(b) - swing(a));
  const maximise = g.turn() === side;
  let best = maximise ? -Infinity : Infinity;
  for (const m of moves) {
    const delta = (maximise ? 1 : -1) * swing(m);
    g._makeMove(m);
    const v = minimax(g, plies - 1, side, material + delta, alpha, beta);
    g._undoMove();
    if (maximise) {
      if (v > best) best = v;
      if (best > alpha) alpha = best;
    } else {
      if (v < best) best = v;
      if (best < beta) beta = best;
    }
    if (alpha >= beta) break;
  }
  return best;
}

/**
 * For every legal first move, the material the side to move is guaranteed to
 * gain looking `plies` half-moves deeper, against every defence.
 */
export function gainsByMove(fen: string, plies: number): Record<string, number> {
  const game = new Chess(fen);
  const g = fast(game);
  const side = g.turn();
  const out: Record<string, number> = {};
  for (const m of legal(g)) {
    g._makeMove(m);
    out[algebraic(m.from) + algebraic(m.to) + (m.promotion ?? "")] = minimax(g, plies, side, swing(m));
    g._undoMove();
  }
  return out;
}

/** First moves that achieve the best guaranteed gain, with that gain. */
export function bestGains(fen: string, plies: number): { gain: number; moves: string[] } {
  const all = gainsByMove(fen, plies);
  const gain = Math.max(...Object.values(all));
  return { gain, moves: Object.keys(all).filter((k) => all[k] === gain) };
}
