import type { Metadata } from "next";
import { Bot, MousePointerClick, ShieldCheck } from "lucide-react";
import { PageHeader, Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { FreePracticeBoard } from "@/components/chess/FreePracticeBoard";

export const metadata: Metadata = { title: "Practice" };

export default function PracticePage() {
  return (
    <div>
      <PageHeader
        eyebrow="Practice"
        title="Free Practice Board"
        description="Move the pieces for both White and Black, one turn each. Every move is checked against the real rules of chess, so you can explore safely."
      />
      <FreePracticeBoard />

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <MousePointerClick className="mb-3 size-5 text-brand" />
          <p className="font-extrabold text-ink">How to move</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">
            Click a piece to see its legal moves as dots, then click a square. You can also drag pieces. Rings mark squares where you can capture.
          </p>
        </Card>
        <Card className="p-5">
          <ShieldCheck className="mb-3 size-5 text-brand" />
          <p className="font-extrabold text-ink">Real rules</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">
            Check, checkmate, stalemate, castling, en passant and promotion all work exactly as in a real game.
          </p>
        </Card>
        <Card className="p-5">
          <div className="mb-3 flex items-center gap-2">
            <Bot className="size-5 text-purple" />
            <Badge tone="purple">Coming later</Badge>
          </div>
          <p className="font-extrabold text-ink">Beginner chess bots</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">
            Friendly computer opponents are planned for a future update. For now, this board doesn&apos;t play against you.
          </p>
        </Card>
      </div>
    </div>
  );
}
