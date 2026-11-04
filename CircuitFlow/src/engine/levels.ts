import { generatePuzzle, type GenConfig, type Puzzle } from './generator';
import { hashString } from './rng';

export type Tier = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export interface LevelInfo {
  number: number;
  tier: Tier;
  config: GenConfig;
  /** One-line introduction shown when a new idea appears. */
  intro?: string;
  /** Small fact shown after completing the level. */
  fact?: string;
}

type Extra = Partial<GenConfig> & { intro?: string; fact?: string };

const L = (
  w: number,
  h: number,
  loop: number,
  series: number,
  parallel: number,
  switches: number,
  traps: number,
  decoys: number,
  extra: Extra = {},
) => {
  const { intro, fact, ...rest } = extra;
  return { config: { w, h, loop, series, parallel, switches, traps, decoys, ...rest }, intro, fact };
};

const DEFS = [
  // Beginner — 3×3, one battery, one bulb.
  L(3, 3, 1, 1, 0, 0, 0, 0, {
    scramble: 1,
    rotatableBulbs: false,
    intro: 'Tap a tile to rotate it. Close the loop from + through the bulb back to −.',
    fact: 'A closed circuit is a complete loop. Current can only flow when there are no gaps.',
  }),
  L(3, 3, 1, 1, 0, 0, 0, 0, {
    scramble: 2,
    rotatableBulbs: false,
    fact: 'An open circuit has a gap somewhere — even one tiny gap stops the current everywhere.',
  }),
  L(3, 3, 2, 1, 0, 0, 0, 0, {
    scramble: 3,
    rotatableBulbs: false,
    fact: 'Metal wires are conductors: electric charge moves through them easily.',
  }),
  L(3, 3, 2, 1, 0, 0, 0, 0, {
    intro: 'Bulbs can rotate too.',
    fact: 'Current leaves the battery’s + terminal, flows around the loop, and returns to −.',
  }),
  L(3, 3, 2, 1, 0, 0, 0, 1, {
    intro: 'Not every piece belongs to the circuit.',
    fact: 'Connecting only one side of a bulb isn’t enough — current needs a way in and a way out.',
  }),
  // Intermediate — 4×4 and 5×5, longer loops, branches, several bulbs.
  L(4, 4, 3, 1, 0, 0, 0, 0.35, { fact: 'A longer wire is still one conductor — the bulb doesn’t care how far the loop travels.' }),
  L(4, 4, 4, 2, 0, 0, 0, 0.4, {
    intro: 'Two bulbs on one loop: a series circuit.',
    fact: 'In a series circuit bulbs share one path and share the battery’s voltage, so each glows a little dimmer.',
  }),
  L(4, 4, 3, 1, 1, 0, 0, 0.3, {
    intro: 'Branches: wires can split with T-junctions.',
    fact: 'Two bulbs connected in parallel can receive power independently — each gets the full voltage.',
  }),
  L(5, 5, 5, 2, 0, 0, 0, 0.45, { fact: 'In series, one gap anywhere in the loop turns every bulb off.' }),
  L(5, 5, 5, 1, 1, 0, 0, 0.5, { fact: 'At a junction the current splits between branches, then joins up again.' }),
  L(5, 5, 6, 2, 1, 0, 0, 0.5, { fact: 'A bulb in series with a parallel pair gets more voltage than either of the pair — notice it glows brighter.' }),
  L(5, 5, 6, 1, 2, 0, 0, 0.55, { fact: 'Adding parallel branches gives current more paths, so the battery delivers more total current.' }),
  // Advanced — switches, short circuits, decoys.
  L(5, 5, 5, 1, 0, 1, 0, 0.5, {
    intro: 'New: switches. Tap one to flip it open or closed.',
    fact: 'An open switch interrupts the circuit. Closing it completes the loop.',
  }),
  L(5, 5, 6, 1, 1, 1, 0, 0.55, { fact: 'A switch on one branch only controls that branch — the rest keeps glowing.' }),
  L(6, 6, 7, 1, 0, 0, 1, 0.5, {
    intro: 'Careful: a closed switch can create a short circuit.',
    fact: 'A short circuit is a path with almost no resistance. Current rushes through it instead of the bulbs.',
  }),
  L(6, 6, 8, 2, 1, 1, 0, 0.6, { fact: 'Switches are really just movable conductors: a bridge that can be raised or lowered.' }),
  L(6, 6, 8, 2, 1, 0, 1, 0.6, { fact: 'A bulb with a bare wire connected across it is “shorted out” — current bypasses it and it stays dark.' }),
  L(6, 6, 8, 1, 2, 1, 0, 0.65, { fact: 'Decoy wires that lead nowhere carry no current: a dead end is just an open circuit.' }),
  L(6, 6, 9, 2, 1, 2, 1, 0.65, { fact: 'Fuses and circuit breakers protect real wiring by cutting the power when a short circuit happens.' }),
  L(6, 6, 9, 1, 2, 1, 1, 0.75, { fact: 'Never connect a real battery’s terminals directly together — the wire can get dangerously hot.' }),
  // Expert — larger boards, many bulbs and switches, several possible connections.
  L(7, 7, 11, 2, 2, 1, 0, 0.65, { cross: true, fact: 'Brightness depends on the voltage across a bulb: more bulbs in series means less voltage for each.' }),
  L(7, 7, 11, 3, 1, 2, 1, 0.7, { cross: true, fact: 'In a single series loop the current is the same at every point.' }),
  L(7, 7, 12, 2, 2, 1, 1, 0.7, { cross: true, fact: 'Resistance is how strongly something opposes current. Bulbs resist; good wires barely do.' }),
  L(7, 7, 12, 2, 3, 2, 0, 0.75, { cross: true, fact: 'Household wiring is mostly parallel, so every lamp gets full voltage and can be switched on its own.' }),
  L(7, 7, 13, 2, 2, 2, 2, 0.75, { cross: true, fact: 'A light switch at home is in series with its lamp — it opens and closes that one path.' }),
  L(8, 8, 14, 2, 2, 2, 1, 0.7, { cross: true, fact: 'Voltage is the “push” from the battery; current is how much charge flows each second.' }),
  L(8, 8, 15, 3, 2, 2, 1, 0.75, { cross: true, fact: 'Ohm’s law links them: current = voltage ÷ resistance.' }),
  L(8, 8, 13, 2, 3, 2, 2, 0.75, { cross: true, fact: 'Two identical bulbs in parallel draw twice the current of one — that’s why too many devices can trip a breaker.' }),
  L(8, 8, 16, 3, 3, 3, 1, 0.8, { cross: true, fact: 'Electricity always needs a loop — from the source, through the load, and back again.' }),
  L(8, 8, 14, 3, 3, 3, 2, 0.85, { cross: true, fact: 'You’ve mastered the fundamentals: closed loops, series, parallel, switches and shorts.' }),
];

export const LEVEL_COUNT = DEFS.length;

export function tierOf(n: number): Tier {
  return n <= 5 ? 'Beginner' : n <= 12 ? 'Intermediate' : n <= 20 ? 'Advanced' : 'Expert';
}

export const LEVELS: LevelInfo[] = DEFS.map((d, i) => ({
  number: i + 1,
  tier: tierOf(i + 1),
  config: d.config,
  intro: d.intro,
  fact: d.fact,
}));

const cache = new Map<number, Puzzle>();

export function levelSeed(n: number): number {
  return hashString(`circuit-flow-level-${n}`);
}

export function getLevel(n: number): Puzzle {
  let p = cache.get(n);
  if (!p) {
    p = generatePuzzle(LEVELS[n - 1].config, levelSeed(n), `level-${n}`);
    cache.set(n, p);
  }
  return p;
}
