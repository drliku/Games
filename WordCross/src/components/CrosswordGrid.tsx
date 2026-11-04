import { useMemo } from 'react';
import CrosswordCell, { type CellState } from './CrosswordCell';
import { useElementSize } from '../hooks/useElementSize';
import type { Puzzle, PuzzleProgress } from '../types/puzzle';
import { cellKey } from '../utils/letters';
import { foundCells } from '../utils/gameLogic';
import { buildSolutionGrid, placementCells } from '../utils/validatePuzzle';

interface Props {
  puzzle: Puzzle;
  progress: PuzzleProgress;
  /** Slot just discovered, used to stagger its letters in. */
  lastFoundSlot: number | null;
  flashCell: string | null;
  celebrate: boolean;
  onCellSelect: (row: number, col: number) => void;
}

const MAX_CELL = 60;

export default function CrosswordGrid({ puzzle, progress, lastFoundSlot, flashCell, celebrate, onCellSelect }: Props) {
  const [ref, box] = useElementSize<HTMLDivElement>();
  const solution = useMemo(() => buildSolutionGrid(puzzle)!, [puzzle]);
  const visible = useMemo(() => foundCells(puzzle, progress), [puzzle, progress]);
  const revealed = useMemo(() => new Set(progress.revealed), [progress.revealed]);

  // Stagger delays for the newly found word's letters.
  const delays = useMemo(() => {
    const m = new Map<string, number>();
    if (lastFoundSlot !== null && puzzle.placements[lastFoundSlot]) {
      placementCells(puzzle.placements[lastFoundSlot]).forEach(([r, c], i) => m.set(cellKey(r, c), i * 0.06));
    }
    return m;
  }, [lastFoundSlot, puzzle]);

  // Fit the grid to the available space.
  const gapRatio = 0.1;
  const fit = Math.min(
    box.width / (puzzle.cols + (puzzle.cols - 1) * gapRatio),
    box.height / (puzzle.rows + (puzzle.rows - 1) * gapRatio),
  );
  const size = Math.max(14, Math.min(MAX_CELL, Math.floor(fit)));
  const gap = Math.max(2, Math.round(size * gapRatio));
  const width = puzzle.cols * size + (puzzle.cols - 1) * gap;
  const height = puzzle.rows * size + (puzzle.rows - 1) * gap;

  const found = progress.foundSlots.length;
  return (
    <div ref={ref} className="flex h-full w-full items-center justify-center">
      {box.width > 0 && (
        <div
          className="relative"
          style={{ width, height }}
          role="group"
          aria-label={`Crossword, ${found} of ${puzzle.placements.length} words found`}
        >
          {solution.flatMap((row, r) =>
            row.map((letter, c) => {
              if (!letter) return null;
              const key = cellKey(r, c);
              const state: CellState = visible.has(key) ? 'filled' : revealed.has(key) ? 'hint' : 'empty';
              return (
                <CrosswordCell
                  key={key}
                  letter={letter}
                  state={state}
                  row={r}
                  col={c}
                  size={size}
                  gap={gap}
                  delay={delays.get(key) ?? 0}
                  flash={flashCell === key}
                  celebrate={celebrate}
                  onSelect={state === 'filled' ? () => onCellSelect(r, c) : undefined}
                />
              );
            }),
          )}
        </div>
      )}
    </div>
  );
}
