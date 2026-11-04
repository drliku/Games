"use client";

import Link from "next/link";
import { ArrowRight, BookOpenCheck, Flame, Puzzle, Sparkles, Swords, Trophy } from "lucide-react";
import { useProgressSummary } from "@/hooks/use-progress";
import { getCategorySlots } from "@/data/lessons";
import { PUZZLES } from "@/data/puzzles";
import { categoryProgress, lessonState } from "@/lib/progression/progression";
import { Card, SectionHeading } from "@/components/ui/Card";
import { ProgressBar, formatPercent } from "@/components/ui/Progress";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatCard } from "@/components/progress/StatCard";
import { ContinueCard } from "./ContinueCard";
import { CurriculumGrid } from "./CurriculumGrid";
import { PathStrip } from "./PathStrip";

export function Dashboard() {
  const s = useProgressSummary();
  const completed = Object.keys(s.progress.lessons).length;
  const unsolvedPuzzle = PUZZLES.find((p) => !s.progress.puzzles[p.id]);

  return (
    <div className="space-y-10">
      <section>
        <h1 className="font-display text-[34px] font-bold leading-[1.1] tracking-tight text-ink sm:text-[42px]">Your chess journey starts here.</h1>
        <p className="mt-2 text-lg font-medium text-ink-soft">Learn one move at a time.</p>
      </section>

      {!s.hydrated ? (
        <Skeleton className="h-72" />
      ) : (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
          <ContinueCard nextLessonId={s.nextLessonId} completedCount={completed} />
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
            <Card className="p-5">
              <p className="text-[13px] font-bold text-ink-soft">Your level</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-[30px] font-extrabold leading-none text-ink">Level {s.level.level}</span>
              </div>
              <ProgressBar value={s.level.percent} tone="purple" className="mt-4" label="Progress to next level" />
              <p className="mt-2 text-xs font-semibold text-ink-faint">
                {s.level.xpIntoLevel} / {s.level.xpForNext} XP to Level {s.level.level + 1}
              </p>
            </Card>
            <Recommended
              completed={completed}
              puzzle={unsolvedPuzzle ? { id: unsolvedPuzzle.id, title: unsolvedPuzzle.title } : null}
              allLessonsDone={!s.nextLessonId}
            />
          </div>
        </div>
      )}

      <section>
        <SectionHeading title="Your progress" subtitle="Everything here comes from the lessons and puzzles you've finished on this device." />
        {s.hydrated ? (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard icon={<Sparkles className="size-4" />} tone="gold" label="Total XP" value={s.xp} detail="10 XP per new lesson" />
            <StatCard icon={<BookOpenCheck className="size-4" />} label="Lessons done" value={completed} detail={`${s.overall.playable} available now`} />
            <StatCard icon={<Flame className="size-4" />} tone="orange" label="Day streak" value={s.streak} detail={s.streak ? "Keep it going!" : "Finish a lesson to start one"} />
            <StatCard icon={<Trophy className="size-4" />} tone="purple" label="Curriculum" value={formatPercent(s.overall.percent)} detail={`${s.overall.completed} of ${s.overall.planned} planned lessons`} />
          </div>
        ) : (
          <Skeleton className="h-28" />
        )}
      </section>

      <section>
        <SectionHeading
          title="Current learning path"
          subtitle={s.hydrated ? `Category ${s.category.number} · ${s.category.title}` : undefined}
          action={
            <Link href="/learn" className="inline-flex items-center gap-1 text-sm font-bold text-brand hover:text-brand-strong">
              Open map <ArrowRight className="size-4" />
            </Link>
          }
        />
        {s.hydrated ? (
          <Card className="p-5 sm:p-6">
            {(() => {
              const cp = categoryProgress(s.category, s.progress);
              const slots = getCategorySlots(s.category.id);
              return (
                <>
                  <div className="flex items-center gap-3">
                    <ProgressBar value={cp.percent} label="Category progress" />
                    <span className="shrink-0 text-sm font-bold text-ink-soft">
                      {cp.completed}/{cp.planned}
                    </span>
                  </div>
                  <PathStrip slots={slots} states={slots.map((sl) => lessonState(sl.id, s.progress))} />
                </>
              );
            })()}
          </Card>
        ) : (
          <Skeleton className="h-40" />
        )}
      </section>

      <section>
        <SectionHeading title="The full curriculum" subtitle="10 categories, from your first move to the Master Challenge." />
        <CurriculumGrid progress={s.progress} />
      </section>
    </div>
  );
}

function Recommended({ completed, puzzle, allLessonsDone }: { completed: number; puzzle: { id: string; title: string } | null; allLessonsDone: boolean }) {
  // Recommend puzzles once the learner knows how pieces move; otherwise the sandbox board.
  const showPuzzle = puzzle && (completed >= 4 || allLessonsDone);
  return (
    <Link href={showPuzzle ? "/puzzles" : "/practice"} className="press group block rounded-2xl border border-line bg-surface p-5 shadow-card hover:border-line-strong">
      <p className="text-[13px] font-bold text-ink-soft">Recommended</p>
      <div className="mt-3 flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-soft text-gold-strong">
          {showPuzzle ? <Puzzle className="size-5" /> : <Swords className="size-5" />}
        </span>
        <div className="min-w-0">
          <p className="font-extrabold text-ink">{showPuzzle ? `Puzzle: ${puzzle!.title}` : "Free Practice Board"}</p>
          <p className="text-[13px] text-ink-soft">
            {showPuzzle ? "Put your piece knowledge to the test." : "Move the pieces freely and see every legal move."}
          </p>
        </div>
        <ArrowRight className="ml-auto size-4 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
}
