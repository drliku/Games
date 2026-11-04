"use client";

import { Clock, Lock } from "lucide-react";
import { getLesson, getLearningPath, getSlot } from "@/data/lessons";
import { useProgressSummary } from "@/hooks/use-progress";
import { lessonState } from "@/lib/progression/progression";
import { ButtonLink } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { LessonPlayer } from "./LessonPlayer";

/**
 * Guards direct URL access: a lesson only opens when its content exists and
 * every prerequisite is complete.
 */
export function LessonGate({ lessonId }: { lessonId: string }) {
  const { progress, hydrated } = useProgressSummary();
  const slot = getSlot(lessonId);
  const lesson = getLesson(lessonId);

  if (!hydrated) {
    return (
      <div className="mx-auto grid max-w-[1200px] gap-6 px-4 pt-24 lg:grid-cols-[1fr_400px]">
        <Skeleton className="aspect-square w-full max-w-[560px]" />
        <Skeleton className="h-80" />
      </div>
    );
  }

  const state = lessonState(lessonId, progress);

  if (!slot || !lesson || state === "upcoming") {
    return (
      <Blocked
        icon={<Clock className="size-7" />}
        title={slot ? `“${slot.title}” is coming soon` : "Lesson not found"}
        text={
          slot
            ? "This lesson is part of the roadmap but hasn't been released yet. Keep going with the lessons that are available."
            : "We couldn't find that lesson. It may have moved."
        }
      />
    );
  }

  if (state === "locked") {
    const path = getLearningPath();
    const missing = path.slice(0, path.findIndex((l) => l.id === lessonId)).find((l) => !progress.lessons[l.id]);
    return (
      <Blocked
        icon={<Lock className="size-7" />}
        title="This lesson is locked"
        text={`Lessons unlock in order so each one builds on the last. Complete “${missing?.title ?? "the previous lesson"}” to open “${lesson.title}”.`}
        action={missing ? { href: `/lesson/${missing.id}`, label: `Go to ${missing.title}` } : undefined}
      />
    );
  }

  return <LessonPlayer key={lesson.id} lesson={lesson} lessonNumber={slot.order} />;
}

function Blocked({ icon, title, text, action }: { icon: React.ReactNode; title: string; text: string; action?: { href: string; label: string } }) {
  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <div className="w-full max-w-md rounded-3xl border border-line bg-surface p-8 text-center shadow-card">
        <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-muted text-ink-soft">{icon}</div>
        <h1 className="font-display text-2xl font-bold text-ink">{title}</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{text}</p>
        <div className="mt-6 grid gap-2.5">
          {action && (
            <ButtonLink href={action.href} size="lg" fullWidth>
              {action.label}
            </ButtonLink>
          )}
          <ButtonLink href="/learn" variant="secondary" size="lg" fullWidth>
            Back to Learning Map
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
