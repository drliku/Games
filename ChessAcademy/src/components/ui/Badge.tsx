import { clsx } from "clsx";

type Tone = "neutral" | "brand" | "gold" | "purple" | "danger";

const TONES: Record<Tone, string> = {
  neutral: "bg-muted text-ink-soft",
  brand: "bg-brand-soft text-brand-strong",
  gold: "bg-gold-soft text-gold-strong",
  purple: "bg-purple-soft text-purple",
  danger: "bg-danger-soft text-danger",
};

export function Badge({ tone = "neutral", children, className, icon }: { tone?: Tone; children: React.ReactNode; className?: string; icon?: React.ReactNode }) {
  return (
    <span className={clsx("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold", TONES[tone], className)}>
      {icon}
      {children}
    </span>
  );
}

/** Ten small bars showing a category's difficulty level. */
export function DifficultyMeter({ level, color }: { level: number; color: string }) {
  return (
    <span className="inline-flex items-end gap-[2px]" aria-label={`Difficulty ${level} of 10`} role="img">
      {Array.from({ length: 10 }, (_, i) => (
        <span
          key={i}
          className="w-[3px] rounded-full"
          style={{ height: 5 + i * 0.9, background: i < level ? color : "var(--line-strong)" }}
        />
      ))}
    </span>
  );
}
