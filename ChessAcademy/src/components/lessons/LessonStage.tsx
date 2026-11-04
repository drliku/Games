import { clsx } from "clsx";
import { BookOpen, Eye, Hand, HelpCircle, PartyPopper, Target } from "lucide-react";
import type { ExampleCallout, LessonStepType } from "@/types/lesson";

/**
 * Two-column lesson workspace: the board stays visible on the left (top on
 * mobile) and the explanation panel sits on the right (below on mobile).
 */
export function LessonStage({ board, panel, footer }: { board: React.ReactNode; panel: React.ReactNode; footer: React.ReactNode }) {
  return (
    <div className="mx-auto grid w-full max-w-[1200px] gap-5 px-4 pb-[calc(env(safe-area-inset-bottom)+96px)] pt-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8 lg:pb-8 lg:pt-6">
      <div className="flex justify-center lg:items-start">
        <div className="w-full max-w-[560px] lg:w-[min(100%,calc(100dvh-150px))] lg:max-w-none">{board}</div>
      </div>
      <div className="flex min-w-0 flex-col lg:max-h-[calc(100dvh-130px)]">
        <div className="flex-1 rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-6 lg:overflow-y-auto">{panel}</div>
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 px-4 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-3 backdrop-blur lg:static lg:mt-4 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
          <div className="mx-auto max-w-[560px] lg:max-w-none">{footer}</div>
        </div>
      </div>
    </div>
  );
}

const KIND: Record<LessonStepType, { label: string; icon: typeof BookOpen; className: string }> = {
  info: { label: "Learn", icon: BookOpen, className: "bg-brand-soft text-brand-strong" },
  demo: { label: "Watch", icon: Eye, className: "bg-gold-soft text-gold-strong" },
  "select-square": { label: "Your turn", icon: Target, className: "bg-purple-soft text-purple" },
  "identify-piece": { label: "Your turn", icon: Target, className: "bg-purple-soft text-purple" },
  move: { label: "Your move", icon: Hand, className: "bg-purple-soft text-purple" },
  quiz: { label: "Question", icon: HelpCircle, className: "bg-purple-soft text-purple" },
  complete: { label: "Lesson recap", icon: PartyPopper, className: "bg-gold-soft text-gold-strong" },
};

export function PanelHeader({ type, title }: { type: LessonStepType; title: string }) {
  const k = KIND[type];
  const Icon = k.icon;
  return (
    <div className="mb-4">
      <span className={clsx("mb-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider", k.className)}>
        <Icon className="size-3.5" strokeWidth={2.5} />
        {k.label}
      </span>
      <h2 className="font-display text-2xl font-bold leading-tight tracking-tight text-ink">{title}</h2>
    </div>
  );
}

export function PanelBody({ body, examples }: { body: string[]; examples?: ExampleCallout[] }) {
  return (
    <div className="space-y-3">
      {body.map((p, i) => (
        <p key={i} className="text-[15.5px] leading-relaxed text-ink-soft">
          {p}
        </p>
      ))}
      {examples?.map((e) => (
        <div key={e.label} className="rounded-2xl bg-muted px-4 py-3">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-ink-faint">{e.label}</p>
          <p className="mt-0.5 text-[15px] font-semibold text-ink">{e.text}</p>
        </div>
      ))}
    </div>
  );
}

export function TaskPrompt({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-5 flex items-start gap-3 rounded-2xl border-2 border-purple/30 bg-purple-soft/60 px-4 py-3.5">
      <Target className="mt-0.5 size-5 shrink-0 text-purple" strokeWidth={2.4} />
      <p className="text-[15.5px] font-bold leading-snug text-ink">{children}</p>
    </div>
  );
}
