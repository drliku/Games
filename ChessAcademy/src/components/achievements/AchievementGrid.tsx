"use client";

import { clsx } from "clsx";
import { ACHIEVEMENTS } from "@/data/achievements";
import type { ProgressData } from "@/types/progress";
import { ProgressBar } from "@/components/ui/Progress";
import { AchievementIconView } from "./AchievementIconView";

const dateFormat = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" });

export function AchievementGrid({ progress, compact = false }: { progress: ProgressData; compact?: boolean }) {
  return (
    <ul className={clsx("grid gap-3", compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3")}>
      {ACHIEVEMENTS.map((a) => {
        const unlockedAt = progress.achievements[a.id];
        const p = a.progress(progress);
        return (
          <li
            key={a.id}
            className={clsx(
              "flex items-start gap-4 rounded-2xl border p-4",
              unlockedAt ? "border-gold/40 bg-gold-soft/60" : "border-line bg-surface",
            )}
          >
            <AchievementIconView icon={a.icon} unlocked={!!unlockedAt} />
            <div className="min-w-0 flex-1">
              <p className={clsx("font-extrabold", unlockedAt ? "text-ink" : "text-ink-soft")}>{a.title}</p>
              <p className="mt-0.5 text-[13px] leading-snug text-ink-soft">{a.description}</p>
              {unlockedAt ? (
                <p className="mt-2 text-xs font-bold text-gold-strong">Unlocked {dateFormat.format(new Date(unlockedAt))}</p>
              ) : (
                <div className="mt-2.5 flex items-center gap-2">
                  <ProgressBar value={(p.current / p.target) * 100} size="sm" tone="gold" label={`${a.title} progress`} />
                  <span className="shrink-0 text-xs font-bold text-ink-faint">
                    {p.current}/{p.target}
                  </span>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
