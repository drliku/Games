import { useState } from 'react';
import { useGame } from '../game/store';
import { startGame } from '../game/actions';
import type { EnvironmentId } from '../game/types';
import { EnvironmentCards } from './Panels';
import { SPECIES } from '../game/data/species';

/** navy line-art fish on a coral tile, echoing the square brain mark in The Brain Maze logo */
function FishMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <rect width="100" height="100" fill="#F37064" />
      <g fill="none" stroke="#243056" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 52c12-20 34-28 54-18 6 3 11 9 14 18-3 9-8 15-14 18-20 10-42 2-54-18z" />
        <path d="M14 52 4 38M14 52 4 66" />
        <path d="M44 36c-4 10-4 22 0 32M56 38c-3 9-3 19 0 28" />
        <path d="M66 70c2 8 0 14-6 18M60 30c3-8 9-13 16-14" />
      </g>
      <circle cx="72" cy="47" r="4" fill="#243056" />
    </svg>
  );
}

export function StartScreen() {
  const touch = useGame((s) => s.touch);
  const [env, setEnv] = useState<EnvironmentId>('mountain');
  const found = useGame((s) => Object.keys(s.discovered).length);
  return (
    <div className="absolute inset-0 z-50 overflow-y-auto bg-gradient-to-b from-navy-950/80 via-navy-900/55 to-navy-950/90">
      <div className="mx-auto flex min-h-full max-w-3xl flex-col justify-center gap-7 px-4 py-10 text-white">
        <div className="animate-rise">
          <div className="flex items-stretch justify-center gap-4 sm:gap-6">
            <div className="flex flex-col justify-center font-display uppercase leading-[0.9] text-coral-500">
              <span className="text-5xl sm:text-7xl">Still</span>
              <span className="flex items-center gap-3 text-5xl sm:text-7xl">
                <span className="h-2 w-12 bg-coral-500 sm:h-3 sm:w-24" />
                Waters
              </span>
            </div>
            <FishMark className="h-[6.5rem] w-[6.5rem] shrink-0 sm:h-[9.5rem] sm:w-[9.5rem]" />
          </div>
          <p className="mt-2 text-center text-xs uppercase tracking-[0.35em] text-coral-200">A relaxing fishing simulator</p>
          <p className="mx-auto mt-3 max-w-xl text-center font-body text-sm text-white/75">
            No levels, no coins, no timers. Choose a place, cast a line, watch real fish investigate your bait — and release every catch back into the water.
          </p>
        </div>
        <div className="animate-rise" style={{ animationDelay: '80ms' }}>
          <EnvironmentCards current={env} onPick={setEnv} currentLabel="Selected" />
        </div>
        <div className="flex flex-col items-center gap-3 animate-rise" style={{ animationDelay: '160ms' }}>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              onClick={() => startGame(env)}
              className="rounded-md bg-coral-500 px-8 py-3 text-lg uppercase tracking-wider text-navy-800 shadow-[4px_4px_0_0_#243056] transition hover:-translate-y-0.5 hover:bg-coral-400"
            >
              Start fishing
            </button>
            <button
              onClick={() => useGame.setState({ panel: 'encyclopedia' })}
              className="rounded-md border-2 border-coral-500 bg-navy-700/80 px-6 py-3 text-lg uppercase tracking-wider text-coral-100 transition hover:-translate-y-0.5 hover:bg-navy-600"
            >
              Fish Encyclopedia · {found}/{SPECIES.length}
            </button>
          </div>
          <p className="max-w-md text-center font-body text-xs text-white/60">
            {touch
              ? 'Drag to look around · hold the cast button to charge, release to cast · tap when the float dips · hold to reel.'
              : 'Mouse to look · hold left-click to charge a cast · click or R when the float dips · hold or scroll to reel · U for underwater view.'}
          </p>
        </div>
      </div>
    </div>
  );
}
