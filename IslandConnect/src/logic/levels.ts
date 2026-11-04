import { puzzleFromSpec } from './graph';
import { LEVEL_DATA } from './levelData';
import type { Difficulty, Puzzle } from './types';

export interface LevelDef {
  id: string;
  /** 1-based level number. */
  number: number;
  difficulty: Difficulty;
  title: string;
  tip?: string;
  puzzle: Puzzle;
}

export const DIFFICULTY_INFO: Record<Exclude<Difficulty, 'daily'>, { label: string; region: string }> = {
  easy: { label: 'Easy', region: 'Calm Shores' },
  medium: { label: 'Medium', region: 'Coral Lagoon' },
  hard: { label: 'Hard', region: 'Open Sea' },
};

const NAMES = [
  'Sandy Cove', 'Pebble Bay', 'Seagrass Rest', 'Driftwood Point', 'Shell Harbor', 'Lantern Isle',
  'Tidepool Row', 'Gull Rock', 'Kelp Garden', 'Coral Steps', 'Turtle Reach', 'Pearl Hollow',
  'Moonlit Shoal', 'Breezy Atoll', 'Starfish Ring', 'Mangrove Maze', 'Whale Song', 'Lighthouse Chain',
  'Reef Labyrinth', 'Albatross Run', 'Storm Petrel', 'Far Horizon', 'Compass Rose', 'Trade Winds',
  'Navigator’s Rest', 'Archipelago Crown',
];

export const LEVELS: LevelDef[] = LEVEL_DATA.map((raw, i) => {
  const number = i + 1;
  const difficulty: Difficulty = number <= 10 ? 'easy' : number <= 20 ? 'medium' : 'hard';
  const id = `L${String(number).padStart(2, '0')}`;
  return {
    id,
    number,
    difficulty,
    title: raw.title ?? NAMES[(i - 4) % NAMES.length],
    tip: raw.tip,
    puzzle: puzzleFromSpec(id, raw.spec),
  };
});
