import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGame } from '../game/store';
import { ENVIRONMENTS } from '../game/data/environments';
import { sim } from '../game/sim';
import { damp } from '../game/math';
import { computeAtmo, SKY_GLSL, U } from './shared';

const skyVert = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}`;

const skyFrag = /* glsl */ `
${SKY_GLSL}
varying vec3 vDir;
void main() {
  vec3 col = skyColor(normalize(vDir), true);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function Atmosphere() {
  const time = useGame((s) => s.time);
  const weather = useGame((s) => s.weather);
  const wind = useGame((s) => s.wind);
  const envId = useGame((s) => s.environment);
  const quality = useGame((s) => s.quality);
  const env = ENVIRONMENTS[envId];
  const target = useMemo(() => computeAtmo(time, weather, env), [time, weather, env]);
  const cur = useRef(computeAtmo(time, weather, env));
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const skyRef = useRef<THREE.Mesh>(null);
  const { scene, camera } = useThree();

  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: U,
        vertexShader: skyVert,
        fragmentShader: skyFrag,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
      }),
    [],
  );

  useEffect(() => {
    scene.fog = new THREE.FogExp2(cur.current.fogColor.clone(), cur.current.fogDensity);
    return () => {
      scene.fog = null;
    };
  }, [scene]);

  useEffect(() => {
    if (!sun.current) return;
    sun.current.target.position.set(0, 0, 0);
    scene.add(sun.current.target);
  }, [scene]);

  const uwColor = useMemo(() => new THREE.Color(), []);
  const tmpC = useMemo(() => new THREE.Color(), []);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const c = cur.current;
    let k = 1 - Math.exp(-dt * 1.6);
    if (import.meta.env.DEV && (window as unknown as { __instantCam?: boolean }).__instantCam) {
      k = 1;
      Object.assign(c, { sunIntensity: target.sunIntensity, hemiIntensity: target.hemiIntensity, fogDensity: target.fogDensity, cloudCover: target.cloudCover, stars: target.stars, light: target.light, rain: target.rain });
    }
    c.sunDir.lerp(target.sunDir, k).normalize();
    c.sunColor.lerp(target.sunColor, k);
    c.sunIntensity = damp(c.sunIntensity, target.sunIntensity, 1.6, dt);
    c.hemiSky.lerp(target.hemiSky, k);
    c.hemiGround.lerp(target.hemiGround, k);
    c.hemiIntensity = damp(c.hemiIntensity, target.hemiIntensity, 1.6, dt);
    c.fogColor.lerp(target.fogColor, k);
    c.fogDensity = damp(c.fogDensity, target.fogDensity, 1.6, dt);
    c.skyTop.lerp(target.skyTop, k);
    c.skyHorizon.lerp(target.skyHorizon, k);
    c.cloudCover = damp(c.cloudCover, target.cloudCover, 1.2, dt);
    c.cloudColor.lerp(target.cloudColor, k);
    c.stars = damp(c.stars, target.stars, 1.2, dt);
    c.light = damp(c.light, target.light, 1.6, dt);
    c.rain = damp(c.rain, target.rain, 1.0, dt);

    U.uTime.value = sim.time;
    U.uSunDir.value.copy(c.sunDir);
    U.uSunColor.value.copy(c.sunColor);
    U.uSunIntensity.value = c.sunIntensity;
    U.uSkyTop.value.copy(c.skyTop);
    U.uSkyHorizon.value.copy(c.skyHorizon);
    U.uCloudCover.value = c.cloudCover;
    U.uCloudColor.value.copy(c.cloudColor);
    U.uStars.value = c.stars;
    U.uWind.value = damp(U.uWind.value, wind, 1.5, dt);
    U.uRain.value = c.rain;
    U.uLight.value = c.light;
    U.uFlow.value.set(env.flow[0], env.flow[1]);
    U.uWaterShallow.value.set(env.water.shallow);
    U.uWaterDeep.value.set(env.water.deep);
    U.uClarity.value = env.water.clarity;

    const p = sim.player;
    if (sun.current) {
      const s = sun.current;
      s.position.set(p.x + c.sunDir.x * 80, c.sunDir.y * 80, p.z - 20 + c.sunDir.z * 80);
      s.target.position.set(p.x, 0, p.z - 20);
      s.color.copy(c.sunColor);
      s.intensity = c.sunIntensity;
    }
    if (hemi.current) {
      hemi.current.color.copy(c.hemiSky);
      hemi.current.groundColor.copy(c.hemiGround);
      hemi.current.intensity = c.hemiIntensity;
    }

    // underwater vs. above water atmosphere
    const under = camera.position.y < 0.02;
    U.uCamUnder.value = under ? 1 : 0;
    const fog = scene.fog as THREE.FogExp2 | null;
    uwColor.set(env.water.underwaterFog).multiplyScalar(0.35 + 0.75 * c.light);
    U.uUnderwaterColor.value.copy(uwColor);
    if (fog) {
      if (under) {
        fog.color.copy(uwColor);
        fog.density = env.water.fogDensity * (c.rain > 0.5 ? 1.2 : 1);
        scene.background = tmpC.copy(uwColor);
      } else {
        fog.color.copy(c.fogColor);
        fog.density = c.fogDensity;
        scene.background = null;
      }
    }
    if (skyRef.current) {
      skyRef.current.visible = !under;
      skyRef.current.position.copy(camera.position);
    }
  });

  const shadowSize = quality === 'high' ? 2048 : 1024;

  return (
    <>
      <mesh ref={skyRef} material={skyMat} frustumCulled={false} renderOrder={-1}>
        <sphereGeometry args={[1500, 32, 16]} />
      </mesh>
      <hemisphereLight ref={hemi} args={['#cfe0f0', '#5f5a48', 0.9]} />
      <directionalLight
        ref={sun}
        castShadow={quality !== 'low'}
        intensity={2.5}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-left={-45}
        shadow-camera-right={45}
        shadow-camera-top={45}
        shadow-camera-bottom={-45}
        shadow-camera-near={1}
        shadow-camera-far={220}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
    </>
  );
}
