import { CONFIG } from '../config';

/**
 * Anything the player can interact with: building entrances, signs, NPCs
 * (later phases) … Register one and the system handles proximity prompts.
 */
export interface Interactable {
  id: string;
  /** Display name, e.g. "Dinosaur Museum". */
  label: string;
  /** Prompt verb, e.g. "enter" → "Press E to enter Dinosaur Museum". */
  verb: string;
  x: number;
  z: number;
  radius: number;
  onInteract: () => void;
}

export class InteractionSystem {
  private items = new Map<string, Interactable>();
  private current: Interactable | null = null;

  add(item: Interactable): void {
    this.items.set(item.id, item);
  }

  get(id: string): Interactable | undefined {
    return this.items.get(id);
  }

  remove(id: string): void {
    this.items.delete(id);
    if (this.current?.id === id) this.current = null;
  }

  clear(): void {
    this.items.clear();
    this.current = null;
  }

  get active(): Interactable | null {
    return this.current;
  }

  /** Picks the closest interactable in reach. Returns true if it changed. */
  update(px: number, pz: number): boolean {
    let best: Interactable | null = null;
    let bestD = Infinity;
    for (const it of this.items.values()) {
      const d = Math.hypot(it.x - px, it.z - pz);
      if (d <= it.radius + CONFIG.interaction.reach && d < bestD) {
        best = it;
        bestD = d;
      }
    }
    const changed = best !== this.current;
    this.current = best;
    return changed;
  }

  promptText(): string | null {
    return this.current ? `to ${this.current.verb} ${this.current.label}` : null;
  }

  interact(): Interactable | null {
    this.current?.onInteract();
    return this.current;
  }
}
