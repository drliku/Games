import { BookOpen, Type } from 'lucide-react';
import type { Mode } from '../lib/text';
import { DURATIONS, type Duration } from '../lib/settings';
import { Segmented } from './ui';

interface Props {
  mode: Mode;
  duration: Duration;
  dimmed: boolean;
  onMode: (m: Mode) => void;
  onDuration: (d: Duration) => void;
}

export function ControlBar({ mode, duration, dimmed, onMode, onDuration }: Props) {
  return (
    <div
      className={`mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl bg-surface p-1.5 ring-1 ring-line transition-opacity duration-500 hover:opacity-100 ${
        dimmed ? 'pointer-events-none opacity-0 sm:pointer-events-auto sm:opacity-20' : 'opacity-100'
      }`}
    >
      <Segmented
        layoutId="mode-pill"
        value={mode}
        onChange={onMode}
        options={[
          { value: 'words', label: <><Type size={15} /> Random Words</> },
          { value: 'facts', label: <><BookOpen size={15} /> Interesting Facts</> },
        ]}
      />
      <span className="mx-1 hidden h-5 w-px bg-line sm:block" aria-hidden />
      <Segmented
        layoutId="duration-pill"
        value={duration}
        onChange={onDuration}
        options={DURATIONS.map((d) => ({ value: d, label: `${d}s`, title: `${d} seconds` }))}
      />
    </div>
  );
}
