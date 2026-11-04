export interface Fact {
  topic: 'Mathematics' | 'Geography' | 'Engineering' | 'Science';
  text: string;
}

export const FACTS: Fact[] = [
  { topic: 'Mathematics', text: "In 1736 Leonhard Euler proved you can't walk across all seven bridges of Königsberg exactly once. His proof founded graph theory, the maths behind this puzzle." },
  { topic: 'Mathematics', text: 'A network that links every island with no loops is called a tree. A tree with n islands always has exactly n − 1 connections.' },
  { topic: 'Mathematics', text: 'Count every bridge end in a finished puzzle and you always get an even number. Each bridge has two ends, so the island numbers always add up to an even total.' },
  { topic: 'Mathematics', text: 'This puzzle type, Hashiwokakero, means "build bridges!" in Japanese. It was popularised by the puzzle publisher Nikoli in 1990.' },
  { topic: 'Mathematics', text: 'Deciding whether a large bridges puzzle has a solution is NP-complete. No known shortcut solves every big puzzle quickly.' },
  { topic: 'Mathematics', text: 'The four colour theorem says any flat map needs at most four colours so that neighbouring regions never match. It was the first major theorem proved with a computer.' },
  { topic: 'Mathematics', text: 'Mathematicians call a network you can draw without crossing lines "planar". Every finished Island Connect puzzle is a planar graph.' },
  { topic: 'Geography', text: 'Indonesia is the largest archipelago nation on Earth, with more than 17,000 islands.' },
  { topic: 'Geography', text: 'Sweden has about 267,000 islands, more than any other country. Only around 1,000 of them are inhabited.' },
  { topic: 'Geography', text: "Atolls are ring-shaped coral reefs. They grow around volcanic islands that slowly sink back into the ocean, as Charles Darwin first suggested." },
  { topic: 'Geography', text: 'Greenland is the largest island in the world. Australia is bigger, but it is counted as a continent.' },
  { topic: 'Geography', text: 'The Florida Keys are linked by the Overseas Highway, a 182 km road that hops from key to key over 42 bridges.' },
  { topic: 'Geography', text: 'Venice is built on 118 small islands connected by more than 400 bridges.' },
  { topic: 'Geography', text: "Stockholm spreads across 14 islands where Lake Mälaren meets the Baltic Sea, joined by 57 bridges." },
  { topic: 'Engineering', text: "The Danyang–Kunshan Grand Bridge in China is about 164 km long, the world's longest bridge." },
  { topic: 'Engineering', text: 'Arch bridges carry weight by pushing outward along the curve. The Romans built stone arches that still stand after 2,000 years.' },
  { topic: 'Engineering', text: 'Suspension bridges hang the deck from giant cables. The main cables of the Golden Gate Bridge hold about 129,000 km of steel wire.' },
  { topic: 'Engineering', text: 'Steel bridges grow in summer heat. Expansion joints let them stretch and shrink by many centimetres without cracking.' },
  { topic: 'Engineering', text: "Triangles are rigid, but squares can fold flat. That's why truss bridges are built from triangles." },
  { topic: 'Engineering', text: 'The Øresund link between Denmark and Sweden starts as a bridge, lands on an artificial island, then dives into a tunnel so ships and planes can pass.' },
  { topic: 'Engineering', text: 'Engineers in Meghalaya, India grow "living root bridges" by guiding rubber-fig roots across rivers. Some are centuries old.' },
  { topic: 'Science', text: 'Waves move energy, not water. A floating leaf mostly bobs in small circles as a wave passes beneath it.' },
  { topic: 'Science', text: "The ocean looks blue because water absorbs red light slightly more than blue. The blue light scatters back to your eyes." },
  { topic: 'Science', text: 'Many mangrove trees filter salt out of seawater through their roots, so they can grow along tropical coasts.' },
  { topic: 'Science', text: "Coral reefs cover less than 1% of the ocean floor but are home to about a quarter of all marine species." },
  { topic: 'Science', text: 'Sea turtles navigate across whole oceans by sensing the Earth’s magnetic field.' },
  { topic: 'Science', text: 'New islands still form today. Surtsey, off Iceland, rose from a volcanic eruption in 1963 and was quickly colonised by plants and birds.' },
  { topic: 'Science', text: 'Animals on islands often change size over many generations. Elephants on some Mediterranean islands shrank to pony size, while Komodo dragons grew into giants.' },
];

/** Picks a fact for a completed level, shown about two times in three. */
export function factFor(seed: string): Fact | null {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  h = (h ^ Math.floor(Date.now() / 60000)) >>> 0;
  if (h % 3 === 0) return null;
  return FACTS[h % FACTS.length];
}
