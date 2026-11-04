import {
  AIRFIELD, beachWidth, BUILDINGS, coastRadius, LAKES, lakeRadius, PLAZA, POND, RANCH, sampledPaths, type Place, type PlaceKind, type Rect,
} from '../world/Layout';
import type { MapDot } from '../world/World';
import type { PlaneSlot } from '../world/AirfieldData';

/** The Brain Maze brand colours. */
export const BRAND = {
  coral: '#F2776B',
  coralDark: '#D95A50',
  coralDeep: '#B9473F',
  navy: '#26305A',
  navySoft: '#34407A',
  cream: '#FFF3EA',
  peach: '#F9B7A6',
  blossom: '#FFD0D4',
};

export const PLACE_ICONS: Record<PlaceKind, string> = {
  museum: '🦖',
  teeth: '🦷',
  lab: '🔬',
  observatory: '🔭',
  stable: '🐴',
  plaza: '⛲',
  pond: '🐟',
  lake: '💧',
  forest: '🌲',
  airfield: '✈️',
  tower: '📡',
  hangar: '🛩️',
  beach: '🏖️',
  garden: '🥕',
  well: '🪣',
};

export interface MapData {
  extent: number;
  dots: MapDot[];
  places: Place[];
  slots: PlaneSlot[];
}

/**
 * Paints the whole island once, in the logo's coral-and-navy style: navy sea,
 * coral land, cream roads, darker coral woods, navy buildings. The
 * minimap and the full map both draw from this picture.
 */
export class MapRenderer {
  readonly canvas: HTMLCanvasElement;
  readonly size: number;
  readonly extent: number;

  constructor(private data: MapData, size = 2048) {
    this.size = size;
    this.extent = data.extent;
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.canvas.height = size;
    this.paint();
  }

  /** World position → map canvas pixels. */
  toMap(x: number, z: number): { x: number; y: number } {
    const k = this.size / this.extent;
    return { x: (x + this.extent / 2) * k, y: (z + this.extent / 2) * k };
  }

  get pxPerUnit(): number {
    return this.size / this.extent;
  }

  private paint(): void {
    const g = this.canvas.getContext('2d')!;
    const k = this.pxPerUnit;
    const P = (x: number, z: number) => this.toMap(x, z);

    // Sea with soft wave dashes.
    g.fillStyle = BRAND.navy;
    g.fillRect(0, 0, this.size, this.size);
    g.strokeStyle = 'rgba(255,255,255,0.07)';
    g.lineWidth = Math.max(1.5, k * 0.5);
    g.lineCap = 'round';
    for (let y = 20; y < this.size; y += 46) {
      for (let x = ((y / 46) % 2) * 40; x < this.size; x += 80) {
        g.beginPath();
        g.arc(x, y, 12, Math.PI * 1.15, Math.PI * 1.85);
        g.stroke();
      }
    }

    const coast = new Path2D();
    for (let i = 0; i <= 720; i++) {
      const a = (i / 720) * Math.PI * 2;
      const r = coastRadius(a);
      const p = P(Math.cos(a) * r, Math.sin(a) * r);
      if (i) coast.lineTo(p.x, p.y);
      else coast.moveTo(p.x, p.y);
    }
    coast.closePath();

    // Shallow-water halo, beach, land.
    g.strokeStyle = BRAND.navySoft;
    g.lineWidth = 9 * k;
    g.stroke(coast);
    g.fillStyle = BRAND.peach;
    g.fill(coast);
    g.save();
    g.clip(coast);
    g.strokeStyle = BRAND.coral;
    // Land = the coast shape shrunk by the beach width (a thick inner stroke would show the beach).
    g.fillStyle = BRAND.coral;
    const land = new Path2D();
    for (let i = 0; i <= 720; i++) {
      const a = (i / 720) * Math.PI * 2;
      const r = coastRadius(a) - beachWidth(a) - 0.8;
      const p = P(Math.cos(a) * r, Math.sin(a) * r);
      if (i) land.lineTo(p.x, p.y);
      else land.moveTo(p.x, p.y);
    }
    land.closePath();
    g.fill(land);

    // Gentle meadow texture.
    g.fillStyle = 'rgba(255,255,255,0.06)';
    for (let i = 0; i < 2600; i++) {
      const x = Math.random() * this.size;
      const y = Math.random() * this.size;
      g.beginPath();
      g.arc(x, y, Math.random() * 3 + 1, 0, Math.PI * 2);
      g.fill();
    }

    // Lakes with sandy rims.
    for (const l of LAKES) {
      const shape = (grow: number) => {
        const path = new Path2D();
        for (let i = 0; i <= 96; i++) {
          const a = (i / 96) * Math.PI * 2;
          const r = lakeRadius(l, a) + grow;
          const p = P(l.x + Math.cos(a) * r, l.z + Math.sin(a) * r);
          if (i) path.lineTo(p.x, p.y);
          else path.moveTo(p.x, p.y);
        }
        path.closePath();
        return path;
      };
      g.fillStyle = BRAND.peach;
      g.fill(shape(2.2));
      g.fillStyle = BRAND.navySoft;
      g.fill(shape(0));
      g.strokeStyle = 'rgba(255,255,255,0.35)';
      g.lineWidth = Math.max(1, k * 0.35);
      g.stroke(shape(-0.6));
    }
    {
      const p = P(POND.x, POND.z);
      g.fillStyle = BRAND.navySoft;
      g.beginPath();
      g.arc(p.x, p.y, POND.radius * k, 0, Math.PI * 2);
      g.fill();
    }

    // Airfield concrete and runway.
    const rect = (r: Rect, fill: string) => {
      const a = P(r.x0, r.z0);
      g.fillStyle = fill;
      g.fillRect(a.x, a.y, (r.x1 - r.x0) * k, (r.z1 - r.z0) * k);
    };
    rect(AIRFIELD.apron, '#FCD9CF');
    AIRFIELD.taxiways.forEach((t) => rect(t, '#FCD9CF'));
    g.strokeStyle = 'rgba(38,48,90,0.12)';
    g.lineWidth = 1;
    for (let x = AIRFIELD.apron.x0; x <= AIRFIELD.apron.x1; x += 10) {
      const a = P(x, AIRFIELD.apron.z0);
      const b = P(x, AIRFIELD.apron.z1);
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(b.x, b.y);
      g.stroke();
    }
    for (let z = AIRFIELD.apron.z0; z <= AIRFIELD.apron.z1; z += 10) {
      const a = P(AIRFIELD.apron.x0, z);
      const b = P(AIRFIELD.apron.x1, z);
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(b.x, b.y);
      g.stroke();
    }
    rect(AIRFIELD.runway, BRAND.navy);
    {
      const r = AIRFIELD.runway;
      const zc = (r.z0 + r.z1) / 2;
      g.strokeStyle = BRAND.cream;
      g.lineWidth = Math.max(2, k * 0.5);
      g.setLineDash([5 * k, 4 * k]);
      const a = P(r.x0 + 12, zc);
      const b = P(r.x1 - 12, zc);
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(b.x, b.y);
      g.stroke();
      g.setLineDash([]);
    }

    // Woods: every tree as a soft dot (shadow first, then crown).
    const dotColor: Record<MapDot['kind'], string> = {
      tree: '#E2675C',
      pine: '#CF5A51',
      blossom: BRAND.blossom,
      palm: '#E2675C',
      bush: '#EA6F64',
      rock: '#F7D2C6',
    };
    for (const d of this.data.dots) {
      const p = P(d.x, d.z);
      g.fillStyle = 'rgba(38,48,90,0.1)';
      g.beginPath();
      g.arc(p.x + k * 0.5, p.y + k * 0.6, Math.max(1.5, d.r * k), 0, Math.PI * 2);
      g.fill();
    }
    for (const d of this.data.dots) {
      const p = P(d.x, d.z);
      g.fillStyle = dotColor[d.kind];
      g.beginPath();
      g.arc(p.x, p.y, Math.max(1.5, d.r * k), 0, Math.PI * 2);
      g.fill();
    }

    // Roads: navy casing + cream fill.
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (const pass of [0, 1]) {
      for (const { def, pts } of sampledPaths()) {
        g.beginPath();
        pts.forEach((q, i) => {
          const p = P(q.x, q.z);
          if (i) g.lineTo(p.x, p.y);
          else g.moveTo(p.x, p.y);
        });
        g.strokeStyle = pass === 0 ? 'rgba(38,48,90,0.35)' : def.kind === 'stone' ? '#FFE7DC' : BRAND.cream;
        g.lineWidth = Math.max(pass === 0 ? 4 : 2.5, def.width * k * (pass === 0 ? 1.6 : 1.15));
        g.stroke();
      }
    }

    // Village plaza.
    {
      const p = P(PLAZA.x, PLAZA.z);
      g.fillStyle = BRAND.cream;
      g.beginPath();
      g.arc(p.x, p.y, PLAZA.radius * k, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = BRAND.navy;
      g.lineWidth = Math.max(2, k * 0.5);
      g.stroke();
    }

    // Buildings in navy.
    const block = (x: number, z: number, w: number, d: number, rot = 0) => {
      const p = P(x, z);
      g.save();
      g.translate(p.x, p.y);
      g.rotate(-rot);
      g.fillStyle = BRAND.navy;
      g.fillRect((-w / 2) * k, (-d / 2) * k, w * k, d * k);
      g.restore();
    };
    for (const b of BUILDINGS) {
      if (b.id === 'space-observatory') {
        const p = P(b.x, b.z);
        g.fillStyle = BRAND.navy;
        g.beginPath();
        g.arc(p.x, p.y, 3.6 * k, 0, Math.PI * 2);
        g.fill();
      } else block(b.x, b.z, 10, 8, b.rotY);
    }
    block((RANCH.x0 + RANCH.x1) / 2, RANCH.z0 + 1.3, RANCH.x1 - RANCH.x0, 2.6);
    block((RANCH.x0 + RANCH.x1) / 2, RANCH.z1 - 1.3, RANCH.x1 - RANCH.x0, 2.6);
    for (const h of AIRFIELD.hangars) block(h.x, h.z, h.w, h.d);
    block(AIRFIELD.tower.x, AIRFIELD.tower.z, 7, 7);
    block(AIRFIELD.terminal.x, AIRFIELD.terminal.z, 10, 18);

    // Jets as little navy silhouettes, nose toward the walkway.
    for (const s of this.data.slots) {
      const p = P(s.x, s.z);
      g.save();
      g.translate(p.x, p.y);
      g.rotate(s.row === 'north' ? 0 : Math.PI);
      const L = s.length * k;
      const W = s.span * k;
      g.fillStyle = BRAND.navy;
      g.beginPath();
      // Pointing down (+Z) before rotation.
      g.moveTo(0, L / 2);
      g.lineTo(W * 0.08, L * 0.1);
      g.lineTo(W / 2, -L * 0.12);
      g.lineTo(W / 2, -L * 0.22);
      g.lineTo(W * 0.08, -L * 0.18);
      g.lineTo(W * 0.2, -L * 0.48);
      g.lineTo(-W * 0.2, -L * 0.48);
      g.lineTo(-W * 0.08, -L * 0.18);
      g.lineTo(-W / 2, -L * 0.22);
      g.lineTo(-W / 2, -L * 0.12);
      g.lineTo(-W * 0.08, L * 0.1);
      g.closePath();
      g.fill();
      g.restore();
    }

    g.restore(); // coast clip

    // Crisp cream coastline.
    g.strokeStyle = BRAND.cream;
    g.lineWidth = Math.max(2, k * 0.6);
    g.stroke(coast);
  }
}
