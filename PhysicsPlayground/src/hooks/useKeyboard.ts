import { useEffect } from 'react';
import { useStore } from '../store/useStore';
import { saveCurrent } from '../components/fileActions';
import { getWorld } from '../physics/worldInstance';

const isTyping = () => {
  const el = document.activeElement as HTMLElement | null;
  if (!el) return false;
  if (el.isContentEditable || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return true;
  if (el.tagName === 'INPUT') {
    const type = (el as HTMLInputElement).type;
    return !['range', 'checkbox', 'radio', 'button', 'color'].includes(type);
  }
  return false;
};

export function useKeyboard() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping()) return;
      const st = useStore.getState();
      if (st.savesOpen || st.confirmDialog || st.exportDialog) return;
      const mod = e.ctrlKey || e.metaKey;
      const k = e.key.toLowerCase();

      if (mod) {
        if (k === 'z' && !e.shiftKey) st.undo();
        else if ((k === 'z' && e.shiftKey) || k === 'y') st.redo();
        else if (k === 'd') st.duplicateSelection();
        else if (k === 'c') st.copySelection();
        else if (k === 'v') st.paste();
        else if (k === 's') saveCurrent();
        else if (k === 'a') st.select({ objects: st.scene.objects.map((o) => o.id) });
        else return;
        e.preventDefault();
        return;
      }

      switch (e.key) {
        case ' ':
          // A focused button would also "click" on key-up and toggle a second time.
          if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
          st.togglePlay();
          break;
        case 'Delete':
        case 'Backspace':
          st.deleteSelection();
          break;
        case 'Escape':
          st.setTool({ type: 'select' });
          st.clearSelection();
          st.setUi({ libraryOpen: false, propsOpen: false });
          break;
        default:
          switch (k) {
            case 'v':
              st.setTool({ type: 'select' });
              break;
            case 'h':
              st.setTool({ type: 'pan' });
              break;
            case 'd':
              st.setTool({ type: 'draw' });
              break;
            case 'e':
              st.setTool({ type: 'erase' });
              break;
            case 'r':
              st.reset();
              break;
            case '.':
              if (st.mode === 'play' && !st.running) getWorld().tick(st.speed);
              break;
            default:
              return;
          }
      }
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
