import { LevelBase } from '../core/types';
import { MagnetData } from '../puzzles/magnet/engine';

export type MagnetLevel = LevelBase<'magnet', MagnetData>;

import { magnetGenerated } from './generated-magnet';

const baseMagnet: MagnetLevel[] = [
  {
    id: 'magnet-1', lab: 'magnet', index: 1,
    title: 'Pull Power',
    objective: 'Drag the magnet onto the board. The steel ball will roll to it. Lead the ball to the green ring.',
    hint: 'Magnets only pull nearby. Place it a short hop ahead of the ball, then move it again.',
    fact: 'Either end of a magnet attracts steel. The magnet turns the steel into a temporary magnet that faces it the opposite way.',
    par: 3,
    data: {
      start: { x: 90, y: 95 },
      goal: { x: 590, y: 430 },
      walls: [{ x: 16, y: 175, w: 430, h: 329 }],
      pits: [],
      magnets: 1,
      solution: [{ m: 0, x: 360, y: 95 }, { m: 0, x: 580, y: 250 }, { m: 0, x: 590, y: 430 }],
    },
  },
  {
    id: 'magnet-2', lab: 'magnet', index: 2,
    title: 'Mind the Pits',
    objective: 'Steer the ball between the pits. If it rolls straight over one, it falls in.',
    hint: 'Line up each pull so the straight path from ball to magnet passes through a gap.',
    fact: 'Magnetic pull drops off fast with distance. Double the gap and the force can fall to a quarter or less.',
    par: 4,
    data: {
      start: { x: 80, y: 260 },
      goal: { x: 615, y: 260 },
      walls: [
        { x: 200, y: 16, w: 30, h: 150 },
        { x: 200, y: 354, w: 30, h: 150 },
      ],
      pits: [
        { x: 330, y: 260, r: 36 },
        { x: 330, y: 90, r: 36 },
        { x: 330, y: 430, r: 36 },
        { x: 480, y: 175, r: 36 },
        { x: 480, y: 345, r: 36 },
        { x: 560, y: 75, r: 30 },
      ],
      magnets: 2,
      solution: [{ m: 0, x: 250, y: 260 }, { m: 0, x: 330, y: 175 }, { m: 0, x: 480, y: 260 }, { m: 0, x: 615, y: 260 }],
    },
  },
  {
    id: 'magnet-3', lab: 'magnet', index: 3,
    title: 'Magnetic Maze',
    objective: 'Find a safe route through the maze. Magnetism passes through walls, so plan each pull.',
    hint: 'Go down the left side first, then cross along the bottom corridor.',
    fact: 'Magnetic fields pass straight through wood, plastic and paper. That is why fridge magnets still hold through a sheet of paper.',
    par: 6,
    data: {
      start: { x: 70, y: 70 },
      goal: { x: 620, y: 70 },
      walls: [
        { x: 130, y: 16, w: 26, h: 330 },
        { x: 156, y: 320, w: 220, h: 26 },
        { x: 270, y: 120, w: 26, h: 200 },
        { x: 400, y: 16, w: 26, h: 250 },
        { x: 520, y: 140, w: 26, h: 364 },
        { x: 426, y: 140, w: 40, h: 26 },
      ],
      pits: [
        { x: 210, y: 430, r: 30 },
        { x: 450, y: 300, r: 24 },
        { x: 340, y: 190, r: 28 },
        { x: 610, y: 280, r: 30 },
      ],
      magnets: 2,
      solution: [
        { m: 0, x: 70, y: 330 }, { m: 0, x: 300, y: 385 }, { m: 0, x: 490, y: 430 },
        { m: 0, x: 495, y: 250 }, { m: 0, x: 495, y: 100 }, { m: 0, x: 620, y: 70 },
      ],
    },
  },
];

export const magnetLevels: MagnetLevel[] = [...baseMagnet, ...magnetGenerated];
