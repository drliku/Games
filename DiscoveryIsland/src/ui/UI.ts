import type { AudioSettings } from '../core/Settings';

export interface UICallbacks {
  onPlay: () => void;
  onResume: () => void;
  onRestart: () => void;
  onVolume: (kind: 'master' | 'music' | 'sfx', value: number) => void;
  onToggleMute: () => void;
  onClick: () => void;
}

const CONTROLS_HTML = `
  <div class="controls">
    <span><span class="key">W</span><span class="key">A</span><span class="key">S</span><span class="key">D</span></span><span>Move (or arrow keys)</span>
    <span><span class="key">Shift</span></span><span>Hold to run</span>
    <span><span class="key">Drag</span></span><span>Mouse drag to look around</span>
    <span><span class="key">Space</span></span><span>Jump (hold for higher)</span>
    <span><span class="key">E</span></span><span>Interact</span>
    <span><span class="key">Tab</span></span><span>Island map (or click the minimap)</span>
    <span><span class="key">R</span></span><span>Get on / off a horse you've borrowed</span>
    <span><span class="key">Esc</span></span><span>Pause</span>
    <span><span class="key">M</span></span><span>Mute sound</span>
  </div>`;

/**
 * DOM-based interface layered over the canvas, so all text stays sharp at
 * native resolution regardless of the pixelation effect.
 */
export class UI {
  private root: HTMLElement;
  private loading: HTMLElement;
  private loadingFill: HTMLElement;
  private loadingText: HTMLElement;
  private title: HTMLElement;
  private playBtn: HTMLButtonElement;
  private pause: HTMLElement;
  private prompt: HTMLElement;
  private promptText: HTMLElement;
  private dialog: HTMLElement;
  private dialogTitle: HTMLElement;
  private dialogBody: HTMLElement;
  private dialogHint: HTMLElement;
  private hint: HTMLElement;
  private muteBadge: HTMLElement;
  private fade!: HTMLElement;
  private muteCheckbox!: HTMLInputElement;
  private dialogTimer: number | null = null;

  constructor(private cb: UICallbacks, audio: AudioSettings) {
    this.root = document.getElementById('ui-root')!;

    this.loading = this.el(`
      <div class="screen dim">
        <div class="panel">
          <p class="brand">The Brain Maze</p>
          <h1 class="title">Discovery Island</h1>
          <div class="loading-bar"><div></div></div>
          <div class="loading-text">Preparing the island…</div>
        </div>
      </div>`);
    this.loadingFill = this.loading.querySelector('.loading-bar > div')!;
    this.loadingText = this.loading.querySelector('.loading-text')!;

    this.title = this.el(`
      <div class="screen dim hidden">
        <div class="panel">
          <p class="brand">The Brain Maze</p>
          <h1 class="title">Discovery Island</h1>
          <p class="subtitle">A cozy little island full of things to discover.</p>
          <button class="btn" data-action="play">Play</button>
          ${CONTROLS_HTML}
        </div>
      </div>`);
    this.playBtn = this.title.querySelector('[data-action="play"]')!;
    this.playBtn.addEventListener('click', () => {
      this.cb.onClick();
      this.cb.onPlay();
    });

    this.pause = this.el(`
      <div class="screen dim hidden">
        <div class="panel">
          <h2 class="pause-title">Paused</h2>
          <div class="stack">
            <button class="btn" data-action="resume">Resume</button>
            <button class="btn secondary" data-action="restart">Restart</button>
          </div>
          <div class="sliders">
            <label for="vol-master">Volume</label><input id="vol-master" type="range" min="0" max="1" step="0.05" value="${audio.master}">
            <label for="vol-music">Music</label><input id="vol-music" type="range" min="0" max="1" step="0.05" value="${audio.music}">
            <label for="vol-sfx">Effects</label><input id="vol-sfx" type="range" min="0" max="1" step="0.05" value="${audio.sfx}">
          </div>
          <label class="toggle"><input type="checkbox" data-action="mute" ${audio.muted ? 'checked' : ''}> Mute all sound</label>
          ${CONTROLS_HTML}
        </div>
      </div>`);
    this.pause.querySelector('[data-action="resume"]')!.addEventListener('click', () => {
      this.cb.onClick();
      this.cb.onResume();
    });
    this.pause.querySelector('[data-action="restart"]')!.addEventListener('click', () => {
      this.cb.onClick();
      this.cb.onRestart();
    });
    for (const kind of ['master', 'music', 'sfx'] as const) {
      const input = this.pause.querySelector<HTMLInputElement>(`#vol-${kind}`)!;
      input.addEventListener('input', () => this.cb.onVolume(kind, parseFloat(input.value)));
    }
    this.muteCheckbox = this.pause.querySelector<HTMLInputElement>('[data-action="mute"]')!;
    this.muteCheckbox.addEventListener('change', () => this.cb.onToggleMute());

    this.prompt = this.el(`<div class="prompt">Press <span class="key">E</span> <span class="prompt-text"></span></div>`);
    this.promptText = this.prompt.querySelector('.prompt-text')!;

    this.dialog = this.el(`<div class="dialog"><h3></h3><p></p><span class="hint">E ▸</span></div>`);
    this.dialogTitle = this.dialog.querySelector('h3')!;
    this.dialogBody = this.dialog.querySelector('p')!;
    this.dialogHint = this.dialog.querySelector('.hint')!;

    this.hint = this.el(`<div class="hud-hint hidden">WASD to move · Shift to run · Space to jump · Drag mouse to look · E to interact · Tab for the map · Esc to pause</div>`);
    this.muteBadge = this.el(`<div class="mute-badge">🔇 Muted</div>`);
    this.fade = this.el(`<div class="fade">
      <div class="fade-card">
        <p class="fade-kicker"></p>
        <h2 class="fade-title"></h2>
        <div class="loading-bar"><div></div></div>
        <p class="fade-status"></p>
        <p class="fade-tip"></p>
      </div>
    </div>`);
    this.setMuted(audio.muted);
  }

  setLoadingProgress(fraction: number, text?: string): void {
    this.loadingFill.style.width = `${Math.round(Math.max(0, Math.min(1, fraction)) * 100)}%`;
    if (text) this.loadingText.textContent = text;
  }

  showLoadingError(message: string): void {
    const p = document.createElement('div');
    p.className = 'error-text';
    p.textContent = message;
    this.loading.querySelector('.panel')!.appendChild(p);
  }

  showTitle(): void {
    this.toggle(this.loading, false);
    this.toggle(this.title, true);
    this.playBtn.focus();
  }

  hideTitle(): void {
    this.toggle(this.title, false);
    this.hint.classList.remove('hidden');
    window.setTimeout(() => this.hint.classList.add('hidden'), 9000);
  }

  showPause(show: boolean): void {
    this.toggle(this.pause, show);
    if (show) (this.pause.querySelector('[data-action="resume"]') as HTMLButtonElement).focus();
    else (document.activeElement as HTMLElement | null)?.blur();
  }

  setPrompt(text: string | null): void {
    if (text) this.promptText.textContent = text;
    this.prompt.classList.toggle('visible', !!text);
  }

  get dialogOpen(): boolean {
    return this.dialog.classList.contains('visible');
  }

  /**
   * @param duration seconds before it closes by itself; null = stays until dismissed
   * @param hint     small corner hint, e.g. "E ▸" for more pages or "E ✕" on the last
   */
  showDialog(title: string, body: string, duration: number | null, hint = 'E ▸'): void {
    this.dialogTitle.textContent = title;
    this.dialogBody.textContent = body;
    this.dialogHint.textContent = hint;
    this.dialog.classList.add('visible');
    if (this.dialogTimer !== null) clearTimeout(this.dialogTimer);
    this.dialogTimer = duration === null ? null : window.setTimeout(() => this.hideDialog(), duration * 1000);
  }

  hideDialog(): void {
    this.dialog.classList.remove('visible');
    if (this.dialogTimer !== null) clearTimeout(this.dialogTimer);
    this.dialogTimer = null;
  }

  /** Fade the screen to dark with a title card (e.g. walking through a door). */
  async fadeOut(title: string, kicker = ''): Promise<void> {
    this.fade.querySelector('.fade-title')!.textContent = title;
    this.fade.querySelector('.fade-kicker')!.textContent = kicker;
    this.setFadeProgress(null);
    this.fade.classList.add('visible');
    await new Promise((r) => setTimeout(r, 420));
  }

  /** While dark: show a loading bar (fraction 0–1, or null to hide it) plus status and tip lines. */
  setFadeProgress(fraction: number | null, status = '', tip = ''): void {
    const bar = this.fade.querySelector<HTMLElement>('.loading-bar')!;
    bar.hidden = fraction === null;
    (bar.firstElementChild as HTMLElement).style.width = `${Math.round(Math.max(0, Math.min(1, fraction ?? 0)) * 100)}%`;
    this.fade.querySelector('.fade-status')!.textContent = status;
    this.fade.querySelector('.fade-tip')!.textContent = tip;
  }

  async fadeIn(): Promise<void> {
    this.fade.classList.remove('visible');
    await new Promise((r) => setTimeout(r, 420));
  }

  private questEl: HTMLElement | null = null;
  private toastEl: HTMLElement | null = null;
  private toastTimer: number | null = null;

  /** The active side quest in the top-left corner (null hides it). */
  setQuest(quest: { title: string; objective: string } | null): void {
    if (!this.questEl) {
      this.questEl = this.el(`<div class="quest hidden"><span class="quest-kicker">QUEST</span><b class="quest-title"></b><span class="quest-objective"></span></div>`);
    }
    if (quest) {
      this.questEl.querySelector('.quest-title')!.textContent = quest.title;
      this.questEl.querySelector('.quest-objective')!.textContent = quest.objective;
      // Re-trigger the little "updated" pulse.
      this.questEl.classList.remove('pulse');
      void this.questEl.offsetWidth;
      this.questEl.classList.add('pulse');
    }
    this.questEl.classList.toggle('hidden', !quest);
  }

  /** Big centred announcement ("New quest", "Quest complete!"). */
  toast(kicker: string, title: string): void {
    if (!this.toastEl) this.toastEl = this.el(`<div class="quest-toast"><span class="qt-kicker"></span><b class="qt-title"></b></div>`);
    this.toastEl.querySelector('.qt-kicker')!.textContent = kicker;
    this.toastEl.querySelector('.qt-title')!.textContent = title;
    this.toastEl.classList.add('visible');
    if (this.toastTimer !== null) clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastEl?.classList.remove('visible'), 3200);
  }

  setMuted(muted: boolean): void {
    this.muteBadge.classList.toggle('visible', muted);
    if (this.muteCheckbox) this.muteCheckbox.checked = muted;
  }

  private toggle(el: HTMLElement, show: boolean): void {
    el.classList.toggle('hidden', !show);
  }

  private el(html: string): HTMLElement {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    const node = t.content.firstElementChild as HTMLElement;
    this.root.appendChild(node);
    return node;
  }
}
