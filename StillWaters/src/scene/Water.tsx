import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { sim } from '../game/sim';
import { useGame } from '../game/store';
import { SKY_GLSL, U } from './shared';
import { WORLD_CENTER_Z, WORLD_SIZE } from './Terrain';

/** Keep in sync with waveHeight() in game/math.ts */
const WAVE_GLSL = /* glsl */ `
float waveH(vec2 p, float t, float wind) {
  float amp = 0.012 + wind * 0.09;
  return amp * (sin(p.x * 0.21 + t * 0.9) * 0.5 + sin(p.y * 0.27 - t * 1.1 + p.x * 0.1) * 0.35
    + sin((p.x + p.y) * 0.55 + t * 1.7) * 0.15 + sin((p.x - p.y) * 1.1 - t * 2.3) * 0.08);
}
`;

const vert = /* glsl */ `
uniform float uTime;
uniform float uWind;
varying vec3 vWorld;
varying vec2 vUv;
${WAVE_GLSL}
#include <fog_pars_vertex>
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  float dist = length(wp.xz - cameraPosition.xz);
  wp.y += waveH(wp.xz, uTime, uWind) * (1.0 - smoothstep(60.0, 160.0, dist));
  vWorld = wp.xyz;
  vUv = uv;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;

const frag = /* glsl */ `
${SKY_GLSL}
uniform vec3 uWaterShallow;
uniform vec3 uWaterDeep;
uniform vec3 uUnderwaterColor;
uniform float uClarity;
uniform float uRain;
uniform float uLight;
uniform vec2 uFlow;
uniform sampler2D uDepthTex;
uniform vec4 uDepthRect;
uniform vec4 uRipples[12];
varying vec3 vWorld;
varying vec2 vUv;
${WAVE_GLSL}
#include <fog_pars_fragment>

vec2 waveGrad(vec2 p, float t, float wind) {
  float e = 0.15;
  float h = waveH(p, t, wind);
  return vec2(waveH(p + vec2(e, 0.0), t, wind) - h, waveH(p + vec2(0.0, e), t, wind) - h) / e;
}

vec2 detailGrad(vec2 p, float t) {
  vec2 flow = uFlow * t;
  float s = 0.5 + uWind * 1.3;
  vec2 q1 = p * 0.9 - flow * 0.9 + vec2(t * 0.05, t * 0.03);
  vec2 q2 = p * 2.3 - flow * 1.3 + vec2(-t * 0.08, t * 0.06);
  vec2 q3 = p * 6.0 - flow * 2.0 + vec2(t * 0.15, -t * 0.12);
  float e = 0.05;
  float n0 = sNoise(q1) * 0.6 + sNoise(q2) * 0.3 + sNoise(q3) * 0.12;
  float nx = sNoise(q1 + vec2(e, 0.0)) * 0.6 + sNoise(q2 + vec2(e * 2.5, 0.0)) * 0.3 + sNoise(q3 + vec2(e * 6.6, 0.0)) * 0.12;
  float nz = sNoise(q1 + vec2(0.0, e)) * 0.6 + sNoise(q2 + vec2(0.0, e * 2.5)) * 0.3 + sNoise(q3 + vec2(0.0, e * 6.6)) * 0.12;
  return vec2(nx - n0, nz - n0) / e * 0.028 * s;
}

vec2 rainGrad(vec2 p, float t) {
  vec2 g = vec2(0.0);
  for (int k = 0; k < 2; k++) {
    vec2 cp = p * (k == 0 ? 1.3 : 2.1) + float(k) * 7.3;
    vec2 cell = floor(cp);
    vec2 f = fract(cp) - 0.5;
    float rnd = sHash(cell + float(k));
    vec2 off = vec2(sHash(cell + 3.1), sHash(cell + 5.7)) - 0.5;
    vec2 d = f - off * 0.6;
    float ph = fract(t * 0.9 + rnd);
    float r = length(d);
    float ring = sin((r - ph * 0.45) * 60.0) * smoothstep(0.08, 0.0, abs(r - ph * 0.45)) * (1.0 - ph);
    g += normalize(d + 1e-4) * ring * 0.6;
  }
  return g * uRain;
}

void main() {
  vec3 V = normalize(cameraPosition - vWorld);
  float t = uTime;
  vec2 p = vWorld.xz;
  vec2 grad = waveGrad(p, t, uWind) + detailGrad(p, t) + rainGrad(p, t);

  // expanding ripples from splashes, bobber and fish
  float rippleLight = 0.0;
  for (int i = 0; i < 12; i++) {
    vec4 r = uRipples[i];
    float age = t - r.z;
    if (age < 0.0 || age > 4.0) continue;
    vec2 d = p - r.xy;
    float dist = length(d);
    float front = age * 1.1;
    float env = smoothstep(0.9, 0.0, abs(dist - front)) * exp(-age * 0.9) * r.w;
    float w = sin((dist - front) * 14.0) * env;
    grad += normalize(d + 1e-4) * w * 0.35;
    rippleLight += max(w, 0.0) * 0.12;
  }

  vec3 N = normalize(vec3(-grad.x, 1.0, -grad.y));

  // depth below the surface from the baked terrain depth texture
  vec2 duv = (p - uDepthRect.xy) / uDepthRect.zw + 0.5;
  float depth = 12.0;
  if (duv.x > 0.0 && duv.x < 1.0 && duv.y > 0.0 && duv.y < 1.0) depth = texture2D(uDepthTex, duv).r * 16.0;

  vec3 L = normalize(uSunDir);
  bool under = cameraPosition.y < 0.0;

  if (!under) {
    float ndv = max(dot(N, V), 0.0);
    float fres = 0.02 + 0.98 * pow(1.0 - ndv, 5.0);
    vec3 R = reflect(-V, N);
    R.y = abs(R.y);
    vec3 refl = skyColor(R, false);
    float deepMix = smoothstep(0.0, 7.0, depth);
    vec3 body = mix(uWaterShallow, uWaterDeep, deepMix) * (0.25 + 0.75 * uLight);
    // light scattering in the water body
    body += uWaterShallow * 0.08 * max(dot(L, vec3(0.0, 1.0, 0.0)), 0.0) * uLight;
    vec3 col = mix(body, refl, fres * 0.9);
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 380.0) * 5.0 + pow(max(dot(N, H), 0.0), 60.0) * 0.12;
    float sunVis = clamp(1.0 - uCloudCover * 0.9, 0.05, 1.0);
    col += uSunColor * spec * min(uSunIntensity, 3.0) * sunVis;
    col += rippleLight * uLight;
    // shore foam
    float foam = smoothstep(0.12, 0.0, depth) * smoothstep(0.45, 0.8, sNoise(p * 4.0 + t * 0.3));
    foam += length(uFlow) * smoothstep(0.6, 1.0, sNoise(p * vec2(0.6, 2.0) - uFlow * t * 0.6)) * 0.25;
    col = mix(col, vec3(0.92) * (0.3 + 0.7 * uLight), clamp(foam, 0.0, 1.0) * 0.3);
    float clearDepth = mix(2.5, 9.0, uClarity);
    float alpha = max(mix(0.16, 0.8, smoothstep(0.0, clearDepth, depth)), mix(0.16, 0.97, fres));
    alpha = max(alpha, foam * 0.6);
    gl_FragColor = vec4(col, alpha);
  } else {
    // seen from below: Snell's window and total internal reflection
    vec3 Vd = -V;
    float up = max(Vd.y, 0.0);
    float window = smoothstep(0.62, 0.72, up + grad.x * 0.1);
    vec3 skyThrough = skyColor(normalize(refract(Vd, -N, 1.33) + vec3(0.0, 0.2, 0.0)), false) * 1.1;
    vec3 tir = uUnderwaterColor * 1.2;
    vec3 col = mix(tir, skyThrough, window);
    float sunSpot = pow(max(dot(normalize(refract(Vd, -N, 1.33)), L), 0.0), 40.0) * window;
    col += uSunColor * sunSpot * uSunIntensity * 0.6;
    col += rippleLight * 2.0;
    gl_FragColor = vec4(col, 0.96);
  }
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;

export function Water() {
  const quality = useGame((s) => s.quality);
  const seg = quality === 'low' ? 120 : quality === 'medium' ? 200 : 280;

  const depthTex = useMemo(() => {
    const N = 256;
    const data = new Uint8Array(N * N * 4);
    const t = sim.terrain;
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const x = (i / (N - 1) - 0.5) * WORLD_SIZE;
        const z = WORLD_CENTER_Z + (j / (N - 1) - 0.5) * WORLD_SIZE;
        const d = Math.max(0, Math.min(1, -t.height(x, z) / 16));
        const o = (j * N + i) * 4;
        data[o] = data[o + 1] = data[o + 2] = Math.round(d * 255);
        data[o + 3] = 255;
      }
    }
    const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }, []);

  const material = useMemo(() => {
    const ripples = Array.from({ length: 12 }, () => new THREE.Vector4(0, 0, -100, 0));
    const m = new THREE.ShaderMaterial({
      uniforms: {
        ...THREE.UniformsLib.fog,
        ...U,
        uDepthTex: { value: depthTex },
        uDepthRect: { value: new THREE.Vector4(0, WORLD_CENTER_Z, WORLD_SIZE, WORLD_SIZE) },
        uRipples: { value: ripples },
      },
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      side: THREE.DoubleSide,
      fog: true,
      depthWrite: false,
    });
    return m;
  }, [depthTex]);

  useFrame(({ camera }) => {
    const r = material.uniforms.uRipples.value as THREE.Vector4[];
    for (let i = 0; i < 12; i++) {
      const s = sim.ripples[i];
      r[i].set(s.x, s.z, s.t, s.strength);
    }
    // depthWrite only from above helps sorting of objects above water
    material.depthWrite = camera.position.y > 0.05;
  });

  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, -60]} material={material} renderOrder={2} frustumCulled={false}>
      <planeGeometry args={[1400, 1400, seg, seg]} />
    </mesh>
  );
}
