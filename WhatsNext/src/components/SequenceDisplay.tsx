import type { Puzzle } from "../types/puzzle";
import { PatternTile, describeElement } from "./PatternTile";

interface Props {
  puzzle: Puzzle;
  solved: boolean;
}

export function SequenceDisplay({ puzzle, solved }: Props) {
  const slots = puzzle.sequence.length + 1;
  const label = `Sequence: ${puzzle.sequence.map(describeElement).join(", ")}, then ${
    solved ? describeElement(puzzle.correctAnswer) : "an unknown item"
  }.`;
  return (
    <div
      className="mx-auto grid w-full gap-2 sm:gap-3"
      style={{ gridTemplateColumns: `repeat(${slots}, minmax(0, 1fr))`, maxWidth: `${slots * 104}px` }}
      role="group"
      aria-label={label}
    >
      {puzzle.sequence.map((el, i) => (
        <PatternTile key={i} el={el} index={i} />
      ))}
      <PatternTile el={puzzle.correctAnswer} hidden revealed={solved} index={puzzle.sequence.length} />
    </div>
  );
}
