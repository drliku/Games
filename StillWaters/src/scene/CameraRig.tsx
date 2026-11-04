import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { sim } from '../game/sim';
import { useGame } from '../game/store';
import { clamp, damp } from '../game/math';

/** First-person camera with a smooth dive into the underwater observation camera. */
export function CameraRig() {
  const { camera } = useThree();
  const blend = useRef(0);
  const focus = useMemo(() => new THREE.Vector3(), []);
  const fpPos = useMemo(() => new THREE.Vector3(), []);
  const uwPos = useMemo(() => new THREE.Vector3(), []);
  const fpQuat = useMemo(() => new THREE.Quaternion(), []);
  const uwQuat = useMemo(() => new THREE.Quaternion(), []);
  const euler = useMemo(() => new THREE.Euler(0, 0, 0, 'YXZ'), []);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const smoothFocus = useMemo(() => new THREE.Vector3(), []);
  const wasUnder = useRef(false);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const p = sim.player;
    const fs = sim.fishing;
    const underwater = useGame.getState().underwater;
    blend.current = damp(blend.current, underwater ? 1 : 0, 2.6, dt);
    // dev aid: snap the transition when frames are only rendered on demand
    if (import.meta.env.DEV && (window as unknown as { __instantCam?: boolean }).__instantCam) blend.current = underwater ? 1 : 0;
    const b = blend.current;

    // first-person pose with subtle breathing
    fpPos.copy(p.eye);
    fpPos.y += Math.sin(sim.time * 1.1) * 0.006;
    euler.set(p.pitch, p.yaw, 0, 'YXZ');
    fpQuat.setFromEuler(euler);

    if (b < 0.001) {
      camera.position.copy(fpPos);
      camera.quaternion.copy(fpQuat);
      wasUnder.current = false;
      return;
    }

    // what the underwater camera looks at
    const st = fs.state;
    if ((st === 'HOOKED' || st === 'REELING' || st === 'BITE') && fs.engaged) focus.copy(fs.engaged.pos);
    else if (fs.hookInWater && (st === 'LINE_IN_WATER' || st === 'RETRIEVING')) focus.copy(fs.hook);
    else {
      // a point out in front of the player
      const dx = -Math.sin(p.yaw);
      const dz = -Math.cos(p.yaw);
      let x = p.x;
      let z = p.z;
      for (let i = 0; i < 30; i++) {
        x += dx * 0.5;
        z += dz * 0.5;
        if (sim.terrain.depth(x, z) > 2.5) break;
      }
      focus.set(x + dx * 3, -1.4, z + dz * 3);
    }
    if (!wasUnder.current) {
      smoothFocus.copy(focus);
      sim.orbitYaw = p.yaw;
      sim.orbitPitch = 0.22;
      wasUnder.current = true;
    }
    smoothFocus.x = damp(smoothFocus.x, focus.x, 3, dt);
    smoothFocus.y = damp(smoothFocus.y, focus.y, 3, dt);
    smoothFocus.z = damp(smoothFocus.z, focus.z, 3, dt);
    sim.camFocus.copy(smoothFocus);

    const R = 4.2;
    uwPos.set(
      smoothFocus.x + Math.sin(sim.orbitYaw) * R * Math.cos(sim.orbitPitch),
      0,
      smoothFocus.z + Math.cos(sim.orbitYaw) * R * Math.cos(sim.orbitPitch),
    );
    const bed = sim.terrain.depth(uwPos.x, uwPos.z);
    uwPos.y = clamp(smoothFocus.y + 0.3 + Math.sin(sim.orbitPitch) * R, -Math.max(0.5, bed - 0.35), -0.45);
    m.lookAt(uwPos, smoothFocus, THREE.Object3D.DEFAULT_UP);
    uwQuat.setFromRotationMatrix(m);

    const e = b * b * (3 - 2 * b);
    camera.position.lerpVectors(fpPos, uwPos, e);
    // arc over the bank rather than clipping through it
    camera.position.y += Math.sin(Math.PI * Math.min(1, e * 1.25)) * 1.2;
    camera.quaternion.slerpQuaternions(fpQuat, uwQuat, e);
  });

  return null;
}
