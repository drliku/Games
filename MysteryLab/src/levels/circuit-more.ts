import { CircuitData, CircuitGoal, Part, Wire } from '../puzzles/circuit/engine';
import type { CircuitLevel } from './circuit';

/** Circuit Builder levels 4–25, designed by hand. Every level is checked by scripts/check-circuit.ts. */
const BAT: Part = { id: 'bat', kind: 'battery', x: 110, y: 270 };
const B = (n: number, x: number, y: number): Part => ({ id: `b${n}`, kind: 'bulb', x, y });
const S = (n: number, x: number, y: number): Part => ({ id: `s${n}`, kind: 'switch', x, y });
const w = (s: string): Wire[] => s.trim().split(/\s+/).map((pair) => pair.split('-') as Wire);

interface Spec {
  title: string; objective: string; hint: string; fact: string;
  parts: Part[]; goal: CircuitGoal; solution: string; prewired?: string; closeSwitches?: string[];
}

const specs: Spec[] = [
  {
    title: 'Double Glow', objective: 'Light both bulbs with as few wires as you can.',
    hint: 'One loop can pass through both bulbs, one after the other.',
    fact: 'In a wire, electrons drift slowly, often less than a millimetre per second. The electrical signal itself moves close to the speed of light.',
    parts: [BAT, B(1, 400, 170), B(2, 620, 300)], goal: { lit: ['b1', 'b2'] },
    solution: 'bat.a-b1.a b1.b-b2.a b2.b-bat.b',
  },
  {
    title: 'Side by Side', objective: 'Make both bulbs shine at full brightness.',
    hint: 'Give each bulb its own path from + to −.',
    fact: 'Bulbs in parallel each get the full battery voltage, so each one glows as brightly as a bulb on its own.',
    parts: [BAT, B(1, 420, 150), B(2, 620, 330)], goal: { bright: ['b1', 'b2'] },
    solution: 'bat.a-b1.a b1.b-bat.b bat.a-b2.a b2.b-bat.b',
  },
  {
    title: 'One Stays On', objective: 'Both bulbs bright. The switch should turn off bulb 1 only.',
    hint: 'Bulb 2 gets its own loop with no switch in it.',
    fact: 'A switch is simply a gap you can open and close. Open it, and current can’t cross.',
    parts: [BAT, S(1, 380, 120), B(1, 620, 130), B(2, 560, 360)],
    goal: { bright: ['b1', 'b2'], controls: [{ sw: 's1', bulbs: ['b1'], others: ['b2'] }] },
    solution: 'bat.a-s1.a s1.b-b1.a b1.b-bat.b bat.a-b2.a b2.b-bat.b',
  },
  {
    title: 'Chain of Three', objective: 'Light all three bulbs with as few wires as you can.',
    hint: 'String the bulbs one after another in a single loop.',
    fact: 'Old Christmas lights were wired in series, so one dead bulb made the whole string go dark.',
    parts: [BAT, B(1, 330, 140), B(2, 560, 140), B(3, 560, 370)], goal: { lit: ['b1', 'b2', 'b3'] },
    solution: 'bat.a-b1.a b1.b-b2.a b2.b-b3.a b3.b-bat.b',
  },
  {
    title: 'Three Abreast', objective: 'Make all three bulbs shine at full brightness.',
    hint: 'Each bulb needs its own branch straight across the battery.',
    fact: 'Every bulb you add in parallel draws more current from the battery, so it runs flat sooner.',
    parts: [BAT, B(1, 380, 110), B(2, 620, 230), B(3, 380, 370)], goal: { bright: ['b1', 'b2', 'b3'] },
    solution: 'bat.a-b1.a b1.b-bat.b bat.a-b2.a b2.b-bat.b bat.a-b3.a b3.b-bat.b',
  },
  {
    title: 'Repair Job', objective: 'Someone left this circuit unfinished. Add the missing wire, then switch it on.',
    hint: 'Find the one terminal pair that would close the loop.',
    fact: 'Volts measure electrical push, amps measure flow and ohms measure resistance. Ohm’s law links them: volts = amps × ohms.',
    parts: [BAT, S(1, 360, 110), B(1, 620, 150), B(2, 560, 380)],
    prewired: 'bat.a-s1.a b1.b-b2.a b2.b-bat.b',
    goal: { lit: ['b1', 'b2'], controls: [{ sw: 's1', bulbs: ['b1', 'b2'] }] },
    solution: 's1.b-b1.a',
  },
  {
    title: 'Keep It Dark', objective: 'Bulbs 1 and 2 at full brightness. Bulb 3 must stay off.',
    hint: 'Leave bulb 3 out of every loop.',
    fact: 'An old-style bulb glows because its thin filament gets very hot, around 2,500 °C.',
    parts: [BAT, B(1, 360, 120), B(2, 620, 140), B(3, 520, 370)], goal: { bright: ['b1', 'b2'], dark: ['b3'] },
    solution: 'bat.a-b1.a b1.b-bat.b bat.a-b2.a b2.b-bat.b',
  },
  {
    title: 'Master Switch', objective: 'Both bulbs bright, and one switch that turns both off.',
    hint: 'Put the switch first, then split the wire to both bulbs after it.',
    fact: 'A switch in the main line, before the circuit branches, controls everything after it.',
    parts: [BAT, S(1, 330, 120), B(1, 600, 110), B(2, 600, 350)],
    goal: { bright: ['b1', 'b2'], controls: [{ sw: 's1', bulbs: ['b1', 'b2'] }] },
    solution: 'bat.a-s1.a s1.b-b1.a s1.b-b2.a b1.b-bat.b b2.b-bat.b',
  },
  {
    title: 'Safety Lock', objective: 'The bulb may only light when both switches are on.',
    hint: 'Line the two switches up one after the other in the same loop.',
    fact: 'Two switches in series work like an AND gate: the bulb lights only if both are on. Computer logic is built from gates like this.',
    parts: [BAT, S(1, 320, 110), S(2, 560, 110), B(1, 560, 340)],
    goal: { lit: ['b1'], controls: [{ sw: 's1', bulbs: ['b1'] }, { sw: 's2', bulbs: ['b1'] }] },
    solution: 'bat.a-s1.a s1.b-s2.a s2.b-b1.a b1.b-bat.b',
  },
  {
    title: 'Either Way', objective: 'Either switch on its own should light the bulb. Both off: dark.',
    hint: 'Give the current two side-by-side routes into the bulb, one through each switch.',
    fact: 'Two switches in parallel work like an OR gate: either one can turn the bulb on.',
    parts: [BAT, S(1, 340, 110), S(2, 340, 430), B(1, 620, 230)],
    goal: {
      lit: ['b1'],
      cases: [
        { set: { s1: true, s2: false }, lit: ['b1'] },
        { set: { s1: false, s2: true }, lit: ['b1'] },
        { set: { s1: false, s2: false }, dark: ['b1'] },
      ],
    },
    solution: 'bat.a-s1.a bat.a-s2.a s1.b-b1.a s2.b-b1.a b1.b-bat.b',
  },
  {
    title: 'Trap Switch', objective: 'Switch 2 is already wired straight across the battery. Light the bulb without a short circuit.',
    hint: 'Leave switch 2 off. Build a loop through switch 1 and the bulb.',
    fact: 'A short circuit lets a huge current flow through almost no resistance, which can make wires dangerously hot.',
    parts: [BAT, S(1, 360, 110), B(1, 620, 200), S(2, 330, 440)],
    prewired: 'bat.a-s2.a s2.b-bat.b',
    goal: { lit: ['b1'], controls: [{ sw: 's1', bulbs: ['b1'] }] },
    solution: 'bat.a-s1.a s1.b-b1.a b1.b-bat.b', closeSwitches: ['s1'],
  },
  {
    title: 'Four Lights', objective: 'Light all four bulbs with as few wires as you can.',
    hint: 'Two loops of two bulbs each use fewer wires than four separate branches.',
    fact: 'A fuse protects a circuit. Its thin wire melts if too much current flows, breaking the circuit before other wires overheat.',
    parts: [BAT, B(1, 330, 110), B(2, 570, 110), B(3, 330, 360), B(4, 570, 360)], goal: { lit: ['b1', 'b2', 'b3', 'b4'] },
    solution: 'bat.a-b1.a b1.b-b2.a b2.b-bat.b bat.a-b3.a b3.b-b4.a b4.b-bat.b',
  },
  {
    title: 'Three Rooms', objective: 'Three bulbs at full brightness, each with its own switch.',
    hint: 'Three branches, each with a switch then a bulb.',
    fact: 'Homes are wired with each room’s lights on their own branch, so one switch doesn’t plunge the whole house into darkness.',
    parts: [BAT, S(1, 320, 90), S(2, 320, 260), S(3, 320, 440), B(1, 600, 70), B(2, 600, 240), B(3, 600, 400)],
    goal: {
      bright: ['b1', 'b2', 'b3'],
      controls: [
        { sw: 's1', bulbs: ['b1'], others: ['b2', 'b3'] },
        { sw: 's2', bulbs: ['b2'], others: ['b1', 'b3'] },
        { sw: 's3', bulbs: ['b3'], others: ['b1', 'b2'] },
      ],
    },
    solution: 'bat.a-s1.a bat.a-s2.a bat.a-s3.a s1.b-b1.a s2.b-b2.a s3.b-b3.a b1.b-bat.b b2.b-bat.b b3.b-bat.b',
  },
  {
    title: 'Hallway', objective: 'Switch 1 controls both bulbs. Switch 2 controls bulb 2 only.',
    hint: 'Put switch 1 in the main line. Switch 2 goes in bulb 2’s branch after it.',
    fact: 'Copper is used for wiring because it conducts very well and is affordable. Only silver conducts better.',
    parts: [BAT, S(1, 300, 120), B(1, 620, 100), S(2, 430, 340), B(2, 650, 320)],
    goal: { bright: ['b1', 'b2'], controls: [{ sw: 's1', bulbs: ['b1', 'b2'] }, { sw: 's2', bulbs: ['b2'], others: ['b1'] }] },
    solution: 'bat.a-s1.a s1.b-b1.a b1.b-bat.b s1.b-s2.a s2.b-b2.a b2.b-bat.b',
  },
  {
    title: 'Dim and Bright', objective: 'Bulb 1 at full brightness. Bulbs 2 and 3 glowing dimly.',
    hint: 'Bulb 1 gets its own branch. Bulbs 2 and 3 share another.',
    fact: 'Two bulbs in series share the battery’s voltage, so each gets only about a quarter of the power of one bulb on its own.',
    parts: [BAT, B(1, 380, 110), B(2, 420, 360), B(3, 640, 250)], goal: { bright: ['b1'], dim: ['b2', 'b3'] },
    solution: 'bat.a-b1.a b1.b-bat.b bat.a-b2.a b2.b-b3.a b3.b-bat.b',
  },
  {
    title: 'Both Keys', objective: 'Both bulbs bright, but only when both switches are on.',
    hint: 'Two switches in a row, then split to the two bulbs.',
    fact: 'Some factory machines need two buttons pressed at once, one for each hand. It is an AND circuit that keeps hands away from danger.',
    parts: [BAT, S(1, 300, 110), S(2, 490, 110), B(1, 680, 140), B(2, 560, 370)],
    goal: { bright: ['b1', 'b2'], controls: [{ sw: 's1', bulbs: ['b1', 'b2'] }, { sw: 's2', bulbs: ['b1', 'b2'] }] },
    solution: 'bat.a-s1.a s1.b-s2.a s2.b-b1.a s2.b-b2.a b1.b-bat.b b2.b-bat.b',
  },
  {
    title: 'Any Door', objective: 'Bulb 2 always on. Bulb 1 lights if either switch is on.',
    hint: 'Bulb 2 gets a plain loop. Bulb 1 is fed through two switches side by side.',
    fact: 'A modern computer chip contains billions of tiny switches called transistors.',
    parts: [BAT, S(1, 320, 100), S(2, 320, 250), B(1, 600, 130), B(2, 560, 390)],
    goal: {
      lit: ['b1'], bright: ['b2'],
      cases: [
        { set: { s1: true, s2: false }, lit: ['b1', 'b2'] },
        { set: { s1: false, s2: true }, lit: ['b1', 'b2'] },
        { set: { s1: false, s2: false }, dark: ['b1'], lit: ['b2'] },
      ],
    },
    solution: 'bat.a-s1.a bat.a-s2.a s1.b-b1.a s2.b-b1.a b1.b-bat.b bat.a-b2.a b2.b-bat.b',
  },
  {
    title: 'Decoy Bulb', objective: 'Bulbs 1 and 2 at full brightness. Bulb 3 is half wired. Keep it off.',
    hint: 'Never connect bulb 3’s right terminal.',
    fact: 'Birds can sit on power lines safely. Both feet are at the same voltage, so almost no current flows through them.',
    parts: [BAT, B(1, 380, 110), B(2, 620, 160), B(3, 470, 380)], prewired: 'bat.a-b3.a',
    goal: { bright: ['b1', 'b2'], dark: ['b3'] },
    solution: 'bat.a-b1.a b1.b-bat.b bat.a-b2.a b2.b-bat.b',
  },
  {
    title: 'Two Circuits', objective: 'Bulb 1 needs switches 1 AND 2. Bulb 2 needs switch 3.',
    hint: 'Build two separate branches: one with two switches in a row, one with a single switch.',
    fact: 'Batteries give direct current that flows one way. Wall sockets give alternating current, which reverses 50 or 60 times a second.',
    parts: [BAT, S(1, 290, 100), S(2, 470, 100), B(1, 670, 150), S(3, 330, 430), B(2, 600, 360)],
    goal: {
      lit: ['b1', 'b2'],
      cases: [
        { set: { s1: false, s2: true, s3: true }, dark: ['b1'], lit: ['b2'] },
        { set: { s1: true, s2: false, s3: true }, dark: ['b1'], lit: ['b2'] },
        { set: { s1: true, s2: true, s3: false }, lit: ['b1'], dark: ['b2'] },
      ],
    },
    solution: 'bat.a-s1.a s1.b-s2.a s2.b-b1.a b1.b-bat.b bat.a-s3.a s3.b-b2.a b2.b-bat.b',
  },
  {
    title: 'Triple Lock', objective: 'The bulb may only light when all three switches are on.',
    hint: 'All three switches in one row, then the bulb.',
    fact: 'Alessandro Volta built the first battery around 1800 from stacked zinc and copper discs separated by cloth soaked in salt water.',
    parts: [BAT, S(1, 280, 100), S(2, 470, 100), S(3, 470, 260), B(1, 600, 380)],
    goal: { lit: ['b1'], controls: [{ sw: 's1', bulbs: ['b1'] }, { sw: 's2', bulbs: ['b1'] }, { sw: 's3', bulbs: ['b1'] }] },
    solution: 'bat.a-s1.a s1.b-s2.a s2.b-s3.a s3.b-b1.a b1.b-bat.b',
  },
  {
    title: 'Light Show', objective: 'Make all four bulbs shine at full brightness.',
    hint: 'Four branches, each straight across the battery.',
    fact: 'Superconductors carry electricity with zero resistance when they are cooled enough.',
    parts: [BAT, B(1, 330, 100), B(2, 570, 100), B(3, 330, 350), B(4, 570, 350)], goal: { bright: ['b1', 'b2', 'b3', 'b4'] },
    solution: 'bat.a-b1.a b1.b-bat.b bat.a-b2.a b2.b-bat.b bat.a-b3.a b3.b-bat.b bat.a-b4.a b4.b-bat.b',
  },
  {
    title: 'Grand Finale', objective: 'Switch 1 is the master. Switch 2 runs bulb 1, switch 3 runs dim bulbs 2 and 3, and bulb 4 stays bright.',
    hint: 'Everything goes through switch 1. After it, make three branches.',
    fact: 'In 1752 Benjamin Franklin’s kite experiment showed that lightning is a form of electricity.',
    parts: [BAT, S(1, 250, 100), S(2, 430, 100), B(1, 640, 80), S(3, 430, 260), B(2, 560, 360), B(3, 710, 360), B(4, 300, 370)],
    goal: {
      bright: ['b1', 'b4'], dim: ['b2', 'b3'],
      cases: [
        { set: { s1: false }, dark: ['b1', 'b2', 'b3', 'b4'] },
        { set: { s2: false }, dark: ['b1'], lit: ['b2', 'b3', 'b4'] },
        { set: { s3: false }, dark: ['b2', 'b3'], lit: ['b1', 'b4'] },
      ],
    },
    solution: 'bat.a-s1.a s1.b-b4.a b4.b-bat.b s1.b-s2.a s2.b-b1.a b1.b-bat.b s1.b-s3.a s3.b-b2.a b2.b-b3.a b3.b-bat.b',
  },
];

export const circuitMore: CircuitLevel[] = specs.map((s, k) => {
  const index = k + 4;
  const solution = w(s.solution);
  const data: CircuitData = {
    parts: s.parts, wires: s.prewired ? w(s.prewired) : [], goal: s.goal, solution,
    ...(s.closeSwitches ? { closeSwitches: s.closeSwitches } : {}),
  };
  return { id: `circuit-${index}`, lab: 'circuit', index, title: s.title, objective: s.objective, hint: s.hint, fact: s.fact, par: solution.length, data };
});
