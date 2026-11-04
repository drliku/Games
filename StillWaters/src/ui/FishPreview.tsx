import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Species } from '../game/types';
import { buildFishGeometry, createFishMaterial } from '../scene/fishAssets';

function PreviewFish({ species, wiggle }: { species: Species; wiggle: number }) {
  const group = useRef<THREE.Group>(null);
  const { geo, mat } = useMemo(() => ({ geo: buildFishGeometry(species.look), mat: createFishMaterial(species, false) }), [species]);
  const phase = useRef(0);
  const drag = useRef({ active: false, x: 0, rot: 0, vel: 0.35 });
  const { camera, size } = useThree();
  useEffect(() => {
    // fit the whole fish (about 1.3 units incl. tail) regardless of panel shape
    const cam = camera as THREE.PerspectiveCamera;
    const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const aspect = size.width / Math.max(1, size.height);
    const dist = Math.max(0.55 / t, 0.78 / (t * aspect));
    cam.position.set(0, dist * 0.07, dist);
    cam.lookAt(0, 0, 0);
  }, [camera, size]);

  useFrame((_, dt) => {
    phase.current += dt * (2.2 + wiggle * 6);
    (mat.userData.swim as { value: THREE.Vector2 }).value.set(phase.current, 0.03 + wiggle * 0.08);
    const d = drag.current;
    if (!d.active) {
      d.vel += (0.35 - d.vel) * Math.min(1, dt * 0.8);
      d.rot += d.vel * dt;
    }
    if (group.current) {
      group.current.rotation.y = Math.sin(d.rot * 0.6) * 0.9 + d.rot * 0.15;
      group.current.position.y = Math.sin(phase.current * 0.3) * 0.02;
    }
  });

  return (
    <group
      ref={group}
      onPointerDown={(e) => {
        drag.current.active = true;
        drag.current.x = e.clientX;
        (e.target as Element | null)?.setPointerCapture?.(e.pointerId);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d.active) return;
        const dx = e.clientX - d.x;
        d.x = e.clientX;
        d.rot += dx * 0.01;
        d.vel = dx * 0.4;
      }}
      onPointerUp={() => (drag.current.active = false)}
      onPointerLeave={() => (drag.current.active = false)}
    >
      <mesh geometry={geo} material={mat} position={[0.1, 0, 0]} rotation={[0, 0, 0]} />
    </group>
  );
}

export function FishPreview({ species, wiggle = 0.3, className = '' }: { species: Species; wiggle?: number; className?: string }) {
  return (
    <div className={className}>
      <Canvas camera={{ position: [0, 0.18, 2.6], fov: 24 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.6} />
        <hemisphereLight args={['#dff2ff', '#3a4a40', 1.0]} />
        <directionalLight position={[1.5, 2, 2]} intensity={2.2} />
        <directionalLight position={[-2, 0.5, -1]} intensity={0.8} color="#9fd4ff" />
        <PreviewFish species={species} wiggle={wiggle} />
      </Canvas>
    </div>
  );
}
