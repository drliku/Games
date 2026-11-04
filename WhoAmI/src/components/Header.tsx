import { CircleHelp, Moon, Sun } from "lucide-react";

interface HeaderProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onOpenHelp: () => void;
  onLogoClick: () => void;
}

const BASE = import.meta.env.BASE_URL;
export const BRAND_LOGO = `${BASE}brand/logo.png`;
export const BRAND_MARK = `${BASE}brand/mark.png`;

/** The game's wordmark, set in the same squared display face as The Brain Maze logo. */
export function Logo() {
  return (
    <span className="whitespace-nowrap font-display text-xl font-bold uppercase tracking-wide text-heading">
      Who am I<span className="text-accent">?</span>
    </span>
  );
}

const iconButton =
  "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line bg-surface px-3 text-sm font-medium text-ink shadow-sm transition hover:-translate-y-px hover:border-accent/60 hover:text-accent-ink active:translate-y-0";

export function Header({ theme, onToggleTheme, onOpenHelp, onLogoClick }: HeaderProps) {
  return (
    <header className="sticky top-[env(safe-area-inset-top,0px)] z-30 border-b border-line/70 bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={onLogoClick}
          className="flex min-w-0 items-center gap-3 rounded-xl transition hover:opacity-80"
          aria-label="WHO AM I? by The Brain Maze — back to home"
        >
          <img src={BRAND_LOGO} alt="" className="hidden h-8 w-auto md:block" />
          <img src={BRAND_MARK} alt="" className="h-9 w-auto md:hidden" />
          <span aria-hidden className="h-7 w-px bg-line" />
          <Logo />
        </button>

        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={onOpenHelp} className={iconButton} aria-haspopup="dialog">
            <CircleHelp className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">How to Play</span>
            <span className="sr-only sm:hidden">How to Play</span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className={`${iconButton} w-10 px-0`}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
          </button>
        </div>
      </div>
    </header>
  );
}
