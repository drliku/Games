import { Brain } from "lucide-react";

/** The Brain Maze mark: a navy brain on a coral square. */
export default function BrandMark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center justify-center bg-coral ${className}`} aria-hidden="true">
      <Brain className="size-[72%] text-navy" strokeWidth={2.4} />
    </span>
  );
}
