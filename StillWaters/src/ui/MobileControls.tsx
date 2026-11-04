import { useGame } from '../game/store';
import { sim } from '../game/sim';
import { toggleUnderwater } from '../game/actions';
import { press, releasePress } from './useInput';
import { glass } from './HUD';

export function MobileControls() {
  const phase = useGame((s) => s.phase);
  const panel = useGame((s) => s.panel);
  if (panel || phase === 'CAUGHT') return null;
  const label =
    phase === 'IDLE' || phase === 'CHARGING' ? 'Cast' : phase === 'BITE' ? 'Strike!' : phase === 'HOOKED' || phase === 'REELING' || phase === 'LINE_IN_WATER' ? 'Reel' : '…';
  const reelPhase = phase === 'BITE' || phase === 'HOOKED' || phase === 'REELING';
  const canRetrieve = reelPhase || phase === 'LINE_IN_WATER' || phase === 'CHARGING';

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-4">
      <div className="pointer-events-auto flex flex-col gap-2">
        <button onClick={toggleUnderwater} className={`h-12 w-12 rounded-md text-xl text-white ${glass}`} aria-label="Underwater view">🤿</button>
        <button
          onPointerDown={() => (reelPhase ? press() : (sim.input.retrieve = true))}
          onPointerUp={releasePress}
          onPointerCancel={releasePress}
          disabled={!canRetrieve}
          className={`h-12 w-12 rounded-md text-xs font-semibold text-white disabled:opacity-40 ${glass}`}
          aria-label="Reel in line"
        >
          R
        </button>
      </div>
      <button
        onPointerDown={(e) => {
          e.preventDefault();
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          press();
        }}
        onPointerUp={releasePress}
        onPointerCancel={releasePress}
        onContextMenu={(e) => e.preventDefault()}
        className={`pointer-events-auto grid h-24 w-24 touch-none place-items-center rounded-md border-2 text-base font-semibold text-white transition active:scale-95 ${
          phase === 'BITE' ? 'border-coral-200 bg-coral-400/50 animate-pulse-soft' : 'border-white/40 bg-coral-400/30 backdrop-blur-md'
        }`}
      >
        {label}
      </button>
    </div>
  );
}
