import { Gauge, Pause, Play, RotateCcw, Snail, StepForward } from 'lucide-react';
import { useStore } from '../store/useStore';
import { getWorld } from '../physics/worldInstance';
import { Popover } from './Popover';
import { GravityControls, presetFor } from './GravityControls';
import { Segmented, cx } from './ui';

const SPEEDS = [0.1, 0.25, 0.5, 1, 2, 3];
const speedLabel = (s: number) => (s < 1 ? `${s}×` : `${s}×`);

/** Floating simulation bar: play/pause, reset, step, speed and gravity. */
export function SimControls() {
  const mode = useStore((s) => s.mode);
  const running = useStore((s) => s.running);
  const speed = useStore((s) => s.speed);
  const gravity = useStore((s) => s.scene.settings.gravity);
  const st = useStore.getState();
  const preset = presetFor(gravity);

  const status = mode === 'build' ? 'Building' : running ? 'Running' : 'Paused';

  return (
    <div className="pointer-events-auto flex items-center gap-1 rounded-2xl bg-white/95 p-1.5 shadow-float ring-1 ring-slate-200/80 backdrop-blur">
      <div
        className={cx(
          'hidden items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold sm:flex',
          mode === 'build' ? 'text-slate-500' : running ? 'text-emerald-600' : 'text-indigo-600',
        )}
      >
        <span
          className={cx(
            'h-2 w-2 rounded-full',
            mode === 'build' ? 'bg-slate-300' : running ? 'animate-pulse bg-emerald-500' : 'bg-indigo-400',
          )}
        />
        <span className="w-[54px]">{status}</span>
      </div>

      <button
        type="button"
        onClick={st.togglePlay}
        title={running ? 'Pause (Space)' : 'Play (Space)'}
        className={cx(
          'flex h-11 items-center gap-2 rounded-xl px-4 font-display text-sm font-semibold uppercase tracking-wider text-white shadow-soft transition-all active:scale-95',
          running ? 'bg-indigo-500 hover:bg-indigo-600' : 'bg-slate-800 hover:bg-slate-900',
        )}
      >
        {running ? <Pause className="h-[18px] w-[18px] fill-current" /> : <Play className="h-[18px] w-[18px] fill-current" />}
        <span className="hidden sm:inline">{running ? 'Pause' : mode === 'play' ? 'Resume' : 'Play'}</span>
      </button>

      <button
        type="button"
        onClick={st.reset}
        disabled={mode === 'build'}
        title="Reset to your construction (R)"
        className="flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-slate-600 transition-all hover:bg-slate-100 active:scale-95 disabled:opacity-35"
      >
        <RotateCcw className="h-[18px] w-[18px]" />
        <span className="hidden md:inline">Reset</span>
      </button>

      {mode === 'play' && !running && (
        <button
          type="button"
          onClick={() => getWorld().tick(useStore.getState().speed)}
          title="Step forward one frame"
          className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 active:scale-95"
        >
          <StepForward className="h-[18px] w-[18px]" />
        </button>
      )}

      <div className="mx-1 h-6 w-px bg-slate-200" />

      <div className="hidden lg:block">
        <Segmented
          size="sm"
          value={speed}
          onChange={st.setSpeed}
          options={SPEEDS.map((s) => ({
            value: s,
            label: s === 0.1 ? <Snail className="h-3.5 w-3.5" /> : speedLabel(s),
            title: s < 1 ? `Slow motion (${s}×)` : s === 1 ? 'Normal speed' : `Fast forward (${s}×)`,
          }))}
        />
      </div>
      <div className="lg:hidden">
        <Popover
          side="top"
          align="center"
          className="w-60 p-2"
          trigger={(open, toggle) => (
            <button
              type="button"
              onClick={toggle}
              title="Simulation speed"
              className={cx('flex h-11 items-center gap-1 rounded-xl px-2.5 text-sm font-semibold', open ? 'bg-slate-100' : 'text-slate-600 hover:bg-slate-100')}
            >
              <Gauge className="h-[18px] w-[18px]" />
              {speedLabel(speed)}
            </button>
          )}
        >
          {(close) => (
            <div className="grid grid-cols-3 gap-1">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    st.setSpeed(s);
                    close();
                  }}
                  className={cx(
                    'h-10 rounded-xl text-sm font-semibold',
                    s === speed ? 'bg-indigo-500 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100',
                  )}
                >
                  {s < 1 ? `🐌 ${s}×` : `${s}×`}
                </button>
              ))}
            </div>
          )}
        </Popover>
      </div>

      <Popover
        side="top"
        align="right"
        className="w-[300px] p-3"
        trigger={(open, toggle) => (
          <button
            type="button"
            onClick={toggle}
            title="Gravity"
            className={cx(
              'flex h-11 items-center gap-1.5 rounded-xl px-2.5 text-sm font-semibold transition-colors',
              open ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-100',
            )}
          >
            <span className="text-base leading-none">{preset?.emoji ?? '⚙️'}</span>
            <span className="hidden sm:inline">{preset?.label ?? `${gravity.toFixed(2)} g`}</span>
          </button>
        )}
      >
        <div className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Gravity</div>
        <GravityControls detailed />
      </Popover>
    </div>
  );
}
