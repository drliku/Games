import { BoardDefs, BridgeShape, CELL, IslandBase, IslandTop, PAD, type IslandState } from './art';

interface MiniSceneProps {
  islands: { x: number; y: number; n: number; state?: IslandState }[];
  bridges: { a: number; b: number; count: number }[];
  width: number;
  height: number;
  seed?: number;
  className?: string;
}

/** Static, non-interactive island scene for menus and instructions. */
export function MiniScene({ islands, bridges, width, height, seed = 7, className = '' }: MiniSceneProps) {
  const px = (v: number) => PAD + v * CELL;
  const W = (width - 1) * CELL + PAD * 2;
  const H = (height - 1) * CELL + PAD * 2 + 10;
  return (
    <svg className={`mini-scene ${className}`} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <BoardDefs />
      {islands.map((isl, i) => (
        <IslandBase key={i} cx={px(isl.x)} cy={px(isl.y)} seed={seed + i * 101} state={isl.state ?? 'idle'} />
      ))}
      {bridges.map((b, i) => {
        const A = islands[b.a];
        const B = islands[b.b];
        return (
          <BridgeShape key={i} x1={px(A.x)} y1={px(A.y)} x2={px(B.x)} y2={px(B.y)} horizontal={A.y === B.y} count={b.count} />
        );
      })}
      {islands.map((isl, i) => (
        <IslandTop
          key={i}
          id={i}
          cx={px(isl.x)}
          cy={px(isl.y)}
          n={isl.n}
          seed={seed + i * 101}
          state={isl.state ?? 'idle'}
          hinted={false}
          celebrateDelay={null}
        />
      ))}
    </svg>
  );
}
