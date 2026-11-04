export interface Vec {
  x: number;
  y: number;
}

export type MaterialId = 'wood' | 'metal' | 'rubber' | 'stone' | 'ice' | 'plastic' | 'bouncy';

export type ObjKind =
  | 'ball'
  | 'box'
  | 'polygon'
  | 'ramp'
  | 'wheel'
  | 'gear'
  | 'path'
  | 'fan'
  | 'magnet'
  | 'tnt'
  | 'trampoline';

export type ExplosiveTrigger = 'impact' | 'tap' | 'timer';

/** Serializable description of a physical object. Positions are the body's centre of mass. */
export interface ObjDef {
  id: string;
  kind: ObjKind;
  /** Display name shown in the properties panel (e.g. "Domino"). */
  name: string;
  x: number;
  y: number;
  /** Radians. */
  angle: number;
  w?: number;
  h?: number;
  r?: number;
  sides?: number;
  teeth?: number;
  /** Path vertices, local to the centre of mass at angle 0. */
  points?: Vec[];
  closed?: boolean;
  thickness?: number;
  /** Uniform scale applied to path points. */
  scale?: number;

  color: string;
  material: MaterialId;
  density: number;
  friction: number;
  restitution: number;
  airFriction: number;
  isStatic: boolean;

  // Fan / magnet
  strength?: number;
  range?: number;
  enabled?: boolean;

  // Explosive
  power?: number;
  blastRadius?: number;
  trigger?: ExplosiveTrigger;
  fuse?: number;
}

export type JointKind = 'hinge' | 'weld' | 'spring' | 'rod' | 'rope' | 'chain' | 'pulley';

/**
 * A connection between two objects (or an object and the fixed background, when a/b is null).
 * pa / pb are local offsets in the object's frame (unrotated), or world points when the side is null.
 */
export interface JointDef {
  id: string;
  kind: JointKind;
  a: string | null;
  b: string | null;
  pa: Vec;
  pb: Vec;
  stiffness: number;
  damping: number;
  /** Rest length for springs / rods, total rope length for rope, chain and pulley. */
  length: number;
  motor?: boolean;
  /** Revolutions per minute (positive = clockwise on screen). */
  motorSpeed?: number;
  /** 0..100 relative torque. */
  motorTorque?: number;
  /** World position of the pulley wheel. */
  pulley?: Vec;
  /** Whether the two connected objects collide with each other. */
  collide: boolean;
  color: string;
}

export interface SceneSettings {
  gravity: number;
  /** Degrees; 0 = straight down. */
  gravityAngle: number;
}

export interface Scene {
  version: 1;
  objects: ObjDef[];
  joints: JointDef[];
  settings: SceneSettings;
}

export interface Camera {
  x: number;
  y: number;
  zoom: number;
}

export type Tool =
  | { type: 'select' }
  | { type: 'pan' }
  | { type: 'draw' }
  | { type: 'erase' }
  | { type: 'place'; item: string }
  | { type: 'joint'; kind: JointKind; motor?: boolean };

export type Selection = { objects: string[]; joints: string[] };

export interface ViewOptions {
  velocity: boolean;
  forces: boolean;
  trails: boolean;
  centerOfMass: boolean;
  speed: boolean;
  gravity: boolean;
  grid: boolean;
}
