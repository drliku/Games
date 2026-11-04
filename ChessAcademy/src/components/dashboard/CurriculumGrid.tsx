"use client";

import Link from "next/link";
import { clsx } from "clsx";
import { Clock } from "lucide-react";
import { CATEGORIES, categoryTint } from "@/data/categories";
import type { ProgressData } from "@/types/progress";
import { categoryProgress } from "@/lib/progression/progression";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { DifficultyMeter } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/Progress";

export function CurriculumGrid({ progress }: { progress: ProgressData }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {CATEGORIES.map((c) => {
        const cp = categoryProgress(c, progress);
        const soon = cp.status === "coming-soon";
        return (
          <li key={c.id}>
            <Link
              href={`/learn/${c.id}`}
              className={clsx(
                "press group flex h-full flex-col rounded-2xl border p-4 hover:-translate-y-0.5 hover:shadow-lift",
                soon ? "border-line bg-surface" : "border-transparent",
              )}
              style={soon ? undefined : { background: categoryTint(c) }}
            >
              <div className="flex items-center justify-between">
                <span
                  className="grid size-9 place-items-center rounded-xl text-white"
                  style={{ background: soon ? "var(--line-strong)" : c.theme.accent }}
                >
                  <CategoryIcon name={c.icon} className="size-[18px]" />
                </span>
                <span className="text-xs font-extrabold text-ink-faint">{String(c.number).padStart(2, "0")}</span>
              </div>
              <p className="mt-3 text-[15px] font-extrabold leading-snug text-ink">{c.title}</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                <DifficultyMeter level={c.difficultyLevel} color={soon ? "var(--ink-faint)" : c.theme.accent} />
                {c.difficulty}
              </p>
              <div className="mt-auto pt-4">
                {soon ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-ink-faint">
                    <Clock className="size-3.5" /> Coming soon · {c.plannedLessons} lessons
                  </span>
                ) : (
                  <>
                    <ProgressBar value={cp.percent} size="sm" label={`${c.title} progress`} />
                    <p className="mt-1.5 text-xs font-bold text-ink-soft">
                      {cp.completed}/{c.plannedLessons} lessons
                    </p>
                  </>
                )}
              </div>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
