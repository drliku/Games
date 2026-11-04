/** An island on the puzzle grid. `n` is the number of bridges it requires. */
export interface Island {
  id: number;
  x: number;
  y: number;
  n: number;
}

export interface Puzzle {
  id: string;
  width: number;
  height: number;
  islands: Island[];
}

/** A potential connection between two islands that see each other in a straight line. */
export interface Edge {
  id: number;
  /** Left / top island. */
  a: number;
  /** Right / bottom island. */
  b: number;
  horizontal: boolean;
}

export interface Graph {
  edges: Edge[];
  /** Edge ids touching each island. */
  incident: number[][];
  /** For each edge, the ids of edges it would cross. */
  crossings: number[][];
  /** pairKey(a, b) -> edge id */
  pairIndex: Map<number, number>;
}

/** Bridge count (0, 1 or 2) for every edge id. */
export type Bridges = number[];

export type Difficulty = 'easy' | 'medium' | 'hard' | 'daily';

/** Compact serialised level: [x, y, n] per island. */
export interface LevelSpec {
  w: number;
  h: number;
  islands: [number, number, number][];
}
