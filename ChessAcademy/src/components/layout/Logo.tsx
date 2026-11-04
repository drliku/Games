import Link from "next/link";
import { clsx } from "clsx";
import { ChessKnight } from "lucide-react";

/**
 * Mark in the style of The Brain Maze logo: a sharp coral square holding a
 * navy line illustration (a knight here, where the original has a brain).
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={clsx("grid shrink-0 place-items-center bg-brand text-navy", className)}>
      <ChessKnight className="size-[68%]" strokeWidth={2.4} aria-hidden />
    </span>
  );
}

/**
 * Wordmark echoing the logo's layout: two stacked lines in the Brain face,
 * the second led by a horizontal bar, with the square mark on the right.
 */
export function Logo({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <Link href="/" className="block" aria-label="Chess Academy home">
        <LogoMark className="size-10" />
      </Link>
    );
  }
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Chess Academy home">
      <span className="font-display flex flex-col uppercase leading-[0.9] text-brand">
        <span className="text-[25px] tracking-[0.04em]">Chess</span>
        <span className="flex items-center gap-1.5 text-[25px] tracking-[0.04em]">
          <span className="h-[3px] w-5 bg-brand" aria-hidden />
          Academy
        </span>
      </span>
      <LogoMark className="size-[46px]" />
    </Link>
  );
}
