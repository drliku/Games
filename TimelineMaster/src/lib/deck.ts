import { EVENTS, type HistoricalEvent } from "../data/events";

/** Minimum gap (in years) required when either event's date is only approximate. */
const APPROX_GAP = 25;

/** Two events can be compared only if their order is unambiguous. */
export function isComparable(a: HistoricalEvent, b: HistoricalEvent): boolean {
  if (a.id === b.id || a.year === b.year) return false;
  if ((a.approx || b.approx) && Math.abs(a.year - b.year) < APPROX_GAP) return false;
  return true;
}

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * A shuffled deck: every event is shown once before any event repeats.
 * When the deck runs out it is reshuffled (excluding what's currently on screen).
 */
export class Deck {
  private pile: HistoricalEvent[] = [];

  constructor() {
    this.pile = shuffle(EVENTS);
  }

  /** Draw the next event that can be fairly compared against `against`. */
  draw(against?: HistoricalEvent, exclude: string[] = []): HistoricalEvent {
    const skip = new Set(exclude);
    if (against) skip.add(against.id);

    const pick = () =>
      this.pile.findIndex((e) => !skip.has(e.id) && (!against || isComparable(e, against)));

    let idx = pick();
    if (idx === -1) {
      this.pile = shuffle(EVENTS.filter((e) => !skip.has(e.id)));
      idx = pick();
    }
    const [event] = this.pile.splice(idx, 1);
    return event;
  }

  /** Peek at what `draw` would return next, without removing it (used for image prefetching). */
  peek(against: HistoricalEvent): HistoricalEvent | undefined {
    return this.pile.find((e) => e.id !== against.id && isComparable(e, against));
  }
}
