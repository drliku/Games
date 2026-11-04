import type { Continent, Difficulty, Question } from "@/lib/types";
import { pickRandom, shuffle } from "@/lib/random";
import { COUNTRIES, COUNTRY_BY_CODE, LOOKALIKE_FLAGS, type Country } from "./countries";

const TIER_TO_DIFFICULTY: Record<Country["tier"], Difficulty> = { 1: "easy", 2: "medium", 3: "hard" };

export function difficultyOf(c: Country): Difficulty {
  return TIER_TO_DIFFICULTY[c.tier];
}

/** Pick `n` distinct distractors, preferring `preferred` first. */
function distractors<T>(n: number, preferred: T[], fallback: T[], exclude: (t: T) => boolean): T[] {
  const out: T[] = [];
  const seen = new Set<T>();
  for (const pool of [shuffle(preferred), shuffle(fallback)]) {
    for (const item of pool) {
      if (out.length >= n) break;
      if (seen.has(item) || exclude(item)) continue;
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

/** Candidate distractor countries for a target, harder = more similar. */
function similarCountries(target: Country, difficulty: Difficulty, eligible: Country[]): Country[] {
  const others = eligible.filter((c) => c.code !== target.code);
  const sameContinent = others.filter((c) => c.continent === target.continent);
  if (difficulty === "easy") {
    // Easy: mostly well-known countries, from anywhere.
    return [...pickRandom(others.filter((c) => c.tier === 1), 6), ...pickRandom(others, 6)];
  }
  if (difficulty === "medium") return [...sameContinent, ...pickRandom(others, 4)];
  return sameContinent;
}

// ── Guess the Flag ──────────────────────────────────────
export function generateFlagQuestions(): Question[] {
  const eligible = COUNTRIES.filter((c) => !c.noFlag);
  return eligible.map((c) => {
    const difficulty = difficultyOf(c);
    const lookalikes =
      difficulty !== "easy"
        ? (LOOKALIKE_FLAGS[c.code] ?? []).map((code) => COUNTRY_BY_CODE.get(code)).filter((x): x is Country => !!x && !x.noFlag)
        : [];
    const wrong = distractors(3, [...lookalikes, ...similarCountries(c, difficulty, eligible)], eligible, (x) => x.code === c.code);
    return {
      id: `flag-${c.code}`,
      topic: "flags",
      difficulty,
      kind: "choice",
      prompt: "Which country does this flag belong to?",
      flag: c.code,
      options: [c.name, ...wrong.map((w) => w.name)],
      answer: c.name,
      explanation: c.flagFact ?? `This is the flag of ${c.name}${c.capital ? `, whose capital is ${c.capital}` : ""}.`,
      map: c.micro ? undefined : { reveal: [c.id] },
      group: `flag-${c.code}`,
    } satisfies Question;
  });
}

// ── Capital Cities ──────────────────────────────────────
export function generateCapitalQuestions(): Question[] {
  const eligible = COUNTRIES.filter((c): c is Country & { capital: string } => !!c.capital && c.capital !== c.name);
  const out: Question[] = [];
  for (const c of eligible) {
    const difficulty = difficultyOf(c);
    const fact = c.capitalFact ? ` ${c.capitalFact}` : "";
    const similar = similarCountries(c, difficulty, eligible) as typeof eligible;

    const wrongCities = distractors(3, similar, eligible, (x) => x.code === c.code).map((x) => x.capital);
    out.push({
      id: `cap-${c.code}`,
      topic: "capitals",
      difficulty,
      kind: "choice",
      prompt: `What is the capital of ${c.name}?`,
      options: [c.capital, ...wrongCities],
      answer: c.capital,
      explanation: `${c.capital} is the capital of ${c.name}.${fact}`,
      map: c.micro ? undefined : { reveal: [c.id] },
      group: `cap-${c.code}`,
    });

    const wrongCountries = distractors(3, similar, eligible, (x) => x.code === c.code).map((x) => x.name);
    out.push({
      id: `cap-r-${c.code}`,
      topic: "capitals",
      difficulty,
      kind: "choice",
      prompt: `Which country has ${c.capital} as its capital?`,
      options: [c.name, ...wrongCountries],
      answer: c.name,
      explanation: `${c.capital} is the capital of ${c.name}.${fact}`,
      map: c.micro ? undefined : { reveal: [c.id] },
      group: `cap-${c.code}`,
    });
  }
  return out;
}

// ── Guess the Country (map) ─────────────────────────────
export function generateMapQuestions(mode: "choice" | "click" | "both"): Question[] {
  const eligible = COUNTRIES.filter((c) => !c.micro);
  const out: Question[] = [];
  for (const c of eligible) {
    const difficulty = difficultyOf(c);
    if (mode !== "click") {
      const wrong = distractors(3, similarCountries(c, difficulty, eligible), eligible, (x) => x.code === c.code);
      out.push({
        id: `map-${c.code}`,
        topic: "countries",
        difficulty,
        kind: "choice",
        prompt: "Which country is highlighted on the map?",
        options: [c.name, ...wrong.map((w) => w.name)],
        answer: c.name,
        explanation: `That's ${c.name}, in ${c.continent}${c.capital ? `. Its capital is ${c.capital}` : ""}.`,
        map: { highlight: [c.id] },
        group: `map-${c.code}`,
      });
    }
    if (mode !== "choice") {
      out.push({
        id: `click-${c.code}`,
        topic: "countries",
        difficulty,
        kind: "map-click",
        prompt: `Find ${c.name} on the map`,
        answer: c.name,
        explanation: `${c.name} is in ${c.continent}${c.capital ? `; its capital is ${c.capital}` : ""}.`,
        map: { target: c.id },
        group: `map-${c.code}`,
      });
    }
  }
  return out;
}

// ── Continents (generated part) ─────────────────────────
const CONTINENT_CHOICES: Continent[] = ["Africa", "Asia", "Europe", "North America", "South America", "Oceania"];

const NEIGHBOUR_CONTINENTS: Record<Continent, Continent[]> = {
  Africa: ["Asia", "Europe"],
  Asia: ["Europe", "Oceania", "Africa"],
  Europe: ["Asia", "Africa"],
  "North America": ["South America", "Europe"],
  "South America": ["North America", "Africa"],
  Oceania: ["Asia", "South America"],
  Antarctica: ["South America", "Oceania"],
};

export function generateContinentQuestions(): Question[] {
  return COUNTRIES.filter((c) => !c.transcontinental).map((c) => {
    const difficulty = difficultyOf(c);
    const wrong = distractors(3, difficulty === "easy" ? [] : NEIGHBOUR_CONTINENTS[c.continent], CONTINENT_CHOICES, (x) => x === c.continent);
    const note =
      c.continent === "North America" && !["US", "CA", "MX"].includes(c.code)
        ? " Central America and the Caribbean are part of North America."
        : c.continent === "Oceania"
          ? " Oceania includes Australia, New Zealand and the Pacific islands."
          : "";
    return {
      id: `cont-${c.code}`,
      topic: "continents",
      difficulty,
      kind: "choice",
      prompt: `Which continent is ${c.name} in?`,
      options: [c.continent, ...wrong],
      answer: c.continent,
      explanation: `${c.name} is in ${c.continent}.${note}`,
      map: c.micro ? undefined : { reveal: [c.id] },
      group: `cont-${c.code}`,
    } satisfies Question;
  });
}
