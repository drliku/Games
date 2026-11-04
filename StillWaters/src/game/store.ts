import { create } from 'zustand';
import type { BaitId, CatchRecord, EnvironmentId, FishingState, LineId, Quality, RodId, TechniqueId, TimeOfDay, Weather } from './types';

export type Panel = null | 'equipment' | 'encyclopedia' | 'settings' | 'environments';

export interface Toast {
  id: number;
  text: string;
  tone: 'info' | 'good' | 'bad';
}

export interface CaughtFish {
  entityId: number;
  speciesId: string;
  lengthCm: number;
  weightKg: number;
  /** first time this species was ever caught */
  isNew: boolean;
  /** previous personal best length, 0 if none */
  prevBestCm: number;
}

interface GameStore {
  started: boolean;
  panel: Panel;
  phase: FishingState;
  underwater: boolean;
  environment: EnvironmentId;
  spotIndex: number;

  rod: RodId;
  line: LineId;
  bait: BaitId;
  technique: TechniqueId;
  floatDepth: number;

  time: TimeOfDay;
  weather: Weather;
  wind: number;
  quality: Quality;
  muted: boolean;
  volume: number;
  sensitivity: number;
  showHints: boolean;

  caught: CaughtFish | null;
  encyclopediaSelection: string | null;
  log: CatchRecord[];
  discovered: Record<string, Discovery>;
  recordCatch: (speciesId: string, lengthCm: number, weightKg: number) => { isNew: boolean; prevBestCm: number };
  resetDiscoveries: () => void;
  toasts: Toast[];
  pointerLocked: boolean;
  touch: boolean;

  set: (p: Partial<GameStore>) => void;
  toast: (text: string, tone?: Toast['tone']) => void;
  dismissToast: (id: number) => void;
}

let toastId = 1;

export interface Discovery {
  count: number;
  bestCm: number;
  bestKg: number;
  first: number;
}

const DISCOVERY_KEY = 'stillwaters.discovered.v1';

function loadDiscovered(): Record<string, Discovery> {
  try {
    const raw = localStorage.getItem(DISCOVERY_KEY);
    return raw ? (JSON.parse(raw) as Record<string, Discovery>) : {};
  } catch {
    return {};
  }
}

function saveDiscovered(d: Record<string, Discovery>) {
  try {
    localStorage.setItem(DISCOVERY_KEY, JSON.stringify(d));
  } catch {
    // storage unavailable (private mode); progress lasts for this session only
  }
}

const isTouch = typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches ?? false);

export const useGame = create<GameStore>((set, get) => ({
  started: false,
  panel: null,
  phase: 'IDLE',
  underwater: false,
  environment: 'mountain',
  spotIndex: 0,

  rod: 'medium',
  line: 'medium',
  bait: 'worm',
  technique: 'float',
  floatDepth: 1.5,

  time: 'morning',
  weather: 'clear',
  wind: 0.25,
  quality: isTouch ? 'low' : 'medium',
  muted: false,
  volume: 0.7,
  sensitivity: 1,
  showHints: true,

  caught: null,
  encyclopediaSelection: null,
  log: [],
  discovered: loadDiscovered(),
  recordCatch: (speciesId, lengthCm, weightKg) => {
    const prev = get().discovered[speciesId];
    const next: Discovery = prev
      ? { count: prev.count + 1, bestCm: Math.max(prev.bestCm, lengthCm), bestKg: Math.max(prev.bestKg, weightKg), first: prev.first }
      : { count: 1, bestCm: lengthCm, bestKg: weightKg, first: Date.now() };
    const discovered = { ...get().discovered, [speciesId]: next };
    saveDiscovered(discovered);
    set({ discovered });
    return { isNew: !prev, prevBestCm: prev?.bestCm ?? 0 };
  },
  resetDiscoveries: () => {
    saveDiscovered({});
    set({ discovered: {}, log: [] });
  },
  toasts: [],
  pointerLocked: false,
  touch: isTouch,

  set: (p) => set(p),
  toast: (text, tone = 'info') => {
    const id = toastId++;
    set({ toasts: [...get().toasts.slice(-3), { id, text, tone }] });
    setTimeout(() => get().dismissToast(id), 3600);
  },
  dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));
