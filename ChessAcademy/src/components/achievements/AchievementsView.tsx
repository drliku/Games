"use client";

import { ACHIEVEMENTS } from "@/data/achievements";
import { useProgressSummary } from "@/hooks/use-progress";
import { Card } from "@/components/ui/Card";
import { ProgressRing } from "@/components/ui/Progress";
import { Skeleton } from "@/components/ui/Skeleton";
import { AchievementGrid } from "./AchievementGrid";

export function AchievementsView() {
  const { progress, hydrated } = useProgressSummary();
  if (!hydrated) return <Skeleton className="h-96" />;
  const unlocked = ACHIEVEMENTS.filter((a) => progress.achievements[a.id]).length;

  return (
    <div className="space-y-6">
      <Card className="flex items-center gap-5 p-5">
        <ProgressRing value={(unlocked / ACHIEVEMENTS.length) * 100} size={64} stroke={6} color="var(--gold)" label={`${unlocked} of ${ACHIEVEMENTS.length} achievements`}>
          <span className="text-sm font-extrabold text-ink">
            {unlocked}/{ACHIEVEMENTS.length}
          </span>
        </ProgressRing>
        <div>
          <p className="text-lg font-extrabold text-ink">
            {unlocked === 0 ? "No achievements yet" : `${unlocked} unlocked`}
          </p>
          <p className="text-sm text-ink-soft">
            {unlocked === 0 ? "Finish your first lesson to earn “First Move”." : "Keep learning to unlock the rest."}
          </p>
        </div>
      </Card>
      <AchievementGrid progress={progress} />
    </div>
  );
}
