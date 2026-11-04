import * as THREE from 'three';
import type { EnvironmentDef, TimeOfDay, Weather } from '../game/types';

/** Uniforms shared by sky, water, terrain and vegetation shaders. Mutated every frame. */
export const U = {
  uTime: { value: 0 },
  uSunDir: { value: new THREE.Vector3(0.3, 0.5, -0.8).normalize() },
  uSunColor: { value: new THREE.Color('#fff4e0') },
  uSunIntensity: { value: 2.5 },
  uSkyTop: { value: new THREE.Color('#4a86c8') },
  uSkyHorizon: { value: new THREE.Color('#cfe3f2') },
  uCloudCover: { value: 0.3 },
  uCloudColor: { value: new THREE.Color('#ffffff') },
  uStars: { value: 0 },
  uWind: { value: 0.25 },
  uRain: { value: 0 },
  uFlow: { value: new THREE.Vector2(0, 0) },
  uWaterShallow: { value: new THREE.Color('#3f8f8a') },
  uWaterDeep: { value: new THREE.Color('#0d3b4c') },
  uClarity: { value: 0.5 },
  uUnderwaterColor: { value: new THREE.Color('#1d5a63') },
  uLight: { value: 1 },
  uCamUnder: { value: 0 },
};

export interface AtmoTarget {
  sunDir: THREE.Vector3;
  sunColor: THREE.Color;
  sunIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  fogColor: THREE.Color;
  fogDensity: number;
  skyTop: THREE.Color;
  skyHorizon: THREE.Color;
  cloudCover: number;
  cloudColor: THREE.Color;
  stars: number;
  light: number;
  rain: number;
}

const c = (h: string) => new THREE.Color(h);

const TIME: Record<TimeOfDay, { el: number; az: [number, number]; sun: string; int: number; top: string; hor: string; fog: string; hs: string; hg: string; hi: number; cloud: string; light: number; stars: number }> = {
  morning: { el: 0.2, az: [-0.85, -0.55], sun: '#ffd2a1', int: 2.3, top: '#5d97d1', hor: '#f2d8c2', fog: '#cdd7dc', hs: '#c4d6e6', hg: '#5d5444', hi: 0.85, cloud: '#ffe8d8', light: 0.85, stars: 0 },
  afternoon: { el: 0.95, az: [0.45, 0.35], sun: '#fff6e6', int: 3.1, top: '#3a78c4', hor: '#c2dcef', fog: '#c4d6e4', hs: '#cfe0f0', hg: '#5f5a48', hi: 1.0, cloud: '#ffffff', light: 1, stars: 0 },
  sunset: { el: 0.07, az: [0.35, -0.95], sun: '#ff8f4a', int: 2.0, top: '#34497f', hor: '#ff9a63', fog: '#d89a80', hs: '#c4907e', hg: '#3d2d28', hi: 0.6, cloud: '#ffb08a', light: 0.6, stars: 0.1 },
  night: { el: 0.6, az: [-0.4, -0.85], sun: '#8fa6ff', int: 0.35, top: '#040915', hor: '#13203a', fog: '#0d1525', hs: '#2b3d63', hg: '#0a0c12', hi: 0.32, cloud: '#2a3550', light: 0.18, stars: 1 },
};

export function computeAtmo(time: TimeOfDay, weather: Weather, env: EnvironmentDef): AtmoTarget {
  const t = TIME[time];
  const sunDir = new THREE.Vector3(t.az[0], Math.sin(t.el) * 1.4, t.az[1]).normalize();
  const grey = time === 'night' ? c('#1a2030') : c(weather === 'rain' ? '#7a828c' : '#a3abb4');
  const mix = weather === 'clear' ? 0 : weather === 'cloudy' ? 0.55 : 0.78;
  const skyTop = c(t.top).lerp(grey, mix);
  const skyHorizon = c(t.hor).lerp(c(env.skyTint), time === 'afternoon' ? 0.4 : 0.1).lerp(grey, mix);
  const fogColor = c(t.fog).lerp(grey, mix * 0.9);
  const sunMul = weather === 'clear' ? 1 : weather === 'cloudy' ? 0.42 : 0.28;
  return {
    sunDir,
    sunColor: c(t.sun).lerp(c('#e8eef5'), mix * 0.5),
    sunIntensity: t.int * sunMul,
    hemiSky: c(t.hs).lerp(grey, mix * 0.6),
    hemiGround: c(t.hg),
    hemiIntensity: t.hi * (weather === 'clear' ? 1 : 1.15),
    fogColor,
    fogDensity: weather === 'rain' ? 0.0062 : weather === 'cloudy' ? 0.0038 : 0.0026,
    skyTop,
    skyHorizon,
    cloudCover: weather === 'clear' ? 0.28 : weather === 'cloudy' ? 0.78 : 0.96,
    cloudColor: c(t.cloud).lerp(grey, mix * 0.7),
    stars: t.stars * (weather === 'clear' ? 1 : weather === 'cloudy' ? 0.15 : 0),
    light: t.light * (weather === 'clear' ? 1 : weather === 'cloudy' ? 0.75 : 0.6),
    rain: weather === 'rain' ? 1 : 0,
  };
}

/** GLSL sky function shared by the sky dome and water reflections */
export const SKY_GLSL = /* glsl */ `
uniform vec3 uSkyTop;
uniform vec3 uSkyHorizon;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform float uSunIntensity;
uniform float uCloudCover;
uniform vec3 uCloudColor;
uniform float uStars;
uniform float uTime;
uniform float uWind;

float sHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float sNoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(sHash(i), sHash(i + vec2(1.0, 0.0)), u.x), mix(sHash(i + vec2(0.0, 1.0)), sHash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float sFbm(vec2 p) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * sNoise(p); p = p * 2.02 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}

vec3 skyColor(vec3 dir, bool detailed) {
  float h = clamp(dir.y, -0.2, 1.0);
  vec3 col = mix(uSkyHorizon, uSkyTop, pow(max(h, 0.0), 0.55));
  if (h < 0.0) col = mix(uSkyHorizon, uSkyHorizon * 0.7, clamp(-h * 5.0, 0.0, 1.0));
  float sd = max(dot(dir, normalize(uSunDir)), 0.0);
  float sunVis = clamp(1.0 - uCloudCover * 0.85, 0.0, 1.0);
  col += uSunColor * pow(sd, 8.0) * 0.35 * min(uSunIntensity, 2.5) * (0.4 + 0.6 * sunVis);
  col += uSunColor * pow(sd, 1200.0) * 6.0 * sunVis * min(uSunIntensity, 2.0);
  if (detailed && dir.y > 0.0) {
    // stars
    if (uStars > 0.01) {
      vec2 sp = dir.xz / (dir.y + 0.2) * 220.0;
      float s = sHash(floor(sp));
      float tw = 0.6 + 0.4 * sin(uTime * 2.0 + s * 50.0);
      col += vec3(step(0.996, s) * tw * uStars * smoothstep(0.0, 0.3, dir.y));
    }
    // clouds
    vec2 cp = dir.xz / (dir.y + 0.12) * 1.6 + vec2(uTime * 0.01 * (0.4 + uWind), uTime * 0.004);
    float n = sFbm(cp);
    float cov = smoothstep(1.0 - uCloudCover, 1.0 - uCloudCover + 0.35, n);
    float shade = 0.75 + 0.35 * sFbm(cp * 2.0 + 3.0);
    vec3 cc = uCloudColor * shade + uSunColor * pow(sd, 6.0) * 0.4 * sunVis;
    col = mix(col, cc, cov * smoothstep(0.0, 0.18, dir.y) * 0.95);
  }
  return col;
}
`;
