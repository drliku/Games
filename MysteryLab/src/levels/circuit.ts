import { LevelBase } from '../core/types';
import { CircuitData } from '../puzzles/circuit/engine';

export type CircuitLevel = LevelBase<'circuit', CircuitData>;

import { circuitMore } from './circuit-more';

const baseCircuit: CircuitLevel[] = [
  {
    id: 'circuit-1', lab: 'circuit', index: 1,
    title: 'First Spark',
    objective: 'Drag from one metal terminal to another to lay a wire. Make a loop so the bulb lights.',
    hint: 'Current needs a full loop: from + through the bulb and back to −.',
    fact: 'A circuit must be a complete loop. Electric current flows out of the battery, through the bulb and back in again.',
    par: 2,
    data: {
      parts: [
        { id: 'bat', kind: 'battery', x: 180, y: 260 },
        { id: 'b1', kind: 'bulb', x: 560, y: 220 },
      ],
      wires: [],
      goal: { lit: ['b1'] },
      solution: [['bat.a', 'b1.a'], ['b1.b', 'bat.b']],
    },
  },
  {
    id: 'circuit-2', lab: 'circuit', index: 2,
    title: 'Flip the Switch',
    objective: 'Light both bulbs and make the switch turn them both on and off.',
    hint: 'Put everything in one loop: battery, switch, bulb, bulb, and back. Then tap the switch.',
    fact: 'In a series circuit there is only one path. Open the switch anywhere in the loop and every bulb goes dark.',
    par: 4,
    data: {
      parts: [
        { id: 'bat', kind: 'battery', x: 140, y: 270 },
        { id: 's1', kind: 'switch', x: 400, y: 110 },
        { id: 'b1', kind: 'bulb', x: 640, y: 210 },
        { id: 'b2', kind: 'bulb', x: 420, y: 330 },
      ],
      wires: [],
      goal: { lit: ['b1', 'b2'], controls: [{ sw: 's1', bulbs: ['b1', 'b2'] }] },
      solution: [['bat.a', 's1.a'], ['s1.b', 'b1.b'], ['b1.a', 'b2.b'], ['b2.a', 'bat.b']],
    },
  },
  {
    id: 'circuit-3', lab: 'circuit', index: 3,
    title: 'Parallel Paths',
    objective: 'Make both bulbs shine at full brightness, each with its own switch.',
    hint: 'Give each bulb its own loop back to the battery, with one switch in each loop.',
    fact: 'Homes are wired in parallel. Each lamp gets the full voltage, and switching one off leaves the others on.',
    par: 6,
    data: {
      parts: [
        { id: 'bat', kind: 'battery', x: 120, y: 270 },
        { id: 's1', kind: 'switch', x: 340, y: 110 },
        { id: 's2', kind: 'switch', x: 340, y: 420 },
        { id: 'b1', kind: 'bulb', x: 610, y: 120 },
        { id: 'b2', kind: 'bulb', x: 610, y: 330 },
      ],
      wires: [],
      goal: {
        bright: ['b1', 'b2'],
        controls: [
          { sw: 's1', bulbs: ['b1'], others: ['b2'] },
          { sw: 's2', bulbs: ['b2'], others: ['b1'] },
        ],
      },
      solution: [
        ['bat.a', 's1.a'], ['bat.a', 's2.a'], ['s1.b', 'b1.a'], ['s2.b', 'b2.a'], ['b1.b', 'bat.b'], ['b2.b', 'bat.b'],
      ],
    },
  },
];

export const circuitLevels: CircuitLevel[] = [...baseCircuit, ...circuitMore];
