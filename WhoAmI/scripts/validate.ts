/**
 * Data and game-logic checks. Run with `npm run validate`.
 * Exits with code 1 if any hard check fails; style issues are printed as warnings.
 */
import { figureSources, historicalFigures } from "../src/data/historicalFigures";
import { buildQueue, generateOptionIds } from "../src/utils/questionGenerator";
import { formatLifespan } from "../src/utils/formatDates";

const errors: string[] = [];
const warnings: string[] = [];
const fail = (msg: string) => errors.push(msg);
const warn = (msg: string) => warnings.push(msg);

const MIN_FIGURES = 100;
const BIO_WORDS = { min: 60, max: 90 };
// Generic words in names that may legitimately appear in clues.
const NAME_STOPWORDS = new Set(["the", "of", "de", "da", "van", "von", "jr", "great", "queen", "king", "i", "ii", "viii", "xiv", "magnificent", "conqueror"]);

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ---- Dataset ----
if (historicalFigures.length < MIN_FIGURES) fail(`Only ${historicalFigures.length} figures (need ${MIN_FIGURES}+)`);

const ids = new Set<string>();
const names = new Set<string>();
for (const f of historicalFigures) {
  const tag = `[${f.id}]`;
  if (!/^[a-z0-9-]+$/.test(f.id)) fail(`${tag} id must be kebab-case`);
  if (ids.has(f.id)) fail(`${tag} duplicate id`);
  if (names.has(f.name)) fail(`${tag} duplicate name "${f.name}"`);
  ids.add(f.id);
  names.add(f.name);

  if (f.clues.length !== 5) fail(`${tag} has ${f.clues.length} clues (need exactly 5)`);
  if (new Set(f.clues).size !== f.clues.length) fail(`${tag} has duplicate clues`);
  f.clues.forEach((c, i) => {
    if (!c || c.trim().length < 15) fail(`${tag} clue ${i + 1} is empty or too short`);
  });

  const nameTokens = f.name
    .replace(/[.,]/g, "")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !NAME_STOPWORDS.has(t.toLowerCase()));
  f.clues.forEach((c, i) => {
    for (const t of nameTokens) {
      if (new RegExp(`(^|[^\\p{L}])${escape(t)}([^\\p{L}]|$)`, "iu").test(c)) {
        fail(`${tag} clue ${i + 1} contains the name "${t}"`);
      }
    }
  });

  const bioWords = words(f.biography);
  if (bioWords < BIO_WORDS.min || bioWords > BIO_WORDS.max) {
    fail(`${tag} biography is ${bioWords} words (want ${BIO_WORDS.min}–${BIO_WORDS.max})`);
  }
  if (words(f.interestingFact) < 6) fail(`${tag} interesting fact is missing or too short`);
  if (!f.knownFor) fail(`${tag} missing knownFor`);

  if (f.birthYear !== null && f.deathYear !== null && f.birthYear >= f.deathYear) {
    fail(`${tag} birthYear must be before deathYear`);
  }
  if (f.birthYear === 0 || f.deathYear === 0) fail(`${tag} there is no year 0`);
  if (!f.imageUrl) warn(`${tag} has no portrait (fallback illustration will be shown)`);
  else if (!f.imageUrl.startsWith("https://") && !f.imageUrl.startsWith("portraits/")) {
    fail(`${tag} imageUrl must be https or a bundled portraits/ path`);
  }
  formatLifespan(f);
}

const untitled = figureSources.filter((f) => f.wikiTitle !== undefined && !f.wikiTitle.trim());
untitled.forEach((f) => fail(`[${f.id}] empty wikiTitle`));

// ---- Multiple choice ----
let optionChecks = 0;
for (const f of historicalFigures) {
  for (let i = 0; i < 40; i++) {
    const opts = generateOptionIds(f, historicalFigures);
    optionChecks++;
    if (opts.length !== 4) fail(`[${f.id}] generated ${opts.length} options`);
    if (new Set(opts).size !== 4) fail(`[${f.id}] generated duplicate options`);
    const correct = opts.filter((id) => id === f.id).length;
    if (correct !== 1) fail(`[${f.id}] correct answer appears ${correct} times`);
    if (!opts.every((id) => ids.has(id))) fail(`[${f.id}] option refers to unknown id`);
  }
}

// ---- Question order: no repeats until every figure has appeared ----
const allIds = historicalFigures.map((f) => f.id);
let last: string | undefined;
for (let cycle = 0; cycle < 50; cycle++) {
  const queue = buildQueue(allIds, last);
  if (queue.length !== allIds.length || new Set(queue).size !== allIds.length) {
    fail(`Cycle ${cycle}: queue does not contain every figure exactly once`);
  }
  if (last && queue[0] === last) fail(`Cycle ${cycle}: same figure repeated across cycle boundary`);
  last = queue[queue.length - 1];
}

// ---- Report ----
const sample = historicalFigures.find((f) => f.id === "isaac-newton");
if (sample) {
  const opts = generateOptionIds(sample, historicalFigures).map((id) => historicalFigures.find((f) => f.id === id)!.name);
  console.log(`Sample options for Isaac Newton: ${opts.join(", ")}`);
}
console.log(`Figures: ${historicalFigures.length} · option sets checked: ${optionChecks}`);
console.log(`With portraits: ${historicalFigures.filter((f) => f.imageUrl).length}/${historicalFigures.length}`);
warnings.forEach((w) => console.warn(`warn  ${w}`));
errors.forEach((e) => console.error(`error ${e}`));
if (errors.length) {
  console.error(`\n${errors.length} error(s).`);
  process.exit(1);
}
console.log("\nAll checks passed.");
