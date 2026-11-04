// Sanity checks for the question bank. Run with:  npx tsx scripts/check-questions.ts
import { COUNTRIES } from "../src/data/countries";
import { allQuestionsFor, buildSession, getPool, SINGLE_TOPICS } from "../src/lib/quiz-engine";
import type { Difficulty, Question } from "../src/lib/types";

let errors = 0;
const fail = (msg: string) => {
  errors++;
  console.error("✗", msg);
};

const ids = new Set<string>();
const codes = new Set<string>();
const numeric = new Set<string>();
for (const c of COUNTRIES) {
  if (codes.has(c.code)) fail(`duplicate country code ${c.code}`);
  if (numeric.has(c.id)) fail(`duplicate numeric id ${c.id}`);
  if (!/^\d{3}$/.test(c.id)) fail(`bad numeric id ${c.id} for ${c.name}`);
  codes.add(c.code);
  numeric.add(c.id);
}

function checkQuestion(q: Question) {
  if (ids.has(q.id)) fail(`duplicate question id ${q.id}`);
  ids.add(q.id);
  if (!q.prompt || !q.answer || !q.explanation) fail(`missing text in ${q.id}`);
  if (q.kind === "choice") {
    if (!q.options || q.options.length !== 4) fail(`${q.id} has ${q.options?.length} options`);
    else {
      if (!q.options.includes(q.answer)) fail(`${q.id} answer not in options`);
      if (new Set(q.options).size !== 4) fail(`${q.id} has duplicate options: ${q.options.join(" | ")}`);
    }
  } else if (!q.map?.target) fail(`${q.id} map-click without target`);
  for (const id of [...(q.map?.highlight ?? []), ...(q.map?.reveal ?? []), ...(q.map?.target ? [q.map.target] : [])]) {
    if (!/^\d{3}$/.test(id)) fail(`${q.id} has bad map id ${id}`);
  }
}

const table: Record<string, Record<Difficulty, number>> = {};
for (const topic of SINGLE_TOPICS) {
  const all = allQuestionsFor(topic, "both");
  all.forEach(checkQuestion);
  table[topic] = {
    easy: getPool(topic, "easy").length,
    medium: getPool(topic, "medium").length,
    hard: getPool(topic, "hard").length,
  };
  if (all.length < 30) fail(`${topic} has only ${all.length} questions`);
}
table.mixed = { easy: getPool("mixed", "easy").length, medium: getPool("mixed", "medium").length, hard: getPool("mixed", "hard").length };
console.table(table);

// Repeat session builds to catch random distractor problems.
for (let i = 0; i < 200; i++) {
  for (const topic of [...SINGLE_TOPICS, "mixed" as const]) {
    for (const difficulty of ["easy", "medium", "hard"] as Difficulty[]) {
      const s = buildSession({ topic, difficulty, count: 50, mode: "both" });
      const groups = new Set(s.map((q) => q.group ?? q.id));
      if (groups.size !== s.length) fail(`duplicate groups in ${topic}/${difficulty}`);
      for (const q of s) {
        if (q.kind === "choice" && (q.options?.length !== 4 || new Set(q.options).size !== 4 || !q.options.includes(q.answer)))
          fail(`bad options in session ${q.id}: ${q.options?.join(" | ")}`);
      }
    }
  }
}

console.log(errors ? `\n${errors} problem(s) found` : "\nAll question checks passed ✓");
process.exit(errors ? 1 : 0);
