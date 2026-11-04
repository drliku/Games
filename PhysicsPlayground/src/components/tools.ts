import { Eraser, Hand, MousePointer2, Pencil, type LucideIcon } from 'lucide-react';
import type { JointKind, Tool } from '../types';
import { LIBRARY_BY_ID } from '../physics/catalog';

export const BASIC_TOOLS: { tool: Tool; label: string; key: string; icon: LucideIcon }[] = [
  { tool: { type: 'select' }, label: 'Select & move', key: 'V', icon: MousePointer2 },
  { tool: { type: 'pan' }, label: 'Pan', key: 'H', icon: Hand },
  { tool: { type: 'draw' }, label: 'Draw shapes', key: 'D', icon: Pencil },
  { tool: { type: 'erase' }, label: 'Erase', key: 'E', icon: Eraser },
];

export interface Connector {
  kind: JointKind;
  motor?: boolean;
  label: string;
  hint: string;
}

export const CONNECTORS: Connector[] = [
  { kind: 'hinge', label: 'Hinge', hint: 'Tap where two objects overlap to join them with a free-spinning hinge — or tap one object to pin it to the background.' },
  { kind: 'hinge', motor: true, label: 'Motor', hint: 'Tap a wheel sitting on a body to add a powered axle — or tap a single object to spin it in place.' },
  { kind: 'weld', label: 'Weld', hint: 'Tap where two objects overlap to glue them rigidly together.' },
  { kind: 'spring', label: 'Spring', hint: 'Drag from one object to another (or to empty space) to connect them with a spring.' },
  { kind: 'rod', label: 'Rod', hint: 'Drag between two points for a rigid, fixed-length link.' },
  { kind: 'rope', label: 'Rope', hint: 'Drag between two points to tie them together with a flexible rope.' },
  { kind: 'chain', label: 'Chain', hint: 'Drag between two points for a heavy metal chain.' },
  { kind: 'pulley', label: 'Pulley', hint: 'Tap the first object, then where the wheel hangs, then the second object.' },
];

export const sameTool = (a: Tool, b: Tool) => {
  if (a.type !== b.type) return false;
  if (a.type === 'place' && b.type === 'place') return a.item === b.item;
  if (a.type === 'joint' && b.type === 'joint') return a.kind === b.kind && !!a.motor === !!b.motor;
  return true;
};

export function toolHint(tool: Tool): string | null {
  switch (tool.type) {
    case 'place': {
      const item = LIBRARY_BY_ID[tool.item];
      return item ? `Click the canvas to place a ${item.label.toLowerCase()} · hold Shift to place several` : null;
    }
    case 'draw':
      return 'Draw a line for a ramp or track — close the loop to make a solid shape';
    case 'erase':
      return 'Click or drag across objects and connections to erase them';
    case 'pan':
      return 'Drag to move around · scroll or pinch to zoom';
    case 'joint': {
      const c = CONNECTORS.find((x) => x.kind === tool.kind && !!x.motor === !!tool.motor);
      return c?.hint ?? null;
    }
    default:
      return null;
  }
}
