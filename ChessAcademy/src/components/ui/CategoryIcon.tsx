import { BookOpen, Brain, Compass, Crown, Flag, Grid3x3, Landmark, Medal, Swords, Trophy, type LucideIcon } from "lucide-react";
import type { CategoryIcon as IconName } from "@/types/curriculum";

const ICONS: Record<IconName, LucideIcon> = {
  board: Grid3x3,
  trophy: Trophy,
  swords: Swords,
  book: BookOpen,
  compass: Compass,
  flag: Flag,
  brain: Brain,
  landmark: Landmark,
  medal: Medal,
  crown: Crown,
};

export function CategoryIcon({ name, className, strokeWidth = 2 }: { name: IconName; className?: string; strokeWidth?: number }) {
  const Icon = ICONS[name];
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden />;
}
