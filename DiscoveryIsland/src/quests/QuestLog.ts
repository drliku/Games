// Side-quest bookkeeping: each quest's stage (saved in the browser so progress
// survives a reload) and what the HUD shows for the active one.

const STORAGE_KEY = 'brainmaze.discovery-island.quests.v1';

export interface QuestMarker {
  x: number;
  z: number;
  /** Search radius (world units); 0 = an exact spot. */
  radius: number;
}

export interface QuestView {
  id: string;
  title: string;
  objective: string;
  marker: QuestMarker | null;
}

export class QuestLog {
  private stages: Record<string, string> = {};
  private view: QuestView | null = null;
  /** Called whenever the active quest (or its objective / marker) changes. */
  onChange: (view: QuestView | null) => void = () => {};
  /** Big announcements: "New quest", "Quest complete". */
  onToast: (kicker: string, title: string) => void = () => {};

  constructor() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) this.stages = JSON.parse(raw) as Record<string, string>;
    } catch {
      this.stages = {};
    }
  }

  get active(): QuestView | null {
    return this.view;
  }

  stage(id: string, fallback: string): string {
    return this.stages[id] ?? fallback;
  }

  setStage(id: string, stage: string): void {
    this.stages[id] = stage;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.stages));
    } catch {
      // Private mode / blocked storage: progress just isn't remembered.
    }
  }

  /** Show (or update) the active quest in the HUD; null hides it. */
  show(view: QuestView | null): void {
    const same =
      view && this.view && view.id === this.view.id && view.objective === this.view.objective && view.title === this.view.title;
    this.view = view;
    if (!same) this.onChange(view);
  }

  /** Move the marker without re-announcing the quest (e.g. following an NPC). */
  moveMarker(marker: QuestMarker | null): void {
    if (this.view) this.view.marker = marker;
  }

  toast(kicker: string, title: string): void {
    this.onToast(kicker, title);
  }
}
