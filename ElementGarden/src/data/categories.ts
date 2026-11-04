import type { CategoryDef, CategoryId } from '../engine/types';

export const CATEGORIES: CategoryDef[] = [
  { id: 'nature', name: 'Nature & Weather', emoji: '🌦️', color: '#7dd3c0', masterTitle: 'Weather Whisperer' },
  { id: 'earth', name: 'Earth Science', emoji: '⛰️', color: '#e0b88f', masterTitle: 'Geologist' },
  { id: 'physics', name: 'Physics & Energy', emoji: '⚡', color: '#ffd480', masterTitle: 'Physicist' },
  { id: 'chemistry', name: 'Chemistry & Materials', emoji: '⚗️', color: '#c9a7ff', masterTitle: 'Chemist' },
  { id: 'life', name: 'Plants & Animals', emoji: '🌿', color: '#a6e3a1', masterTitle: 'Naturalist' },
  { id: 'body', name: 'Human Biology', emoji: '🩺', color: '#ff9fb2', masterTitle: 'Physician' },
  { id: 'tech', name: 'Technology', emoji: '⚙️', color: '#89b4fa', masterTitle: 'Engineer' },
  { id: 'civilization', name: 'Civilization', emoji: '🏛️', color: '#fab387', masterTitle: 'Historian' },
  { id: 'space', name: 'Space & Astronomy', emoji: '🪐', color: '#b4befe', masterTitle: 'Astronomer' },
  { id: 'concepts', name: 'Big Ideas', emoji: '💡', color: '#f5c2e7', masterTitle: 'Philosopher' },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryDef> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
) as Record<CategoryId, CategoryDef>;
