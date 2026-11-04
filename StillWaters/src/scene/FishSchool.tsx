import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { sim, randomWaterPoint, inPlayableArea, type Fish } from '../game/sim';
import { angleDiff } from '../game/math';
import type { Species } from '../game/types';
import { buildFishGeometry, createFishMaterial } from './fishAssets';

const obj = new THREE.Object3D();

function SpeciesInstances({ species, fish }: { species: Species; fish: Fish[] }) {
  const { mesh, swim } = useMemo(() => {
    const geo = buildFishGeometry(species.look);
    const swimArr = new Float32Array(fish.length * 2);
    const swim = new THREE.InstancedBufferAttribute(swimArr, 2);
    swim.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aSwim', swim);
    const mat = createFishMaterial(species, true);
    const mesh = new THREE.InstancedMesh(geo, mat, fish.length);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    return { mesh, swim };
  }, [species, fish]);

  useFrame(() => {
    for (let i = 0; i < fish.length; i++) {
      const f = fish[i];
      obj.position.copy(f.pos);
      obj.rotation.set(f.roll, f.yaw - Math.PI / 2, f.pitch, 'YZX');
      const s = f.visible ? f.lengthM : 0.0001;
      obj.scale.setScalar(s);
      obj.updateMatrix();
      mesh.setMatrixAt(i, obj.matrix);
      swim.setXY(i, f.swimPhase, f.tailAmp);
    }
    mesh.instanceMatrix.needsUpdate = true;
    swim.needsUpdate = true;
  });

  return <primitive object={mesh} />;
}

export function FishSchool() {
  const groups = useMemo(() => {
    const m = new Map<string, Fish[]>();
    for (const f of sim.fish) {
      if (!m.has(f.species.id)) m.set(f.species.id, []);
      m.get(f.species.id)!.push(f);
    }
    return [...m.values()];
  }, []);

  return (
    <>
      {groups.map((g) => (
        <SpeciesInstances key={g[0].species.id} species={g[0].species} fish={g} />
      ))}
    </>
  );
}

const MINNOW = {
  id: 'minnow',
  look: {
    height: 0.2, width: 0.1, back: '#5d6a5a', side: '#c8d0cc', belly: '#f2f4f0', fin: '#b8beb8', accent: '#3a4a40',
    pattern: 'plain', dorsal: [0.45, 0.6, 0.08], tailFork: 0.18, snout: 0,
  },
} as unknown as Species;

interface School {
  center: THREE.Vector3;
  target: THREE.Vector3;
  yaw: number;
  speed: number;
  members: { off: THREE.Vector3; phase: number; size: number }[];
}

/** Purely decorative shoals of tiny baitfish that bring the water to life. */
export function BaitfishSchools() {
  const { mesh, swim, schools } = useMemo(() => {
    const SCHOOLS = sim.envId === 'reef' ? 8 : 6;
    const PER = 22;
    const schools: School[] = [];
    for (let s = 0; s < SCHOOLS; s++) {
      const c = new THREE.Vector3();
      for (let i = 0; i < 100; i++) {
        const p = randomWaterPoint();
        const d = sim.terrain.depth(p.x, p.z);
        if (d > 1.5) {
          c.set(p.x, -Math.min(d - 0.5, 0.8 + Math.random() * 1.5), p.z);
          break;
        }
      }
      schools.push({
        center: c,
        target: c.clone(),
        yaw: Math.random() * Math.PI * 2,
        speed: 0.5,
        members: Array.from({ length: PER }, () => ({
          off: new THREE.Vector3((Math.random() - 0.5) * 2.2, (Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 2.2),
          phase: Math.random() * 10,
          size: 0.05 + Math.random() * 0.04,
        })),
      });
    }
    const geo = buildFishGeometry(MINNOW.look);
    const n = SCHOOLS * PER;
    const swim = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
    swim.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aSwim', swim);
    const mat = createFishMaterial(MINNOW, true);
    mat.metalness = 0.55;
    mat.roughness = 0.3;
    const mesh = new THREE.InstancedMesh(geo, mat, n);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    return { mesh, swim, schools };
  }, []);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const t = sim.time;
    let k = 0;
    for (const s of schools) {
      if (s.center.distanceTo(s.target) < 2 || Math.random() < dt * 0.02) {
        for (let i = 0; i < 20; i++) {
          const a = Math.random() * Math.PI * 2;
          const r = 5 + Math.random() * 12;
          const x = s.center.x + Math.cos(a) * r;
          const z = s.center.z + Math.sin(a) * r;
          const d = sim.terrain.depth(x, z);
          if (d > 1.2 && inPlayableArea(x, z)) {
            s.target.set(x, -Math.min(d - 0.5, 0.6 + Math.random() * 2), z);
            break;
          }
        }
      }
      // dart away from fresh splashes
      let scared = false;
      for (const r of sim.ripples) {
        if (t - r.t < 1.2 && r.strength > 0.4 && Math.hypot(r.x - s.center.x, r.z - s.center.z) < 5) {
          scared = true;
          s.yaw = Math.atan2(s.center.x - r.x, s.center.z - r.z);
        }
      }
      const desired = Math.atan2(s.target.x - s.center.x, s.target.z - s.center.z);
      if (!scared) s.yaw += angleDiff(s.yaw, desired) * Math.min(1, dt * 0.8);
      s.speed += ((scared ? 2.4 : 0.55) - s.speed) * Math.min(1, dt * 2);
      s.center.x += Math.sin(s.yaw) * s.speed * dt;
      s.center.z += Math.cos(s.yaw) * s.speed * dt;
      s.center.y += (s.target.y - s.center.y) * dt * 0.3;
      const bed = sim.terrain.depth(s.center.x, s.center.z);
      if (bed < 1) s.yaw += dt * 2;
      s.center.y = Math.max(-(bed - 0.4), Math.min(-0.3, s.center.y));
      const cy = Math.cos(s.yaw);
      const sy = Math.sin(s.yaw);
      for (const m of s.members) {
        const wob = Math.sin(t * 0.7 + m.phase) * 0.35;
        obj.position.set(
          s.center.x + m.off.x * cy + m.off.z * sy + wob * cy,
          s.center.y + m.off.y + Math.sin(t * 0.9 + m.phase * 2) * 0.12,
          s.center.z - m.off.x * sy + m.off.z * cy - wob * sy,
        );
        obj.rotation.set(0, s.yaw - Math.PI / 2 + Math.sin(t * 1.1 + m.phase) * 0.25, 0, 'YZX');
        obj.scale.setScalar(m.size);
        obj.updateMatrix();
        mesh.setMatrixAt(k, obj.matrix);
        swim.setXY(k, t * (10 + s.speed * 8) + m.phase, 0.1);
        k++;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    swim.needsUpdate = true;
  });

  return <primitive object={mesh} />;
}
