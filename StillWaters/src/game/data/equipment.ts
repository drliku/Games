import type { BaitId, LineId, RodId, TechniqueId } from '../types';

export interface RodDef {
  id: RodId;
  name: string;
  desc: string;
  /** max cast distance metres */
  castRange: number;
  /** flex multiplies effective line strength: a soft rod cushions shocks */
  flex: number;
  /** extra tension caused by reeling */
  reelLoad: number;
  /** reel retrieve speed m/s */
  reelSpeed: number;
  hookSet: number;
  /** visual bend multiplier */
  bend: number;
  color: string;
}

export const RODS: Record<RodId, RodDef> = {
  light: {
    id: 'light', name: 'Light rod', desc: 'Soft tip, cushions sudden runs. Short range, slow retrieve. Great for trout and perch.',
    castRange: 28, flex: 1.35, reelLoad: 0.35, reelSpeed: 2.0, hookSet: 0.84, bend: 1.4, color: '#2f5d50',
  },
  medium: {
    id: 'medium', name: 'Medium rod', desc: 'An all-rounder with balanced range, power and forgiveness.',
    castRange: 36, flex: 1.0, reelLoad: 0.55, reelSpeed: 2.5, hookSet: 0.92, bend: 1.0, color: '#3b3f6b',
  },
  heavy: {
    id: 'heavy', name: 'Heavy rod', desc: 'Stiff and powerful. Long casts and firm hook sets, but less shock absorption.',
    castRange: 44, flex: 0.8, reelLoad: 0.8, reelSpeed: 3.1, hookSet: 0.97, bend: 0.7, color: '#5b2f2a',
  },
};

export interface LineDef {
  id: LineId;
  name: string;
  desc: string;
  /** breaking strain kg */
  strength: number;
  /** 0..1 how visible to wary fish */
  visibility: number;
}

export const LINES: Record<LineId, LineDef> = {
  light: { id: 'light', name: 'Light line · 3 kg', desc: 'Nearly invisible — more bites from wary fish, but snaps easily.', strength: 3.2, visibility: 0.1 },
  medium: { id: 'medium', name: 'Medium line · 6 kg', desc: 'A good balance of strength and subtlety.', strength: 6, visibility: 0.35 },
  heavy: { id: 'heavy', name: 'Heavy line · 11 kg', desc: 'Very strong, but shy fish may notice it and refuse the bait.', strength: 11, visibility: 0.7 },
};

export interface BaitDef {
  id: BaitId;
  name: string;
  desc: string;
  kind: 'natural' | 'lure';
  /** best technique */
  suits: TechniqueId[];
  icon: string;
  /** scent attraction when stationary */
  scent: number;
  /** vibration/flash when moving */
  flash: number;
}

export const BAITS: Record<BaitId, BaitDef> = {
  worm: { id: 'worm', name: 'Worms', desc: 'A classic natural bait almost every fish will consider.', kind: 'natural', suits: ['float', 'bottom'], icon: '🐛', scent: 1.2, flash: 0.2 },
  insect: { id: 'insect', name: 'Insects', desc: 'Mayflies and grubs: irresistible to trout and grayling near the surface.', kind: 'natural', suits: ['float'], icon: '🦟', scent: 0.9, flash: 0.2 },
  smallfish: { id: 'smallfish', name: 'Small fish imitation', desc: 'A realistic minnow lure. Retrieve it to trigger predators.', kind: 'lure', suits: ['lure'], icon: '🐟', scent: 0.2, flash: 1.0 },
  spinner: { id: 'spinner', name: 'Spinner lure', desc: 'A flashing, vibrating blade. Must be kept moving.', kind: 'lure', suits: ['lure'], icon: '🌀', scent: 0, flash: 1.3 },
  softplastic: { id: 'softplastic', name: 'Soft plastic lure', desc: 'A wriggling soft bait — fish it slowly near weeds and cover.', kind: 'lure', suits: ['lure', 'bottom'], icon: '🦐', scent: 0.3, flash: 0.8 },
  bread: { id: 'bread', name: 'Bread / dough', desc: 'Soft, scented bait loved by carp and chub. Fish it still.', kind: 'natural', suits: ['float', 'bottom'], icon: '🍞', scent: 1.3, flash: 0 },
};

export interface TechniqueDef {
  id: TechniqueId;
  name: string;
  desc: string;
  icon: string;
}

export const TECHNIQUES: Record<TechniqueId, TechniqueDef> = {
  float: { id: 'float', name: 'Float fishing', desc: 'A bobber suspends the bait at mid-depth. Watch the float for bites.', icon: '🎈' },
  bottom: { id: 'bottom', name: 'Bottom fishing', desc: 'A weight holds the bait on the lake bed. Watch the rod tip and line.', icon: '⚓' },
  lure: { id: 'lure', name: 'Lure fishing', desc: 'Cast and hold the button to retrieve. Pause to let the lure sink.', icon: '✨' },
};
