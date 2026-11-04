"use client";

import { ArrowRight, Map, Sparkles, Target, Trophy } from "lucide-react";
import type { CompletionResult } from "@/types/progress";
import { getAchievement } from "@/data/achievements";
import { getLesson } from "@/data/lessons";
import { Modal } from "@/components/ui/Modal";
import { ButtonLink } from "@/components/ui/Button";
import { AchievementIconView } from "@/components/achievements/AchievementIconView";

export function CompletionModal({ result, lessonTitle, onClose }: { result: CompletionResult; lessonTitle: string; onClose: () => void }) {
  const next = result.nextLessonId ? getLesson(result.nextLessonId) : null;
  const perfect = result.mistakes === 0;

  return (
    <Modal open onClose={onClose} label="Lesson complete" dismissible={false}>
      <div className="px-6 pb-6 pt-8 text-center sm:px-8">
        <div className="mx-auto mb-5 grid size-20 animate-pop-in place-items-center rounded-full bg-gold-soft">
          <div className="grid size-14 place-items-center rounded-full bg-gold text-[#3b2c0b] shadow-[0_4px_0_0_var(--gold-strong)]">
            <Trophy className="size-7" strokeWidth={2.4} />
          </div>
        </div>
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-brand">Lesson complete</p>
        <h2 className="mt-1.5 font-display text-[26px] font-bold leading-tight text-ink">Well done!</h2>
        <p className="mt-1 text-[15px] text-ink-soft">You finished “{lessonTitle}”.</p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="animate-slide-up rounded-2xl bg-gold-soft px-3 py-4 [animation-delay:120ms]">
            <Sparkles className="mx-auto mb-1 size-5 text-gold-strong" />
            <p className="text-2xl font-extrabold text-ink">+{result.xpAwarded} XP</p>
            <p className="text-xs font-semibold text-ink-soft">{result.firstTime ? `${result.totalXp} XP total` : "XP already earned"}</p>
          </div>
          <div className="animate-slide-up rounded-2xl bg-brand-soft px-3 py-4 [animation-delay:200ms]">
            <Target className="mx-auto mb-1 size-5 text-brand" />
            <p className="text-2xl font-extrabold text-ink">{perfect ? "Perfect" : result.mistakes}</p>
            <p className="text-xs font-semibold text-ink-soft">{perfect ? "No wrong attempts" : result.mistakes === 1 ? "wrong attempt" : "wrong attempts"}</p>
          </div>
        </div>

        {!result.firstTime && (
          <p className="mt-3 text-[13px] text-ink-faint">Replays are great practice. Completion XP is awarded the first time only.</p>
        )}

        {result.newAchievements.length > 0 && (
          <div className="mt-5 space-y-2 text-left">
            {result.newAchievements.map((id, i) => {
              const a = getAchievement(id);
              if (!a) return null;
              return (
                <div
                  key={id}
                  className="flex animate-pop-in items-center gap-3 rounded-2xl border border-purple/30 bg-purple-soft px-4 py-3"
                  style={{ animationDelay: `${320 + i * 120}ms` }}
                >
                  <AchievementIconView icon={a.icon} unlocked size="sm" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-purple">Achievement unlocked</p>
                    <p className="text-[15px] font-bold text-ink">{a.title}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {next && result.firstTime && (
          <p className="mt-5 text-sm font-semibold text-ink-soft">
            Unlocked: <span className="text-ink">{next.title}</span>
          </p>
        )}

        <div className="mt-6 grid gap-2.5">
          {next ? (
            <ButtonLink href={`/lesson/${next.id}`} size="lg" fullWidth iconRight={<ArrowRight className="size-[18px]" />} data-autofocus>
              Continue Learning
            </ButtonLink>
          ) : (
            <ButtonLink href="/learn" size="lg" fullWidth data-autofocus>
              Continue Learning
            </ButtonLink>
          )}
          <ButtonLink href="/learn" variant="secondary" size="lg" fullWidth icon={<Map className="size-[18px]" />}>
            Back to Learning Map
          </ButtonLink>
        </div>
        {!next && (
          <p className="mt-4 text-[13px] leading-relaxed text-ink-faint">
            You&apos;ve completed every lesson available right now. New lessons are on the way. Try the puzzles meanwhile!
          </p>
        )}
      </div>
    </Modal>
  );
}
