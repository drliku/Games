import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { sim } from '../game/sim';
import { useGame } from '../game/store';
import { U } from './shared';

/** Suspended particles and god rays, visible when the camera is below the surface. */
export function UnderwaterFX() {
  const quality = useGame((s) => s.quality);
  const { camera } = useThree();
  const count = quality === 'low' ? 500 : quality === 'medium' ? 1200 : 2200;
  const raysRef = useRef<THREE.Group>(null);

  const particles = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const rnd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = Math.random() * 24;
      pos[i * 3 + 1] = Math.random() * 12;
      pos[i * 3 + 2] = Math.random() * 24;
      rnd[i] = Math.random();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: U.uTime, uCam: { value: new THREE.Vector3() }, uLight: U.uLight, uColor: U.uUnderwaterColor },
      vertexShader: /* glsl */ `
        uniform float uTime; uniform vec3 uCam; uniform float uLight;
        attribute float aRnd; varying float vA;
        void main() {
          vec3 p = position + vec3(sin(uTime * 0.2 + aRnd * 30.0) * 0.4, uTime * 0.05 * (aRnd - 0.3), cos(uTime * 0.17 + aRnd * 20.0) * 0.4);
          vec3 box = vec3(24.0, 12.0, 24.0);
          p = mod(p - uCam + box * 0.5, box) - box * 0.5 + uCam;
          p.y = min(p.y, -0.1);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = min(9.0, (1.0 + aRnd * 1.6) * (16.0 / -mv.z));
          vA = (0.25 + 0.5 * aRnd) * (0.3 + 0.7 * uLight) * smoothstep(14.0, 2.0, -mv.z);
        }`,
      fragmentShader: /* glsl */ `
        varying float vA; uniform vec3 uColor;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          gl_FragColor = vec4(mix(vec3(0.9, 0.95, 0.85), uColor * 2.0, 0.3), vA * smoothstep(0.5, 0.1, d));
        }`,
      transparent: true,
      depthWrite: false,
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    return pts;
  }, [count]);

  const rayMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: U.uTime, uSunIntensity: U.uSunIntensity, uCloudCover: U.uCloudCover, uSunColor: U.uSunColor },
        vertexShader: /* glsl */ `
          varying vec2 vUv; varying vec3 vW;
          void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: /* glsl */ `
          uniform float uTime; uniform float uSunIntensity; uniform float uCloudCover; uniform vec3 uSunColor;
          varying vec2 vUv; varying vec3 vW;
          void main() {
            float stripes = 0.5 + 0.5 * sin(vUv.x * 18.0 + sin(uTime * 0.4 + vW.x * 0.3) * 2.0 + uTime * 0.25);
            stripes *= 0.5 + 0.5 * sin(vUv.x * 7.0 - uTime * 0.31 + vW.z * 0.2);
            float edge = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x);
            float fade = smoothstep(0.0, 0.6, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
            float a = stripes * edge * fade * 0.09 * min(uSunIntensity, 2.5) * clamp(1.0 - uCloudCover * 0.8, 0.15, 1.0);
            gl_FragColor = vec4(mix(vec3(0.85, 0.97, 1.0), uSunColor, 0.3), a);
          }`,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [],
  );

  const rays = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ ox: (Math.random() - 0.5) * 18, oz: (Math.random() - 0.5) * 18, w: 0.6 + Math.random() * 1.6, seed: i })), []);

  useFrame(() => {
    const under = camera.position.y < 0.02;
    particles.visible = under;
    (particles.material as THREE.ShaderMaterial).uniforms.uCam.value.copy(camera.position);
    const g = raysRef.current;
    if (g) {
      g.visible = under;
      if (under) {
        const sd = U.uSunDir.value;
        g.children.forEach((c, i) => {
          const r = rays[i];
          c.position.set(Math.round(camera.position.x / 4) * 4 + r.ox, -6, Math.round(camera.position.z / 4) * 4 + r.oz);
          // slant towards the sun and billboard around the vertical axis
          c.rotation.set(0, Math.atan2(camera.position.x - c.position.x, camera.position.z - c.position.z), 0);
          c.rotateOnWorldAxis(new THREE.Vector3(sd.z, 0, -sd.x).normalize(), Math.min(0.5, (1 - sd.y) * 0.5));
        });
      }
    }
  });

  return (
    <>
      <primitive object={particles} />
      <group ref={raysRef}>
        {rays.map((r) => (
          <mesh key={r.seed} material={rayMat} scale={[r.w, 12, 1]}>
            <planeGeometry args={[1, 1]} />
          </mesh>
        ))}
      </group>
    </>
  );
}

/** Falling rain streaks around the camera. */
export function Rain() {
  const quality = useGame((s) => s.quality);
  const weather = useGame((s) => s.weather);
  const { camera } = useThree();
  const count = quality === 'low' ? 1500 : quality === 'medium' ? 3500 : 6000;

  const lines = useMemo(() => {
    const pos = new Float32Array(count * 6);
    for (let i = 0; i < count; i++) {
      const x = Math.random() * 40;
      const y = Math.random() * 20;
      const z = Math.random() * 40;
      pos.set([x, y, z, x, y, z], i * 6);
    }
    const end = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      end[i * 2] = 0;
      end[i * 2 + 1] = 1;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: U.uTime, uCam: { value: new THREE.Vector3() }, uWind: U.uWind, uRain: U.uRain, uLight: U.uLight },
      vertexShader: /* glsl */ `
        uniform float uTime; uniform vec3 uCam; uniform float uWind;
        attribute float aEnd; varying float vEnd;
        void main() {
          vec3 p = position;
          p.y -= uTime * 14.0;
          p.x += uTime * uWind * 4.0;
          vec3 box = vec3(40.0, 20.0, 40.0);
          p = mod(p - uCam + box * 0.5, box) - box * 0.5 + uCam;
          p.y -= aEnd * 0.45;
          p.x += aEnd * uWind * 0.12;
          vEnd = aEnd;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uRain; uniform float uLight; varying float vEnd;
        void main() { gl_FragColor = vec4(vec3(0.75, 0.8, 0.88) * (0.4 + 0.6 * uLight), 0.28 * uRain * (1.0 - vEnd * 0.6)); }`,
      transparent: true,
      depthWrite: false,
    });
    const ls = new THREE.LineSegments(geo, mat);
    ls.frustumCulled = false;
    return ls;
  }, [count]);

  useFrame(() => {
    lines.visible = U.uRain.value > 0.02 && camera.position.y > 0.05;
    (lines.material as THREE.ShaderMaterial).uniforms.uCam.value.copy(camera.position);
  });

  if (weather !== 'rain' && U.uRain.value < 0.02) return null;
  return <primitive object={lines} />;
}

/** Water droplets thrown up by splashes. */
export function Splashes() {
  const N = 260;
  const state = useMemo(() => ({ vel: new Float32Array(N * 3), life: new Float32Array(N), next: 0, seen: -1 }), []);
  const points = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3).fill(-999), 3));
    const mat = new THREE.PointsMaterial({ color: '#e8f4f8', size: 0.06, transparent: true, opacity: 0.8, depthWrite: false });
    const p = new THREE.Points(geo, mat);
    p.frustumCulled = false;
    return p;
  }, []);
  const lastRippleT = useRef<number[]>(sim.ripples.map((r) => r.t));

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const pos = points.geometry.attributes.position as THREE.BufferAttribute;
    // spawn on new ripples
    sim.ripples.forEach((r, i) => {
      if (r.t !== lastRippleT.current[i]) {
        lastRippleT.current[i] = r.t;
        const n = Math.round(6 + r.strength * 16);
        for (let k = 0; k < n; k++) {
          const j = state.next;
          state.next = (state.next + 1) % N;
          const a = Math.random() * Math.PI * 2;
          const sp = (0.4 + Math.random() * 1.2) * r.strength;
          state.vel[j * 3] = Math.cos(a) * sp;
          state.vel[j * 3 + 1] = (1.5 + Math.random() * 2.5) * Math.min(1.4, r.strength);
          state.vel[j * 3 + 2] = Math.sin(a) * sp;
          state.life[j] = 1;
          pos.setXYZ(j, r.x + Math.cos(a) * 0.05, 0.02, r.z + Math.sin(a) * 0.05);
        }
      }
    });
    for (let j = 0; j < N; j++) {
      if (state.life[j] <= 0) continue;
      state.vel[j * 3 + 1] -= 9.8 * dt;
      const y = pos.getY(j) + state.vel[j * 3 + 1] * dt;
      pos.setXYZ(j, pos.getX(j) + state.vel[j * 3] * dt, y, pos.getZ(j) + state.vel[j * 3 + 2] * dt);
      if (y < -0.05) {
        state.life[j] = 0;
        pos.setY(j, -999);
      }
    }
    pos.needsUpdate = true;
  });

  return <primitive object={points} />;
}

/** Gradient "sky" seen from underwater: bright towards the surface, dark towards the depths. */
export function UnderwaterBackdrop() {
  const { camera } = useThree();
  const mesh = useMemo(() => {
    const mat = new THREE.ShaderMaterial({
      uniforms: { uColor: U.uUnderwaterColor, uSunColor: U.uSunColor, uLight: U.uLight, uSunDir: U.uSunDir },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() { vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform vec3 uSunColor; uniform float uLight; uniform vec3 uSunDir;
        varying vec3 vDir;
        void main() {
          vec3 d = normalize(vDir);
          vec3 deep = uColor * 0.28;
          vec3 high = uColor * 1.9 + uSunColor * 0.12 * uLight;
          vec3 col = mix(deep, uColor, smoothstep(-0.7, 0.0, d.y));
          col = mix(col, high, smoothstep(0.0, 0.8, d.y));
          col += uSunColor * pow(max(dot(d, normalize(uSunDir)), 0.0), 6.0) * 0.25 * uLight;
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    const m = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 12), mat);
    m.frustumCulled = false;
    m.renderOrder = -1;
    return m;
  }, []);
  useFrame(() => {
    mesh.visible = camera.position.y < 0.02;
    mesh.position.copy(camera.position);
  });
  return <primitive object={mesh} />;
}
