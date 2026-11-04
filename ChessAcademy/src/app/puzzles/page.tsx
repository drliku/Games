import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Card";
import { PuzzleBrowser } from "@/components/puzzles/PuzzleBrowser";
import { PUZZLES } from "@/data/puzzles";

export const metadata: Metadata = { title: "Puzzles" };

export default function PuzzlesPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Puzzles"
        title="Chess puzzles"
        description={`${PUZZLES.length} puzzles from beginner mates to famous master combinations. Every solution is proven by computer search against every defence, and only the winning moves count.`}
      />
      <PuzzleBrowser />
    </div>
  );
}
