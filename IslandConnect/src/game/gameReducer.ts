import type { Bridges } from '../logic/types';

export interface GameState {
  bridges: Bridges;
  history: Bridges[];
}

export type GameAction =
  | { type: 'set'; edge: number; count: number }
  | { type: 'undo' }
  | { type: 'restart' }
  | { type: 'load'; bridges: Bridges };

export function initGame(edgeCount: number, saved?: number[]): GameState {
  const bridges = saved && saved.length === edgeCount ? saved.slice() : new Array(edgeCount).fill(0);
  return { bridges, history: [] };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'set': {
      if (state.bridges[action.edge] === action.count) return state;
      const bridges = state.bridges.slice();
      bridges[action.edge] = action.count;
      return { bridges, history: [...state.history, state.bridges].slice(-200) };
    }
    case 'undo': {
      if (!state.history.length) return state;
      return { bridges: state.history[state.history.length - 1], history: state.history.slice(0, -1) };
    }
    case 'restart': {
      if (state.bridges.every((c) => c === 0)) return state;
      return { bridges: state.bridges.map(() => 0), history: [...state.history, state.bridges] };
    }
    case 'load':
      return { bridges: action.bridges.slice(), history: [] };
  }
}
