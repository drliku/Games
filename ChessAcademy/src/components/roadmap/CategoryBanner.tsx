import Link from "next/link";
import { clsx } from "clsx";
import { ArrowRight, Clock, Lock } from "lucide-react";
import type { CategoryProgress } from "@/lib/progression/progression";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { categoryTint } from "@/data/categories";
import { Badge, DifficultyMeter } from "@/components/ui/Badge";
import { ProgressBar, formatPercent } from "@/components/ui/Progress";

export function CategoryBanner({ cp, linkToDetail = true, large = false }: { cp: CategoryProgress; linkToDetail?: boolean; large?: boolean }) {
  const { category } = cp;
  const comingSoon = cp.status === "coming-soon";

  return (
    <section
      className={clsx(
        "relative overflow-hidden rounded-3xl border p-5 sm:p-6",
        comingSoon ? "border-line bg-surface" : "border-transparent",
      )}
      style={comingSoon ? undefined : { background: categoryTint(category) }}
      aria-labelledby={`cat-${category.id}`}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div
          className="grid size-14 shrink-0 place-items-center rounded-2xl text-white shadow-[0_3px_0_0_rgb(0_0_0/0.12)]"
          style={{ background: comingSoon ? "var(--line-strong)" : category.theme.accent }}
        >
          <CategoryIcon name={category.icon} className="size-7" strokeWidth={2.2} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-[0.14em]" style={{ color: comingSoon ? "var(--ink-faint)" : category.theme.accent }}>
              Category {category.number}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
              <DifficultyMeter level={category.difficultyLevel} color={comingSoon ? "var(--ink-faint)" : category.theme.accent} />
              {category.difficulty}
            </span>
          </div>
          <h2 id={`cat-${category.id}`} className={clsx("font-display font-bold tracking-tight text-ink", large ? "text-3xl" : "text-[22px]")}>
            {category.title}
          </h2>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ink-soft">{category.description}</p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            {comingSoon ? (
              <>
                <Badge icon={<Clock className="size-3.5" />}>Coming soon</Badge>
                <span className="text-xs font-semibold text-ink-faint">{category.plannedLessons} lessons planned · {category.topics.length} topics</span>
              </>
            ) : (
              <div className="flex w-full max-w-sm items-center gap-3">
                <ProgressBar value={cp.percent} label={`${category.title} progress`} />
                <span className="shrink-0 text-xs font-bold text-ink-soft">
                  {cp.completed}/{cp.planned} · {formatPercent(cp.percent)}
                </span>
              </div>
            )}
          </div>
          {!comingSoon && cp.playable < cp.planned && (
            <p className="mt-2 text-xs text-ink-faint">
              {cp.playable} of {cp.planned} lessons are playable today. The rest are on their way.
            </p>
          )}
        </div>
        {linkToDetail && (
          <Link
            href={`/learn/${category.id}`}
            className="press inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-xl bg-surface/80 px-3 text-sm font-bold text-ink-soft ring-1 ring-line hover:text-ink"
          >
            {comingSoon ? <Lock className="size-3.5" /> : null}
            Details
            <ArrowRight className="size-3.5" />
          </Link>
        )}
      </div>
    </section>
  );
}
