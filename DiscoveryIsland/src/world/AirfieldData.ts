// The jets on display at the airfield. Lengths and wingspans are the real
// aircraft's (metres); the models are scaled to match, with the explorer
// standing 1.8 m tall (1.7 world units).

import { AIRFIELD } from './Layout';

export const M = 1.7 / 1.8;

export interface PlaneDef {
  file: number;
  name: string;
  country: string;
  /** Real length and wingspan (m). */
  length: number;
  span: number;
  /** Plaque text: one page per entry. */
  facts: string[];
}

export const PLANES: PlaneDef[] = [
  {
    file: 1, name: 'Grumman F-14 Tomcat', country: 'USA', length: 19.1, span: 19.5,
    facts: ['This Tomcat wears desert camouflage. Its wings sweep back automatically as it speeds up, then spread out again for slow flying and landing.'],
  },
  {
    file: 2, name: 'Mikoyan MiG-23 "Flogger"', country: 'Soviet Union', length: 16.7, span: 14.0,
    facts: ['A Soviet swing-wing fighter that first flew in 1967. The pilot could pick three wing positions: spread, half-swept or fully swept for top speed (about 2,500 km/h).'],
  },
  {
    file: 3, name: 'Sukhoi Su-27 "Flanker"', country: 'Soviet Union', length: 21.9, span: 14.7,
    facts: [
      'First flew in 1977 and is famous for being extremely agile.',
      'At air shows it performs the "Cobra": the nose pitches up past vertical for a moment while the jet keeps flying forward.',
    ],
  },
  {
    file: 4, name: 'Grumman F-14 Tomcat', country: 'USA', length: 19.1, span: 19.5,
    facts: ['A US Navy fighter that flew from aircraft carriers from 1974 until 2006. It starred in the movie Top Gun, and a hook under its tail caught a wire to stop it on the carrier deck.'],
  },
  {
    file: 5, name: 'Sukhoi Su-30 "Flanker-C"', country: 'Russia', length: 21.9, span: 14.7,
    facts: ['A two-seat member of the Flanker family: the second crew member helps with navigation and the radar. It can refuel in mid-air to fly very long missions.'],
  },
  {
    file: 6, name: 'Lockheed SR-71 Blackbird', country: 'USA', length: 32.7, span: 16.9,
    facts: [
      'The fastest jet-powered plane ever flown by a crew: in 1976 it set a record of about 3,530 km/h, more than three times the speed of sound.',
      'Its skin is mostly titanium. At top speed the air friction heats it so much that the plane stretches by several centimetres!',
      'The panels fit loosely when cold, so it leaked fuel on the runway until it warmed up in flight.',
    ],
  },
  {
    file: 7, name: 'Lockheed M-21 with D-21 drone', country: 'USA', length: 32.7, span: 16.9,
    facts: ['A two-seat cousin of the Blackbird built to carry the D-21, a pilotless spy drone, on its back and launch it at more than three times the speed of sound. Only two were ever built.'],
  },
  {
    file: 8, name: 'Mikoyan MiG-25 "Foxbat"', country: 'Soviet Union', length: 19.8, span: 14.0,
    facts: ['Built to chase very fast, very high aircraft. It could reach nearly three times the speed of sound, and most of it is made of steel rather than aluminium so it would not melt from the heat.'],
  },
  {
    file: 9, name: 'North American XF-108 Rapier', country: 'USA', length: 27.2, span: 17.5,
    facts: ['A long-range interceptor designed in the 1950s to fly at three times the speed of sound. Only a full-size wooden mock-up was built before the project was cancelled in 1959, so it never flew!'],
  },
  {
    file: 10, name: 'Mikoyan MiG-31 "Foxhound"', country: 'Soviet Union', length: 22.7, span: 13.5,
    facts: ['A big, two-seat interceptor developed from the MiG-25. It can fly at almost three times the speed of sound and its radar can track many targets at once.'],
  },
  {
    file: 11, name: 'Tupolev Tu-22M "Backfire"', country: 'Soviet Union', length: 42.5, span: 34.3,
    facts: ['The giant of the airfield: a supersonic swing-wing bomber more than 42 m long. With its wings swept back it could fly at nearly twice the speed of sound.'],
  },
  {
    file: 12, name: 'Grumman F-14 Tomcat', country: 'USA', length: 19.1, span: 19.5,
    facts: ['A third Tomcat. Its two engines sit far apart with a flat "pancake" body between them, which gives extra lift — almost like a third wing.'],
  },
  {
    file: 13, name: 'General Dynamics F-111 Aardvark', country: 'USA', length: 22.4, span: 19.2,
    facts: [
      'First flew in 1964. Its wings swing forward for slow take-offs and sweep back to fly at more than twice the speed of sound.',
      'Radar let it fly very low over hills at night. In an emergency the whole cockpit popped off as an escape capsule with a parachute!',
    ],
  },
  {
    file: 14, name: 'General Dynamics F-111 Aardvark', country: 'USA', length: 22.4, span: 19.2,
    facts: ['A second Aardvark in camouflage. It got its nickname from its long, pointy nose. The two crew members sat side by side instead of one behind the other.'],
  },
  {
    file: 15, name: 'Sukhoi Su-35 "Flanker-E"', country: 'Russia', length: 21.9, span: 15.3,
    facts: ['A modern Flanker. Its engine nozzles can swivel to push the jet in different directions ("thrust vectoring"), so it can turn incredibly tightly.'],
  },
];

export interface PlaneSlot {
  def: PlaneDef;
  /** Nose position (on the walkway side). */
  noseX: number;
  noseZ: number;
  /** World centre of the aircraft (where the model is placed) and its yaw (0 = nose toward +Z). */
  x: number;
  z: number;
  yaw: number;
  /** Real-scale length / span in world units. */
  length: number;
  span: number;
  row: 'north' | 'south';
}

/** Two rows of jets facing each other across the walkway. */
export function planeSlots(): PlaneSlot[] {
  const rows: Array<{ files: number[]; row: 'north' | 'south' }> = [
    { files: [13, 4, 6, 7, 9, 11, 12], row: 'north' },
    { files: [1, 14, 2, 8, 10, 3, 5, 15], row: 'south' },
  ];
  const gap = 5;
  const slots: PlaneSlot[] = [];
  for (const { files, row } of rows) {
    const defs = files.map((f) => PLANES.find((p) => p.file === f)!);
    const total = defs.reduce((s, d) => s + d.span * M, 0) + gap * (defs.length - 1);
    let x = -total / 2;
    for (const def of defs) {
      const span = def.span * M;
      const length = def.length * M;
      const cx = x + span / 2;
      const north = row === 'north';
      const noseZ = north ? AIRFIELD.northNoseZ : AIRFIELD.southNoseZ;
      slots.push({
        def,
        noseX: cx,
        noseZ,
        x: cx,
        z: north ? noseZ - length / 2 : noseZ + length / 2,
        yaw: north ? 0 : Math.PI,
        length,
        span,
        row,
      });
      x += span + gap;
    }
  }
  return slots;
}
