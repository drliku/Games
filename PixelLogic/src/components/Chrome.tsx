import { ArrowLeft, Moon, Sun } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTheme } from '../hooks/useTheme';

export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 4 4" aria-hidden>
      <rect x="0" y="0" width="1.8" height="1.8" rx="0.35" fill="#3b82f6" />
      <rect x="2.2" y="0" width="1.8" height="1.8" rx="0.35" fill="#6366f1" />
      <rect x="2.2" y="2.2" width="1.8" height="1.8" rx="0.35" fill="#8b5cf6" />
      <path d="M0.35 2.55l1.1 1.1M1.45 2.55l-1.1 1.1" stroke="currentColor" strokeWidth="0.28" strokeLinecap="round" className="text-faint" />
    </svg>
  );
}

export function ThemeToggle() {
  const [theme, setTheme] = useTheme();
  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="flex h-10 w-10 items-center justify-center rounded-xl text-faint transition-colors hover:bg-panel-2 hover:text-ink"
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
      title="Toggle theme"
    >
      {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}

export function TopBar({ onBack, backLabel = 'Back', center, right }: { onBack?: () => void; backLabel?: string; center?: ReactNode; right?: ReactNode }) {
  return (
    <header className="mx-auto grid w-full max-w-5xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 pt-3 sm:px-6 sm:pt-5">
      <div>
        {onBack && (
          <button
            onClick={onBack}
            className="-ml-2 flex h-10 items-center gap-1.5 rounded-xl px-2 text-sm font-medium text-muted transition-colors hover:bg-panel-2 hover:text-ink"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="hidden sm:inline">{backLabel}</span>
          </button>
        )}
      </div>
      <div className="text-center">{center}</div>
      <div className="flex justify-end">{right ?? <ThemeToggle />}</div>
    </header>
  );
}
