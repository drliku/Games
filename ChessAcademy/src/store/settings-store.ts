"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { BoardOrientation } from "@/types/chess";
import { STORAGE_KEYS, safeJSONStorage } from "@/lib/storage/persist";

export type ThemePreference = "light" | "dark" | "system";
export type AnimationPreference = "system" | "on" | "off";

export interface Settings {
  theme: ThemePreference;
  boardOrientation: BoardOrientation;
  showCoordinates: boolean;
  animations: AnimationPreference;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: "system",
  boardOrientation: "white",
  showCoordinates: true,
  animations: "system",
};

function sanitizeSettings(raw: unknown): Settings {
  const s = (typeof raw === "object" && raw !== null ? raw : {}) as Partial<Record<keyof Settings, unknown>>;
  return {
    theme: s.theme === "light" || s.theme === "dark" || s.theme === "system" ? s.theme : DEFAULT_SETTINGS.theme,
    boardOrientation: s.boardOrientation === "black" ? "black" : "white",
    showCoordinates: typeof s.showCoordinates === "boolean" ? s.showCoordinates : DEFAULT_SETTINGS.showCoordinates,
    animations: s.animations === "on" || s.animations === "off" || s.animations === "system" ? s.animations : DEFAULT_SETTINGS.animations,
  };
}

interface SettingsStore extends Settings {
  update: (patch: Partial<Settings>) => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      update: (patch) => set(patch),
    }),
    {
      name: STORAGE_KEYS.settings,
      version: 1,
      storage: safeJSONStorage,
      skipHydration: true,
      partialize: ({ theme, boardOrientation, showCoordinates, animations }) => ({
        theme,
        boardOrientation,
        showCoordinates,
        animations,
      }),
      migrate: (persisted) => sanitizeSettings(persisted) as unknown as SettingsStore,
      merge: (persisted, current) => ({ ...current, ...sanitizeSettings(persisted) }),
    },
  ),
);
