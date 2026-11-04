import type { BoardSetup, LessonStep } from "@/types/lesson";

export interface StepViewProps<S extends LessonStep> {
  step: S;
  boardId: string;
  /** Board from the most recent earlier step, for steps that don't define their own. */
  fallbackBoard?: BoardSetup;
  solved: boolean;
  onSolved: () => void;
  onMistake: () => void;
  onContinue: () => void;
  continueLabel: string;
}
