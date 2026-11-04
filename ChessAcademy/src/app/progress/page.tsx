import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Card";
import { ProgressDashboard } from "@/components/progress/ProgressDashboard";

export const metadata: Metadata = { title: "My Progress" };

export default function ProgressPage() {
  return (
    <div>
      <PageHeader eyebrow="My progress" title="How far you've come" description="Every number on this page is calculated from the lessons and puzzles you've completed on this device." />
      <ProgressDashboard />
    </div>
  );
}
