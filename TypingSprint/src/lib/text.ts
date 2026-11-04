import { FACTS, type Subject } from '../data/facts';
import { WORDS } from '../data/words';

export type Mode = 'words' | 'facts';

/** A contiguous slice of the test text, used to label which fact is being typed. */
export interface Segment {
  start: number;
  end: number;
  subject?: Subject;
}

export interface TextChunk {
  text: string;
  segments: Segment[];
}

const RECENT_KEY = 'typing-sprint:recent-facts';
const RECENT_LIMIT = 80;

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function loadRecent(): number[] {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(v) ? v.filter((n) => typeof n === 'number') : [];
  } catch {
    return [];
  }
}

function saveRecent(ids: number[]) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(ids.slice(-RECENT_LIMIT)));
  } catch {
    /* storage unavailable */
  }
}

/**
 * A shuffled bag of facts. Every fact is used once before any repeats, and the
 * most recently seen facts (remembered across visits) go to the back of the bag.
 */
let bag: number[] = [];
let recent: number[] = loadRecent();

function nextFact() {
  if (bag.length === 0) {
    const seen = new Set(recent);
    const fresh = shuffle(FACTS.filter((f) => !seen.has(f.id)).map((f) => f.id));
    const stale = recent.filter((id) => FACTS.some((f) => f.id === id));
    bag = [...fresh, ...stale];
  }
  const id = bag.shift()!;
  recent = [...recent.filter((r) => r !== id), id].slice(-RECENT_LIMIT);
  saveRecent(recent);
  return FACTS.find((f) => f.id === id)!;
}

function randomWords(count: number, avoidFirst?: string): string[] {
  const out: string[] = [];
  let prev = avoidFirst;
  while (out.length < count) {
    const w = WORDS[Math.floor(Math.random() * WORDS.length)];
    if (w === prev) continue;
    out.push(w);
    prev = w;
  }
  return out;
}

/**
 * Generate a chunk of text that starts at `offset` in the full test string.
 * When appending (offset > 0) the chunk begins with a separating space.
 */
export function generateChunk(mode: Mode, offset: number, lastWord?: string): TextChunk {
  const lead = offset > 0 ? ' ' : '';
  if (mode === 'words') {
    const text = lead + randomWords(offset > 0 ? 30 : 50, lastWord).join(' ');
    return { text, segments: [{ start: offset, end: offset + text.length }] };
  }
  const count = offset > 0 ? 1 : 2;
  let text = '';
  const segments: Segment[] = [];
  for (let i = 0; i < count; i++) {
    const fact = nextFact();
    const sep = i === 0 ? lead : ' ';
    const start = offset + text.length + sep.length;
    text += sep + fact.text;
    segments.push({ start, end: offset + text.length, subject: fact.subject });
  }
  return { text, segments };
}
