import type { CategoryId, ElementDef, ElementSeed } from '../../engine/types';
import { NATURE, EARTH } from './nature';
import { PHYSICS, CHEMISTRY } from './science';
import { LIFE, BODY } from './living';
import { TECH, CIVILIZATION } from './human';
import { SPACE, CONCEPTS } from './cosmos';

const GROUPS: [CategoryId, ElementSeed[]][] = [
  ['nature', NATURE],
  ['earth', EARTH],
  ['physics', PHYSICS],
  ['chemistry', CHEMISTRY],
  ['life', LIFE],
  ['body', BODY],
  ['tech', TECH],
  ['civilization', CIVILIZATION],
  ['space', SPACE],
  ['concepts', CONCEPTS],
];

export const ELEMENTS: ElementDef[] = GROUPS.flatMap(([category, seeds]) =>
  seeds.map(([id, name, emoji, description, fact]) => ({ id, name, emoji, category, description, fact })),
);

export const ELEMENT_MAP: Record<string, ElementDef> = Object.fromEntries(ELEMENTS.map((e) => [e.id, e]));

export const STARTERS = ['fire', 'water', 'earth', 'air'] as const;

export function getElement(id: string): ElementDef {
  const el = ELEMENT_MAP[id];
  if (!el) throw new Error(`Unknown element: ${id}`);
  return el;
}
