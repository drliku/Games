import { clsx } from "clsx";
import { Compass, Flame, Footprints, Lock, Puzzle, Rocket, Target } from "lucide-react";
import type { AchievementIcon } from "@/data/achievements";

const ICONS = { footprints: Footprints, rocket: Rocket, compass: Compass, puzzle: Puzzle, target: Target, flame: Flame };

export function AchievementIconView({ icon, unlocked, size = "md" }: { icon: AchievementIcon; unlocked: boolean; size?: "sm" | "md" | "lg" }) {
  const Icon = unlocked ? ICONS[icon] : Lock;
  return (
    <span
      className={clsx(
        "grid shrink-0 place-items-center rounded-2xl",
        { sm: "size-10", md: "size-14", lg: "size-16" }[size],
        unlocked ? "bg-gold text-[#3b2c0b] shadow-[0_3px_0_0_var(--gold-strong)]" : "bg-muted text-ink-faint",
      )}
    >
      <Icon className={{ sm: "size-5", md: "size-6", lg: "size-7" }[size]} strokeWidth={2.3} />
    </span>
  );
}
