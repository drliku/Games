"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useProgressStore } from "@/store/progress-store";
import { useSettingsStore } from "@/store/settings-store";
import { useHydrationStore } from "@/store/hydration-store";

function subscribeDark(cb: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/** Loads saved data and keeps <html> theme/motion attributes in sync with settings. */
export function AppProviders({ children }: { children: React.ReactNode }) {
  const setHydrated = useHydrationStore((s) => s.setHydrated);
  const theme = useSettingsStore((s) => s.theme);
  const animations = useSettingsStore((s) => s.animations);
  const systemDark = useSyncExternalStore(
    subscribeDark,
    () => window.matchMedia("(prefers-color-scheme: dark)").matches,
    () => false,
  );

  useEffect(() => {
    Promise.all([useProgressStore.persist.rehydrate(), useSettingsStore.persist.rehydrate()]).finally(setHydrated);
  }, [setHydrated]);

  const hydrated = useHydrationStore((s) => s.hydrated);

  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    root.dataset.theme = theme === "dark" || (theme === "system" && systemDark) ? "dark" : "light";
    if (animations === "system") delete root.dataset.motion;
    else root.dataset.motion = animations;
  }, [hydrated, theme, animations, systemDark]);

  return <>{children}</>;
}
