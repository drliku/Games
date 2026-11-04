export type BaitId = 'worm' | 'insect' | 'smallfish' | 'spinner' | 'softplastic' | 'bread';
export type RodId = 'light' | 'medium' | 'heavy';
export type LineId = 'light' | 'medium' | 'heavy';
export type TechniqueId = 'float' | 'bottom' | 'lure';
export type TimeOfDay = 'morning' | 'afternoon' | 'sunset' | 'night';
export type Weather = 'clear' | 'cloudy' | 'rain';
export type Quality = 'low' | 'medium' | 'high';
export type EnvironmentId = 'mountain' | 'river' | 'warm' | 'reef';

/** Fishing state machine. */
export type FishingState =
  | 'IDLE'
  | 'CHARGING'
  | 'CASTING'
  | 'LINE_IN_WATER'
  | 'BITE'
  | 'HOOKED'
  | 'REELING'
  | 'LANDING'
  | 'CAUGHT'
  | 'RELEASED'
  | 'RETRIEVING';

export type PatternKind =
  | 'trout' | 'char' | 'bars' | 'pike' | 'carp' | 'bass' | 'grayling' | 'plain' | 'sunfish'
  | 'coraltrout' | 'emperor' | 'trevally' | 'snapper'
  | 'spots' | 'stripes' | 'mottled' | 'bands' | 'gradient';

export interface FishLook {
  /** body height relative to length */
  height: number;
  /** body width relative to length */
  width: number;
  back: string;
  side: string;
  belly: string;
  fin: string;
  accent: string;
  pattern: PatternKind;
  /** dorsal fin start/end along length (0 tail, 1 head) and height */
  dorsal: [number, number, number];
  /** second dorsal fin (perch, bass) */
  dorsal2?: [number, number, number];
  tailFork: number;
  /** pointed snout (pike) */
  snout: number;
}

export interface Species {
  id: string;
  name: string;
  scientific: string;
  environments: EnvironmentId[];
  look: FishLook;
  /** length range in cm */
  lengthCm: [number, number];
  /** Fulton condition factor K: W(g) = K * L(cm)^3 / 100 */
  condition: number;
  /** preferred depth range in metres */
  depth: [number, number];
  /** 0..1 where 1 = hugs vegetation/structure */
  structure: number;
  /** 0..1 likes to feed near bottom */
  bottom: number;
  /** 0..1 preference for moving prey/lures */
  likesMoving: number;
  wariness: number;
  baits: Record<BaitId, number>;
  activity: Record<TimeOfDay, number>;
  /** how strongly the fish pulls per kg */
  fight: number;
  /** cruise speed m/s (for a 40cm fish) */
  speed: number;
  /** bite window seconds */
  biteWindow: number;
  /** schools in groups */
  schooling: boolean;
  jumps: number;
  senseRadius: number;
  /** how many individuals to spawn in a location (default 2) */
  abundance?: number;
  /** encyclopedia */
  appearance: string;
  distribution: string;
  habitat: string;
  diet: string;
  adaptations: string;
  fact: string;
  conservation: string;
}

export interface LakeShape {
  cx: number;
  cz: number;
  rx: number;
  rz: number;
  maxDepth: number;
  /** distance in metres from the shoreline over which the bed drops to max depth */
  shelf: number;
  /** how quickly land rises away from the water */
  bankSlope: number;
  bankMax: number;
}

export interface EnvironmentDef {
  id: EnvironmentId;
  name: string;
  tagline: string;
  description: string;
  waterTempC: string;
  lake: LakeShape;
  /** water current (x,z) in m/s */
  flow: [number, number];
  water: { shallow: string; deep: string; clarity: number; underwaterFog: string; fogDensity: number };
  ground: { grass: string; sand: string; rock: string; bed: string; snow?: string };
  mountains: { count: number; height: number; color: string; snow: boolean; distance: number };
  trees: { kind: 'pine' | 'mixed' | 'palm' | 'broadleaf'; count: number };
  underwater: {
    plants: number;
    plantColor: string;
    rocks: number;
    coral: boolean;
    reeds: number;
    lilies: number;
    boulders: number;
  };
  species: { id: string; count: number }[];
  /** angles (radians) around the shoreline where the player may stand */
  spots: number[];
  ambience: { water: number; birds: number; insects: number; surf: number };
  /** palette tweak for the sky horizon */
  skyTint: string;
}

export interface FishEntityPublic {
  id: number;
  speciesId: string;
  lengthCm: number;
  weightKg: number;
}

export interface CatchRecord extends FishEntityPublic {
  time: number;
  environment: EnvironmentId;
  bait: BaitId;
}
