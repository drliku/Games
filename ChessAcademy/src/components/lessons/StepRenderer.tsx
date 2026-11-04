"use client";

import type { LessonStep } from "@/types/lesson";
import type { StepViewProps } from "./steps/types";
import { InfoStepView } from "./steps/InfoStepView";
import { DemoStepView } from "./steps/DemoStepView";
import { SquareStepView } from "./steps/SquareStepView";
import { MoveStepView } from "./steps/MoveStepView";
import { QuizStepView } from "./steps/QuizStepView";
import { CompleteStepView } from "./steps/CompleteStepView";

/** Maps each step type to its reusable view. Adding a step type = one case here. */
export function StepRenderer(props: StepViewProps<LessonStep>) {
  const { step } = props;
  switch (step.type) {
    case "info":
      return <InfoStepView {...props} step={step} />;
    case "demo":
      return <DemoStepView {...props} step={step} />;
    case "select-square":
    case "identify-piece":
      return <SquareStepView {...props} step={step} />;
    case "move":
      return <MoveStepView {...props} step={step} />;
    case "quiz":
      return <QuizStepView {...props} step={step} />;
    case "complete":
      return <CompleteStepView {...props} step={step} />;
    default: {
      const exhaustive: never = step;
      return exhaustive;
    }
  }
}
