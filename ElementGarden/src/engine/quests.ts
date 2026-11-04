import { buildPlan, type PlanStep } from './graph';
import { STARTERS } from '../data/elements';

export interface QuestDef {
  id: string;
  title: string;
  target: string;
  blurb: string;
}

export const QUESTS: QuestDef[] = [
  { id: 'q_rainbow', title: 'Paint the Sky', target: 'rainbow', blurb: 'Bend sunlight through falling water.' },
  { id: 'q_electricity', title: 'Spark of Power', target: 'electricity', blurb: 'Capture the energy of a storm.' },
  { id: 'q_volcano', title: 'Fire Mountain', target: 'volcano', blurb: 'Raise a mountain that breathes fire.' },
  { id: 'q_life', title: "It's Alive!", target: 'life', blurb: 'Recreate the spark that started life on Earth.' },
  { id: 'q_bread', title: 'Daily Bread', target: 'bread', blurb: 'From wild grass to a warm loaf.' },
  { id: 'q_dinosaur', title: 'Jurassic Garden', target: 'dinosaur', blurb: 'Evolve a giant reptile.' },
  { id: 'q_telescope', title: 'Eyes on the Stars', target: 'telescope', blurb: 'Build an instrument to see distant worlds.' },
  { id: 'q_solar_system', title: 'Our Cosmic Home', target: 'solar_system', blurb: 'Gather a sun and its planets.' },
  { id: 'q_human', title: 'Ascent of Humans', target: 'human', blurb: 'Follow the long road of evolution.' },
  { id: 'q_dna', title: 'Code of Life', target: 'dna', blurb: 'Peer inside the cell to find its blueprint.' },
  { id: 'q_music', title: 'First Song', target: 'music', blurb: 'Turn vibrations into melody.' },
  { id: 'q_vaccine', title: 'Medical Marvel', target: 'vaccine', blurb: 'Teach the body to defend itself.' },
  { id: 'q_rocket', title: 'Lift Off', target: 'rocket', blurb: 'Break free of the sky.' },
  { id: 'q_computer', title: 'Thinking Machine', target: 'computer', blurb: 'Teach sand to think.' },
  { id: 'q_internet', title: 'Connect the World', target: 'internet', blurb: 'Link machines across the planet.' },
  { id: 'q_black_hole', title: 'Event Horizon', target: 'black_hole', blurb: 'Collapse a star until light cannot escape.' },
  { id: 'q_big_bang', title: 'In the Beginning', target: 'big_bang', blurb: 'Rewind the universe to its first moment.' },
];

export const QUEST_MAP: Record<string, QuestDef> = Object.fromEntries(QUESTS.map((q) => [q.id, q]));

const pathCache = new Map<string, PlanStep[]>();

/** Guided recipe path from the four starter elements to the quest target. */
export function questPath(questId: string): PlanStep[] {
  const cached = pathCache.get(questId);
  if (cached) return cached;
  const quest = QUEST_MAP[questId];
  const plan = quest ? buildPlan(quest.target, STARTERS) : null;
  const path = plan ?? [];
  pathCache.set(questId, path);
  return path;
}

export interface QuestProgress {
  done: number;
  total: number;
  complete: boolean;
  /** Index of the first step whose result hasn't been discovered yet, or -1. */
  nextStep: number;
}

export function questProgress(questId: string, discovered: ReadonlySet<string>): QuestProgress {
  const quest = QUEST_MAP[questId];
  const path = questPath(questId);
  const complete = !!quest && discovered.has(quest.target);
  const done = complete ? path.length : path.filter((s) => discovered.has(s.result)).length;
  const nextStep = complete ? -1 : path.findIndex((s) => !discovered.has(s.result));
  return { done, total: path.length, complete, nextStep };
}
