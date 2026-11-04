import { CONFIG } from '../config';

export interface AudioSettings {
  master: number;
  music: number;
  sfx: number;
  muted: boolean;
}

export interface Settings {
  audio: AudioSettings;
}

function defaults(): Settings {
  return {
    audio: {
      master: CONFIG.audio.masterVolume,
      music: CONFIG.audio.musicVolume,
      sfx: CONFIG.audio.sfxVolume,
      muted: false,
    },
  };
}

/** Settings persisted in localStorage. Falls back to defaults if storage is unavailable. */
export function loadSettings(): Settings {
  const d = defaults();
  try {
    const raw = localStorage.getItem(CONFIG.storageKey);
    if (!raw) return d;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return { audio: { ...d.audio, ...(parsed.audio ?? {}) } };
  } catch {
    return d;
  }
}

export function saveSettings(s: Settings): void {
  try {
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(s));
  } catch {
    /* storage blocked (private mode) – settings just won't persist */
  }
}
