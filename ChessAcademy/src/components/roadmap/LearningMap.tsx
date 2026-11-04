"use client";

import { useEffect, useRef } from "react";
import { CATEGORIES } from "@/data/categories";
import { getCategorySlots } from "@/data/lessons";
import { categoryProgress } from "@/lib/progression/progression";
import { useProgressSummary } from "@/hooks/use-progress";
import { Skeleton } from "@/components/ui/Skeleton";
import { CategoryBanner } from "./CategoryBanner";
import { LessonPath } from "./LessonPath";
import { TopicPreview } from "./TopicPreview";

/** The full journey: every category as a banner, with its lesson path below. */
export function LearningMap({ categoryIds }: { categoryIds?: string[] }) {
  const { progress, hydrated } = useProgressSummary();
  const ref = useRef<HTMLDivElement>(null);
  const scrolled = useRef(false);

  useEffect(() => {
    if (!hydrated || scrolled.current) return;
    scrolled.current = true;
    const node = ref.current?.querySelector<HTMLElement>("[data-current='true']");
    if (node && node.getBoundingClientRect().top > window.innerHeight * 0.75) {
      node.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [hydrated]);

  const categories = categoryIds ? CATEGORIES.filter((c) => categoryIds.includes(c.id)) : CATEGORIES;

  if (!hydrated) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-44" />
        <div className="mx-auto flex w-[340px] max-w-full flex-col items-center gap-16 py-6">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="size-[68px] rounded-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className="space-y-10">
      {categories.map((category) => {
        const slots = getCategorySlots(category.id);
        const cp = categoryProgress(category, progress);
        return (
          <div key={category.id} className="space-y-8">
            <CategoryBanner cp={cp} />
            {slots.length > 0 ? (
              <div className="overflow-x-clip pt-8">
                <LessonPath slots={slots} progress={progress} />
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-line-strong px-5 py-6">
                <p className="mb-3 text-sm font-bold text-ink-soft">What you&apos;ll learn</p>
                <TopicPreview category={category} limit={6} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
