// Tiny typed event bus used to decouple gameplay systems from UI / audio.

export interface GameEvents {
  'interact': { id: string; label: string };
  /** A sign, plaque or notice: shown as a dialog, one page per entry. */
  'read-sign': { title: string; pages: string[] };
  'enter-building': { buildingId: string; label: string };
  'footstep': { surface: Surface; running: boolean };
  'prompt-changed': { text: string | null };
}

export type Surface = 'grass' | 'dirt' | 'stone' | 'sand';

type Handler<T> = (payload: T) => void;

export class EventBus {
  private handlers = new Map<keyof GameEvents, Set<Handler<unknown>>>();

  on<K extends keyof GameEvents>(type: K, handler: Handler<GameEvents[K]>): () => void {
    let set = this.handlers.get(type);
    if (!set) this.handlers.set(type, (set = new Set()));
    set.add(handler as Handler<unknown>);
    return () => set!.delete(handler as Handler<unknown>);
  }

  emit<K extends keyof GameEvents>(type: K, payload: GameEvents[K]): void {
    this.handlers.get(type)?.forEach((h) => h(payload));
  }

  clear(): void {
    this.handlers.clear();
  }
}
