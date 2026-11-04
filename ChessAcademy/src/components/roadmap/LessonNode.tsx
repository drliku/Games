"use client";

import Link from "next/link";
import { clsx } from "clsx";
import { Check, Clock, Lock, Play, Star } from "lucide-react";
import type { LessonState } from "@/lib/progression/progression";
import type { LessonSlot } from "@/types/curriculum";

interface Props {
  slot: LessonSlot;
  state: LessonState;
  xpEarned?: number;
  perfect?: boolean;
  onBlockedClick: (slot: LessonSlot, state: LessonState) => void;
}

const SIZE = { current: 84, default: 68 };

export function LessonNode({ slot, state, xpEarned, perfect, onBlockedClick }: Props) {
  const size = state === "current" ? SIZE.current : SIZE.default;
  const enterable = state === "completed" || state === "current" || state === "available";

  const circle = (
    <span
      className={clsx(
        "relative grid place-items-center rounded-full transition-transform duration-200",
        enterable && "group-hover:-translate-y-0.5",
        state === "completed" && "bg-success text-white shadow-[0_5px_0_0_rgb(0_0_0/0.2)]",
        (state === "current" || state === "available") && "bg-brand text-white shadow-[0_5px_0_0_rgb(150_48_36/0.55)]",
        state === "current" && "animate-pulse-ring",
        state === "locked" && "bg-muted text-ink-faint shadow-[0_5px_0_0_var(--line-strong)]",
        state === "upcoming" && "border-2 border-dashed border-line-strong bg-surface text-ink-faint",
      )}
      style={{ width: size, height: size }}
    >
      {state === "completed" && (perfect ? <Star className="size-8 fill-current" strokeWidth={1.8} /> : <Check className="size-8" strokeWidth={3} />)}
      {(state === "current" || state === "available") && <Play className="ml-1 size-8 fill-current" strokeWidth={1.5} />}
      {state === "locked" && <Lock className="size-6" strokeWidth={2.4} />}
      {state === "upcoming" && <Clock className="size-6" strokeWidth={2.2} />}
      <span
        className={clsx(
          "absolute -bottom-1 -right-1 grid size-6 place-items-center rounded-full border-2 border-canvas text-[11px] font-extrabold",
          state === "completed" ? "bg-gold text-[#3b2c0b]" : "bg-surface text-ink-soft ring-1 ring-line",
        )}
      >
        {slot.order}
      </span>
    </span>
  );

  const label = (
    <span className="mt-2.5 flex max-w-[150px] flex-col items-center rounded-lg bg-canvas px-2 py-0.5 text-center">
      <span className={clsx("text-[13px] font-bold leading-tight", enterable ? "text-ink" : "text-ink-faint")}>{slot.title}</span>
      {state === "completed" && (
        <span className="mt-1 text-[11px] font-bold text-gold-strong">+{xpEarned ?? 0} XP · Replay</span>
      )}
      {state === "upcoming" && <span className="mt-1 text-[11px] font-semibold text-ink-faint">Coming soon</span>}
    </span>
  );

  const tag = state === "current" && (
    <span className="absolute -top-9 left-1/2 -translate-x-1/2 animate-pop-in whitespace-nowrap rounded-lg bg-ink px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-canvas shadow-card after:absolute after:left-1/2 after:top-full after:-translate-x-1/2 after:border-[5px] after:border-transparent after:border-t-ink">
      Start
    </span>
  );

  const stateLabel = {
    completed: "completed, replay",
    current: "next lesson, start",
    available: "available",
    locked: "locked",
    upcoming: "coming soon",
  }[state];

  if (enterable) {
    return (
      <Link
        href={`/lesson/${slot.id}`}
        className="group relative flex flex-col items-center rounded-2xl outline-offset-4"
        aria-label={`Lesson ${slot.order}: ${slot.title}, ${stateLabel}`}
        data-node-state={state}
      >
        {tag}
        {circle}
        {label}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onBlockedClick(slot, state)}
      className="group relative flex cursor-pointer flex-col items-center rounded-2xl outline-offset-4"
      aria-label={`Lesson ${slot.order}: ${slot.title}, ${stateLabel}`}
      data-node-state={state}
    >
      {circle}
      {label}
    </button>
  );
}
