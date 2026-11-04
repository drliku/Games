import type { BuildingSite } from '../Layout';

export interface BuildingInfo {
  id: BuildingSite['id'];
  label: string;
  /** Where the player stands to interact (and where Phase 2 will spawn them on exit). */
  entrance: { x: number; z: number };
  /** World-space yaw the player should face when walking in. */
  facing: number;
  interactRadius: number;
}
