import { useEffect, useRef, useState } from "react";
import { motion, useAnimate, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import type { PatternElement } from "../types/puzzle";
import { elementKey, elementsEqual } from "../utils/puzzleValidation";
import { ElementGraphic, describeElement } from "./PatternTile";

interface Props {
  options: PatternElement[];
  correct: PatternElement;
  wrong: string[];
  solved: boolean;
  wrongNonce: number;
  onChoose: (index: number) => void;
}

export function AnswerOptions({ options, correct, wrong, solved, wrongNonce, onChoose }: Props) {
  const lastWrong = wrong[wrong.length - 1];
  return (
    <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-3 sm:gap-4" role="group" aria-label="Answer options">
      {options.map((option, i) => {
        const key = elementKey(option);
        const isCorrect = elementsEqual(option, correct);
        return (
          <OptionButton
            key={key}
            index={i}
            option={option}
            state={solved ? (isCorrect ? "correct" : "dimmed") : wrong.includes(key) ? "wrong" : "idle"}
            shakeNonce={key === lastWrong ? wrongNonce : 0}
            onChoose={onChoose}
          />
        );
      })}
    </div>
  );
}

type OptionState = "idle" | "wrong" | "correct" | "dimmed";

interface OptionProps {
  index: number;
  option: PatternElement;
  state: OptionState;
  shakeNonce: number;
  onChoose: (index: number) => void;
}

function OptionButton({ index, option, state, shakeNonce, onChoose }: OptionProps) {
  const [scope, animate] = useAnimate<HTMLButtonElement>();
  const reduceMotion = useReducedMotion();
  const [flashing, setFlashing] = useState(false);
  const firstRender = useRef(true);

  // Each new wrong pick on this button: shake and flash red briefly.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (!shakeNonce) {
      setFlashing(false);
      return;
    }
    setFlashing(true);
    if (!reduceMotion && scope.current) {
      animate(scope.current, { x: [0, -9, 9, -6, 6, -2, 0] }, { duration: 0.32, ease: "easeInOut" });
    }
    const t = window.setTimeout(() => setFlashing(false), 650);
    return () => window.clearTimeout(t);
  }, [shakeNonce, animate, scope, reduceMotion]);

  const disabled = state !== "idle";
  const look =
    state === "correct"
      ? "border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500/30 dark:border-emerald-400 dark:bg-emerald-400/10 dark:text-emerald-300"
      : state === "wrong" && flashing
        ? "border-rose-500 bg-rose-50 text-rose-600 dark:border-rose-400 dark:bg-rose-400/10 dark:text-rose-300"
        : state === "wrong"
          ? "border-zinc-200 bg-zinc-50 text-zinc-400 opacity-50 dark:border-zinc-700 dark:bg-zinc-800/40 dark:text-zinc-500"
          : state === "dimmed"
            ? "border-zinc-200 bg-white text-ink opacity-40 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-100"
            : "border-zinc-200 bg-white text-ink hover:-translate-y-0.5 hover:border-accent/60 hover:shadow-md dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-100 dark:hover:border-accent-dark/70";

  return (
    <motion.button
      ref={scope}
      type="button"
      onClick={() => onChoose(index)}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      animate={state === "correct" ? { scale: [1, 1.04, 1] } : { scale: 1 }}
      transition={{ duration: 0.25 }}
      aria-label={`Option ${index + 1}: ${describeElement(option)}${
        state === "correct" ? " — correct" : state === "wrong" ? " — not correct" : ""
      }`}
      className={`relative flex h-24 items-center justify-center rounded-2xl border shadow-soft transition-[background-color,border-color,color,opacity,transform,box-shadow] duration-200 sm:h-28 ${look} ${
        disabled ? "cursor-default" : "cursor-pointer"
      }`}
    >
      <span className="absolute left-2.5 top-2 hidden font-mono text-[11px] text-zinc-400 sm:block dark:text-zinc-500">
        {index + 1}
      </span>
      {state === "correct" && (
        <span className="absolute right-2.5 top-2.5 grid h-5 w-5 place-items-center rounded-full bg-emerald-500 text-white">
          <Check size={13} strokeWidth={3} />
        </span>
      )}
      <span className={option.kind === "color" ? "h-16 w-16 sm:h-20 sm:w-20" : "h-16 w-16 sm:h-[4.5rem] sm:w-[4.5rem]"}>
        <ElementGraphic el={option} />
      </span>
    </motion.button>
  );
}
