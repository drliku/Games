import { Anchor, Building2, Flag, Globe, Landmark, MapPin, Mountain, Shuffle, Sun, Waves, type LucideProps } from "lucide-react";
import type { TopicMeta } from "@/lib/topics";

const ICONS = {
  flag: Flag,
  building: Building2,
  mountain: Mountain,
  "map-pin": MapPin,
  waves: Waves,
  anchor: Anchor,
  landmark: Landmark,
  globe: Globe,
  sun: Sun,
  shuffle: Shuffle,
} as const;

export function TopicIcon({ icon, ...props }: { icon: TopicMeta["icon"] } & LucideProps) {
  const Icon = ICONS[icon];
  return <Icon {...props} />;
}
