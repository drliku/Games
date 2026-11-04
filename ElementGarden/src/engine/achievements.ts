import { CATEGORIES } from '../data/categories';
import { ELEMENTS } from '../data/elements';
import { QUESTS } from './quests';
import type { SaveData } from './save';
import type { CategoryId } from './types';

export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  emoji: string;
  group: 'progress' | 'category' | 'milestone' | 'play';
  /** Current progress and goal, for progress bars. */
  progress: (s: SaveData) => [number, number];
}

const TOTAL = ELEMENTS.length;
const CAT_TOTAL: Record<string, number> = {};
for (const e of ELEMENTS) CAT_TOTAL[e.category] = (CAT_TOTAL[e.category] ?? 0) + 1;

const catCount = (s: SaveData, cat: CategoryId) => {
  let n = 0;
  for (const id of s.discovered) if (ELEMENT_BY_ID[id]?.category === cat) n++;
  return n;
};
const ELEMENT_BY_ID = Object.fromEntries(ELEMENTS.map((e) => [e.id, e]));
/** New discoveries beyond the four starters. */
const found = (s: SaveData) => s.discovered.length - 4;

const count = (id: string, name: string, emoji: string, n: number, description: string): AchievementDef => ({
  id,
  name,
  emoji,
  description,
  group: 'progress',
  progress: (s) => [Math.min(found(s), n), n],
});

const has = (id: string, name: string, emoji: string, element: string, description: string): AchievementDef => ({
  id,
  name,
  emoji,
  description,
  group: 'milestone',
  progress: (s) => [s.discovered.includes(element) ? 1 : 0, 1],
});

export const ACHIEVEMENTS: AchievementDef[] = [
  count('first', 'First Discovery', '🌱', 1, 'Create your first new element.'),
  count('d10', 'Seedling', '🌿', 10, 'Discover 10 elements.'),
  count('d25', 'Young Scientist', '🧪', 25, 'Discover 25 elements.'),
  count('d50', 'Explorer', '🧭', 50, 'Discover 50 elements.'),
  count('d100', 'Inventor', '⚙️', 100, 'Discover 100 elements.'),
  count('d200', 'Master Alchemist', '⚗️', 200, 'Discover 200 elements.'),
  count('d300', 'Grand Gardener', '🌳', 300, 'Discover 300 elements.'),
  {
    id: 'all',
    name: 'Element Master',
    emoji: '👑',
    description: 'Discover every element in the garden.',
    group: 'progress',
    progress: (s) => [s.discovered.length, TOTAL],
  },
  ...CATEGORIES.flatMap((c): AchievementDef[] => [
    {
      id: `cat10_${c.id}`,
      name: `Budding ${c.masterTitle}`,
      emoji: c.emoji,
      description: `Discover 10 elements in ${c.name}.`,
      group: 'category',
      progress: (s) => [Math.min(catCount(s, c.id), 10), 10],
    },
    {
      id: `cat_${c.id}`,
      name: `Master ${c.masterTitle}`,
      emoji: c.emoji,
      description: `Discover every element in ${c.name}.`,
      group: 'category',
      progress: (s) => [catCount(s, c.id), CAT_TOTAL[c.id]],
    },
  ]),
  has('m_life', "It's Alive!", '🧫', 'life', 'Create Life itself.'),
  has('m_human', 'Hello, Humans', '🧑', 'human', 'Evolve humankind.'),
  has('m_dino', 'Jurassic', '🦖', 'dinosaur', 'Bring back the dinosaurs.'),
  has('m_computer', 'Hello, World', '💻', 'computer', 'Build a computer.'),
  has('m_rocket', 'Lift Off', '🚀', 'rocket', 'Launch a rocket.'),
  has('m_bigbang', 'Let There Be Light', '🎇', 'big_bang', 'Discover the Big Bang.'),
  has('m_schrodinger', 'Alive and Dead', '🐱', 'schrodingers_cat', 'Find a very confused cat.'),
  {
    id: 'q1',
    name: 'Quest Taker',
    emoji: '📜',
    description: 'Complete your first quest.',
    group: 'play',
    progress: (s) => [Math.min(s.completedQuests.length, 1), 1],
  },
  {
    id: 'q5',
    name: 'Adventurer',
    emoji: '🗺️',
    description: 'Complete 5 quests.',
    group: 'play',
    progress: (s) => [Math.min(s.completedQuests.length, 5), 5],
  },
  {
    id: 'q_all',
    name: 'Legend of the Garden',
    emoji: '🏆',
    description: 'Complete every quest.',
    group: 'play',
    progress: (s) => [s.completedQuests.length, QUESTS.length],
  },
  {
    id: 'daily1',
    name: 'Daily Gardener',
    emoji: '📅',
    description: 'Complete a Daily Discovery Challenge.',
    group: 'play',
    progress: (s) => [Math.min(wins(s), 1), 1],
  },
  {
    id: 'daily5',
    name: 'Devoted Gardener',
    emoji: '🗓️',
    description: 'Complete 5 Daily Discovery Challenges.',
    group: 'play',
    progress: (s) => [Math.min(wins(s), 5), 5],
  },
  {
    id: 'hint1',
    name: 'A Little Help',
    emoji: '🔮',
    description: 'Use a hint.',
    group: 'play',
    progress: (s) => [Math.min(s.stats.hintsUsed, 1), 1],
  },
  {
    id: 'reader',
    name: 'Bookworm',
    emoji: '📚',
    description: 'Read 25 encyclopedia entries.',
    group: 'play',
    progress: (s) => [Math.min(s.stats.entriesRead.length, 25), 25],
  },
  {
    id: 'fav5',
    name: 'Collector',
    emoji: '⭐',
    description: 'Mark 5 elements as favourites.',
    group: 'play',
    progress: (s) => [Math.min(s.favorites.length, 5), 5],
  },
  {
    id: 'experimenter',
    name: 'Bold Experimenter',
    emoji: '👩‍🔬',
    description: "Try 25 combinations that don't react.",
    group: 'play',
    progress: (s) => [Math.min(s.stats.failed, 25), 25],
  },
];

const wins = (s: SaveData) => Object.values(s.dailyHistory).filter((d) => d.won).length;

export const ACHIEVEMENT_MAP: Record<string, AchievementDef> = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));

export function isAchieved(def: AchievementDef, s: SaveData) {
  const [cur, goal] = def.progress(s);
  return cur >= goal;
}

/** Returns ids of achievements newly earned in `s` (not yet recorded). */
export function newlyEarned(s: SaveData): string[] {
  return ACHIEVEMENTS.filter((a) => !s.achievements[a.id] && isAchieved(a, s)).map((a) => a.id);
}
