import { useCallback, useEffect, useState } from 'react';
import type { Mode } from './text';

export type Theme = 'dark' | 'light';
export type FontSize = 'small' | 'medium' | 'large' | 'xlarge';
export type CaretStyle = 'line' | 'block' | 'underline';
export type Duration = 15 | 30 | 60 | 120;

export interface Settings {
  theme: Theme;
  fontSize: FontSize;
  sound: boolean;
  caretStyle: CaretStyle;
  showWpm: boolean;
  showAccuracy: boolean;
  mode: Mode;
  duration: Duration;
}

export const DURATIONS: Duration[] = [15, 30, 60, 120];

export const DEFAULT_SETTINGS: Settings = {
  theme: 'dark',
  fontSize: 'medium',
  sound: false,
  caretStyle: 'line',
  showWpm: true,
  showAccuracy: true,
  mode: 'words',
  duration: 30,
};

const KEY = 'typing-sprint:settings';

/** With no saved choice, follow the host page or the OS light/dark preference. */
function initialTheme(): Theme {
  const attr = document.documentElement.dataset.theme;
  if (attr === 'light' || attr === 'dark') return attr;
  return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function load(): Settings {
  const defaults = { ...DEFAULT_SETTINGS, theme: initialTheme() };
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || '{}');
    const s = { ...defaults, ...parsed } as Settings;
    if (!DURATIONS.includes(s.duration)) s.duration = DEFAULT_SETTINGS.duration;
    if (s.mode !== 'words' && s.mode !== 'facts') s.mode = DEFAULT_SETTINGS.mode;
    return s;
  } catch {
    return defaults;
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(settings));
    } catch {
      /* storage unavailable */
    }
  }, [settings]);

  useEffect(() => {
    // Always set the attribute explicitly so the in-app choice beats the OS preference.
    document.documentElement.dataset.theme = settings.theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', settings.theme === 'light' ? '#fbf7f5' : '#131b30');
  }, [settings.theme]);

  const update = useCallback(<K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings((s) => (s[key] === value ? s : { ...s, [key]: value }));
  }, []);

  /** Restore default preferences, keeping the current mode and duration. */
  const reset = useCallback(() => {
    setSettings((s) => ({ ...DEFAULT_SETTINGS, mode: s.mode, duration: s.duration }));
  }, []);

  return { settings, update, reset };
}
