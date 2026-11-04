import { useStore } from '../store/useStore';
import { exportJSON, importJSON, upsertSave } from '../storage/saves';
import { renderThumbnail } from '../render/thumbnail';
import { blankScene, sceneBounds } from '../scene';
import { fitBounds } from '../render/camera';
import { canvasHandle } from '../canvas/PlaygroundCanvas';
import type { Scene } from '../types';

export function saveCurrent(asNewName?: string) {
  const st = useStore.getState();
  const name = (asNewName ?? st.name).trim() || 'Untitled experiment';
  const saved = upsertSave({
    id: asNewName ? null : st.saveId,
    name,
    scene: st.scene,
    thumb: renderThumbnail(st.scene),
  });
  if (!saved) {
    st.showToast('Could not save — browser storage is full');
    return;
  }
  st.markSaved(saved.id, saved.name);
  st.showToast(`Saved “${saved.name}”`);
}

/** In-page confirmation (shared pages cannot show the browser's confirm dialog). */
export function askConfirm(message: string, confirmLabel = 'Continue', danger = false): Promise<boolean> {
  return new Promise((resolve) => useStore.setState({ confirmDialog: { message, confirmLabel, danger, resolve } }));
}

export async function confirmDiscard(): Promise<boolean> {
  const st = useStore.getState();
  if (!st.dirty || st.scene.objects.length <= 1) return true;
  return askConfirm('You have unsaved changes. Continue without saving them?', 'Discard changes', true);
}

export function fitView(scene: Scene = useStore.getState().scene) {
  const canvas = canvasHandle.canvas;
  const b = sceneBounds(scene);
  if (!canvas || !b) {
    useStore.getState().setCamera({ x: 0, y: 150, zoom: 1 });
    return;
  }
  useStore.getState().setCamera(fitBounds(b, canvas.clientWidth, canvas.clientHeight, 60));
}

export function openScene(scene: Scene, name: string, saveId: string | null) {
  useStore.getState().loadScene(scene, name, saveId);
  fitView(scene);
}

export async function newBlank() {
  if (!(await confirmDiscard())) return;
  const canvas = canvasHandle.canvas;
  useStore.getState().loadScene(blankScene(), 'Untitled experiment', null);
  useStore.getState().setCamera({ x: 0, y: 150, zoom: canvas && canvas.clientWidth < 700 ? 0.6 : 1 });
}

/** Opens the export dialog (copy JSON, or download where the browser allows it). */
export function openExport(name: string, scene: Scene) {
  useStore.setState({ exportDialog: { name, json: JSON.stringify({ app: 'physics-playground', name, scene }, null, 2) } });
}

export function exportCurrent() {
  const st = useStore.getState();
  openExport(st.name, st.scene);
}

export { exportJSON };

export function pickAndImport(onDone?: () => void) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'application/json,.json';
  input.onchange = async () => {
    const file = input.files?.[0];
    if (!file) return;
    const res = await importJSON(file);
    if (!res) {
      useStore.getState().showToast('That file is not a Physics Playground creation');
      return;
    }
    if (!(await confirmDiscard())) return;
    openScene(res.scene, res.name, null);
    useStore.getState().showToast(`Imported “${res.name}”`);
    onDone?.();
  };
  input.click();
}
