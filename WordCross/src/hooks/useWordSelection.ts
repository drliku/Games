import { useCallback, useMemo, useRef, useState } from 'react';

/**
 * Selection state for the letter wheel. Selected entries are tile indices
 * (positions in the puzzle's letter array), so repeated letters are distinct
 * and a tile can only be used once per word.
 *
 * A ref mirrors the state so pointer handlers that fire faster than React
 * re-renders always see the latest selection.
 */
export function useWordSelection(letters: readonly string[]) {
  const ref = useRef<number[]>([]);
  const [selected, setSelected] = useState<number[]>([]);

  const commit = useCallback((next: number[]) => {
    ref.current = next;
    setSelected(next);
  }, []);

  const add = useCallback(
    (tile: number) => {
      if (tile < 0 || tile >= letters.length || ref.current.includes(tile)) return false;
      commit([...ref.current, tile]);
      return true;
    },
    [commit, letters.length],
  );

  const popLast = useCallback(() => {
    if (ref.current.length === 0) return false;
    commit(ref.current.slice(0, -1));
    return true;
  }, [commit]);

  const clear = useCallback(() => commit([]), [commit]);

  /** Select the first unused tile showing `ch` (keyboard typing). */
  const addLetter = useCallback(
    (ch: string, order: number[]) => {
      const upper = ch.toUpperCase();
      const tile = order.find((t) => letters[t] === upper && !ref.current.includes(t));
      return tile === undefined ? false : add(tile);
    },
    [add, letters],
  );

  const word = useMemo(() => selected.map((t) => letters[t]).join(''), [selected, letters]);

  return { selected, word, add, addLetter, popLast, clear, get: () => ref.current };
}

export type WordSelection = ReturnType<typeof useWordSelection>;
