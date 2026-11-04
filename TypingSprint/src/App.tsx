import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { Header } from './components/Header';
import { ControlBar } from './components/ControlBar';
import { StatsBar } from './components/StatsBar';
import { TypingArea } from './components/TypingArea';
import { ResultsView } from './components/ResultsView';
import { SettingsPanel } from './components/SettingsPanel';
import { useSettings } from './lib/settings';
import { playKey } from './lib/sound';
import { useTypingEngine } from './hooks/useTypingEngine';

export default function App() {
  const { settings, update, reset } = useSettings();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const restartRef = useRef<HTMLButtonElement>(null);
  const newTestRef = useRef<HTMLButtonElement>(null);

  const engine = useTypingEngine({
    mode: settings.mode,
    duration: settings.duration,
    onKeystroke: settings.sound ? playKey : undefined,
  });
  const { status, newTest, retry } = engine;
  const finished = status === 'finished' && engine.results !== null;
  const running = status === 'running';

  const focusInput = useCallback(() => {
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  }, []);

  const startNew = useCallback(() => {
    newTest();
    focusInput();
  }, [newTest, focusInput]);

  const startRetry = useCallback(() => {
    retry();
    focusInput();
  }, [retry, focusInput]);

  // Changing mode or duration always begins a fresh session.
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    startNew();
  }, [settings.mode, settings.duration, startNew]);

  // When results appear, move focus off the (now removed) input.
  useEffect(() => {
    if (finished) (document.activeElement as HTMLElement | null)?.blur();
  }, [finished]);

  // Global keyboard handling: Tab + Enter restarts; any key refocuses the test.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (settingsOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setSettingsOpen(false);
          focusInput();
        }
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        (finished ? newTestRef.current : restartRef.current)?.focus();
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        startNew();
        return;
      }
      const active = document.activeElement as HTMLElement | null;
      if (active === inputRef.current || finished) return;
      if (active?.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;
      const printable = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
      if (printable || e.key === 'Backspace') {
        // Focusing during keydown routes this very keystroke into the input.
        inputRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [settingsOpen, finished, startNew, focusInput]);

  // Facts mode: show the subject of the fact being typed.
  const subject = useMemo(() => {
    if (settings.mode !== 'facts') return undefined;
    const pos = engine.typed.length;
    return engine.segments.find((s) => pos < s.end + 1)?.subject;
  }, [settings.mode, engine.segments, engine.typed.length]);

  const closeSettings = useCallback(() => {
    setSettingsOpen(false);
    if (!finished) focusInput();
  }, [finished, focusInput]);

  return (
    <div className="safe-gutter mx-auto flex min-h-[100dvh] w-full max-w-5xl flex-col py-5 sm:py-8">
      <Header
        theme={settings.theme}
        dimmed={running}
        onToggleTheme={() => update('theme', settings.theme === 'dark' ? 'light' : 'dark')}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="flex flex-1 flex-col py-8 sm:justify-center sm:py-12">
        {/* Views swap instantly and animate in on mount; waiting on exit animations
            proved unreliable and could leave the screen blank. */}
        {finished ? (
            <div key="results" className="w-full">
              <ResultsView ref={newTestRef} results={engine.results!} onRetry={startRetry} onNew={startNew} />
            </div>
          ) : (
            <motion.div
              key="test"
              className="flex w-full flex-col gap-6 sm:gap-8"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <ControlBar
                mode={settings.mode}
                duration={settings.duration}
                dimmed={running}
                onMode={(m) => update('mode', m)}
                onDuration={(d) => update('duration', d)}
              />

              <div className="flex flex-col gap-3">
                <StatsBar
                  status={status}
                  timeLeft={engine.timeLeft}
                  wpm={engine.liveWpm}
                  accuracy={engine.liveAccuracy}
                  showWpm={settings.showWpm}
                  showAccuracy={settings.showAccuracy}
                  subject={subject}
                />
                <TypingArea
                  text={engine.text}
                  typed={engine.typed}
                  status={status}
                  session={engine.session}
                  caretStyle={settings.caretStyle}
                  fontSize={settings.fontSize}
                  inputRef={inputRef}
                  onInsert={engine.insert}
                  onBackspace={engine.backspace}
                  onDeleteWord={engine.deleteWord}
                />
              </div>

              <div className="flex flex-col items-center gap-3">
                <button
                  ref={restartRef}
                  type="button"
                  onClick={startNew}
                  aria-label="Restart test"
                  title="Restart test"
                  className="group grid h-12 w-12 place-items-center rounded-xl text-sub transition-all duration-200 hover:bg-surface-2 hover:text-ink focus-visible:bg-accent-soft focus-visible:text-accent focus-visible:outline-none"
                >
                  <RotateCcw size={20} className="transition-transform duration-300 group-hover:-rotate-90" />
                </button>
                <p
                  className={`hidden items-center gap-1.5 text-xs text-muted transition-opacity duration-500 sm:flex ${
                    running ? 'opacity-0' : 'opacity-100'
                  }`}
                >
                  <kbd>tab</kbd> + <kbd>enter</kbd> restart
                  <span className="mx-2">·</span>
                  <kbd>esc</kbd> new test
                  <span className="mx-2">·</span>
                  {status === 'idle' ? 'start typing to begin' : 'keep going'}
                </p>
              </div>
            </motion.div>
          )}
      </main>

      <footer
        className={`flex items-center justify-center text-xs text-muted transition-opacity duration-500 ${running ? 'opacity-0' : 'opacity-100'}`}
      >
        Typing Sprint · {settings.mode === 'facts' ? 'learning one fact at a time' : 'random common words'}
      </footer>

      <SettingsPanel open={settingsOpen} settings={settings} update={update} onReset={reset} onClose={closeSettings} />
    </div>
  );
}
