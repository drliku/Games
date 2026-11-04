import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Card";
import { LearningMap } from "@/components/roadmap/LearningMap";
import { MapLegend } from "@/components/roadmap/MapLegend";

export const metadata: Metadata = { title: "Learn" };

export default function LearnPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Learning map"
        title="Your path to chess mastery"
        description="Ten categories, one lesson at a time. Finish a lesson to unlock the next one on the path."
      />
      <MapLegend />
      <LearningMap />
    </div>
  );
}
