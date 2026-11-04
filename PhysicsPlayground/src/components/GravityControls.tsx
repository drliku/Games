import { useStore } from '../store/useStore';
import { Slider, cx } from './ui';

export const GRAVITY_PRESETS = [
  { id: 'earth', label: 'Earth', value: 1, emoji: '🌍' },
  { id: 'moon', label: 'Moon', value: 0.165, emoji: '🌙' },
  { id: 'mars', label: 'Mars', value: 0.38, emoji: '🔴' },
  { id: 'jupiter', label: 'Jupiter', value: 2.53, emoji: '🪐' },
  { id: 'zero', label: 'Zero-G', value: 0, emoji: '✨' },
];

export function presetFor(g: number) {
  return GRAVITY_PRESETS.find((p) => Math.abs(p.value - g) < 0.001);
}

export function GravityControls({ detailed = false }: { detailed?: boolean }) {
  const settings = useStore((s) => s.scene.settings);
  const setGravity = useStore((s) => s.setGravity);
  return (
    <div>
      <div className="mb-3 grid grid-cols-5 gap-1">
        {GRAVITY_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            title={`${p.label}: ${p.value} g`}
            onClick={() => setGravity(p.value, detailed ? undefined : 0)}
            className={cx(
              'flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10.5px] font-medium transition-all',
              Math.abs(settings.gravity - p.value) < 0.001
                ? 'bg-indigo-50 text-indigo-700 ring-2 ring-indigo-400'
                : 'bg-slate-50 text-slate-600 hover:bg-slate-100',
            )}
          >
            <span className="text-base leading-none">{p.emoji}</span>
            {p.label}
          </button>
        ))}
      </div>
      <Slider
        label="Strength"
        value={settings.gravity}
        min={-1}
        max={3}
        step={0.01}
        format={(v) => `${v.toFixed(2)} g · ${(v * 9.81).toFixed(1)} m/s²`}
        tip="Gravity accelerates everything equally, no matter how heavy — a feather and a hammer fall together without air."
        onChange={(v) => setGravity(v)}
      />
      {detailed && (
        <Slider
          label="Direction"
          value={settings.gravityAngle}
          min={-180}
          max={180}
          step={5}
          format={(v) => (v === 0 ? 'Down' : `${v}°`)}
          tip="Tilt the whole world. 0° pulls straight down."
          onChange={(v) => setGravity(settings.gravity, v)}
        />
      )}
    </div>
  );
}
