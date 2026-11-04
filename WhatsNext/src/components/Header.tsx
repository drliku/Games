import { Brain, CalendarDays, Check } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

interface Props {
  onHome: () => void;
  onDaily: () => void;
  dailyActive: boolean;
  dailyDone: boolean;
}

export function Header({ onHome, onDaily, dailyActive, dailyDone }: Props) {
  return (
    <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-4 sm:px-6 sm:py-5">
      <button
        type="button"
        onClick={onHome}
        className="flex items-center gap-2.5 rounded-lg text-left"
        aria-label="What's Next? by The Brain Maze — home"
      >
        <span className="grid h-9 w-9 place-items-center rounded-md bg-accent text-ink" aria-hidden>
          <Brain size={22} strokeWidth={2.2} />
        </span>
        <span className="flex flex-col leading-none">
          <span className="font-display text-base font-extrabold uppercase tracking-tight sm:text-lg">
            What&rsquo;s Next<span className="text-accent-ink dark:text-accent-dark">?</span>
          </span>
          <span className="mt-0.5 font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-400">
            The Brain Maze
          </span>
        </span>
      </button>
      <nav className="flex items-center gap-2">
        <button
          type="button"
          onClick={onDaily}
          className={`btn-ghost h-9 ${dailyActive ? "!border-accent !text-accent-ink dark:!border-accent-dark/60 dark:!text-accent-dark" : ""}`}
          aria-pressed={dailyActive}
        >
          {dailyDone ? <Check size={16} className="text-emerald-500" /> : <CalendarDays size={16} />}
          <span>Daily</span>
        </button>
        <ThemeToggle />
      </nav>
    </header>
  );
}
