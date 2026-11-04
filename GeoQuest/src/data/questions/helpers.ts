import type { Difficulty, Question, QuestionImage, QuestionMap } from "@/lib/types";

type HandTopic = Question["topic"];

interface Extra {
  image?: QuestionImage;
  map?: QuestionMap;
  group?: string;
}

/**
 * Compact builder for hand-written multiple-choice questions.
 * `wrong` holds the three distractors; the answer is mixed in and
 * shuffled at play time.
 */
export function makeBuilder(topic: HandTopic, prefix: string) {
  return function q(
    n: string,
    difficulty: Difficulty,
    prompt: string,
    answer: string,
    wrong: [string, string, string],
    explanation: string,
    extra: Extra = {},
  ): Question {
    return {
      id: `${prefix}-${n}`,
      topic,
      difficulty,
      kind: "choice",
      prompt,
      options: [answer, ...wrong],
      answer,
      explanation,
      ...extra,
    };
  };
}

/** Shorthand for a Wikipedia lead photo. */
export function photo(wiki: string, alt: string, reveal?: string, fallbackPrompt?: string): QuestionImage {
  return { wiki, alt, reveal, fallbackPrompt };
}
