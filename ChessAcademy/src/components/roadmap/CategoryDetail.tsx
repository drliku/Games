"use client";

import Link from "next/link";
import { ArrowRight, Clock, Lock } from "lucide-react";
import { CATEGORIES, getCategory } from "@/data/categories";
import { getCategorySlots } from "@/data/lessons";
import { categoryProgress } from "@/lib/progression/progression";
import { useProgressSummary } from "@/hooks/use-progress";
import { Card, SectionHeading } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { CategoryBanner } from "./CategoryBanner";
import { LessonPath } from "./LessonPath";

export function CategoryDetail({ categoryId }: { categoryId: string }) {
  const category = getCategory(categoryId)!;
  const { progress, hydrated } = useProgressSummary();
  const slots = getCategorySlots(category.id);
  const previous = CATEGORIES.find((c) => c.number === category.number - 1);
  const nextCat = CATEGORIES.find((c) => c.number === category.number + 1);

  if (!hydrated) return <Skeleton className="h-64" />;
  const cp = categoryProgress(category, progress);

  return (
    <div className="space-y-8">
      <CategoryBanner cp={cp} linkToDetail={false} large />

      {slots.length > 0 ? (
        <div className="overflow-x-clip pt-8">
          <LessonPath slots={slots} progress={progress} />
        </div>
      ) : (
        <>
          <Card className="flex gap-4 p-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-ink-soft">
              <Clock className="size-5" />
            </span>
            <div>
              <p className="font-extrabold text-ink">Lessons in development</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                This category is planned with {category.plannedLessons} interactive lessons. None are playable yet.
                {previous && <> It will open after you complete Category {previous.number}, {previous.title}.</>}
              </p>
            </div>
          </Card>
          <section>
            <SectionHeading title="Planned topics" subtitle="A preview of what this category will cover." />
            <ol className="grid gap-2.5 sm:grid-cols-2">
              {category.topics.map((t, i) => (
                <li key={t} className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-xs font-extrabold text-ink-faint">{i + 1}</span>
                  <span className="min-w-0 flex-1 text-[14.5px] font-semibold text-ink">{t}</span>
                  <Lock className="size-4 shrink-0 text-ink-faint" aria-label="Locked" />
                </li>
              ))}
            </ol>
          </section>
        </>
      )}

      {nextCat && (
        <Link href={`/learn/${nextCat.id}`} className="press flex items-center justify-between rounded-2xl border border-line bg-surface p-4 hover:border-line-strong">
          <span>
            <span className="block text-xs font-bold text-ink-faint">Next category</span>
            <span className="font-extrabold text-ink">
              {nextCat.number}. {nextCat.title}
            </span>
          </span>
          <ArrowRight className="size-5 text-ink-faint" />
        </Link>
      )}
    </div>
  );
}
