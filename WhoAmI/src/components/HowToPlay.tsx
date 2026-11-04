import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";

interface HowToPlayProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: ["1", "2", "3", "4"], label: "Choose an answer" },
  { keys: ["H"], label: "Reveal the next clue" },
  { keys: ["Enter"], label: "Continue to the next person" },
];

export function HowToPlay({ open, onClose }: HowToPlayProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "Tab" && dialogRef.current) {
        // Keep focus inside the dialog.
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>("button, [href], [tabindex]:not([tabindex='-1'])");
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} aria-hidden />
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="how-to-play-title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-line bg-surface p-6 shadow-card sm:rounded-3xl sm:p-8"
          >
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-ink"
              aria-label="Close how to play"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>

            <h2 id="how-to-play-title" className="font-display text-3xl font-semibold text-heading">
              How to Play
            </h2>
            <p className="mt-2 text-muted">Figure out which famous person from history is describing themselves.</p>

            <ol className="mt-6 space-y-4">
              {[
                ["Read the clue.", "Each mystery person starts with one challenging clue."],
                ["Need help? Reveal more.", "There are five clues, each easier than the last. Earlier clues stay visible."],
                ["Make your guess.", "Pick one of four answers. A wrong guess is simply crossed out — try again as often as you like."],
                ["Discover their story.", "Once you've got it, meet the person behind the clues. Stuck? Skip to see who it was."],
              ].map(([title, text], i) => (
                <li key={title} className="flex gap-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent-soft text-sm font-semibold text-accent-ink">
                    {i + 1}
                  </span>
                  <p className="pt-1 leading-relaxed">
                    <span className="font-semibold">{title}</span> <span className="text-muted">{text}</span>
                  </p>
                </li>
              ))}
            </ol>

            <div className="mt-7 rounded-2xl border border-line bg-surface-2/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-faint">Keyboard shortcuts</p>
              <ul className="mt-3 space-y-2">
                {SHORTCUTS.map(({ keys, label }) => (
                  <li key={label} className="flex items-center justify-between gap-4 text-sm">
                    <span className="text-muted">{label}</span>
                    <span className="flex gap-1">
                      {keys.map((k) => (
                        <kbd key={k} className="min-w-7 rounded-md border border-line bg-surface px-1.5 py-0.5 text-center text-xs font-semibold shadow-sm">
                          {k}
                        </kbd>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-6 text-center text-sm text-faint">No timers, no scores — just history. Enjoy!</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
