import { useMemo } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { sim } from '../game/sim';
import { useGame } from '../game/store';
import { ENVIRONMENTS } from '../game/data/environments';
import type { Placement } from '../game/terrain';
import { fbm, mulberry32 } from '../game/math';
import { applyUnderwaterShading } from './Terrain';
import { U } from './shared';

function colored(geo: THREE.BufferGeometry, color: string, jitter = 0, seed = 1): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  const n = g.attributes.position.count;
  const arr = new Float32Array(n * 3);
  const c = new THREE.Color(color);
  const r = mulberry32(seed);
  const t = new THREE.Color();
  for (let i = 0; i < n; i += 3) {
    t.copy(c).offsetHSL((r() - 0.5) * jitter * 0.1, 0, (r() - 0.5) * jitter);
    for (let k = 0; k < 3; k++) {
      arr[(i + k) * 3] = t.r;
      arr[(i + k) * 3 + 1] = t.g;
      arr[(i + k) * 3 + 2] = t.b;
    }
  }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return g;
}

function jitterVerts(geo: THREE.BufferGeometry, amt: number, seed: number) {
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const n = fbm(x * 1.7 + seed, z * 1.7 + y, 2) - 0.5;
    p.setXYZ(i, x * (1 + n * amt), y * (1 + n * amt * 0.6), z * (1 + n * amt));
  }
  geo.computeVertexNormals();
  return geo;
}

function pineGeometry() {
  const trunk = new THREE.CylinderGeometry(0.1, 0.18, 2, 6).translate(0, 1, 0);
  const c1 = new THREE.ConeGeometry(1.7, 3.2, 8).translate(0, 2.8, 0);
  const c2 = new THREE.ConeGeometry(1.3, 2.7, 8).translate(0, 4.2, 0);
  const c3 = new THREE.ConeGeometry(0.85, 2.1, 7).translate(0, 5.5, 0);
  return mergeGeometries([
    colored(trunk, '#5a4030', 0.1),
    colored(jitterVerts(c1, 0.25, 1), '#2d4a2a', 0.12, 2),
    colored(jitterVerts(c2, 0.25, 2), '#30502d', 0.12, 3),
    colored(jitterVerts(c3, 0.25, 3), '#355a31', 0.12, 4),
  ])!;
}

function broadleafGeometry() {
  const trunk = new THREE.CylinderGeometry(0.14, 0.24, 3.2, 6).translate(0, 1.6, 0);
  const parts = [colored(trunk, '#5b4634', 0.1)];
  const blobs: [number, number, number, number][] = [
    [0, 4.3, 0, 1.9],
    [1.0, 3.7, 0.4, 1.3],
    [-0.9, 3.9, -0.3, 1.4],
    [0.2, 5.2, -0.5, 1.2],
  ];
  blobs.forEach(([x, y, z, r], i) => {
    const b = jitterVerts(new THREE.IcosahedronGeometry(r, 1), 0.35, i * 3).translate(x, y, z);
    parts.push(colored(b, i % 2 ? '#4f7a32' : '#456f2c', 0.14, i + 7));
  });
  return mergeGeometries(parts)!;
}

function palmGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  const segs = 7;
  let x = 0;
  let y = 0;
  for (let i = 0; i < segs; i++) {
    const h = 1.0;
    const lean = 0.12 + i * 0.03;
    const cyl = new THREE.CylinderGeometry(0.16 - i * 0.012, 0.2 - i * 0.012, h * 1.05, 7);
    cyl.rotateZ(-lean);
    cyl.translate(x + Math.sin(lean) * h * 0.5, y + Math.cos(lean) * h * 0.5, 0);
    parts.push(colored(cyl, i % 2 ? '#8a7354' : '#7a6448', 0.05, i));
    x += Math.sin(lean) * h;
    y += Math.cos(lean) * h;
  }
  const topX = x;
  const topY = y;
  for (let f = 0; f < 9; f++) {
    const a = (f / 9) * Math.PI * 2;
    const pos: number[] = [];
    const L = 3.2;
    const S = 6;
    for (let s = 0; s < S; s++) {
      const t0 = s / S;
      const t1 = (s + 1) / S;
      const w0 = Math.sin(Math.PI * Math.min(1, t0 + 0.08)) * 0.45;
      const w1 = Math.sin(Math.PI * Math.min(1, t1 + 0.08)) * 0.45;
      const d0 = t0 * L;
      const d1 = t1 * L;
      const y0 = Math.sin(t0 * 1.6) * 0.9 - t0 * t0 * 2.2;
      const y1 = Math.sin(t1 * 1.6) * 0.9 - t1 * t1 * 2.2;
      pos.push(d0, y0, -w0, d1, y1, -w1, d0, y0, w0, d1, y1, -w1, d1, y1, w1, d0, y0, w0);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    g.rotateY(a);
    g.translate(topX, topY, 0);
    parts.push(colored(g, f % 2 ? '#3f7a34' : '#4a8a3a', 0.12, f + 20));
  }
  return mergeGeometries(parts)!;
}

function rockGeometry(seed: number) {
  const g = new THREE.IcosahedronGeometry(1, 1);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const n = 0.75 + fbm(x * 1.3 + seed, z * 1.3 + y * 1.1 + seed, 3) * 0.6;
    p.setXYZ(i, x * n * 1.1, y * n * 0.7, z * n);
  }
  g.computeVertexNormals();
  return g;
}

function bladesGeometry(blades: number, segs: number, width: number, seed: number, curve = 0.3) {
  const r = mulberry32(seed);
  const pos: number[] = [];
  for (let b = 0; b < blades; b++) {
    const a = r() * Math.PI * 2;
    const lean = (r() - 0.3) * curve;
    const h = 0.6 + r() * 0.4;
    const ox = (r() - 0.5) * 0.25;
    const oz = (r() - 0.5) * 0.25;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    for (let s = 0; s < segs; s++) {
      const t0 = s / segs;
      const t1 = (s + 1) / segs;
      const w0 = width * (1 - t0 * 0.85);
      const w1 = width * (1 - t1 * 0.85);
      const off0 = lean * t0 * t0;
      const off1 = lean * t1 * t1;
      const P = (t: number, w: number, off: number) => [ox + ca * off - sa * w, t * h, oz + sa * off + ca * w];
      const a0 = P(t0, -w0, off0);
      const a1 = P(t0, w0, off0);
      const b0 = P(t1, -w1, off1);
      const b1 = P(t1, w1, off1);
      pos.push(...a0, ...b0, ...a1, ...a1, ...b0, ...b1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** add a gentle sway to an instanced material, chaining any existing shader patch */
function addSway(mat: THREE.Material, amount: number, freq: number, useWind = true) {
  const prev = mat.onBeforeCompile.bind(mat);
  mat.onBeforeCompile = (shader, renderer) => {
    prev(shader, renderer);
    shader.uniforms.uTime = U.uTime;
    shader.uniforms.uWind = U.uWind;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uWind;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        {
          vec3 ip = vec3(0.0);
          #ifdef USE_INSTANCING
            ip = instanceMatrix[3].xyz;
          #endif
          float k = position.y * position.y;
          float w = ${useWind ? '(0.4 + uWind * 1.6)' : '1.0'};
          float ph = uTime * ${freq.toFixed(2)} + ip.x * 0.37 + ip.z * 0.29;
          transformed.x += sin(ph) * ${amount.toFixed(3)} * k * w;
          transformed.z += cos(ph * 0.8 + 1.3) * ${amount.toFixed(3)} * 0.6 * k * w;
        }`,
      );
  };
  const key = mat.customProgramCacheKey?.() ?? '';
  mat.customProgramCacheKey = () => key + `sway${amount}${freq}${useWind}`;
}

function Instances({
  geometry,
  material,
  items,
  transform,
  castShadow = false,
  receiveShadow = false,
  colors,
}: {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  items: Placement[];
  transform: (p: Placement, o: THREE.Object3D) => void;
  castShadow?: boolean;
  receiveShadow?: boolean;
  colors?: (p: Placement, i: number) => THREE.Color | null;
}) {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(geometry, material, Math.max(1, items.length));
    const o = new THREE.Object3D();
    items.forEach((p, i) => {
      o.position.set(0, 0, 0);
      o.rotation.set(0, 0, 0);
      o.scale.set(1, 1, 1);
      transform(p, o);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      const c = colors?.(p, i);
      if (c) m.setColorAt(i, c);
    });
    m.count = items.length;
    m.castShadow = castShadow;
    m.receiveShadow = receiveShadow;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geometry, material, items]);
  return <primitive object={mesh} />;
}

export function Vegetation() {
  const quality = useGame((s) => s.quality);
  const envId = useGame((s) => s.environment);
  const env = ENVIRONMENTS[envId];
  const L = sim.layout;
  const shadows = quality === 'high';

  const assets = useMemo(() => {
    const treeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true });
    const rockMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, flatShading: true });
    const uwRockMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, flatShading: true });
    applyUnderwaterShading(uwRockMat, 1);
    const plantMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, side: THREE.DoubleSide });
    applyUnderwaterShading(plantMat, 0.6);
    addSway(plantMat, 0.22, 0.9, false);
    const reedMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85, side: THREE.DoubleSide });
    addSway(reedMat, 0.08, 1.6);
    const grassMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, side: THREE.DoubleSide });
    addSway(grassMat, 0.12, 2.0);
    const lilyMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, side: THREE.DoubleSide });
    const coralMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75, flatShading: true });
    applyUnderwaterShading(coralMat, 0.9);
    const softCoralMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7, side: THREE.DoubleSide });
    applyUnderwaterShading(softCoralMat, 0.9);
    addSway(softCoralMat, 0.06, 0.8, false);

    const lily = new THREE.CircleGeometry(1, 18, 0.25, Math.PI * 2 - 0.5).rotateX(-Math.PI / 2);
    const branchParts: THREE.BufferGeometry[] = [];
    const rr = mulberry32(5);
    for (let i = 0; i < 9; i++) {
      const h = 0.5 + rr() * 0.7;
      const c = new THREE.CylinderGeometry(0.03, 0.06, h, 5).translate(0, h / 2, 0);
      c.rotateZ((rr() - 0.5) * 1.1);
      c.rotateY(rr() * Math.PI * 2);
      branchParts.push(c.index ? c.toNonIndexed() : c);
    }
    const branching = mergeGeometries(branchParts)!;
    branching.computeVertexNormals();
    const brain = jitterVerts(new THREE.SphereGeometry(0.6, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0.3, 9);
    const fan = new THREE.CircleGeometry(0.7, 16, 0, Math.PI).translate(0, 0.05, 0);
    const tubeParts: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 6; i++) {
      const h = 0.3 + rr() * 0.6;
      const c = new THREE.CylinderGeometry(0.08, 0.06, h, 7, 1, true).translate((rr() - 0.5) * 0.4, h / 2, (rr() - 0.5) * 0.4);
      tubeParts.push(c.toNonIndexed());
    }
    const tubes = mergeGeometries(tubeParts)!;
    tubes.computeVertexNormals();

    const cattail = mergeGeometries([
      bladesGeometry(6, 4, 0.025, 31, 0.25).toNonIndexed(),
      new THREE.CylinderGeometry(0.035, 0.035, 0.18, 6).translate(0.02, 1.0, 0).toNonIndexed(),
    ].map((g) => {
      g.deleteAttribute('uv');
      g.deleteAttribute('normal');
      return g;
    }))!;
    cattail.computeVertexNormals();

    return {
      treeMat, rockMat, uwRockMat, plantMat, reedMat, grassMat, lilyMat, coralMat, softCoralMat,
      pine: pineGeometry(),
      broadleaf: broadleafGeometry(),
      palm: palmGeometry(),
      rockA: rockGeometry(1),
      rockB: rockGeometry(7),
      plant: bladesGeometry(7, 5, 0.05, 11, 0.6),
      kelp: bladesGeometry(3, 8, 0.09, 17, 0.4),
      reed: cattail,
      grass: bladesGeometry(9, 3, 0.03, 23, 0.5),
      lily,
      branching, brain, fan, tubes,
    };
  }, []);

  const grassItems = useMemo(() => {
    const items: Placement[] = [];
    const r = mulberry32(99);
    const n = quality === 'low' ? 400 : quality === 'medium' ? 1200 : 2200;
    if (env.id === 'reef') return items;
    for (let i = 0, tries = 0; i < n && tries < n * 10; tries++) {
      const s = sim.terrain.spots[Math.floor(r() * sim.terrain.spots.length)];
      const a = r() * Math.PI * 2;
      const d = 1 + Math.sqrt(r()) * 30;
      const x = s.x + Math.cos(a) * d;
      const z = s.z + Math.sin(a) * d;
      const h = sim.terrain.height(x, z);
      if (h < 0.12) continue;
      // keep the immediate foreground clear
      if (Math.hypot(x - s.x, z - s.z) < 1.2) continue;
      items.push({ x, y: h, z, s: 0.25 + r() * 0.4, r: r() * 6.28, v: r() });
      i++;
    }
    return items;
  }, [quality, env.id]);

  const half = (arr: Placement[], k: number) => arr.filter((_, i) => i % 2 === k);
  const plantColor = new THREE.Color(env.underwater.plantColor);
  const tmpC = new THREE.Color();
  const coralPalette = ['#ff7f6e', '#ffb347', '#c86bd8', '#5ec8d8', '#f25c9a', '#e8e070', '#7bd88f', '#ff9a8a', '#a0a8ff'];
  const rockColor = (p: Placement) => tmpC.set(env.ground.rock).offsetHSL(0, -0.02, (p.v - 0.5) * 0.18);
  const coralGroups = [0, 1, 2, 3].map((k) => L.coral.filter((_, i) => i % 4 === k));

  const treeTransform = (p: Placement, o: THREE.Object3D) => {
    o.position.set(p.x, p.y - 0.15, p.z);
    o.rotation.y = p.r;
    const s = p.s * (env.id === 'mountain' ? 1.5 : 1.25);
    o.scale.set(s, s * (0.85 + p.v * 0.4), s);
  };

  return (
    <group>
      {env.trees.kind === 'pine' && <Instances geometry={assets.pine} material={assets.treeMat} items={L.trees} transform={treeTransform} castShadow={shadows} />}
      {env.trees.kind === 'broadleaf' && <Instances geometry={assets.broadleaf} material={assets.treeMat} items={L.trees} transform={treeTransform} castShadow={shadows} />}
      {env.trees.kind === 'mixed' && (
        <>
          <Instances geometry={assets.pine} material={assets.treeMat} items={half(L.trees, 0)} transform={treeTransform} castShadow={shadows} />
          <Instances geometry={assets.broadleaf} material={assets.treeMat} items={half(L.trees, 1)} transform={treeTransform} castShadow={shadows} />
        </>
      )}
      {env.trees.kind === 'palm' && (
        <Instances geometry={assets.palm} material={assets.treeMat} items={L.trees} transform={(p, o) => { treeTransform(p, o); o.scale.multiplyScalar(1.15); }} castShadow={shadows} />
      )}

      <Instances
        geometry={assets.rockA}
        material={assets.rockMat}
        items={L.shoreRocks}
        transform={(p, o) => { o.position.set(p.x, p.y - p.s * 0.2, p.z); o.rotation.set(p.v, p.r, 0); o.scale.setScalar(p.s); }}
        colors={rockColor}
        castShadow={shadows}
        receiveShadow={quality !== 'low'}
      />
      <Instances
        geometry={assets.rockB}
        material={assets.uwRockMat}
        items={L.rocks}
        transform={(p, o) => { o.position.set(p.x, p.y, p.z); o.rotation.set(p.v, p.r, 0); o.scale.setScalar(p.s); }}
        colors={(p) => (env.id === 'reef' ? tmpC.set('#c9b991').offsetHSL(0, 0, (p.v - 0.5) * 0.2) : rockColor(p))}
      />
      <Instances
        geometry={assets.rockA}
        material={assets.uwRockMat}
        items={L.boulders}
        transform={(p, o) => { o.position.set(p.x, p.y + p.s * 0.2, p.z); o.rotation.set(0, p.r, 0); o.scale.set(p.s * 1.3, p.s, p.s * 1.1); }}
        colors={rockColor}
      />
      <Instances
        geometry={env.id === 'reef' ? assets.kelp : assets.plant}
        material={assets.plantMat}
        items={L.plants}
        transform={(p, o) => { o.position.set(p.x, p.y, p.z); o.rotation.y = p.r; o.scale.set(1 + p.v * 0.6, p.s, 1 + p.v * 0.6); }}
        colors={(p) => tmpC.copy(plantColor).offsetHSL((p.v - 0.5) * 0.06, 0, (p.v - 0.5) * 0.15)}
      />
      {L.reeds.length > 0 && (
        <Instances
          geometry={assets.reed}
          material={assets.reedMat}
          items={L.reeds}
          transform={(p, o) => { o.position.set(p.x, p.y, p.z); o.rotation.y = p.r; o.scale.set(1.4, p.s - p.y, 1.4); }}
          colors={(p) => tmpC.set(p.v > 0.5 ? '#7d8a42' : '#6a7a38').offsetHSL(0, 0, (p.v - 0.5) * 0.12)}
        />
      )}
      {L.lilies.length > 0 && (
        <Instances
          geometry={assets.lily}
          material={assets.lilyMat}
          items={L.lilies}
          transform={(p, o) => { o.position.set(p.x, 0.025, p.z); o.rotation.y = p.r; o.scale.setScalar(p.s); }}
          colors={(p) => tmpC.set(p.v > 0.9 ? '#e9a0c0' : '#3f7a2f').offsetHSL(0, 0, (p.v - 0.5) * 0.12)}
        />
      )}
      {grassItems.length > 0 && (
        <Instances
          geometry={assets.grass}
          material={assets.grassMat}
          items={grassItems}
          transform={(p, o) => { o.position.set(p.x, p.y - 0.02, p.z); o.rotation.y = p.r; o.scale.set(1.5, p.s * 1.4, 1.5); }}
          colors={(p) => tmpC.set(env.ground.grass).offsetHSL((p.v - 0.5) * 0.05, 0.05, 0.02 + (p.v - 0.5) * 0.12)}
        />
      )}
      {env.underwater.coral && (
        <>
          <Instances
            geometry={assets.branching}
            material={assets.coralMat}
            items={coralGroups[0]}
            transform={(p, o) => { o.position.set(p.x, p.y, p.z); o.rotation.y = p.r; o.scale.setScalar(p.s * 1.4); }}
            colors={(p) => tmpC.set(coralPalette[Math.floor(p.v * coralPalette.length)])}
          />
          <Instances
            geometry={assets.brain}
            material={assets.coralMat}
            items={coralGroups[1]}
            transform={(p, o) => { o.position.set(p.x, p.y - 0.05, p.z); o.rotation.y = p.r; o.scale.set(p.s * 1.3, p.s * 0.9, p.s * 1.3); }}
            colors={(p) => tmpC.set(coralPalette[Math.floor(p.v * coralPalette.length)]).offsetHSL(0, -0.2, -0.05)}
          />
          <Instances
            geometry={assets.fan}
            material={assets.softCoralMat}
            items={coralGroups[2]}
            transform={(p, o) => { o.position.set(p.x, p.y, p.z); o.rotation.y = p.r; o.scale.setScalar(p.s * 1.4); }}
            colors={(p) => tmpC.set(coralPalette[(Math.floor(p.v * 40)) % coralPalette.length])}
          />
          <Instances
            geometry={assets.tubes}
            material={assets.softCoralMat}
            items={coralGroups[3]}
            transform={(p, o) => { o.position.set(p.x, p.y, p.z); o.rotation.y = p.r; o.scale.setScalar(p.s * 1.2); }}
            colors={(p) => tmpC.set(coralPalette[(Math.floor(p.v * 70)) % coralPalette.length])}
          />
        </>
      )}
    </group>
  );
}
