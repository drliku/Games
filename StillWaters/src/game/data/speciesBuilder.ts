import type { BaitId, EnvironmentId, FishLook, PatternKind, Species, TimeOfDay } from '../types';

/** Behavioural/body templates shared by related fish. */
export type Arch =
  | 'salmonid'
  | 'whitefish'
  | 'cyprinid'
  | 'bottomfeeder'
  | 'panfish'
  | 'bass'
  | 'pikelike'
  | 'catfish'
  | 'eel'
  | 'gar'
  | 'sturgeon'
  | 'sculpin'
  | 'reefpredator'
  | 'pelagic'
  | 'reefgrazer'
  | 'reefbottom';

interface ArchDef {
  look: Pick<FishLook, 'height' | 'width' | 'dorsal' | 'tailFork' | 'snout'> & { dorsal2?: FishLook['dorsal2'] };
  condition: number;
  structure: number;
  bottom: number;
  likesMoving: number;
  wariness: number;
  /** worm, insect, smallfish, spinner, softplastic, bread */
  baits: [number, number, number, number, number, number];
  /** morning, afternoon, sunset, night */
  activity: [number, number, number, number];
  fight: number;
  speed: number;
  biteWindow: number;
  schooling: boolean;
  jumps: number;
  senseRadius: number;
  abundance: number;
}

const A: Record<Arch, ArchDef> = {
  salmonid: {
    look: { height: 0.21, width: 0.13, dorsal: [0.48, 0.62, 0.1], tailFork: 0.12, snout: 0 },
    condition: 1.1, structure: 0.3, bottom: 0.25, likesMoving: 0.65, wariness: 0.75,
    baits: [0.7, 0.9, 0.55, 0.8, 0.4, 0.3], activity: [1, 0.5, 0.95, 0.3],
    fight: 1.35, speed: 0.75, biteWindow: 0.9, schooling: false, jumps: 0.35, senseRadius: 9, abundance: 2,
  },
  whitefish: {
    look: { height: 0.2, width: 0.12, dorsal: [0.48, 0.62, 0.09], tailFork: 0.2, snout: 0 },
    condition: 0.95, structure: 0.1, bottom: 0.5, likesMoving: 0.2, wariness: 0.7,
    baits: [0.6, 0.8, 0.1, 0.15, 0.15, 0.3], activity: [0.8, 0.6, 0.85, 0.3],
    fight: 1.0, speed: 0.6, biteWindow: 0.8, schooling: true, jumps: 0, senseRadius: 7, abundance: 3,
  },
  cyprinid: {
    look: { height: 0.26, width: 0.12, dorsal: [0.45, 0.6, 0.1], tailFork: 0.14, snout: 0 },
    condition: 1.2, structure: 0.5, bottom: 0.4, likesMoving: 0.25, wariness: 0.6,
    baits: [0.8, 0.7, 0.05, 0.15, 0.1, 0.9], activity: [0.85, 0.7, 0.9, 0.4],
    fight: 1.0, speed: 0.55, biteWindow: 1.0, schooling: true, jumps: 0.02, senseRadius: 7, abundance: 3,
  },
  bottomfeeder: {
    look: { height: 0.3, width: 0.15, dorsal: [0.4, 0.6, 0.11], tailFork: 0.12, snout: 0 },
    condition: 1.5, structure: 0.4, bottom: 0.95, likesMoving: 0.05, wariness: 0.65,
    baits: [0.85, 0.2, 0.02, 0, 0.05, 0.85], activity: [0.8, 0.5, 0.9, 0.8],
    fight: 1.2, speed: 0.45, biteWindow: 1.5, schooling: true, jumps: 0.02, senseRadius: 8, abundance: 2,
  },
  panfish: {
    look: { height: 0.42, width: 0.12, dorsal: [0.3, 0.75, 0.13], tailFork: 0.08, snout: 0 },
    condition: 1.9, structure: 0.75, bottom: 0.3, likesMoving: 0.45, wariness: 0.2,
    baits: [1, 0.8, 0.35, 0.35, 0.4, 0.5], activity: [0.9, 0.85, 0.85, 0.2],
    fight: 1.1, speed: 0.5, biteWindow: 1.1, schooling: true, jumps: 0, senseRadius: 6, abundance: 3,
  },
  bass: {
    look: { height: 0.26, width: 0.14, dorsal: [0.52, 0.76, 0.15], dorsal2: [0.3, 0.5, 0.11], tailFork: 0.1, snout: 0 },
    condition: 1.2, structure: 0.6, bottom: 0.35, likesMoving: 0.8, wariness: 0.4,
    baits: [0.75, 0.3, 0.9, 0.8, 0.85, 0.03], activity: [0.95, 0.55, 1, 0.5],
    fight: 1.25, speed: 0.65, biteWindow: 0.95, schooling: false, jumps: 0.2, senseRadius: 9, abundance: 2,
  },
  pikelike: {
    look: { height: 0.14, width: 0.1, dorsal: [0.15, 0.3, 0.1], tailFork: 0.1, snout: 1 },
    condition: 0.72, structure: 0.85, bottom: 0.2, likesMoving: 0.95, wariness: 0.3,
    baits: [0.1, 0.05, 1, 0.9, 0.7, 0], activity: [0.9, 0.6, 0.85, 0.2],
    fight: 1.5, speed: 0.6, biteWindow: 0.85, schooling: false, jumps: 0.2, senseRadius: 11, abundance: 2,
  },
  catfish: {
    look: { height: 0.18, width: 0.17, dorsal: [0.6, 0.72, 0.1], tailFork: 0.1, snout: 0.5 },
    condition: 1.1, structure: 0.6, bottom: 0.95, likesMoving: 0.15, wariness: 0.3,
    baits: [1, 0.1, 0.7, 0.05, 0.3, 0.5], activity: [0.5, 0.3, 0.9, 1],
    fight: 1.4, speed: 0.5, biteWindow: 1.4, schooling: false, jumps: 0, senseRadius: 10, abundance: 2,
  },
  eel: {
    look: { height: 0.06, width: 0.05, dorsal: [0.05, 0.65, 0.03], tailFork: 0, snout: 0 },
    condition: 0.2, structure: 0.9, bottom: 0.9, likesMoving: 0.1, wariness: 0.4,
    baits: [1, 0.1, 0.6, 0, 0.2, 0.1], activity: [0.3, 0.2, 0.8, 1],
    fight: 1.3, speed: 0.45, biteWindow: 1.3, schooling: false, jumps: 0, senseRadius: 9, abundance: 2,
  },
  gar: {
    look: { height: 0.1, width: 0.09, dorsal: [0.12, 0.22, 0.08], tailFork: 0.02, snout: 1 },
    condition: 0.45, structure: 0.5, bottom: 0.1, likesMoving: 0.7, wariness: 0.5,
    baits: [0.3, 0.05, 1, 0.4, 0.4, 0], activity: [0.8, 0.8, 0.7, 0.3],
    fight: 1.3, speed: 0.5, biteWindow: 1.2, schooling: false, jumps: 0.1, senseRadius: 10, abundance: 2,
  },
  sturgeon: {
    look: { height: 0.13, width: 0.14, dorsal: [0.15, 0.25, 0.09], tailFork: 0.25, snout: 0.8 },
    condition: 0.7, structure: 0.2, bottom: 1, likesMoving: 0.05, wariness: 0.5,
    baits: [1, 0.3, 0.2, 0, 0, 0.2], activity: [0.6, 0.5, 0.8, 0.9],
    fight: 1.4, speed: 0.45, biteWindow: 1.4, schooling: false, jumps: 0.05, senseRadius: 9, abundance: 1,
  },
  sculpin: {
    look: { height: 0.2, width: 0.2, dorsal: [0.3, 0.7, 0.08], tailFork: 0, snout: 0.3 },
    condition: 1.2, structure: 0.9, bottom: 1, likesMoving: 0.3, wariness: 0.3,
    baits: [0.9, 0.6, 0.3, 0.1, 0.3, 0.1], activity: [0.4, 0.3, 0.8, 1],
    fight: 0.8, speed: 0.35, biteWindow: 1.2, schooling: false, jumps: 0, senseRadius: 6, abundance: 3,
  },
  reefpredator: {
    look: { height: 0.3, width: 0.14, dorsal: [0.36, 0.74, 0.12], tailFork: 0.04, snout: 0 },
    condition: 1.35, structure: 0.85, bottom: 0.5, likesMoving: 0.7, wariness: 0.45,
    baits: [0.55, 0, 0.95, 0.5, 0.8, 0.05], activity: [0.9, 0.55, 0.95, 0.6],
    fight: 1.5, speed: 0.65, biteWindow: 0.9, schooling: false, jumps: 0, senseRadius: 10, abundance: 2,
  },
  pelagic: {
    look: { height: 0.28, width: 0.12, dorsal: [0.38, 0.62, 0.13], tailFork: 0.28, snout: 0 },
    condition: 1.35, structure: 0.25, bottom: 0.1, likesMoving: 1, wariness: 0.35,
    baits: [0.15, 0.02, 0.9, 1, 0.7, 0], activity: [1, 0.6, 0.95, 0.25],
    fight: 1.75, speed: 1.05, biteWindow: 0.8, schooling: true, jumps: 0.1, senseRadius: 12, abundance: 2,
  },
  reefgrazer: {
    look: { height: 0.4, width: 0.12, dorsal: [0.3, 0.75, 0.12], tailFork: 0.1, snout: 0 },
    condition: 1.6, structure: 0.8, bottom: 0.5, likesMoving: 0.1, wariness: 0.7,
    baits: [0.2, 0.05, 0.02, 0.02, 0.05, 0.45], activity: [0.9, 0.9, 0.6, 0.05],
    fight: 1.2, speed: 0.6, biteWindow: 0.9, schooling: true, jumps: 0, senseRadius: 7, abundance: 2,
  },
  reefbottom: {
    look: { height: 0.36, width: 0.13, dorsal: [0.35, 0.72, 0.12], tailFork: 0.1, snout: 0 },
    condition: 1.5, structure: 0.6, bottom: 0.9, likesMoving: 0.3, wariness: 0.55,
    baits: [0.95, 0.1, 0.45, 0.2, 0.4, 0.25], activity: [0.85, 0.7, 0.8, 0.4],
    fight: 1.35, speed: 0.6, biteWindow: 1.1, schooling: false, jumps: 0, senseRadius: 9, abundance: 2,
  },
};

type Overrides = Partial<Omit<Species, 'look' | 'baits' | 'activity'>> & {
  look?: Partial<FishLook>;
  baits?: Partial<Record<BaitId, number>>;
  activity?: Partial<Record<TimeOfDay, number>>;
};

const BAIT_KEYS: BaitId[] = ['worm', 'insect', 'smallfish', 'spinner', 'softplastic', 'bread'];

/**
 * Build a species from an archetype.
 * colors: "back side belly fin accent"
 * text: [appearance, distribution, habitat, diet, adaptations, fact, conservation]
 */
export function s(
  id: string,
  name: string,
  scientific: string,
  environments: EnvironmentId[],
  arch: Arch,
  colors: string,
  pattern: PatternKind,
  lengthCm: [number, number],
  depth: [number, number],
  text: [string, string, string, string, string, string, string],
  o: Overrides = {},
): Species {
  const a = A[arch];
  const [back, side, belly, fin, accent] = colors.split(' ');
  const baits = Object.fromEntries(BAIT_KEYS.map((k, i) => [k, o.baits?.[k] ?? a.baits[i]])) as Record<BaitId, number>;
  const activity = {
    morning: o.activity?.morning ?? a.activity[0],
    afternoon: o.activity?.afternoon ?? a.activity[1],
    sunset: o.activity?.sunset ?? a.activity[2],
    night: o.activity?.night ?? a.activity[3],
  };
  const [appearance, distribution, habitat, diet, adaptations, fact, conservation] = text;
  const { look: lookO, baits: _b, activity: _a, ...rest } = o;
  return {
    id,
    name,
    scientific,
    environments,
    look: { ...a.look, back, side, belly, fin, accent, pattern, ...lookO },
    lengthCm,
    depth,
    condition: a.condition,
    structure: a.structure,
    bottom: a.bottom,
    likesMoving: a.likesMoving,
    wariness: a.wariness,
    fight: a.fight,
    speed: a.speed,
    biteWindow: a.biteWindow,
    schooling: a.schooling,
    jumps: a.jumps,
    senseRadius: a.senseRadius,
    abundance: a.abundance,
    baits,
    activity,
    appearance,
    distribution,
    habitat,
    diet,
    adaptations,
    fact,
    conservation,
    ...rest,
  };
}
