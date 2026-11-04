"use client";

import Link from "next/link";
import { Flame, Settings, Sparkles, Trophy, UserRound } from "lucide-react";
import { useProgressSummary } from "@/hooks/use-progress";
import { ProgressRing, formatPercent } from "@/components/ui/Progress";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { categoryTint } from "@/data/categories";
import { Skeleton } from "@/components/ui/Skeleton";
import { Logo } from "./Logo";

export function TopBar() {
  const s = useProgressSummary();

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1180px] items-center gap-3 px-4 sm:px-6 lg:px-10">
        <div className="md:hidden">
          <Logo compact />
        </div>

        {s.hydrated ? (
          <Link
            href={`/learn/${s.category.id}`}
            className="press hidden min-w-0 items-center gap-2.5 rounded-xl border border-line bg-surface py-1.5 pl-1.5 pr-3 hover:border-line-strong sm:flex"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-lg" style={{ background: categoryTint(s.category), color: s.category.theme.accent }}>
              <CategoryIcon name={s.category.icon} className="size-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-ink-faint">Category {s.category.number}</span>
              <span className="block truncate text-sm font-bold text-ink">{s.category.title}</span>
            </span>
          </Link>
        ) : (
          <Skeleton className="hidden h-11 w-56 sm:block" />
        )}

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
          {s.hydrated ? (
            <>
              <Stat icon={<Trophy className="size-4 text-purple" />} label={`Level ${s.level.level}`} title={`${s.level.xpIntoLevel} / ${s.level.xpForNext} XP to level ${s.level.level + 1}`} />
              <Stat icon={<Sparkles className="size-4 text-gold-strong" />} label={`${s.xp} XP`} title="Total experience points" />
              <Stat
                icon={<Flame className={s.streak > 0 ? "size-4 text-[#E07B39]" : "size-4 text-ink-faint"} />}
                label={`${s.streak}`}
                title={s.streak === 1 ? "1-day streak" : `${s.streak}-day streak`}
                srLabel="day streak"
              />
              <Link href="/progress" className="hidden sm:block" title={`Overall curriculum progress: ${formatPercent(s.overall.percent)}`}>
                <ProgressRing value={s.overall.percent} size={40} stroke={4} label={`Overall progress ${formatPercent(s.overall.percent)}`}>
                  <span className="text-[10px] font-extrabold text-ink">{formatPercent(s.overall.percent)}</span>
                </ProgressRing>
              </Link>
            </>
          ) : (
            <Skeleton className="h-9 w-48" />
          )}
          <Link href="/settings" className="press grid size-9 place-items-center rounded-full text-ink-soft hover:bg-muted md:hidden" aria-label="Settings">
            <Settings className="size-5" />
          </Link>
          <Link
            href="/progress"
            className="press grid size-9 place-items-center rounded-full border border-line bg-brand-soft text-brand-strong"
            aria-label="Your profile and progress"
          >
            <UserRound className="size-[18px]" strokeWidth={2.4} />
          </Link>
        </div>
      </div>
    </header>
  );
}

function Stat({ icon, label, title, srLabel }: { icon: React.ReactNode; label: string; title: string; srLabel?: string }) {
  return (
    <span title={title} className="inline-flex h-9 items-center gap-1 whitespace-nowrap rounded-xl px-1.5 text-[13px] font-extrabold sm:gap-1.5 sm:text-sm text-ink sm:bg-surface sm:px-2.5 sm:ring-1 sm:ring-line">
      {icon}
      <span>{label}</span>
      {srLabel && <span className="sr-only">{srLabel}</span>}
    </span>
  );
}
