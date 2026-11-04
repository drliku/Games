import { LevelBase } from '../core/types';
import { WaterData } from '../puzzles/water/engine';

export type WaterLevel = LevelBase<'water', WaterData>;

import { waterGenerated } from './generated-water';

const baseWater: WaterLevel[] = [
  {
    id: 'water-1', lab: 'water', index: 1,
    title: 'Plumbing 101',
    objective: 'Tap a pipe to turn it. Connect the tap to the tank, around the rock.',
    hint: 'Follow the water from the tap and fix the first pipe that points the wrong way.',
    fact: 'Water flows through pipes because pressure pushes it from high to low. City water towers stand tall to give that push.',
    par: 4,
    data: {
      rows: 5, cols: 7, source: 2, target: 2,
      grid: [
        '..  ..  ..  ..  ..  ..  ..',
        '..  ..  L1* I1* L0. ..  ..',
        'I0. I1* L0. R.  L0* I0. I1*',
        '..  L3. ..  ..  I0. ..  ..',
        '..  ..  ..  T2. ..  ..  ..',
      ],
      solution: [
        '..  ..  ..  ..  ..  ..  ..',
        '..  ..  L1* I1* L2. ..  ..',
        'I1. I1* L3. R.  L0* I1. I1*',
        '..  L3. ..  ..  I0. ..  ..',
        '..  ..  ..  T2. ..  ..  ..',
      ],
    },
  },
  {
    id: 'water-2', lab: 'water', index: 2,
    title: 'Valve Control',
    objective: 'Tap a valve to open or close it. The tank only fills when no water is spilling.',
    hint: 'One valve leads to a dead end. Close it, then open the valve on the lower route.',
    fact: 'A tap is a valve. Turning it pushes a seal against an opening to stop the flow of water.',
    par: 7,
    data: {
      rows: 5, cols: 7, source: 1, target: 3,
      grid: [
        '..  ..  ..  L1* I1* ..  ..',
        'I1* T0. V1o I1* I1* ..  ..',
        '..  I1. ..  ..  ..  ..  L2.',
        '..  L2. V1c I1* I0. I1* I0.',
        '..  ..  ..  T3. ..  ..  ..',
      ],
      solution: [
        '..  ..  ..  L1* I1* ..  ..',
        'I1* T1. V1c I1* I1* ..  ..',
        '..  I0. ..  ..  ..  ..  L2.',
        '..  L0. V1o I1* I1. I1* I1.',
        '..  ..  ..  T3. ..  ..  ..',
      ],
    },
  },
  {
    id: 'water-3', lab: 'water', index: 3,
    title: 'Crossroads',
    objective: 'A four-way junction sends water in every direction. Cap the side branches and fill the tank.',
    hint: 'Close both valves beside the junction. Water should go over the top, then down through the junction.',
    fact: 'The Roman aqueduct to Nîmes carried water about 50 km using only gravity. Along its whole length it drops just 12.6 metres.',
    par: 9,
    data: {
      rows: 5, cols: 7, source: 2, target: 4,
      grid: [
        'T0. ..  ..  ..  I0. ..  I0.',
        '..  L1* I1* L0. ..  ..  ..',
        'I0. L0. V1o X0* V1o I1* I1*',
        '..  ..  ..  L2. I1* L0. ..',
        '..  L1. X0* ..  ..  L1. I0.',
      ],
      solution: [
        'T0. ..  ..  ..  I0. ..  I0.',
        '..  L1* I1* L2. ..  ..  ..',
        'I1. L3. V1c X0* V1c I1* I1*',
        '..  ..  ..  L0. I1* L2. ..',
        '..  L1. X0* ..  ..  L0. I1.',
      ],
    },
  },
];

export const waterLevels: WaterLevel[] = [...baseWater, ...waterGenerated];
