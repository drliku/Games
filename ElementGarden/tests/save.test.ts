import { beforeEach, describe, expect, it } from 'vitest';
import {
  createSave,
  exportSave,
  importSave,
  ImportError,
  loadSave,
  sanitizeSave,
  STORAGE_KEY,
  writeSave,
  clearSave,
} from '../src/engine/save';
import { combineElements, setActiveQuest, toggleFavorite, updateSettings } from '../src/engine/game';
import { STARTERS } from '../src/data/elements';

function progressedSave() {
  let s = createSave(1000);
  s = combineElements(s, 'fire', 'water', 'classic').save;
  s = combineElements(s, 'water', 'earth', 'classic').save;
  s = toggleFavorite(s, 'steam').save;
  s = setActiveQuest(s, 'q_rainbow');
  s = updateSettings(s, { sound: false, volume: 0.25 });
  return s;
}

describe('localStorage persistence', () => {
  beforeEach(() => localStorage.clear());

  it('starts fresh when nothing is stored', () => {
    const s = loadSave();
    expect(s.discovered).toEqual([...STARTERS]);
  });

  it('round-trips discoveries, favourites, achievements, quests and settings', () => {
    const s = progressedSave();
    expect(writeSave(s)).toBe(true);
    const loaded = loadSave();
    expect(loaded.discovered).toEqual(s.discovered);
    expect(loaded.favorites).toEqual(['steam']);
    expect(loaded.achievements.first).toBeDefined();
    expect(loaded.activeQuest).toBe('q_rainbow');
    expect(loaded.settings).toEqual({ ...s.settings });
    expect(loaded.foundRecipes.mud).toEqual(['earth+water']);
  });

  it('survives corrupted storage', () => {
    localStorage.setItem(STORAGE_KEY, '{not json');
    expect(loadSave().discovered).toEqual([...STARTERS]);
  });

  it('clears progress', () => {
    writeSave(progressedSave());
    clearSave();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});

describe('sanitizing', () => {
  it('drops unknown elements and restores missing starters', () => {
    const s = sanitizeSave({ discovered: ['steam', 'unobtainium', 42], favorites: ['nope', 'steam'] });
    expect(s.discovered).toEqual(expect.arrayContaining([...STARTERS, 'steam']));
    expect(s.discovered).not.toContain('unobtainium');
    expect(s.favorites).toEqual(['steam']);
  });

  it('clamps settings and hint charges', () => {
    const s = sanitizeSave({ discovered: [], settings: { volume: 9, sound: 'yes' }, hints: { charges: 99 } });
    expect(s.settings.volume).toBe(1);
    expect(s.settings.sound).toBe(true);
    expect(s.hints.charges).toBe(3);
  });

  it('rejects an invalid daily target', () => {
    const s = sanitizeSave({ discovered: [], daily: { date: '2026-01-01', target: 'unobtainium' } });
    expect(s.daily).toBeNull();
  });
});

describe('export / import', () => {
  it('round-trips through an export code', () => {
    const s = progressedSave();
    const code = exportSave(s);
    expect(code.startsWith('EG1:')).toBe(true);
    const back = importSave(code);
    expect(back.discovered).toEqual(s.discovered);
    expect(back.favorites).toEqual(s.favorites);
  });

  it('accepts raw JSON', () => {
    const s = progressedSave();
    expect(importSave(JSON.stringify(s)).discovered).toEqual(s.discovered);
  });

  it('rejects garbage with a friendly error', () => {
    expect(() => importSave('hello')).toThrow(ImportError);
    expect(() => importSave('EG1:!!!')).toThrow(ImportError);
    expect(() => importSave('{"foo":1}')).toThrow(ImportError);
  });
});
