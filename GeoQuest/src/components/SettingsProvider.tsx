"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { readPref, writePref } from "@/lib/storage";
import { sounds } from "@/lib/sound";

type Theme = "dark" | "light";

interface Settings {
  theme: Theme;
  toggleTheme: () => void;
  soundOn: boolean;
  toggleSound: () => void;
  /** Plays a sound only if sound is enabled. */
  play: (name: "correct" | "wrong" | "finish") => void;
}

const SettingsContext = createContext<Settings | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");
  const [soundOn, setSoundOn] = useState(false); // off by default
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setTheme(readPref<Theme>("theme", "dark") === "light" ? "light" : "dark");
    setSoundOn(readPref<boolean>("sound", false) === true);
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) document.documentElement.dataset.theme = theme;
  }, [theme, ready]);

  const toggleTheme = useCallback(() => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    writePref("theme", next);
    setTheme(next);
  }, [theme]);

  const toggleSound = useCallback(() => {
    const next = !soundOn;
    writePref("sound", next);
    setSoundOn(next);
    if (next) {
      sounds.unlock();
      sounds.correct();
    }
  }, [soundOn]);

  const play = useCallback(
    (name: "correct" | "wrong" | "finish") => {
      if (soundOn) sounds[name]();
    },
    [soundOn],
  );

  const value = useMemo(() => ({ theme, toggleTheme, soundOn, toggleSound, play }), [theme, toggleTheme, soundOn, toggleSound, play]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): Settings {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}
