import type { QuestMarker } from '../quests/QuestLog';
import { onTarmac, type Place } from '../world/Layout';
import { BRAND, MapRenderer, PLACE_ICONS } from './MapRenderer';

/** The Brain Maze logo mark: a navy brain on a coral tile. */
export const BRAIN_SVG = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <rect width="64" height="64" rx="7" fill="${BRAND.coral}"/>
  <g fill="none" stroke="${BRAND.navy}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M31 13c-3-4-10-3-11.5 1.5-5-.5-8.5 3.5-7.5 8-4 2-5 8-1.5 11-2 4 1 9 6 9 1 4 6 6 10 4 1.5 1.5 3 2.5 4.5 2.5z"/>
    <path d="M33 13c3-4 10-3 11.5 1.5 5-.5 8.5 3.5 7.5 8 4 2 5 8 1.5 11 2 4-1 9-6 9-1 4-6 6-10 4-1.5 1.5-3 2.5-4.5 2.5z"/>
    <path d="M20 21.5c3 0 5 2 5 5M13.5 33c3-1 6 0 7.5 3M22 43c0-3 2-5.5 5-5.5M25 29.5c2.5.5 4 2.5 4 5"/>
    <path d="M44 21.5c-3 0-5 2-5 5M50.5 33c-3-1-6 0-7.5 3M42 43c0-3-2-5.5-5-5.5M39 29.5c-2.5.5-4 2.5-4 5"/>
  </g>
</svg>`;

export interface MapPose {
  x: number;
  z: number;
  /** Direction the player faces and the camera looks (world XZ, unit-ish). */
  faceX: number;
  faceZ: number;
  lookX: number;
  lookZ: number;
}

/**
 * Round minimap in the corner (north up, like a compass) with the player arrow,
 * the camera's view cone, nearby landmarks and the coordinates underneath.
 * Clicking it (or pressing Tab) opens the full island map.
 */
export class Minimap {
  readonly el: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private coords: HTMLElement;
  private area: HTMLElement;
  private readonly css = 176;
  /** CSS pixels per world unit. */
  private zoom = 2.3;
  private lastDraw = 0;
  private marker: QuestMarker | null = null;

  constructor(root: HTMLElement, private map: MapRenderer, private places: Place[], onOpen: () => void) {
    this.el = document.createElement('div');
    this.el.className = 'minimap hidden';
    this.el.innerHTML = `
      <button class="minimap-dial" aria-label="Open the island map (Tab)">
        <canvas></canvas>
        <span class="minimap-n">N</span>
      </button>
      <div class="minimap-info"><span class="minimap-area">Discovery Island</span><span class="minimap-coords">0, 0</span></div>`;
    root.appendChild(this.el);
    this.canvas = this.el.querySelector('canvas')!;
    this.ctx = this.canvas.getContext('2d')!;
    this.coords = this.el.querySelector('.minimap-coords')!;
    this.area = this.el.querySelector('.minimap-area')!;
    this.el.querySelector('button')!.addEventListener('click', onOpen);
    this.resize();
  }

  setVisible(v: boolean): void {
    this.el.classList.toggle('hidden', !v);
  }

  /** Where the active quest points (a search circle or an exact spot). */
  setMarker(m: QuestMarker | null): void {
    this.marker = m;
  }

  resize(): void {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = this.canvas.height = Math.round(this.css * dpr);
  }

  update(pose: MapPose, now: number): void {
    if (this.el.classList.contains('hidden') || now - this.lastDraw < 50) return; // ~20 fps is plenty
    this.lastDraw = now;
    const c = this.ctx;
    const n = this.canvas.width;
    const s = n / this.css; // device px per CSS px
    const k = this.zoom * s; // device px per world unit
    const src = this.map.pxPerUnit;
    const p = this.map.toMap(pose.x, pose.z);

    c.save();
    c.clearRect(0, 0, n, n);
    c.beginPath();
    c.arc(n / 2, n / 2, n / 2, 0, Math.PI * 2);
    c.clip();
    c.fillStyle = BRAND.navy;
    c.fillRect(0, 0, n, n);
    // The painted island, centred on the player.
    const viewUnits = n / k;
    const sw = viewUnits * src;
    c.imageSmoothingEnabled = true;
    c.drawImage(this.map.canvas, p.x - sw / 2, p.y - sw / 2, sw, sw, 0, 0, n, n);

    const toLocal = (x: number, z: number) => ({ x: n / 2 + (x - pose.x) * k, y: n / 2 + (z - pose.z) * k });

    // View cone.
    const look = Math.atan2(pose.lookZ, pose.lookX);
    c.fillStyle = 'rgba(255, 243, 234, 0.22)';
    c.beginPath();
    c.moveTo(n / 2, n / 2);
    c.arc(n / 2, n / 2, n * 0.42, look - 0.42, look + 0.42);
    c.closePath();
    c.fill();

    // Landmarks.
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (const pl of this.places) {
      const q = toLocal(pl.x, pl.z);
      const d = Math.hypot(q.x - n / 2, q.y - n / 2);
      if (d > n / 2 - 9 * s) continue;
      if (!pl.major && pl.kind === 'forest') continue;
      c.fillStyle = BRAND.cream;
      c.beginPath();
      c.arc(q.x, q.y, 9 * s, 0, Math.PI * 2);
      c.fill();
      c.lineWidth = 2 * s;
      c.strokeStyle = BRAND.navy;
      c.stroke();
      c.font = `${11 * s}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
      c.fillText(PLACE_ICONS[pl.kind], q.x, q.y + 0.5 * s);
    }

    // Quest marker: dashed search circle, a "!" badge, or an arrow on the rim when off the dial.
    if (this.marker) {
      const m = this.marker;
      const q = toLocal(m.x, m.z);
      const dx = q.x - n / 2;
      const dy = q.y - n / 2;
      const d = Math.hypot(dx, dy) || 1;
      const edge = n / 2 - 13 * s;
      const pulse = 0.5 + 0.5 * Math.sin(now / 260);
      if (m.radius > 0) {
        c.fillStyle = 'rgba(242, 119, 107, 0.18)';
        c.strokeStyle = BRAND.coral;
        c.lineWidth = 2.5 * s;
        c.setLineDash([6 * s, 4 * s]);
        c.beginPath();
        c.arc(q.x, q.y, m.radius * k, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.setLineDash([]);
      }
      if (d < edge) {
        c.fillStyle = BRAND.coral;
        c.strokeStyle = BRAND.cream;
        c.lineWidth = 2.5 * s;
        c.beginPath();
        c.arc(q.x, q.y, (9 + pulse * 2) * s, 0, Math.PI * 2);
        c.fill();
        c.stroke();
        c.fillStyle = '#fff';
        c.font = `bold ${13 * s}px sans-serif`;
        c.fillText('!', q.x, q.y + 0.5 * s);
      } else {
        c.save();
        c.translate(n / 2 + (dx / d) * edge, n / 2 + (dy / d) * edge);
        c.rotate(Math.atan2(dy, dx));
        c.fillStyle = BRAND.coral;
        c.strokeStyle = BRAND.cream;
        c.lineWidth = 2 * s;
        c.beginPath();
        c.moveTo((8 + pulse * 3) * s, 0);
        c.lineTo(-6 * s, 7 * s);
        c.lineTo(-6 * s, -7 * s);
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();
      }
    }

    // Player arrow.
    const face = Math.atan2(pose.faceZ, pose.faceX);
    c.translate(n / 2, n / 2);
    c.fillStyle = 'rgba(255, 243, 234, 0.85)';
    c.beginPath();
    c.arc(0, 0, 12 * s, 0, Math.PI * 2);
    c.fill();
    c.rotate(face);
    c.fillStyle = BRAND.navy;
    c.strokeStyle = BRAND.cream;
    c.lineWidth = 2 * s;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(12 * s, 0);
    c.lineTo(-8 * s, 8 * s);
    c.lineTo(-3.5 * s, 0);
    c.lineTo(-8 * s, -8 * s);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();

    this.coords.textContent = `${Math.round(pose.x)}, ${Math.round(-pose.z)}`;
    this.area.textContent = this.areaName(pose.x, pose.z);
  }

  private areaName(x: number, z: number): string {
    if (onTarmac(x, z, 6)) return 'Jet Airfield';
    let best: Place | null = null;
    let bestD = Infinity;
    for (const p of this.places) {
      const reach = { forest: 40, airfield: 48, lake: 30, beach: 30, plaza: 22, hangar: 20, tower: 16 }[p.kind as string] ?? 12;
      const d = Math.hypot(p.x - x, p.z - z);
      if (d < reach && d / reach < bestD) {
        bestD = d / reach;
        best = p;
      }
    }
    return best ? best.label : 'Discovery Island';
  }
}

/**
 * The full island map: a big modal in the logo's style with every museum and
 * place labelled and the explorer's position. Scroll / pinch-free buttons to
 * zoom, drag to pan; Esc, Tab or ✕ closes it.
 */
export class FullMap {
  readonly el: HTMLElement;
  private board: HTMLElement;
  private stage: HTMLElement;
  private labels: HTMLElement;
  private player: HTMLElement;
  private pins: Array<{ place: Place; el: HTMLElement; x: number; y: number }> = [];
  private onClose: () => void = () => {};
  /** View: map-canvas pixel at the board's centre, and board px per map px. */
  private cx = 0;
  private cy = 0;
  private scale = 1;
  private fitScale = 1;
  private bounds: { x0: number; y0: number; x1: number; y1: number };
  private playerMap = { x: 0, y: 0 };
  private questPin!: HTMLElement;
  private questMarker: QuestMarker | null = null;

  constructor(root: HTMLElement, private map: MapRenderer, places: Place[], islandBounds: { x0: number; z0: number; x1: number; z1: number }) {
    this.el = document.createElement('div');
    this.el.className = 'fullmap hidden';
    const order: Place['kind'][] = ['plaza', 'museum', 'teeth', 'lab', 'observatory', 'stable', 'airfield', 'tower', 'hangar', 'beach', 'lake', 'forest', 'pond', 'garden', 'well'];
    const legend = [...places]
      .sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))
      .map((p) => `<li data-id="${p.id}" tabindex="0"><span class="fm-ico">${PLACE_ICONS[p.kind]}</span>${p.label}</li>`)
      .join('');
    this.el.innerHTML = `
      <div class="fm-panel" role="dialog" aria-label="Island map">
        <header class="fm-head">
          <div class="fm-logo">${BRAIN_SVG}<div><span class="fm-brand">THE BRAIN MAZE</span><span class="fm-title">DISCOVERY ISLAND MAP</span></div></div>
          <button class="fm-close" aria-label="Close map">✕</button>
        </header>
        <div class="fm-body">
          <div class="fm-board">
            <div class="fm-stage"><img alt="Map of Discovery Island" draggable="false"></div>
            <div class="fm-labels"></div>
            <div class="fm-quest hidden">!</div>
            <div class="fm-player"></div>
            <div class="fm-compass">N</div>
            <div class="fm-zoom">
              <button data-z="in" aria-label="Zoom in">+</button>
              <button data-z="out" aria-label="Zoom out">−</button>
              <button data-z="me" aria-label="Centre on me">◎</button>
            </div>
          </div>
          <aside class="fm-legend"><h4>PLACES</h4><ul>${legend}</ul><p class="fm-hint">Drag to move · scroll to zoom<br><span class="key">Tab</span> or <span class="key">Esc</span> to close</p></aside>
        </div>
      </div>`;
    root.appendChild(this.el);
    this.board = this.el.querySelector('.fm-board')!;
    this.stage = this.el.querySelector('.fm-stage')!;
    this.labels = this.el.querySelector('.fm-labels')!;
    this.player = this.el.querySelector('.fm-player')!;
    this.questPin = this.el.querySelector('.fm-quest')!;
    const img = this.el.querySelector<HTMLImageElement>('.fm-stage img')!;
    img.src = map.canvas.toDataURL('image/png');
    img.style.width = img.style.height = `${map.size}px`;

    const a = map.toMap(islandBounds.x0, islandBounds.z0);
    const b = map.toMap(islandBounds.x1, islandBounds.z1);
    this.bounds = { x0: a.x, y0: a.y, x1: b.x, y1: b.y };

    for (const place of places) {
      const q = map.toMap(place.x, place.z);
      const el = document.createElement('div');
      el.className = `fm-place fm-${place.kind}${place.major ? ' major' : ''}`;
      el.dataset.id = place.id;
      el.innerHTML = `<span class="fm-pin">${PLACE_ICONS[place.kind]}</span><span class="fm-name">${place.label}</span>`;
      this.labels.appendChild(el);
      this.pins.push({ place, el, x: q.x, y: q.y });
    }
    // Majors win label space first, then the rest by size of the feature.
    const rank = (p: Place) => (p.major ? 0 : p.kind === 'forest' ? 2 : 1);
    this.pins.sort((p, q) => rank(p.place) - rank(q.place));

    // Legend: hover highlights a pin, click flies there.
    for (const li of this.el.querySelectorAll<HTMLElement>('.fm-legend li')) {
      const pin = this.pins.find((p) => p.place.id === li.dataset.id);
      if (!pin) continue;
      li.addEventListener('mouseenter', () => pin.el.classList.add('hot'));
      li.addEventListener('mouseleave', () => pin.el.classList.remove('hot'));
      const go = () => {
        this.cx = pin.x;
        this.cy = pin.y;
        this.scale = Math.max(this.scale, this.fitScale * 5);
        this.layout();
      };
      li.addEventListener('click', go);
      li.addEventListener('keydown', (e) => e.key === 'Enter' && go());
    }

    // Zoom buttons, wheel and drag.
    this.el.querySelectorAll<HTMLButtonElement>('.fm-zoom button').forEach((btn) =>
      btn.addEventListener('click', () => {
        if (btn.dataset.z === 'me') {
          this.cx = this.playerMap.x;
          this.cy = this.playerMap.y;
          this.scale = Math.max(this.scale, this.fitScale * 5);
          this.layout();
        } else this.zoomBy(btn.dataset.z === 'in' ? 1.6 : 1 / 1.6);
      }),
    );
    this.board.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const r = this.board.getBoundingClientRect();
        this.zoomBy(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
      },
      { passive: false },
    );
    let drag: { x: number; y: number } | null = null;
    this.board.addEventListener('pointerdown', (e) => {
      if ((e.target as HTMLElement).closest('button')) return;
      drag = { x: e.clientX, y: e.clientY };
      this.board.setPointerCapture(e.pointerId);
      this.board.classList.add('dragging');
    });
    this.board.addEventListener('pointermove', (e) => {
      if (!drag) return;
      this.cx -= (e.clientX - drag.x) / this.scale;
      this.cy -= (e.clientY - drag.y) / this.scale;
      drag = { x: e.clientX, y: e.clientY };
      this.layout();
    });
    const end = () => {
      drag = null;
      this.board.classList.remove('dragging');
    };
    this.board.addEventListener('pointerup', end);
    this.board.addEventListener('pointercancel', end);
    this.board.addEventListener('dblclick', (e) => {
      const r = this.board.getBoundingClientRect();
      this.zoomBy(2, e.clientX - r.left, e.clientY - r.top);
    });
    window.addEventListener('resize', () => this.open && this.fit());

    this.el.querySelector('.fm-close')!.addEventListener('click', () => this.onClose());
    this.el.addEventListener('click', (e) => {
      if (e.target === this.el) this.onClose();
    });
  }

  get open(): boolean {
    return !this.el.classList.contains('hidden');
  }

  show(onClose: () => void): void {
    this.onClose = onClose;
    this.el.classList.remove('hidden');
    this.fit();
    (this.el.querySelector('.fm-close') as HTMLButtonElement).focus();
  }

  hide(): void {
    this.el.classList.add('hidden');
    (document.activeElement as HTMLElement | null)?.blur();
  }

  setMarker(m: QuestMarker | null): void {
    this.questMarker = m;
  }

  update(pose: MapPose): void {
    const q = this.map.toMap(pose.x, pose.z);
    this.playerMap = q;
    if (!this.open) return;
    this.placePlayer(Math.atan2(pose.faceZ, pose.faceX));
  }

  /** Whole island in view. */
  private fit(): void {
    const w = this.board.clientWidth || 1;
    const h = this.board.clientHeight || 1;
    const B = this.bounds;
    this.fitScale = Math.min(w / (B.x1 - B.x0), h / (B.y1 - B.y0)) * 0.96;
    this.scale = this.fitScale;
    this.cx = (B.x0 + B.x1) / 2;
    this.cy = (B.y0 + B.y1) / 2;
    this.layout();
  }

  private zoomBy(f: number, px?: number, py?: number): void {
    const w = this.board.clientWidth;
    const h = this.board.clientHeight;
    px ??= w / 2;
    py ??= h / 2;
    // Keep the map point under the cursor fixed.
    const mx = this.cx + (px - w / 2) / this.scale;
    const my = this.cy + (py - h / 2) / this.scale;
    this.scale = Math.min(this.fitScale * 8, Math.max(this.fitScale * 0.9, this.scale * f));
    this.cx = mx - (px - w / 2) / this.scale;
    this.cy = my - (py - h / 2) / this.scale;
    this.layout();
  }

  private toBoard(x: number, y: number): { x: number; y: number } {
    return { x: (x - this.cx) * this.scale + this.board.clientWidth / 2, y: (y - this.cy) * this.scale + this.board.clientHeight / 2 };
  }

  private layout(): void {
    // Keep the island from being dragged out of sight.
    const B = this.bounds;
    this.cx = Math.min(B.x1, Math.max(B.x0, this.cx));
    this.cy = Math.min(B.y1, Math.max(B.y0, this.cy));
    const o = this.toBoard(0, 0);
    this.stage.style.transform = `translate(${o.x}px, ${o.y}px) scale(${this.scale})`;

    // Pins always show; names only where they don't collide with one already placed.
    const placed: Array<{ x0: number; y0: number; x1: number; y1: number }> = [];
    const w = this.board.clientWidth;
    const h = this.board.clientHeight;
    for (const pin of this.pins) {
      const p = this.toBoard(pin.x, pin.y);
      const inside = p.x > -40 && p.y > -40 && p.x < w + 40 && p.y < h + 40;
      pin.el.style.display = inside ? '' : 'none';
      if (!inside) continue;
      const forest = pin.place.kind === 'forest';
      const tw = pin.place.label.length * (forest ? 11 : pin.place.major ? 8.6 : 7.4) + 14;
      // Area names (no pin) slide inward instead of hanging off the edge.
      if (forest) p.x = Math.min(w - tw / 2 - 4, Math.max(tw / 2 + 4, p.x));
      pin.el.style.left = `${p.x}px`;
      pin.el.style.top = `${p.y}px`;
      const box = forest
        ? { x0: p.x - tw / 2, y0: p.y - 10, x1: p.x + tw / 2, y1: p.y + 10 }
        : { x0: p.x - tw / 2, y0: p.y + 10, x1: p.x + tw / 2, y1: p.y + 32 };
      const pinBox = { x0: p.x - 12, y0: p.y - 12, x1: p.x + 12, y1: p.y + 12 };
      const hit = (b: typeof box) => placed.some((q) => b.x0 < q.x1 && b.x1 > q.x0 && b.y0 < q.y1 && b.y1 > q.y0);
      const showName = !hit(box) && box.x0 > 2 && box.x1 < w - 2;
      pin.el.classList.toggle('no-name', !showName);
      if (!forest) placed.push(pinBox);
      if (showName) placed.push(box);
    }
    this.placePlayer();
  }

  private lastFace = 0;

  private placePlayer(face = this.lastFace): void {
    this.lastFace = face;
    const m = this.questMarker;
    this.questPin.classList.toggle('hidden', !m);
    if (m) {
      const mp = this.map.toMap(m.x, m.z);
      const b = this.toBoard(mp.x, mp.y);
      this.questPin.style.left = `${b.x}px`;
      this.questPin.style.top = `${b.y}px`;
      const r = Math.max(26, m.radius * this.map.pxPerUnit * this.scale * 2);
      this.questPin.style.setProperty('--r', `${r}px`);
    }
    const p = this.toBoard(this.playerMap.x, this.playerMap.y);
    this.player.style.left = `${p.x}px`;
    this.player.style.top = `${p.y}px`;
    this.player.style.transform = `translate(-50%, -50%) rotate(${face}rad)`;
  }
}

