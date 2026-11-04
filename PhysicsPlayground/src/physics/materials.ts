import type { MaterialId } from '../types';

export interface Material {
  id: MaterialId;
  label: string;
  density: number;
  friction: number;
  restitution: number;
  color: string;
  blurb: string;
}

export const MATERIALS: Record<MaterialId, Material> = {
  wood: {
    id: 'wood',
    label: 'Wood',
    density: 0.0008,
    friction: 0.5,
    restitution: 0.25,
    color: '#d4a373',
    blurb: 'Light and grippy. Floats through most builds.',
  },
  metal: {
    id: 'metal',
    label: 'Metal',
    density: 0.004,
    friction: 0.3,
    restitution: 0.15,
    color: '#94a3b8',
    blurb: 'Very heavy and slides a little.',
  },
  rubber: {
    id: 'rubber',
    label: 'Rubber',
    density: 0.0012,
    friction: 0.95,
    restitution: 0.7,
    color: '#334155',
    blurb: 'Sticky and springy. Great for tyres.',
  },
  stone: {
    id: 'stone',
    label: 'Stone',
    density: 0.0026,
    friction: 0.75,
    restitution: 0.05,
    color: '#a8a29e',
    blurb: 'Heavy, rough and dead (barely bounces).',
  },
  ice: {
    id: 'ice',
    label: 'Ice',
    density: 0.0009,
    friction: 0.01,
    restitution: 0.1,
    color: '#bae6fd',
    blurb: 'Almost no friction. Everything slides.',
  },
  plastic: {
    id: 'plastic',
    label: 'Plastic',
    density: 0.001,
    friction: 0.35,
    restitution: 0.4,
    color: '#60a5fa',
    blurb: 'The all-rounder.',
  },
  bouncy: {
    id: 'bouncy',
    label: 'Bouncy',
    density: 0.001,
    friction: 0.6,
    restitution: 0.98,
    color: '#f472b6',
    blurb: 'Keeps nearly all its energy on every bounce.',
  },
};

export const MATERIAL_LIST = Object.values(MATERIALS);
