import type { Scene } from '../types';
import { parseScene } from '../scene';
import { uid } from '../utils/math';

const SAVES_KEY = 'physics-playground.saves.v1';
const WORKSPACE_KEY = 'physics-playground.workspace.v1';

export interface SaveEntry {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  scene: Scene;
  thumb?: string;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function listSaves(): SaveEntry[] {
  const list = read<SaveEntry[]>(SAVES_KEY, []);
  return list
    .map((e) => ({ ...e, scene: parseScene(e.scene)! }))
    .filter((e) => e.scene)
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

function writeSaves(list: SaveEntry[]): boolean {
  if (write(SAVES_KEY, list)) return true;
  // Storage full: retry without thumbnails.
  return write(
    SAVES_KEY,
    list.map(({ thumb: _t, ...rest }) => rest),
  );
}

export function upsertSave(entry: { id?: string | null; name: string; scene: Scene; thumb?: string }): SaveEntry | null {
  const list = listSaves();
  const now = Date.now();
  const existing = entry.id ? list.find((e) => e.id === entry.id) : undefined;
  let saved: SaveEntry;
  if (existing) {
    saved = { ...existing, name: entry.name, scene: entry.scene, thumb: entry.thumb ?? existing.thumb, updatedAt: now };
    const next = list.map((e) => (e.id === existing.id ? saved : e));
    return writeSaves(next) ? saved : null;
  }
  saved = { id: uid('s'), name: entry.name, scene: entry.scene, thumb: entry.thumb, createdAt: now, updatedAt: now };
  return writeSaves([saved, ...list]) ? saved : null;
}

export function deleteSave(id: string) {
  writeSaves(listSaves().filter((e) => e.id !== id));
}

export function renameSave(id: string, name: string) {
  writeSaves(listSaves().map((e) => (e.id === id ? { ...e, name, updatedAt: Date.now() } : e)));
}

export function duplicateSave(id: string): SaveEntry | null {
  const src = listSaves().find((e) => e.id === id);
  if (!src) return null;
  return upsertSave({ name: `${src.name} (copy)`, scene: src.scene, thumb: src.thumb });
}

export interface Workspace {
  scene: Scene;
  name: string;
  saveId: string | null;
}

export function loadWorkspace(): Workspace | null {
  const w = read<Workspace | null>(WORKSPACE_KEY, null);
  if (!w) return null;
  const scene = parseScene(w.scene);
  return scene ? { scene, name: w.name || 'Untitled experiment', saveId: w.saveId ?? null } : null;
}

export function saveWorkspace(w: Workspace) {
  write(WORKSPACE_KEY, w);
}

export function exportJSON(name: string, scene: Scene) {
  const data = JSON.stringify({ app: 'physics-playground', name, scene }, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name.replace(/[^\w\- ]+/g, '').trim() || 'experiment'}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function importJSON(file: File): Promise<{ name: string; scene: Scene } | null> {
  try {
    const data = JSON.parse(await file.text());
    const scene = parseScene(data.scene ?? data);
    if (!scene) return null;
    const name = typeof data.name === 'string' ? data.name : file.name.replace(/\.json$/i, '');
    return { name, scene };
  } catch {
    return null;
  }
}
