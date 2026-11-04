"use client";

import { useSyncExternalStore } from "react";
import { useSettingsStore } from "@/store/settings-store";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function useSystemReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

/** Whether animations should play, combining the user's setting with the OS preference. */
export function useAnimationsEnabled(): boolean {
  const pref = useSettingsStore((s) => s.animations);
  const reduced = useSystemReducedMotion();
  if (pref === "on") return true;
  if (pref === "off") return false;
  return !reduced;
}
