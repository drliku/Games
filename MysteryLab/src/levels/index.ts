import { LabId } from '../core/types';
import { lightLevels, LightLevel } from './light';
import { magnetLevels, MagnetLevel } from './magnet';
import { waterLevels, WaterLevel } from './water';
import { circuitLevels, CircuitLevel } from './circuit';

export type AnyLevel = LightLevel | MagnetLevel | WaterLevel | CircuitLevel;

export interface LabInfo {
  id: LabId;
  code: string;      // lab-bench label, e.g. "EXP-01"
  name: string;
  blurb: string;
  levels: AnyLevel[];
}

/** To add a level, append it to the matching file in src/levels. Order sets unlock order. */
export const LABS: LabInfo[] = [
  { id: 'light', code: 'EXP-01', name: 'Light Lab', blurb: 'Bend a laser with mirrors', levels: lightLevels },
  { id: 'magnet', code: 'EXP-02', name: 'Magnetic Maze', blurb: 'Pull a steel ball past the pits', levels: magnetLevels },
  { id: 'water', code: 'EXP-03', name: 'Water Works', blurb: 'Route pipes and work the valves', levels: waterLevels },
  { id: 'circuit', code: 'EXP-04', name: 'Circuit Builder', blurb: 'Wire bulbs, switches and a battery', levels: circuitLevels },
];

export const ALL_LEVELS: AnyLevel[] = LABS.flatMap((l) => l.levels);

export const labOf = (id: LabId) => LABS.find((l) => l.id === id)!;
export const levelById = (id: string) => ALL_LEVELS.find((l) => l.id === id);

/** The level after this one: next in the same lab, or the first unfinished level elsewhere. */
export function nextLevel(id: string): AnyLevel | undefined {
  const i = ALL_LEVELS.findIndex((l) => l.id === id);
  return ALL_LEVELS[i + 1];
}
