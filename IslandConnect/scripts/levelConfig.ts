import type { LevelSpec } from '../src/logic/types';

/** Hand-designed tutorial levels that introduce one idea at a time. */
export const TUTORIALS: { spec: LevelSpec; title: string; tip: string }[] = [
  {
    title: 'First Crossing',
    tip: 'Tap an island, then tap a neighbour to build a bridge. You can also drag between them. Each number is how many bridges that island needs.',
    spec: {
      w: 5,
      h: 5,
      islands: [
        [2, 0, 1],
        [0, 2, 1],
        [2, 2, 4],
        [4, 2, 1],
        [2, 4, 1],
      ],
    },
  },
  {
    title: 'Double Planks',
    tip: 'Two islands can share up to two bridges. Connect the same pair again for a double bridge, or tap a bridge to cycle it: one, two, none.',
    spec: {
      w: 5,
      h: 5,
      islands: [
        [0, 0, 2],
        [4, 0, 4],
        [0, 4, 1],
        [4, 4, 3],
      ],
    },
  },
  {
    title: 'One Archipelago',
    tip: 'Every island must join one network. Double bridges here would split the map into separate groups, so look for a way to link everyone.',
    spec: {
      w: 5,
      h: 5,
      islands: [
        [0, 0, 2],
        [4, 0, 2],
        [0, 4, 2],
        [4, 4, 2],
      ],
    },
  },
  {
    title: 'Clear Waters',
    tip: "Bridges can't cross each other. Look for islands with only one possible neighbour and start there.",
    spec: {
      w: 5,
      h: 5,
      islands: [
        [2, 0, 1],
        [0, 2, 1],
        [4, 2, 1],
        [0, 4, 2],
        [2, 4, 4],
        [4, 4, 3],
      ],
    },
  },
];

export interface GenConfig {
  islands: number;
  w: number;
  h: number;
  minGrade: number;
  maxGrade: number;
  doubleChance?: number;
  extraChance?: number;
  maxSpan?: number;
}

/** Generated levels 5–30, in order. */
export const GENERATED: GenConfig[] = [
  // Easy (5–10): small boards, solvable by direct deduction.
  { islands: 5, w: 5, h: 5, minGrade: 0, maxGrade: 0 },
  { islands: 5, w: 6, h: 5, minGrade: 0, maxGrade: 0 },
  { islands: 6, w: 6, h: 6, minGrade: 0, maxGrade: 0 },
  { islands: 6, w: 6, h: 6, minGrade: 0, maxGrade: 0 },
  { islands: 7, w: 7, h: 6, minGrade: 0, maxGrade: 0 },
  { islands: 7, w: 7, h: 7, minGrade: 0, maxGrade: 0 },
  // Medium (11–20): more islands, more choices.
  { islands: 8, w: 7, h: 7, minGrade: 0, maxGrade: 0 },
  { islands: 8, w: 7, h: 7, minGrade: 0, maxGrade: 1 },
  { islands: 9, w: 8, h: 7, minGrade: 0, maxGrade: 1 },
  { islands: 9, w: 8, h: 8, minGrade: 0, maxGrade: 1 },
  { islands: 10, w: 8, h: 8, minGrade: 1, maxGrade: 1 },
  { islands: 10, w: 8, h: 8, minGrade: 0, maxGrade: 1 },
  { islands: 11, w: 8, h: 8, minGrade: 1, maxGrade: 1 },
  { islands: 11, w: 9, h: 8, minGrade: 0, maxGrade: 1 },
  { islands: 12, w: 9, h: 9, minGrade: 1, maxGrade: 1 },
  { islands: 12, w: 9, h: 9, minGrade: 1, maxGrade: 1 },
  // Hard (21–30): large boards that reward planning ahead.
  { islands: 13, w: 9, h: 9, minGrade: 1, maxGrade: 1 },
  { islands: 14, w: 9, h: 9, minGrade: 1, maxGrade: 1 },
  { islands: 14, w: 9, h: 9, minGrade: 1, maxGrade: 2 },
  { islands: 15, w: 10, h: 9, minGrade: 1, maxGrade: 1 },
  { islands: 16, w: 10, h: 10, minGrade: 1, maxGrade: 2 },
  { islands: 17, w: 10, h: 10, minGrade: 1, maxGrade: 1 },
  { islands: 17, w: 10, h: 10, minGrade: 1, maxGrade: 2 },
  { islands: 18, w: 10, h: 10, minGrade: 1, maxGrade: 2 },
  { islands: 19, w: 10, h: 10, minGrade: 1, maxGrade: 2 },
  { islands: 20, w: 10, h: 10, minGrade: 1, maxGrade: 2 },
];
