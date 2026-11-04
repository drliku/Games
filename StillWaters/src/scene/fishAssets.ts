import * as THREE from 'three';
import type { FishLook, Species } from '../game/types';
import { mulberry32 } from '../game/math';

/** Fish geometry is 1 unit long along +X (head at +0.5, tail fin to about -0.7). */
export function buildFishGeometry(look: FishLook): THREE.BufferGeometry {
  const N = 40;
  const M = 20;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const k = Math.log(0.5) / Math.log(look.snout > 0.5 ? 0.5 : 0.6);

  const profile = (u: number) => {
    const s = Math.pow(u, k);
    const exp = look.snout > 0.5 ? 0.35 : 0.6;
    return Math.pow(Math.max(0, Math.sin(Math.PI * s)), exp) + 0.16 * Math.pow(1 - u, 3);
  };
  const halfH = (u: number) => {
    let h = (look.height * profile(u)) / 2;
    // flattened duck-bill snout
    if (look.snout > 0 && u > 0.8) h *= 1 - look.snout * 0.45 * ((u - 0.8) / 0.2);
    return h;
  };
  const halfW = (u: number) => (look.width * profile(u)) / 2;

  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const x = u - 0.5;
    const h = halfH(u);
    const w = halfW(u);
    // slight hump: belly lower than back for deep-bodied fish
    const yc = -h * 0.08;
    for (let j = 0; j <= M; j++) {
      const a = (j / M) * Math.PI * 2;
      const sa = Math.sin(a);
      const y = yc + sa * h * (sa > 0 ? 1 : 0.92);
      const z = Math.cos(a) * w;
      pos.push(x, y, z);
      uv.push(u, 0.08 + 0.92 * (0.5 + 0.5 * sa));
    }
  }
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < M; j++) {
      const a = i * (M + 1) + j;
      const b = a + M + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  // tail cap
  const capC = pos.length / 3;
  pos.push(-0.5, -halfH(0) * 0.08, 0);
  uv.push(0, 0.5);
  for (let j = 0; j < M; j++) idx.push(capC, j + 1, j);

  const finV = 0.03;
  const addTri = (a: number[], b: number[], c: number[], u0 = 0.5) => {
    const base = pos.length / 3;
    pos.push(...a, ...b, ...c);
    uv.push(u0, finV, u0 + 0.02, finV, u0 + 0.04, finV);
    idx.push(base, base + 1, base + 2);
  };

  // tail fin (forked)
  const h0 = halfH(0.02);
  const th = look.height * 0.5;
  const len = 0.22;
  const notch = -0.5 - len * (1 - look.tailFork * 2.5);
  addTri([-0.48, h0, 0], [-0.5 - len, th, 0], [notch, 0, 0], 0.02);
  addTri([-0.48, h0, 0], [notch, 0, 0], [-0.48, -h0, 0], 0.02);
  addTri([-0.48, -h0, 0], [notch, 0, 0], [-0.5 - len, -th, 0], 0.02);

  const addDorsal = (d: [number, number, number], down = false) => {
    const S = 6;
    for (let s = 0; s < S; s++) {
      const u0 = d[0] + ((d[1] - d[0]) * s) / S;
      const u1 = d[0] + ((d[1] - d[0]) * (s + 1)) / S;
      const sign = down ? -1 : 1;
      const b0 = sign * halfH(u0) * 0.95;
      const b1 = sign * halfH(u1) * 0.95;
      const t0 = b0 + sign * d[2] * (0.35 + (0.65 * s) / S);
      const t1 = b1 + sign * d[2] * (0.35 + (0.65 * (s + 1)) / S);
      const x0 = u0 - 0.5;
      const x1 = u1 - 0.5;
      addTri([x0, b0, 0], [x1, b1, 0], [x0 - 0.02, t0, 0], u0);
      addTri([x1, b1, 0], [x1 - 0.02, t1, 0], [x0 - 0.02, t0, 0], u0);
    }
  };
  addDorsal(look.dorsal);
  if (look.dorsal2) addDorsal(look.dorsal2);
  // anal fin
  addDorsal([0.14, 0.3, look.height * 0.28], true);
  // pelvic fins
  const pu = 0.55;
  const ph = -halfH(pu) * 0.9;
  for (const s of [-1, 1]) {
    addTri([pu - 0.5, ph, s * 0.01], [pu - 0.58, ph - look.height * 0.25, s * look.width * 0.4], [pu - 0.62, ph, s * 0.01], 0.55);
  }
  // pectoral fins
  const pcu = 0.76;
  const pch = -halfH(pcu) * 0.35;
  for (const s of [-1, 1]) {
    const zb = s * halfW(pcu) * 0.95;
    addTri([pcu - 0.5, pch + 0.02, zb], [pcu - 0.5, pch - 0.02, zb], [pcu - 0.66, pch - look.height * 0.15, zb + s * look.width * 0.55], 0.75);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

export function buildFishTexture(sp: Species): THREE.CanvasTexture {
  const W = 512;
  const H = 256;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d')!;
  const L = sp.look;
  const rand = mulberry32(sp.id.length * 977 + sp.id.charCodeAt(0));
  const fy = (f: number) => f * H;
  const bodyEnd = 0.92;

  const grad = g.createLinearGradient(0, 0, 0, fy(bodyEnd));
  grad.addColorStop(0, L.back);
  grad.addColorStop(0.28, L.back);
  grad.addColorStop(0.48, L.side);
  grad.addColorStop(0.68, L.side);
  grad.addColorStop(0.85, L.belly);
  grad.addColorStop(1, L.belly);
  g.fillStyle = grad;
  g.fillRect(0, 0, W, fy(bodyEnd));

  // fin strip
  g.fillStyle = L.fin;
  g.fillRect(0, fy(bodyEnd), W, H - fy(bodyEnd));
  g.globalAlpha = 0.25;
  g.fillStyle = '#000';
  for (let x = 0; x < W; x += 6) g.fillRect(x, fy(bodyEnd), 1, H);
  g.globalAlpha = 1;

  const dot = (x: number, y: number, r: number, color: string, alpha = 1) => {
    g.globalAlpha = alpha;
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, y, r, r * 0.9, 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
  };
  const band = (f: number, thick: number, color: string, alpha: number) => {
    const gr = g.createLinearGradient(0, fy(f - thick), 0, fy(f + thick));
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(0.5, color);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = alpha;
    g.fillStyle = gr;
    g.fillRect(W * 0.05, fy(f - thick), W * 0.85, fy(thick * 2));
    g.globalAlpha = 1;
  };
  const scales = (color: string, alpha: number, size: number) => {
    g.globalAlpha = alpha;
    g.strokeStyle = color;
    g.lineWidth = 1.2;
    for (let y = 0; y < fy(bodyEnd); y += size * 0.7) {
      const off = (Math.round(y / (size * 0.7)) % 2) * size * 0.5;
      for (let x = W * 0.08 + off; x < W * 0.8; x += size) {
        g.beginPath();
        g.arc(x, y, size * 0.55, -Math.PI / 2, Math.PI / 2);
        g.stroke();
      }
    }
    g.globalAlpha = 1;
  };

  switch (L.pattern) {
    case 'trout':
      band(0.52, 0.09, L.accent, 0.85);
      for (let i = 0; i < 220; i++) {
        const x = rand() * W * 0.95;
        const y = fy(rand() * 0.6);
        dot(x, y, 1.5 + rand() * 2.5, '#1a1a14', 0.85);
      }
      if (sp.id === 'brown_trout') {
        for (let i = 0; i < 40; i++) {
          const x = W * (0.2 + rand() * 0.6);
          const y = fy(0.4 + rand() * 0.2);
          dot(x, y, 5, '#f4e6c4', 0.8);
          dot(x, y, 3, L.accent, 1);
        }
      }
      break;
    case 'char':
      for (let i = 0; i < 120; i++) dot(rand() * W * 0.9, fy(0.1 + rand() * 0.55), 2 + rand() * 2.5, L.accent, 0.75);
      break;
    case 'bars':
      for (let i = 0; i < 7; i++) {
        const x = W * (0.25 + i * 0.085);
        const gr = g.createLinearGradient(0, 0, 0, fy(0.65));
        gr.addColorStop(0, L.accent);
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr;
        g.globalAlpha = 0.75;
        g.beginPath();
        g.moveTo(x - 10, 0);
        g.lineTo(x + 12, 0);
        g.lineTo(x + 4 + (i % 2) * 4, fy(0.66));
        g.lineTo(x - 6, fy(0.66));
        g.fill();
        g.globalAlpha = 1;
      }
      break;
    case 'pike':
      for (let i = 0; i < 160; i++) {
        const x = rand() * W * 0.85 + W * 0.05;
        const y = fy(0.12 + rand() * 0.55);
        g.globalAlpha = 0.7;
        g.fillStyle = L.accent;
        g.beginPath();
        g.ellipse(x, y, 7 + rand() * 4, 3, rand() * 0.6 - 0.3, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
      break;
    case 'carp':
      scales(L.accent, 0.45, 18);
      break;
    case 'bass':
      for (let i = 0; i < 26; i++) {
        const x = W * (0.12 + i * 0.03);
        dot(x, fy(0.5 + (rand() - 0.5) * 0.06), 8 + rand() * 7, L.accent, 0.6);
      }
      scales('#000', 0.08, 12);
      break;
    case 'grayling':
      scales('#2a2f35', 0.18, 10);
      for (let i = 0; i < 25; i++) dot(W * (0.55 + rand() * 0.3), fy(0.3 + rand() * 0.3), 2.5, L.accent, 0.8);
      break;
    case 'sunfish':
      for (let i = 0; i < 7; i++) {
        g.globalAlpha = 0.25;
        g.fillStyle = '#1f2a1a';
        g.fillRect(W * (0.2 + i * 0.09), 0, 14, fy(0.7));
      }
      g.globalAlpha = 1;
      dot(W * 0.8, fy(0.42), 12, '#141a2a', 0.95);
      break;
    case 'coraltrout':
      for (let i = 0; i < 700; i++) dot(rand() * W, fy(rand() * 0.9), 1.2 + rand() * 1.3, L.accent, 0.95);
      break;
    case 'emperor':
      scales('#5a5030', 0.25, 12);
      for (let i = 0; i < 160; i++) dot(W * (0.1 + rand() * 0.7), fy(0.2 + rand() * 0.55), 1.8, L.accent, 0.8);
      g.strokeStyle = L.accent;
      g.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.moveTo(W * 0.92, fy(0.42 + i * 0.05));
        g.lineTo(W * 0.98, fy(0.5 + i * 0.07));
        g.stroke();
      }
      break;
    case 'trevally':
      for (let i = 0; i < 70; i++) dot(W * (0.3 + rand() * 0.6), fy(0.15 + rand() * 0.45), 1.5, L.accent, 0.8);
      band(0.5, 0.25, '#d9c27a', 0.15);
      break;
    case 'snapper':
      scales('#3a1510', 0.25, 12);
      break;
    case 'spots':
      for (let i = 0; i < 140; i++) dot(W * (0.08 + rand() * 0.8), fy(0.08 + rand() * 0.62), 2 + rand() * 3, L.accent, 0.8);
      break;
    case 'stripes':
      for (let i = 0; i < 4; i++) band(0.22 + i * 0.13, 0.025, L.accent, 0.85);
      break;
    case 'mottled':
      for (let i = 0; i < 90; i++) {
        g.globalAlpha = 0.35 + rand() * 0.3;
        g.fillStyle = L.accent;
        g.beginPath();
        g.ellipse(W * (0.05 + rand() * 0.85), fy(rand() * 0.8), 6 + rand() * 16, 4 + rand() * 9, rand() * Math.PI, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
      break;
    case 'bands':
      for (let i = 0; i < 6; i++) {
        g.globalAlpha = 0.8;
        g.fillStyle = L.accent;
        g.fillRect(W * (0.12 + i * 0.13), 0, W * 0.035, fy(0.92));
      }
      g.globalAlpha = 1;
      break;
    case 'gradient': {
      const gr = g.createLinearGradient(0, 0, W, 0);
      gr.addColorStop(0, L.fin);
      gr.addColorStop(0.5, 'rgba(0,0,0,0)');
      gr.addColorStop(1, L.accent);
      g.globalAlpha = 0.55;
      g.fillStyle = gr;
      g.fillRect(0, 0, W, fy(0.92));
      g.globalAlpha = 1;
      scales('#000', 0.12, 14);
      break;
    }
    case 'plain':
      break;
  }

  // gill cover
  g.strokeStyle = 'rgba(0,0,0,0.35)';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(W * 0.78, fy(0.5), fy(0.32), -0.9, 0.9);
  g.stroke();
  // eye
  dot(W * 0.925, fy(0.4), 9, '#e3c76b', 1);
  dot(W * 0.925, fy(0.4), 6, '#0b0b0b', 1);
  dot(W * 0.928, fy(0.385), 1.8, '#ffffff', 0.9);
  // mouth line
  g.strokeStyle = 'rgba(0,0,0,0.5)';
  g.beginPath();
  g.moveTo(W, fy(0.5));
  g.lineTo(W * (sp.id === 'largemouth_bass' ? 0.9 : 0.95), fy(0.55));
  g.stroke();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const textureCache = new Map<string, THREE.CanvasTexture>();
export function getFishTexture(sp: Species) {
  let t = textureCache.get(sp.id);
  if (!t) {
    t = buildFishTexture(sp);
    textureCache.set(sp.id, t);
  }
  return t;
}

/** Standard material with a swimming bend injected in the vertex shader. */
export function createFishMaterial(sp: Species, instanced: boolean) {
  const mat = new THREE.MeshStandardMaterial({
    map: getFishTexture(sp),
    roughness: 0.42,
    metalness: 0.12,
    side: THREE.DoubleSide,
  });
  const swim = { value: new THREE.Vector2(0, 0.06) };
  mat.userData.swim = swim;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSwim = swim;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        ${instanced ? 'attribute vec2 aSwim;' : 'uniform vec2 uSwim;'}`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec2 sw = ${instanced ? 'aSwim' : 'uSwim'};
        float bw = smoothstep(0.3, -0.6, transformed.x);
        transformed.z += sin(sw.x - transformed.x * 7.0) * sw.y * bw * bw * 1.6;
        transformed.z += sin(sw.x) * sw.y * 0.12 * smoothstep(0.2, 0.5, transformed.x);`,
      );
  };
  mat.customProgramCacheKey = () => (instanced ? 'fish-i' : 'fish-s');
  return mat;
}
