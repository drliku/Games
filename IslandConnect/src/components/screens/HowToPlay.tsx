import { MiniScene } from '../board/MiniScene';
import { Modal } from '../ui/Modal';

export function HowToPlay({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="How to play" onClose={onClose}>
      <MiniScene
        className="howto-scene"
        width={5}
        height={3}
        seed={42}
        islands={[
          { x: 0, y: 0, n: 3, state: 'satisfied' },
          { x: 4, y: 0, n: 2, state: 'satisfied' },
          { x: 0, y: 2, n: 2, state: 'satisfied' },
          { x: 4, y: 2, n: 1, state: 'satisfied' },
        ]}
        bridges={[
          { a: 0, b: 1, count: 2 },
          { a: 0, b: 2, count: 1 },
          { a: 2, b: 3, count: 1 },
        ]}
      />
      <ol className="rules">
        <li>
          <strong>Numbers count bridges.</strong> Each island needs exactly as many bridges as its number.
        </li>
        <li>
          <strong>Straight lines only.</strong> Bridges run horizontally or vertically between islands that can see each other.
        </li>
        <li>
          <strong>One or two per pair.</strong> Any two islands can share at most two bridges.
        </li>
        <li>
          <strong>No crossings.</strong> Bridges can't cross each other.
        </li>
        <li>
          <strong>One network.</strong> When you're done, every island must be reachable from every other.
        </li>
      </ol>
      <h3>Controls</h3>
      <ul className="controls">
        <li>Tap an island, then a neighbour, to build a bridge. You can also drag from one island to the other.</li>
        <li>Tap a bridge to cycle it: single → double → none.</li>
        <li>Islands turn green when they have the right number of bridges.</li>
        <li>
          Stuck? Use <strong>Hint</strong> to see one logical next step. <kbd>Ctrl</kbd>+<kbd>Z</kbd> undoes a move.
        </li>
      </ul>
    </Modal>
  );
}
