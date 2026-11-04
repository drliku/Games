/**
 * Build-time puzzle compiler.
 *
 *   npm run puzzles
 *
 * Picks word sets from the SCOWL frequency lists (wordlist-english), lays them
 * out with the same generator the app ships, validates every layout, attaches
 * short WordNet definitions, and writes:
 *   src/data/puzzles.generated.json
 *   src/data/definitions.generated.json
 *
 * Everything is deterministic: re-running produces identical output.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { generateCrossword } from '../src/utils/crosswordGenerator';
import { validatePuzzle } from '../src/utils/validatePuzzle';
import { canFormFromLetters } from '../src/utils/letters';
import type { Difficulty, Puzzle } from '../src/types/puzzle';

const require = createRequire(import.meta.url);
const listDir = join(require.resolve('wordlist-english/package.json'), '..');
const wordnetDir: string = require('wordnet-db').path;

const loadList = (name: string): string[] =>
  JSON.parse(readFileSync(join(listDir, `${name}.json`), 'utf8')) as string[];

// Words that are common in the lists but unsuitable for a family puzzle game
// (abbreviations, slurs, vulgarities, or awkward fragments).
const BLOCK = new Set(
  `ass arse asses shit fuck cunt dick dicks cock cocks piss slut whore bitch fag fags nigger nigga rape raped rapes rapist
  porn porno tit tits crap damn damned sexy sex sexes homo homos jap japs nazi nazis kike spic spics dyke twat wank
  wanker bastard boob boobs butt butts poop poo pee turd hooker horny anal anus penis vagina sperm semen orgy
  kill kills killed killer murder suicide drug drugs nude nudes gay gays lesbian negro hell
  etc inc ltd mrs vol est misc approx dept govt pre non sub auto info demo memo ref rep reps ave
  aah ahh ugh hmm ooh shh tsk brr flied err ere nae aye tis twas ain hes`.split(/\s+/),
);

const clean = (list: string[]) =>
  list.filter((w) => /^[a-z]{3,7}$/.test(w) && !BLOCK.has(w)).map((w) => w.toUpperCase());

const tier10 = new Set(clean([...loadList('english-words-10'), ...loadList('american-words-10')]));
const tier20 = new Set(clean([...loadList('english-words-20'), ...loadList('american-words-20')]));
const tier35 = new Set(clean([...loadList('english-words-35'), ...loadList('american-words-35')]));
const bonusDict = new Set([
  ...tier10,
  ...tier20,
  ...tier35,
  ...clean([...loadList('english-words-40'), ...loadList('american-words-40')]),
  ...clean([...loadList('english-words-50'), ...loadList('american-words-50')]),
]);
const targetPool = [...new Set([...tier10, ...tier20])].sort();

// ---------------------------------------------------------------- WordNet ---

const POS = ['noun', 'verb', 'adj', 'adv'] as const;
const wnIndex = new Map<string, { pos: (typeof POS)[number]; offset: number; tagged: number }[]>();
const wnData: Record<string, Buffer> = {};
for (const pos of POS) {
  wnData[pos] = readFileSync(join(wordnetDir, `data.${pos}`));
  for (const line of readFileSync(join(wordnetDir, `index.${pos}`), 'utf8').split('\n')) {
    if (!line || line.startsWith(' ')) continue;
    const f = line.trim().split(' ');
    const lemma = f[0];
    if (!/^[a-z]+$/.test(lemma)) continue;
    const synsetCnt = Number(f[2]);
    const pCnt = Number(f[3]);
    const tagged = Number(f[5 + pCnt]);
    const offsets = f.slice(6 + pCnt, 6 + pCnt + synsetCnt);
    const list = wnIndex.get(lemma) ?? [];
    list.push({ pos, offset: Number(offsets[0]), tagged });
    wnIndex.set(lemma, list);
  }
}

function glossFor(lemma: string): string | null {
  const entries = wnIndex.get(lemma);
  if (!entries) return null;
  // Prefer the part of speech whose senses are most frequently used.
  const best = [...entries].sort((a, b) => b.tagged - a.tagged)[0];
  const buf = wnData[best.pos];
  const end = buf.indexOf(10, best.offset);
  const line = buf.subarray(best.offset, end).toString('utf8');
  const bar = line.indexOf(' | ');
  if (bar < 0) return null;
  let gloss = line.slice(bar + 3).split(/;\s*"/)[0].split('; ')[0].trim();
  gloss = gloss.replace(/^\([^)]*\)\s*/, '').replace(/`/g, "'").replace(/\s+/g, ' ').replace(/[;:,]$/, '');
  if (gloss.length > 150) gloss = gloss.slice(0, 147).replace(/\s\S*$/, '') + '…';
  return gloss.charAt(0).toUpperCase() + gloss.slice(1) + (/[.…!?]$/.test(gloss) ? '' : '.');
}

const IRREGULAR: Record<string, string> = Object.fromEntries(
  `ate:eat ran:run sat:sit got:get met:meet led:lead fed:feed won:win tore:tear wore:wear  sold:sell
  told:tell held:hold made:make said:say paid:pay laid:lay lain:lie sang:sing sung:sing rang:ring dug:dig hid:hide
  rode:ride wrote:write drove:drive broke:break spoke:speak stole:steal froze:freeze chose:choose knew:know grew:grow
  drew:draw threw:throw flew:fly seen:see gone:go done:do taken:take eaten:eat given:give risen:rise felt:feel
  kept:keep slept:sleep meant:mean dealt:deal lost:lose sent:send spent:spend lent:lend bent:bend built:build
  taught:teach caught:catch bought:buy brought:bring thought:think fought:fight sought:seek men:man women:woman
  teeth:tooth feet:foot mice:mouse geese:goose began:begin begun:begin swam:swim swum:swim  hung:hang
    shone:shine  wove:weave woke:wake  arose:arise ridden:ride written:write
  driven:drive broken:break spoken:speak stolen:steal frozen:freeze chosen:choose known:know grown:grow drawn:draw
  thrown:throw flown:fly fallen:fall forgot:forget  slid:slide stuck:stick struck:strike swore:swear
  wept:weep leapt:leap knelt:kneel dreamt:dream crept:creep swept:sweep fled:flee bled:bleed bred:breed sped:speed`
    .split(/\s+/)
    .map((pair) => pair.split(':')),
);

// Hand-written definitions for function words and short words where the
// first WordNet sense is obscure (e.g. WordNet's "ate" is a Greek goddess).
const OVERRIDES: Record<string, string> = {
  and: 'Used to join words or ideas together.',
  nor: 'And not; used after "neither" or a negative.',
  his: 'Belonging to him.',
  her: 'Belonging to her; also "she" used as an object.',
  hers: 'The one belonging to her.',
  its: 'Belonging to it.',
  him: 'The form of "he" used as an object.',
  she: 'A female person or animal already mentioned.',
  the: 'Used before a noun to point to a particular thing.',
  for: 'Intended to belong to or be used by; because of.',
  not: 'Used to make a word or sentence negative.',
  but: 'Used to introduce something that contrasts with what came before.',
  yet: 'Up until now; still.',
  our: 'Belonging to us.',
  out: 'Away from the inside of a place.',
  you: 'The person or people being spoken to.',
  are: 'Present tense of "be" used with you, we and they.',
  was: 'Past tense of "be" used with I, he, she and it.',
  were: 'Past tense of "be" used with you, we and they.',
  has: 'Present tense of "have" used with he, she and it.',
  had: 'Past tense of "have".',
  who: 'Which person or people.',
  how: 'In what way or manner.',
  why: 'For what reason.',
  any: 'One or some, no matter which.',
  all: 'The whole amount or number of.',
  now: 'At the present time.',
  too: 'Also; or more than is wanted.',
  two: 'The number 2; one more than one.',
  one: 'The number 1; a single thing.',
  ten: 'The number 10; one more than nine.',
  six: 'The number 6; one more than five.',
  off: 'Away from a place or position; not switched on.',
  into: 'To the inside of something.',
  onto: 'To a position on top of something.',
  then: 'At that time; next.',
  than: 'Used to compare two things.',
  they: 'The people or things already mentioned.',
  them: 'The form of "they" used as an object.',
  this: 'The person or thing that is near or just mentioned.',
  that: 'The person or thing farther away or already mentioned.',
  with: 'Accompanied by; using.',
  from: 'Showing where something starts or comes from.',
  some: 'An amount or number that is not stated.',
  what: 'Which thing; used to ask for information.',
  when: 'At what time.',
  also: 'In addition; too.',
  even: 'Flat and smooth; or used for emphasis.',
  such: 'Of the kind mentioned.',
  will: 'Used to talk about the future; or determination.',
  yes: 'A word used to agree or say something is true.',
  ago: 'Before now; in the past.',
  own: 'Belonging to oneself.',
  may: 'Used to say something is possible or allowed.',
  can: 'To be able to; or a metal container.',
  let: 'To allow someone to do something.',
  set: 'To put something in place; or a group of things that belong together.',
  doe: 'A female deer or rabbit.',
  aim: 'To point at a target; a goal.',
  ear: 'The organ used for hearing.',
  eat: 'To take in food.',
  sea: 'A large body of salt water.',
  tea: 'A hot drink made by soaking dried leaves in water.',
  see: 'To notice with the eyes.',
  age: 'How long someone or something has existed.',
  tie: 'To fasten with string or rope; or an equal score.',
  die: 'To stop living; or a small cube with dots used in games.',
  bye: 'A short way of saying goodbye.',
  new: 'Recently made, bought or discovered; not old.',
  hes: '',
};

const FORMS: [RegExp, string, string][] = [
  [/ies$/, 'y', 'Form of'],
  [/es$/, '', 'Form of'],
  [/s$/, '', 'Form of'],
  [/ied$/, 'y', 'Past tense of'],
  [/([a-z])\1ed$/, '$1', 'Past tense of'],
  [/ed$/, '', 'Past tense of'],
  [/ed$/, 'e', 'Past tense of'],
  [/d$/, '', 'Past tense of'],
  [/([a-z])\1ing$/, '$1', 'Form of'],
  [/ing$/, '', 'Form of'],
  [/ing$/, 'e', 'Form of'],
  [/([a-z])\1er$/, '$1', 'More'],
  [/ier$/, 'y', 'More'],
  [/er$/, '', 'More'],
  [/r$/, '', 'More'],
  [/est$/, '', 'Most'],
  [/st$/, '', 'Most'],
];

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

function definitionFor(word: string): string | null {
  const w = word.toLowerCase();
  if (w in OVERRIDES) return OVERRIDES[w] || null;
  const irregular = IRREGULAR[w];
  const irregularGloss = irregular ? glossFor(irregular) : null;
  if (irregularGloss) return `Past form of "${irregular}": ${lowerFirst(irregularGloss)}`;
  const direct = glossFor(w);
  if (direct) return direct;
  for (const [re, rep, label] of FORMS) {
    if (!re.test(w)) continue;
    const base = w.replace(re, rep);
    if (base.length < 3 || base === w) continue;
    const g = glossFor(base);
    if (!g) continue;
    if (label === 'More' || label === 'Most') return `${label} ${base}: ${lowerFirst(g)}`;
    return `${label} "${base}": ${lowerFirst(g)}`;
  }
  return null;
}

// -------------------------------------------------------- word selection ---

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const sortedKey = (w: string) => [...w].sort().join('');
const commonness = (w: string) => (tier10.has(w) ? 2 : tier20.has(w) ? 1 : 0);
const hasDef = new Map<string, boolean>();
const defined = (w: string) => {
  if (!hasDef.has(w)) hasDef.set(w, definitionFor(w) !== null);
  return hasDef.get(w)!;
};

interface Tier {
  size: number;
  count: number;
  min: number;
  max: number;
  difficulty: Difficulty;
}

const TIERS: Tier[] = [
  { size: 4, count: 24, min: 3, max: 4, difficulty: 'easy' },
  { size: 5, count: 30, min: 4, max: 6, difficulty: 'medium' },
  { size: 6, count: 30, min: 5, max: 7, difficulty: 'hard' },
  { size: 7, count: 30, min: 6, max: 9, difficulty: 'expert' },
];

/** Rank a candidate word for inclusion: common, defined, longer, not a plain plural. */
function wordRank(w: string, set: string[]) {
  let s = commonness(w) * 4 + (defined(w) ? 3 : -6) + w.length;
  if (w.endsWith('S') && set.includes(w.slice(0, -1))) s -= 5;
  return s;
}

const poolSet = new Set(targetPool);
/** Plurals / past tenses make weak wheel words ("ACTS", "ARRIVED"). */
function isInflection(w: string) {
  if (w.endsWith('S') && (poolSet.has(w.slice(0, -1)) || poolSet.has(w.slice(0, -2)))) return true;
  if (w.endsWith('ED') && (poolSet.has(w.slice(0, -1)) || poolSet.has(w.slice(0, -2)))) return true;
  if (w.endsWith('IES') || w.endsWith('IED')) return true;
  return false;
}
const hash = (s: string) => {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
};

const usedKeys = new Set<string>();
const chosenWordSets: Set<string>[] = [];
const puzzles: Puzzle[] = [];
const definitions: Record<string, string> = {};

for (const tier of TIERS) {
  const seeds = targetPool.filter((w) => w.length === tier.size && defined(w));
  const options: { seed: string; words: string[]; score: number }[] = [];
  const seenKey = new Set<string>();

  for (const seed of seeds) {
    const key = sortedKey(seed);
    if (seenKey.has(key) || usedKeys.has(key)) continue;
    seenKey.add(key);
    const letters = [...seed];
    const subs = targetPool.filter((w) => w !== seed && canFormFromLetters(w, letters) && defined(w));
    if (subs.length < tier.min - 1) continue;
    // Prefer the anagram that is most common as the "seed".
    const anagrams = targetPool.filter((w) => w.length === tier.size && sortedKey(w) === key);
    const main = [...anagrams].sort((a, b) => commonness(b) - commonness(a) || a.localeCompare(b))[0];
    const pool = [...new Set([main, ...anagrams, ...subs])].filter((w) => w !== main);
    const ranked = pool.sort((a, b) => wordRank(b, pool) - wordRank(a, pool) || a.localeCompare(b));
    const words = [main, ...ranked.slice(0, tier.max - 1)];
    const score =
      words.reduce((s, w) => s + commonness(w), 0) / words.length +
      Math.min(words.length, tier.max) * 0.35 +
      commonness(main) * 0.5;
    options.push({ seed: main, words, score });
  }

  // Keep the strongest options, then order them by a stable hash so the
  // collection isn't alphabetical (all A-words) while staying deterministic.
  const strong = options
    .filter((o) => !isInflection(o.seed))
    .sort((a, b) => b.score - a.score || a.seed.localeCompare(b.seed))
    .slice(0, tier.count * 4)
    .sort((a, b) => hash(a.seed) - hash(b.seed));

  const chosen: { seed: string; words: string[]; layout: NonNullable<ReturnType<typeof generateCrossword>> }[] = [];
  for (const opt of strong) {
    if (chosen.length >= tier.count) break;
    // Avoid near-duplicate puzzles that share most of their words.
    const overlaps = chosenWordSets.some((set) => {
      const shared = opt.words.filter((w) => set.has(w)).length;
      return shared / Math.min(set.size, opt.words.length) > 0.5;
    });
    if (overlaps) continue;
    let words = [...opt.words];
    let layout = generateCrossword(words);
    while (!layout && words.length > tier.min) {
      words = words.slice(0, -1);
      layout = generateCrossword(words);
    }
    if (!layout || words.length < tier.min) continue;
    chosen.push({ seed: opt.seed, words, layout });
    chosenWordSets.push(new Set(words));
    usedKeys.add(sortedKey(opt.seed));
  }
  if (chosen.length < tier.count) {
    throw new Error(`Only ${chosen.length}/${tier.count} puzzles for size ${tier.size}`);
  }

  // Gentle ramp: fewer, more common words first.
  chosen.sort(
    (a, b) =>
      a.words.length - b.words.length ||
      b.words.reduce((s, w) => s + commonness(w), 0) - a.words.reduce((s, w) => s + commonness(w), 0) ||
      a.seed.localeCompare(b.seed),
  );

  for (const c of chosen) {
    const number = puzzles.length + 1;
    const rand = mulberry32(number * 7919);
    let letters = [...c.seed];
    // Scramble so the longest word isn't spelled around the wheel.
    for (let attempt = 0; attempt < 20; attempt++) {
      for (let i = letters.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [letters[i], letters[j]] = [letters[j], letters[i]];
      }
      if (letters.join('') !== c.seed) break;
    }
    const placements = c.layout.placements;
    const words = placements.map((p) => p.word);
    const bonus = [...bonusDict]
      .filter((w) => !words.includes(w) && w.length <= letters.length && canFormFromLetters(w, letters))
      .sort();
    const puzzle: Puzzle = {
      id: `puzzle-${String(number).padStart(3, '0')}`,
      number,
      letters,
      words,
      rows: c.layout.rows,
      cols: c.layout.cols,
      placements,
      bonus,
      difficulty: tier.difficulty,
    };
    const errors = validatePuzzle(puzzle);
    if (errors.length) throw new Error(errors.join('\n'));
    for (const w of words) {
      const d = definitionFor(w);
      if (d) definitions[w] = d;
    }
    puzzles.push(puzzle);
  }
}

const outDir = join(import.meta.dirname, '..', 'src', 'data');
writeFileSync(join(outDir, 'puzzles.generated.json'), JSON.stringify(puzzles));
const sortedDefs = Object.fromEntries(Object.entries(definitions).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(join(outDir, 'definitions.generated.json'), JSON.stringify(sortedDefs, null, 0));

const sizes = TIERS.map((t) => `${t.size}-letter: ${puzzles.filter((p) => p.letters.length === t.size).length}`);
console.log(`Wrote ${puzzles.length} puzzles (${sizes.join(', ')}), ${Object.keys(sortedDefs).length} definitions.`);
for (const p of puzzles.slice(0, 3).concat(puzzles.slice(-2))) {
  console.log(p.id, p.letters.join(''), p.words.join(' '), `${p.rows}x${p.cols}`, `bonus:${p.bonus.length}`);
}

