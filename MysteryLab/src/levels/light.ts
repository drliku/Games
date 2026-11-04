import { LevelBase } from '../core/types';
import { LightData } from '../puzzles/light/engine';

export type LightLevel = LevelBase<'light', LightData>;

import { lightGenerated } from './generated-light';

const baseLight: LightLevel[] = [
  {
    id: 'light-1', lab: 'light', index: 1,
    title: 'First Reflection',
    objective: 'Rotate the mirror so the laser lights up the crystal.',
    hint: 'Tilt the mirror so it faces between the laser and the crystal.',
    fact: 'Light bounces off a mirror at the same angle it arrives. Scientists call this the law of reflection.',
    par: 1,
    data: {
      emitter: { x: 90, y: 130, angle: 0 },
      target: { x: 420, y: 420, r: 24 },
      mirrors: [{ x: 420, y: 130, step: 6 }],
      walls: [{ x: 600, y: 60, w: 36, h: 160 }],
    },
  },
  {
    id: 'light-2', lab: 'light', index: 2,
    title: 'Around the Block',
    objective: 'A wall is in the way. Use three mirrors to bend the beam around it.',
    hint: 'Send the beam up first, then across the top of the wall.',
    fact: 'A periscope uses two mirrors set at 45° to bend light twice, so submarine crews can see above the waves.',
    par: 3,
    data: {
      emitter: { x: 80, y: 400, angle: 0 },
      target: { x: 620, y: 430, r: 24 },
      mirrors: [
        { x: 220, y: 400, step: 2 },
        { x: 220, y: 110, step: 0 },
        { x: 620, y: 110, step: 4 },
      ],
      walls: [
        { x: 340, y: 250, w: 48, h: 270 },
        { x: 470, y: 300, w: 36, h: 220 },
      ],
    },
  },
  {
    id: 'light-3', lab: 'light', index: 3,
    title: 'Laser Labyrinth',
    objective: 'Guide the laser through the maze. Some mirrors only work at a slant.',
    hint: 'The first mirror needs a gentle tilt to send the beam diagonally down.',
    fact: 'Fibre-optic cables carry internet data as light that reflects thousands of times off the inside of glass threads.',
    par: 4,
    data: {
      emitter: { x: 70, y: 80, angle: 0 },
      target: { x: 700, y: 110, r: 24 },
      mirrors: [
        { x: 260, y: 80, step: 0 },
        { x: 500, y: 320, step: 0 },
        { x: 500, y: 460, step: 4 },
        { x: 700, y: 460, step: 0 },
        { x: 260, y: 320, step: 2, fixed: true },
      ],
      walls: [
        { x: 380, y: 0, w: 40, h: 190 },
        { x: 560, y: 200, w: 90, h: 30 },
        { x: 120, y: 400, w: 220, h: 34 },
      ],
    },
  },
];

export const lightLevels: LightLevel[] = [...baseLight, ...lightGenerated];
