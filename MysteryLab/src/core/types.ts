export type LabId = 'light' | 'magnet' | 'water' | 'circuit';

export interface LevelBase<L extends LabId, D> {
  id: string;            // e.g. "light-1"
  lab: L;
  index: number;         // 1-based within the lab
  title: string;
  objective: string;     // one line shown above the board
  hint: string;          // short text shown with the visual hint
  fact: string;          // science fact shown on completion
  par: number;           // move count for three stars
  data: D;
}

/** Props every puzzle board receives from the game screen. */
export interface PuzzleProps<Lv> {
  level: Lv;
  /** Report a move. Consecutive moves with the same key count once. */
  onMove: (key?: string) => void;
  /** Call once when the puzzle is solved. */
  onSolved: () => void;
  /** Show a toast message (e.g. "The ball fell into a pit"). */
  onNotice: (msg: string) => void;
  /** Persistent one-line status under the board (null clears it). */
  onStatus: (s: BoardStatus | null) => void;
  /** Incremented every time the player asks for a hint. 0 = no hint. */
  hintToken: number;
  /** Disable input after the puzzle is solved. */
  locked: boolean;
}

export interface BoardStatus { tone: 'info' | 'bad' | 'good'; text: string }

export interface Vec { x: number; y: number }

export const BOARD_W = 800;
export const BOARD_H = 520;
