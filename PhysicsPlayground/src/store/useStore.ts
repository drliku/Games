import { create } from 'zustand';
import type { Camera, JointDef, ObjDef, Scene, Selection, Tool, ViewOptions } from '../types';
import type { Prefab } from '../physics/catalog';
import { blankScene, cloneObjects } from '../scene';

const HISTORY_LIMIT = 120;

export type Mode = 'build' | 'play';

export interface Toast {
  id: number;
  text: string;
}

export interface ConfirmDialog {
  message: string;
  confirmLabel: string;
  danger?: boolean;
  resolve: (ok: boolean) => void;
}

export interface ExportDialog {
  name: string;
  json: string;
}

interface Clipboard {
  objects: ObjDef[];
  joints: JointDef[];
}

export interface State {
  scene: Scene;
  past: Scene[];
  future: Scene[];
  gestureBase: Scene | null;

  selection: Selection;
  tool: Tool;
  drawStatic: boolean;
  drawThickness: number;
  toolHint: string | null;

  mode: Mode;
  running: boolean;
  speed: number;

  snap: boolean;
  view: ViewOptions;
  camera: Camera;

  name: string;
  saveId: string | null;
  dirty: boolean;

  toast: Toast | null;
  libraryOpen: boolean;
  propsOpen: boolean;
  savesOpen: boolean;
  clipboard: Clipboard | null;
  confirmDialog: ConfirmDialog | null;
  exportDialog: ExportDialog | null;

  // history
  commit: (next: Scene | ((s: Scene) => Scene)) => void;
  setTransient: (next: Scene | ((s: Scene) => Scene)) => void;
  beginGesture: () => void;
  endGesture: () => void;
  undo: () => void;
  redo: () => void;

  // editing
  updateObjects: (ids: string[], patch: Partial<ObjDef> | ((o: ObjDef) => Partial<ObjDef>), transient?: boolean) => void;
  updateJoint: (id: string, patch: Partial<JointDef>, transient?: boolean) => void;
  addPrefab: (p: Prefab, select?: boolean) => void;
  addJoint: (j: JointDef) => void;
  removeItems: (objIds: string[], jointIds: string[]) => void;
  deleteSelection: () => void;
  duplicateSelection: () => void;
  copySelection: () => void;
  paste: () => void;
  select: (sel: Partial<Selection>) => void;
  clearSelection: () => void;
  setTool: (t: Tool) => void;
  setToolHint: (h: string | null) => void;

  // simulation
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  reset: () => void;
  clearCanvas: () => void;
  setSpeed: (s: number) => void;
  setGravity: (g: number, angle?: number) => void;

  // view
  setView: (patch: Partial<ViewOptions>) => void;
  setCamera: (c: Partial<Camera>) => void;
  setSnap: (v: boolean) => void;

  // files
  loadScene: (scene: Scene, name: string, saveId: string | null) => void;
  setName: (n: string) => void;
  markSaved: (id: string, name: string) => void;

  // ui
  showToast: (text: string) => void;
  setUi: (patch: Partial<Pick<State, 'libraryOpen' | 'propsOpen' | 'savesOpen'>>) => void;
  setDrawOptions: (patch: Partial<Pick<State, 'drawStatic' | 'drawThickness'>>) => void;
}

const resolve = (next: Scene | ((s: Scene) => Scene), s: Scene) => (typeof next === 'function' ? next(s) : next);

function pruneSelection(sel: Selection, scene: Scene): Selection {
  const o = new Set(scene.objects.map((x) => x.id));
  const j = new Set(scene.joints.map((x) => x.id));
  return { objects: sel.objects.filter((id) => o.has(id)), joints: sel.joints.filter((id) => j.has(id)) };
}

let toastId = 0;

export const useStore = create<State>()((set, get) => ({
  scene: blankScene(),
  past: [],
  future: [],
  gestureBase: null,

  selection: { objects: [], joints: [] },
  tool: { type: 'select' },
  drawStatic: true,
  drawThickness: 10,
  toolHint: null,

  mode: 'build',
  running: false,
  speed: 1,

  snap: false,
  view: { velocity: false, forces: false, trails: false, centerOfMass: false, speed: false, gravity: false, grid: true },
  camera: { x: 0, y: 0, zoom: 1 },

  name: 'Untitled experiment',
  saveId: null,
  dirty: false,

  toast: null,
  libraryOpen: false,
  propsOpen: false,
  savesOpen: false,
  clipboard: null,
  confirmDialog: null,
  exportDialog: null,

  commit: (next) =>
    set((st) => {
      const scene = resolve(next, st.scene);
      if (scene === st.scene) return {};
      return {
        scene,
        past: [...st.past, st.scene].slice(-HISTORY_LIMIT),
        future: [],
        dirty: true,
        selection: pruneSelection(st.selection, scene),
      };
    }),

  setTransient: (next) => set((st) => ({ scene: resolve(next, st.scene), dirty: true })),

  beginGesture: () => set((st) => ({ gestureBase: st.scene })),

  endGesture: () =>
    set((st) => {
      const base = st.gestureBase;
      if (!base || base === st.scene) return { gestureBase: null };
      return { gestureBase: null, past: [...st.past, base].slice(-HISTORY_LIMIT), future: [] };
    }),

  undo: () =>
    set((st) => {
      if (!st.past.length) return {};
      const prev = st.past[st.past.length - 1];
      return {
        scene: prev,
        past: st.past.slice(0, -1),
        future: [st.scene, ...st.future],
        selection: pruneSelection(st.selection, prev),
        dirty: true,
      };
    }),

  redo: () =>
    set((st) => {
      if (!st.future.length) return {};
      const next = st.future[0];
      return {
        scene: next,
        past: [...st.past, st.scene],
        future: st.future.slice(1),
        selection: pruneSelection(st.selection, next),
        dirty: true,
      };
    }),

  updateObjects: (ids, patch, transient) => {
    const fn = (s: Scene): Scene => ({
      ...s,
      objects: s.objects.map((o) =>
        ids.includes(o.id) ? { ...o, ...(typeof patch === 'function' ? patch(o) : patch) } : o,
      ),
    });
    if (transient) get().setTransient(fn);
    else get().commit(fn);
  },

  updateJoint: (id, patch, transient) => {
    const fn = (s: Scene): Scene => ({
      ...s,
      joints: s.joints.map((j) => (j.id === id ? { ...j, ...patch } : j)),
    });
    if (transient) get().setTransient(fn);
    else get().commit(fn);
  },

  addPrefab: (p, selectIt = true) => {
    get().commit((s) => ({ ...s, objects: [...s.objects, ...p.objects], joints: [...s.joints, ...p.joints] }));
    if (selectIt) set({ selection: { objects: p.objects.map((o) => o.id), joints: [] } });
  },

  addJoint: (j) => {
    get().commit((s) => ({ ...s, joints: [...s.joints, j] }));
    set({ selection: { objects: [], joints: [j.id] } });
  },

  removeItems: (objIds, jointIds) => {
    if (!objIds.length && !jointIds.length) return;
    get().commit((s) => ({
      ...s,
      objects: s.objects.filter((o) => !objIds.includes(o.id)),
      joints: s.joints.filter(
        (j) => !jointIds.includes(j.id) && !(j.a && objIds.includes(j.a)) && !(j.b && objIds.includes(j.b)),
      ),
    }));
  },

  deleteSelection: () => {
    const { selection } = get();
    get().removeItems(selection.objects, selection.joints);
    set({ selection: { objects: [], joints: [] } });
  },

  duplicateSelection: () => {
    const { selection, scene } = get();
    if (!selection.objects.length) return;
    const copy = cloneObjects(scene, selection.objects, 40, 40);
    get().addPrefab(copy);
  },

  copySelection: () => {
    const { selection, scene } = get();
    if (!selection.objects.length) return;
    set({ clipboard: cloneObjects(scene, selection.objects, 0, 0) });
    get().showToast(`Copied ${selection.objects.length} object${selection.objects.length > 1 ? 's' : ''}`);
  },

  paste: () => {
    const { clipboard } = get();
    if (!clipboard) return;
    const temp: Scene = { ...blankScene(false), objects: clipboard.objects, joints: clipboard.joints };
    get().addPrefab(cloneObjects(temp, clipboard.objects.map((o) => o.id), 40, 40));
    // Keep pasting further away each time.
    set({ clipboard: cloneObjects(temp, clipboard.objects.map((o) => o.id), 40, 40) });
  },

  select: (sel) =>
    set((st) => ({
      selection: { objects: sel.objects ?? [], joints: sel.joints ?? [] },
      propsOpen: st.propsOpen,
    })),

  clearSelection: () => set({ selection: { objects: [], joints: [] } }),

  setTool: (tool) => set({ tool, toolHint: null }),
  setToolHint: (toolHint) => set({ toolHint }),

  play: () => set({ mode: 'play', running: true }),
  pause: () => set({ running: false }),
  togglePlay: () => {
    const { mode, running } = get();
    if (mode === 'build') set({ mode: 'play', running: true });
    else set({ running: !running });
  },
  reset: () => set({ mode: 'build', running: false }),

  clearCanvas: () => {
    const { scene } = get();
    if (!scene.objects.length) return;
    get().commit((s) => ({ ...s, objects: [], joints: [] }));
    set({ mode: 'build', running: false, selection: { objects: [], joints: [] } });
    get().showToast('Canvas cleared — press Undo to bring it back');
  },

  setSpeed: (speed) => set({ speed }),

  setGravity: (gravity, angle) =>
    set((st) => ({
      scene: {
        ...st.scene,
        settings: { ...st.scene.settings, gravity, gravityAngle: angle ?? st.scene.settings.gravityAngle },
      },
      dirty: true,
    })),

  setView: (patch) => set((st) => ({ view: { ...st.view, ...patch } })),
  setCamera: (c) => set((st) => ({ camera: { ...st.camera, ...c } })),
  setSnap: (snap) => set({ snap }),

  loadScene: (scene, name, saveId) =>
    set({
      scene,
      name,
      saveId,
      past: [],
      future: [],
      mode: 'build',
      running: false,
      selection: { objects: [], joints: [] },
      dirty: false,
    }),

  setName: (name) => set({ name, dirty: true }),
  markSaved: (saveId, name) => set({ saveId, name, dirty: false }),

  showToast: (text) => set({ toast: { id: ++toastId, text } }),
  setUi: (patch) => set(patch),
  setDrawOptions: (patch) => set(patch),
}));

export const isEditing = () => {
  const el = document.activeElement as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
};
