import { AnimatePresence, motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function HowToPlay({ open, onClose }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Tab' && dialogRef.current) {
        // Trap focus inside the dialog.
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])');
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previouslyFocused?.focus?.();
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
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm dark:bg-black/60" onClick={onClose} aria-hidden />
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="how-title"
            aria-describedby="how-desc"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-line bg-card p-6 shadow-lift sm:rounded-3xl sm:p-8 dark:border-line-dark dark:bg-card-dark"
          >
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="btn-ghost absolute right-4 top-4 h-10 w-10 justify-center !px-0"
              aria-label="Close how to play"
            >
              <X size={20} aria-hidden />
            </button>
            <h2 id="how-title" className="font-display text-2xl font-semibold tracking-tight">
              HOW TO PLAY
            </h2>
            <p id="how-desc" className="mt-3 leading-relaxed text-ink-soft dark:text-ink-softdark">
              Two inventions appear on screen. Choose the one you think came first. After selecting, you'll discover when
              each invention appeared and learn something interesting about their history.
            </p>

            {/* Small visual example */}
            <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3" aria-label="Example round" role="img">
              <div className="rounded-2xl border-2 border-emerald-500 p-3 text-center">
                <div className="mx-auto mb-2 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-white">
                  <Check size={16} strokeWidth={3} aria-hidden />
                </div>
                <p className="font-display font-semibold">Telephone</p>
                <p className="font-display text-lg font-bold text-emerald-600 dark:text-emerald-400">1876</p>
              </div>
              <span className="font-display text-sm font-bold text-accent-deep dark:text-accent-dark">VS</span>
              <div className="rounded-2xl border border-line p-3 text-center dark:border-line-dark">
                <div className="mx-auto mb-2 h-7 w-7" />
                <p className="font-display font-semibold">Light Bulb</p>
                <p className="font-display text-lg font-bold">1879</p>
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-ink-soft dark:text-ink-softdark">
              Bell's telephone patent (1876) came three years before Edison's practical lamp (1879).
            </p>

            <ul className="mt-6 space-y-2 text-sm text-ink-soft dark:text-ink-softdark">
              <li>• No timers, no lives — play as long as you like.</li>
              <li>
                • Each date marks one clearly stated milestone (a patent, first demonstration, first practical version…).
              </li>
              <li>• “c.” means circa: the date is approximate, and we only compare dates that can't overlap.</li>
            </ul>

            <div className="mt-6 hidden flex-wrap gap-x-4 gap-y-2 text-xs text-ink-soft sm:flex dark:text-ink-softdark">
              <span><kbd className="kbd">←</kbd> <kbd className="kbd">1</kbd> left</span>
              <span><kbd className="kbd">→</kbd> <kbd className="kbd">2</kbd> right</span>
              <span><kbd className="kbd">Enter</kbd> next</span>
              <span><kbd className="kbd">Esc</kbd> close</span>
            </div>

            <button type="button" onClick={onClose} className="btn-primary mt-7 w-full">
              Got it
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
