import { useEffect, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Sun, X } from 'lucide-react';
import type { CaretStyle, FontSize, Settings } from '../lib/settings';
import { IconButton, Segmented, Toggle } from './ui';

interface Props {
  open: boolean;
  settings: Settings;
  update: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  onReset: () => void;
  onClose: () => void;
}

function Row({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <div className="text-sm font-medium text-ink">{title}</div>
        {description && <div className="mt-0.5 text-xs text-sub">{description}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function CaretIcon({ style }: { style: CaretStyle }) {
  return (
    <span className="relative inline-flex h-4 w-3 items-center justify-center font-mono text-xs">
      {style === 'line' && <span className="absolute left-0 h-3.5 w-0.5 rounded bg-current" />}
      {style === 'block' && <span className="absolute inset-y-0.5 inset-x-0 rounded-sm bg-current opacity-40" />}
      {style === 'underline' && <span className="absolute bottom-0 h-0.5 w-full rounded bg-current" />}
      a
    </span>
  );
}

const FONT_OPTIONS: { value: FontSize; label: string }[] = [
  { value: 'small', label: 'S' },
  { value: 'medium', label: 'M' },
  { value: 'large', label: 'L' },
  { value: 'xlarge', label: 'XL' },
];

export function SettingsPanel({ open, settings, update, onReset, onClose }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) panelRef.current?.focus();
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Settings">
          <motion.div
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            data-settings-panel
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col overflow-y-auto bg-bg px-6 py-5 shadow-2xl outline-none ring-1 ring-line"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 40 }}
          >
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-brand text-2xl text-ink">Settings</h2>
              <IconButton label="Close settings" onClick={onClose}>
                <X size={20} />
              </IconButton>
            </div>

            <div className="divide-y divide-[var(--border)]">
              <Row title="Theme">
                <Segmented
                  layoutId="set-theme"
                  size="sm"
                  value={settings.theme}
                  onChange={(v) => update('theme', v)}
                  options={[
                    { value: 'dark', label: <><Moon size={14} /> Dark</> },
                    { value: 'light', label: <><Sun size={14} /> Light</> },
                  ]}
                />
              </Row>
              <Row title="Font size" description="Size of the typing text">
                <Segmented layoutId="set-font" size="sm" value={settings.fontSize} onChange={(v) => update('fontSize', v)} options={FONT_OPTIONS} />
              </Row>
              <Row title="Caret style">
                <Segmented
                  layoutId="set-caret"
                  size="sm"
                  value={settings.caretStyle}
                  onChange={(v) => update('caretStyle', v)}
                  options={(['line', 'block', 'underline'] as CaretStyle[]).map((c) => ({
                    value: c,
                    title: c,
                    label: <CaretIcon style={c} />,
                  }))}
                />
              </Row>
              <Row title="Sound" description="Soft click on every keystroke">
                <Toggle label="Sound" checked={settings.sound} onChange={(v) => update('sound', v)} />
              </Row>
              <Row title="Live WPM" description="Show speed while typing">
                <Toggle label="Live WPM" checked={settings.showWpm} onChange={(v) => update('showWpm', v)} />
              </Row>
              <Row title="Live accuracy" description="Show accuracy while typing">
                <Toggle label="Live accuracy" checked={settings.showAccuracy} onChange={(v) => update('showAccuracy', v)} />
              </Row>
            </div>

            <div className="mt-auto flex items-center justify-between pt-8 text-xs text-sub">
              <span>Settings are saved on this device.</span>
              <button type="button" onClick={onReset} className="rounded-lg px-2 py-1 transition-colors hover:bg-surface-2 hover:text-ink">
                Reset to defaults
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
