import Link from "next/link";
import { clsx } from "clsx";
import { Check, Clock, Lock, Play } from "lucide-react";
import type { LessonSlot } from "@/types/curriculum";
import type { LessonState } from "@/lib/progression/progression";

/** Horizontal, scrollable overview of a category's lessons. */
export function PathStrip({ slots, states }: { slots: LessonSlot[]; states: LessonState[] }) {
  return (
    <ol className="scrollbar-thin -mx-1 mt-5 flex gap-2 overflow-x-auto px-1 pb-2">
      {slots.map((slot, i) => {
        const st = states[i];
        const open = st === "completed" || st === "current" || st === "available";
        const inner = (
          <>
            <span
              className={clsx(
                "grid size-9 shrink-0 place-items-center rounded-full",
                st === "completed" && "bg-success text-white",
                (st === "current" || st === "available") && "bg-brand text-white ring-4 ring-brand/25",
                st === "locked" && "bg-muted text-ink-faint",
                st === "upcoming" && "border-2 border-dashed border-line-strong text-ink-faint",
              )}
            >
              {st === "completed" && <Check className="size-4" strokeWidth={3} />}
              {(st === "current" || st === "available") && <Play className="ml-0.5 size-4 fill-current" />}
              {st === "locked" && <Lock className="size-3.5" />}
              {st === "upcoming" && <Clock className="size-3.5" />}
            </span>
            <span className="min-w-0">
              <span className="block text-[11px] font-bold text-ink-faint">Lesson {slot.order}</span>
              <span className={clsx("block truncate text-[13px] font-bold", open ? "text-ink" : "text-ink-faint")}>{slot.title}</span>
            </span>
          </>
        );
        return (
          <li key={slot.id} className="w-[168px] shrink-0">
            {open ? (
              <Link href={`/lesson/${slot.id}`} className="press flex items-center gap-2.5 rounded-xl border border-line bg-surface p-2.5 hover:border-brand">
                {inner}
              </Link>
            ) : (
              <div className="flex items-center gap-2.5 rounded-xl border border-line bg-canvas p-2.5" aria-label={`${slot.title}: ${st === "locked" ? "locked" : "coming soon"}`}>
                {inner}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
