"use client";

import { create } from "zustand";

/** True once persisted progress and settings have been loaded from localStorage. */
export const useHydrationStore = create<{ hydrated: boolean; setHydrated: () => void }>()((set) => ({
  hydrated: false,
  setHydrated: () => set({ hydrated: true }),
}));
