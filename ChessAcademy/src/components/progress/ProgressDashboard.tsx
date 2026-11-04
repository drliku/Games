"use client";

import Link from "next/link";
import { Activity, ArrowRight, BookOpenCheck, CheckCircle2, Flame, Puzzle, RotateCcw, Sparkles, Target, Trophy } from "lucide-react";
import { CATEGORIES } from "@/data/categories";
import { getLesson } from "@/data/lessons";
import { getPuzzle } from "@/data/puzzles";
import { getAchievement } from "@/data/achievements";
import { categoryProgress } from "@/lib/progression/progression";
import { useProgressSummary } from "@/hooks/use-progress";
import type { ActivityEntry } from "@/types/progress";
import { Card, SectionHeading } from "@/components/ui/Card";
import { ProgressBar, ProgressRing, formatPercent } from "@/components/ui/Progress";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { Skeleton } from "@/components/ui/Skeleton";
import { ButtonLink } from "@/components/ui/Button";
import { AchievementGrid } from "@/components/achievements/AchievementGrid";
import { StatCard } from "./StatCard";

const timeFormat = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

function describeActivity(e: ActivityEntry) {
  switch (e.kind) {
    case "lesson-completed":
      return { icon: <CheckCircle2 className="size-4 text-success" />, text: `Completed “${getLesson(e.refId)?.title ?? e.refId}”` };
    case "lesson-replayed":
      return { icon: <RotateCcw className="size-4 text-brand" />, text: `Replayed “${getLesson(e.refId)?.title ?? e.refId}”` };
    case "puzzle-solved":
      return { icon: <Puzzle className="size-4 text-purple" />, text: `Solved puzzle “${getPuzzle(e.refId)?.title ?? e.refId}”` };
    case "achievement":
      return { icon: <Trophy className="size-4 text-gold-strong" />, text: `Unlocked “${getAchievement(e.refId)?.title ?? e.refId}”` };
  }
}

export function ProgressDashboard() {
  const s = useProgressSummary();
  if (!s.hydrated) return <Skeleton className="h-[600px]" />;

  const { progress } = s;
  const completed = Object.keys(progress.lessons).length;
  const answers = progress.stats.correctAnswers + progress.stats.incorrectAttempts;
  const accuracy = answers ? (progress.stats.correctAnswers / answers) * 100 : null;

  return (
    <div className="space-y-10">
      <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Card className="flex flex-col items-center p-6 text-center">
          <ProgressRing value={s.overall.percent} size={132} stroke={11} label={`Overall progress ${formatPercent(s.overall.percent)}`}>
            <span>
              <span className="block text-3xl font-extrabold text-ink">{formatPercent(s.overall.percent)}</span>
              <span className="block text-xs font-bold text-ink-faint">of curriculum</span>
            </span>
          </ProgressRing>
          <p className="mt-4 font-extrabold text-ink">
            {s.overall.completed} of {s.overall.planned} planned lessons
          </p>
          <p className="mt-1 text-sm text-ink-soft">
            {s.overall.playable} lessons are playable today. Current category: <span className="font-bold text-ink">{s.category.title}</span>
          </p>
          <div className="mt-5 w-full rounded-2xl bg-purple-soft p-4 text-left">
            <div className="flex items-center justify-between">
              <span className="text-sm font-extrabold text-ink">Level {s.level.level}</span>
              <span className="text-xs font-bold text-ink-soft">
                {s.level.xpIntoLevel}/{s.level.xpForNext} XP
              </span>
            </div>
            <ProgressBar value={s.level.percent} tone="purple" className="mt-2" label="Level progress" />
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <StatCard icon={<Sparkles className="size-4" />} tone="gold" label="Total XP" value={s.xp} />
          <StatCard icon={<BookOpenCheck className="size-4" />} label="Lessons completed" value={completed} />
          <StatCard icon={<Flame className="size-4" />} tone="orange" label="Current streak" value={`${s.streak} ${s.streak === 1 ? "day" : "days"}`} />
          <StatCard icon={<Puzzle className="size-4" />} tone="purple" label="Puzzles solved" value={Object.keys(progress.puzzles).length} />
          <StatCard icon={<Target className="size-4" />} label="Correct answers" value={progress.stats.correctAnswers} detail={`${progress.stats.incorrectAttempts} wrong attempts`} />
          <StatCard
            icon={<Activity className="size-4" />}
            tone="gold"
            label="Accuracy"
            value={accuracy === null ? "—" : formatPercent(accuracy)}
            detail={accuracy === null ? "Answer a question to see this" : `${progress.stats.challengesCompleted} challenges completed`}
          />
        </div>
      </div>

      {completed === 0 && (
        <Card className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center">
          <div className="flex-1">
            <p className="text-lg font-extrabold text-ink">Your story starts with one lesson</p>
            <p className="mt-1 text-sm text-ink-soft">Complete “Welcome to the Chessboard” and your progress will start appearing here.</p>
          </div>
          <ButtonLink href="/lesson/c1-01-chessboard" iconRight={<ArrowRight className="size-4" />}>
            Start Lesson 1
          </ButtonLink>
        </Card>
      )}

      <section>
        <SectionHeading title="Progress by category" />
        <Card className="divide-y divide-line">
          {CATEGORIES.map((c) => {
            const cp = categoryProgress(c, progress);
            return (
              <Link key={c.id} href={`/learn/${c.id}`} className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-muted/60 sm:px-5">
                <span
                  className="grid size-9 shrink-0 place-items-center rounded-xl text-white"
                  style={{ background: cp.status === "coming-soon" ? "var(--line-strong)" : c.theme.accent }}
                >
                  <CategoryIcon name={c.icon} className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate text-sm font-extrabold text-ink">
                      {c.number}. {c.title}
                    </p>
                    <span className="shrink-0 text-xs font-bold text-ink-faint">
                      {cp.status === "coming-soon" ? "Coming soon" : `${cp.completed}/${cp.planned}`}
                    </span>
                  </div>
                  <ProgressBar value={cp.percent} size="sm" className="mt-2" label={`${c.title} progress`} />
                </div>
              </Link>
            );
          })}
        </Card>
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 [&>*]:min-w-0">
        <section>
          <SectionHeading title="Recent activity" />
          {progress.activity.length === 0 ? (
            <Card className="p-6 text-center">
              <Activity className="mx-auto size-6 text-ink-faint" />
              <p className="mt-2 font-bold text-ink">No activity yet</p>
              <p className="mt-1 text-sm text-ink-soft">Lessons, puzzles and achievements you complete will be listed here.</p>
            </Card>
          ) : (
            <Card className="divide-y divide-line">
              {progress.activity.slice(0, 10).map((e, i) => {
                const d = describeActivity(e);
                return (
                  <div key={`${e.at}-${i}`} className="flex items-center gap-3 px-4 py-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted">{d.icon}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-ink">{d.text}</p>
                      <p className="text-xs text-ink-faint">{timeFormat.format(new Date(e.at))}</p>
                    </div>
                    {e.xp > 0 && <span className="shrink-0 text-xs font-extrabold text-gold-strong">+{e.xp} XP</span>}
                  </div>
                );
              })}
            </Card>
          )}
        </section>
        <section>
          <SectionHeading
            title="Achievements"
            action={
              <Link href="/achievements" className="inline-flex items-center gap-1 text-sm font-bold text-brand">
                View all <ArrowRight className="size-4" />
              </Link>
            }
          />
          <AchievementGrid progress={progress} compact />
        </section>
      </div>
    </div>
  );
}
