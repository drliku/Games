import { Lock } from "lucide-react";
import type { Category } from "@/types/curriculum";

/** Locked preview of a category that has no playable lessons yet. */
export function TopicPreview({ category, limit }: { category: Category; limit?: number }) {
  const topics = limit ? category.topics.slice(0, limit) : category.topics;
  const rest = category.topics.length - topics.length;
  return (
    <ul className="flex flex-wrap gap-2">
      {topics.map((t) => (
        <li key={t} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[13px] font-semibold text-ink-soft">
          <Lock className="size-3 text-ink-faint" />
          {t}
        </li>
      ))}
      {rest > 0 && <li className="px-2 py-1.5 text-[13px] font-semibold text-ink-faint">+{rest} more</li>}
    </ul>
  );
}
