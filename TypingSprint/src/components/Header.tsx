import { Moon, Settings2, Sun } from 'lucide-react';
import type { Theme } from '../lib/settings';
import { IconButton } from './ui';

interface Props {
  theme: Theme;
  dimmed: boolean;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

export function Logo() {
  return (
    <img
      src="/brain-mark.png"
      alt=""
      width={46}
      height={46}
      className="h-11 w-11 shrink-0 rounded-lg shadow-lg shadow-coral/20 transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105 sm:h-12 sm:w-12"
    />
  );
}

export function Header({ theme, dimmed, onToggleTheme, onOpenSettings }: Props) {
  return (
    <header
      className={`flex items-center justify-between gap-4 transition-opacity duration-500 hover:opacity-100 ${
        dimmed ? 'opacity-25' : 'opacity-100'
      }`}
    >
      <a href="/" className="group flex items-center gap-3" onClick={(e) => e.preventDefault()} aria-label="Typing Sprint">
        <Logo />
        <div className="leading-tight">
          <h1 className="font-brand text-[1.7rem] leading-none text-ink sm:text-[2.1rem]">
            Typing <span className="text-accent">Sprint</span>
          </h1>
          <p className="mt-1 flex items-center gap-2 text-xs text-sub sm:text-sm">
            <span className="h-0.5 w-5 rounded-full bg-accent" aria-hidden />
            Type faster. Learn something new.
          </p>
        </div>
      </a>
      <nav className="flex items-center gap-1">
        <IconButton label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} onClick={onToggleTheme}>
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </IconButton>
        <IconButton label="Settings" onClick={onOpenSettings}>
          <Settings2 size={20} />
        </IconButton>
      </nav>
    </header>
  );
}
