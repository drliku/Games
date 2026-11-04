import { Suspense, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { sim } from '../game/sim';
import { useGame } from '../game/store';
import { updateFishing } from '../game/systems/fishing';
import { updateFish } from '../game/systems/fishAI';
import { audio } from '../game/audio';
import { ENVIRONMENTS } from '../game/data/environments';
import { Atmosphere } from './Atmosphere';
import { Mountains, Terrain } from './Terrain';
import { Water } from './Water';
import { Vegetation } from './Vegetation';
import { BaitfishSchools, FishSchool } from './FishSchool';
import { LineAndTackle, Rod } from './Tackle';
import { CameraRig } from './CameraRig';
import { Rain, Splashes, UnderwaterBackdrop, UnderwaterFX } from './Effects';

function GameLoop() {
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const g = useGame.getState();
    sim.time += dt;
    updateFishing(dt);
    // the world keeps living while menus are open, except when paused in settings
    if (g.panel !== 'settings') updateFish(dt);
    audio.tickSurf(sim.time);
  });
  return null;
}

function AmbienceSync() {
  const env = useGame((s) => ENVIRONMENTS[s.environment]);
  const time = useGame((s) => s.time);
  const weather = useGame((s) => s.weather);
  const wind = useGame((s) => s.wind);
  const underwater = useGame((s) => s.underwater);
  const started = useGame((s) => s.started);
  useEffect(() => {
    if (!started) return;
    audio.setAmbience({
      water: env.ambience.water,
      wind: wind * (env.id === 'reef' ? 0.7 : 1),
      rain: weather === 'rain' ? 1 : 0,
      birds: env.ambience.birds * (time === 'afternoon' ? 0.6 : 1),
      insects: env.ambience.insects,
      surf: env.ambience.surf,
      night: time === 'night',
      underwater,
    });
  }, [env, time, weather, wind, underwater, started]);
  return null;
}

function World() {
  return (
    <>
      <Terrain />
      <Mountains />
      <Vegetation />
      <FishSchool />
      <BaitfishSchools />
      <Water />
    </>
  );
}

export function GameCanvas() {
  const quality = useGame((s) => s.quality);
  const envId = useGame((s) => s.environment);
  const dpr: [number, number] = quality === 'low' ? [0.6, 0.85] : quality === 'medium' ? [1, 1.25] : [1, 2];

  return (
    <Canvas
      shadows={quality !== 'low'}
      dpr={dpr}
      camera={{ fov: 62, near: 0.04, far: 2200, position: [0, 2, 0] }}
      gl={{ antialias: quality !== 'low', powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 0.95;
      }}
    >
      <GameLoop />
      <AmbienceSync />
      <Atmosphere />
      <Suspense fallback={null}>
        <World key={`${envId}-${quality}-${sim.version}`} />
      </Suspense>
      <Rod />
      <LineAndTackle />
      <Splashes />
      <UnderwaterFX />
      <UnderwaterBackdrop />
      <Rain />
      <CameraRig />
    </Canvas>
  );
}
