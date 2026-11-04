import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Card";
import { AchievementsView } from "@/components/achievements/AchievementsView";

export const metadata: Metadata = { title: "Achievements" };

export default function AchievementsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Achievements"
        title="Your trophy cabinet"
        description="Achievements unlock automatically when you reach real milestones in your lessons and puzzles."
      />
      <AchievementsView />
    </div>
  );
}
