import { useEffect } from 'react';
import type { Theme } from '../utils/storage';
import { useSave } from './useLocalStorage';

const systemTheme = (): Theme =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';

export function useTheme(): [Theme, (t: Theme) => void] {
  const [save, update] = useSave();
  const theme = save.theme ?? systemTheme();
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0F172A' : '#F6F8FB');
  }, [theme]);
  return [theme, (t) => update((s) => ({ ...s, theme: t }))];
}
