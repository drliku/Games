import { CircleHelp } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  onHome: () => void;
  onHowToPlay: () => void;
}

export function Header({ onHome, onHowToPlay }: HeaderProps) {
  return (
    <header style={{ top: 'env(safe-area-inset-top, 0px)' }} className="sticky z-30 border-bborder-line/70 bg-paper/85 backdrop-blur-md dark:border-line-dark/70 dark:bg-paper-dark/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <button
          type="button"
          onClick={onHome}
          className="rounded-md font-display text-xl font-bold tracking-wide sm:text-2xl"
          aria-label="Which Came First? — home"
        >
          WHICH CAME FIRST<span className="text-accent dark:text-accent-dark">?</span>
        </button>
        <nav className="flex items-center gap-1" aria-label="Main">
          <button type="button" onClick={onHowToPlay} className="btn-ghost h-10">
            <CircleHelp size={18} aria-hidden />
            <span className="hidden sm:inline">How to Play</span>
            <span className="sr-only sm:hidden">How to Play</span>
          </button>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
