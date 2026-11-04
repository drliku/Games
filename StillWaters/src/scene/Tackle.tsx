import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { sim } from '../game/sim';
import { useGame } from '../game/store';
import { RODS } from '../game/data/equipment';
import { angleDiff, clamp } from '../game/math';
import type { BaitId, FishingState } from '../game/types';
import { buildFishGeometry } from './fishAssets';

const SEGMENTS = 10;
const ROD_LEN = 2.6;
const BASE_ANGLE = -1.12;

export function Rod() {
  const rodId = useGame((s) => s.rod);
  const rod = RODS[rodId];
  const rig = useRef<THREE.Group>(null);
  const root = useRef<THREE.Group>(null);
  const segs = useRef<(THREE.Group | null)[]>([]);
  const tip = useRef<THREE.Object3D>(null);
  const spool = useRef<THREE.Group>(null);
  const spring = useRef({ a: BASE_ANGLE, v: 0, yaw: 0 });
  const prevState = useRef<FishingState>('IDLE');

  const blankMat = useMemo(() => new THREE.MeshStandardMaterial({ color: rod.color, roughness: 0.35, metalness: 0.3 }), [rod.color]);
  const corkMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#b48a5a', roughness: 0.9 }), []);
  const metalMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c9ccd2', roughness: 0.25, metalness: 0.9 }), []);
  const darkMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#222428', roughness: 0.4, metalness: 0.6 }), []);
  const segLen = ROD_LEN / SEGMENTS;

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const p = sim.player;
    const fs = sim.fishing;
    const g = useGame.getState();
    if (!rig.current || !root.current) return;
    rig.current.position.copy(p.eye);
    rig.current.rotation.set(p.pitch * 0.6, p.yaw, 0, 'YXZ');

    const st = fs.state;
    if (st === 'CASTING' && prevState.current === 'CHARGING') spring.current.v -= 11;
    if (st === 'HOOKED' && prevState.current !== 'HOOKED') spring.current.v += 5;
    prevState.current = st;

    let target = BASE_ANGLE;
    if (st === 'CHARGING') target = BASE_ANGLE + 1.55 * fs.charge;
    else if (st === 'HOOKED' || st === 'REELING') target = BASE_ANGLE + 0.3 + fs.tension * 0.15;
    else if (st === 'LANDING') target = BASE_ANGLE + 0.7;
    else if (st === 'BITE') target = BASE_ANGLE - 0.04;
    const s = spring.current;
    const acc = (target - s.a) * 95 - s.v * 11;
    s.v += acc * dt;
    s.a += s.v * dt;

    // swing rod towards the line direction
    let yawTarget = 0;
    if (st === 'LINE_IN_WATER' || st === 'BITE' || st === 'HOOKED' || st === 'REELING') {
      const toHook = Math.atan2(-(fs.hook.x - p.x), -(fs.hook.z - p.z));
      yawTarget = clamp(angleDiff(p.yaw, toHook), -0.6, 0.6) * (st === 'HOOKED' || st === 'REELING' ? 0.6 : 0.3);
    }
    s.yaw += (yawTarget - s.yaw) * Math.min(1, dt * 4);
    root.current.rotation.set(s.a, s.yaw, 0, 'YXZ');

    const twitch = fs.nibble * (g.technique === 'bottom' ? 0.18 : 0.04);
    const fight = st === 'HOOKED' || st === 'REELING' || st === 'LANDING';
    const bend = (fight ? 0.25 + fs.tension * 1.25 : 0.05) * rod.bend + twitch + fs.charge * 0.12 - s.v * 0.025 + (st === 'BITE' ? 0.15 : 0);
    for (let i = 0; i < SEGMENTS; i++) {
      const seg = segs.current[i];
      if (seg) seg.rotation.x = (-Math.min(1.7, bend) * 2 * (i + 1)) / (SEGMENTS * (SEGMENTS + 1));
    }
    if (spool.current) spool.current.rotation.y += fs.reel * dt * 14 + (st === 'RETRIEVING' ? dt * 20 : 0);
    if (tip.current) tip.current.getWorldPosition(fs.rodTip);
  });

  // nested segments, each a child of the previous
  const buildSegments = (i: number): JSX.Element | null => {
    if (i >= SEGMENTS) return <object3D ref={tip} />;
    const r0 = 0.014 * (1 - i / SEGMENTS) + 0.003;
    const r1 = 0.014 * (1 - (i + 1) / SEGMENTS) + 0.003;
    return (
      <group ref={(el) => (segs.current[i] = el)} position={[0, i === 0 ? 0 : segLen, 0]}>
        <mesh position={[0, segLen / 2, 0]} material={blankMat}>
          <cylinderGeometry args={[r1, r0, segLen, 6]} />
        </mesh>
        {i % 2 === 1 && (
          <mesh position={[0, segLen * 0.9, -0.018]} rotation={[0, 0, 0]} material={metalMat}>
            <torusGeometry args={[0.012 * (1 - i / 14), 0.0025, 4, 10]} />
          </mesh>
        )}
        {buildSegments(i + 1)}
      </group>
    );
  };

  return (
    <group ref={rig}>
      <group ref={root} position={[0.34, -0.5, -0.38]}>
        {/* cork handle and butt */}
        <mesh position={[0, -0.2, 0]} material={corkMat}>
          <cylinderGeometry args={[0.02, 0.022, 0.45, 10]} />
        </mesh>
        <mesh position={[0, -0.44, 0]} material={darkMat}>
          <sphereGeometry args={[0.024, 10, 8]} />
        </mesh>
        {/* reel */}
        <group position={[0, 0.12, -0.06]}>
          <mesh material={darkMat} position={[0, 0, 0.03]}>
            <boxGeometry args={[0.012, 0.03, 0.06]} />
          </mesh>
          <group ref={spool} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.02]}>
            <mesh material={metalMat}>
              <cylinderGeometry args={[0.035, 0.035, 0.04, 16]} />
            </mesh>
            <mesh material={darkMat} position={[0.045, 0, 0]}>
              <boxGeometry args={[0.05, 0.006, 0.01]} />
            </mesh>
            <mesh material={corkMat} position={[0.07, 0.012, 0]}>
              <cylinderGeometry args={[0.006, 0.006, 0.025, 6]} />
            </mesh>
          </group>
        </group>
        {buildSegments(0)}
      </group>
    </group>
  );
}

function BaitMesh({ bait }: { bait: BaitId }) {
  const smallFish = useMemo(
    () =>
      buildFishGeometry({
        height: 0.2, width: 0.1, back: '#555', side: '#ccc', belly: '#fff', fin: '#aaa', accent: '#000',
        pattern: 'plain', dorsal: [0.45, 0.6, 0.08], tailFork: 0.15, snout: 0,
      }),
    [],
  );
  const worm = useMemo(() => {
    const pts = Array.from({ length: 8 }, (_, i) => new THREE.Vector3(Math.sin(i * 0.9) * 0.01, -i * 0.008, Math.cos(i * 1.3) * 0.006));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.0045, 6, false);
  }, []);
  switch (bait) {
    case 'worm':
      return (
        <mesh geometry={worm}>
          <meshStandardMaterial color="#c46a6a" roughness={0.5} />
        </mesh>
      );
    case 'insect':
      return (
        <group>
          <mesh scale={[0.6, 0.6, 1.4]}>
            <sphereGeometry args={[0.008, 8, 6]} />
            <meshStandardMaterial color="#3a3022" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.03, 0.012]} />
            <meshStandardMaterial color="#d8d4c0" transparent opacity={0.6} side={THREE.DoubleSide} />
          </mesh>
        </group>
      );
    case 'smallfish':
      return (
        <mesh geometry={smallFish} scale={0.075} rotation={[0, Math.PI / 2, 0]}>
          <meshStandardMaterial color="#d7dde2" metalness={0.8} roughness={0.25} side={THREE.DoubleSide} />
        </mesh>
      );
    case 'spinner':
      return (
        <group>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.003, 0.003, 0.04, 6]} />
            <meshStandardMaterial color="#c0c4ca" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh name="blade" position={[0, 0, 0.012]} scale={[1, 0.5, 1]}>
            <circleGeometry args={[0.016, 12]} />
            <meshStandardMaterial color="#e8e2c0" metalness={1} roughness={0.15} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0, -0.012]}>
            <sphereGeometry args={[0.005, 8, 6]} />
            <meshStandardMaterial color="#d03028" />
          </mesh>
        </group>
      );
    case 'softplastic':
      return (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.007, 0.06, 8]} />
          <meshStandardMaterial color="#5f8f3a" roughness={0.4} transparent opacity={0.9} />
        </mesh>
      );
    case 'bread':
      return (
        <mesh>
          <icosahedronGeometry args={[0.012, 1]} />
          <meshStandardMaterial color="#f0e6c8" roughness={1} flatShading />
        </mesh>
      );
  }
}

export function LineAndTackle() {
  const technique = useGame((s) => s.technique);
  const bait = useGame((s) => s.bait);
  const POINTS = 40;

  const { line, leader } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(POINTS * 3), 3));
    const mat = new THREE.LineBasicMaterial({ color: '#f4f1e6', transparent: true, opacity: 0.85 });
    const line = new THREE.Line(geo, mat);
    line.frustumCulled = false;
    const lgeo = new THREE.BufferGeometry();
    lgeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
    const leader = new THREE.Line(lgeo, new THREE.LineBasicMaterial({ color: '#dfe6e6', transparent: true, opacity: 0.6 }));
    leader.frustumCulled = false;
    return { line, leader };
  }, []);

  const bobber = useRef<THREE.Group>(null);
  const hook = useRef<THREE.Group>(null);
  const sinker = useRef<THREE.Mesh>(null);
  const end = useMemo(() => new THREE.Vector3(), []);
  const mid = useMemo(() => new THREE.Vector3(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera }) => {
    const fs = sim.fishing;
    const st = fs.state;
    const tip = fs.rodTip;
    const float = technique === 'float';
    const caught = st === 'CAUGHT' || st === 'RELEASED';
    line.visible = !caught;

    // where the main line ends
    if (st === 'CASTING' || (float && (st === 'LINE_IN_WATER' || st === 'BITE'))) end.copy(fs.bobber);
    else end.copy(fs.hook);

    // bobber position during the fight: rides on the line above the fish
    if (float && (st === 'HOOKED' || st === 'REELING' || st === 'LANDING')) {
      fs.bobber.set(fs.hook.x, Math.min(0.02, fs.hook.y + useGame.getState().floatDepth), fs.hook.z);
    }

    const dist = tip.distanceTo(end);
    const fight = st === 'HOOKED' || st === 'REELING';
    let sag = (1 - clamp(fs.tension * 2.5, 0, 1)) * Math.min(3, dist * 0.1);
    if (st === 'CASTING') sag = dist * 0.05;
    if (st === 'IDLE' || st === 'CHARGING') sag = 0;
    if (fight) sag *= 0.5;
    mid.lerpVectors(tip, end, 0.5);
    mid.y -= sag;
    const minY = Math.min(end.y, 0);
    const arr = line.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < POINTS; i++) {
      const t = i / (POINTS - 1);
      const a = (1 - t) * (1 - t);
      const b = 2 * (1 - t) * t;
      const c = t * t;
      let y = a * tip.y + b * mid.y + c * end.y;
      if (y < minY) y = minY;
      arr[i * 3] = a * tip.x + b * mid.x + c * end.x;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = a * tip.z + b * mid.z + c * end.z;
    }
    line.geometry.attributes.position.needsUpdate = true;

    // underwater leader from bobber to hook
    const showLeader = float && !caught && st !== 'CASTING';
    leader.visible = showLeader;
    if (showLeader) {
      const la = leader.geometry.attributes.position.array as Float32Array;
      la[0] = fs.bobber.x;
      la[1] = fs.bobber.y;
      la[2] = fs.bobber.z;
      la[3] = fs.hook.x;
      la[4] = fs.hook.y;
      la[5] = fs.hook.z;
      leader.geometry.attributes.position.needsUpdate = true;
    }

    if (bobber.current) {
      bobber.current.visible = float && !caught;
      bobber.current.position.copy(fs.bobber);
      bobber.current.rotation.x = fs.nibble * 0.35 + (st === 'BITE' ? 0.5 : 0);
      bobber.current.rotation.z = Math.sin(sim.time * 1.3) * 0.05;
      // keep the float readable at long range (and in the underwater view)
      const camDist = camera.position.distanceTo(fs.bobber);
      bobber.current.scale.setScalar(clamp(camDist / 6, 0.7, 5));
    }
    if (hook.current) {
      hook.current.visible = !caught;
      hook.current.position.copy(fs.hook);
      tmp.copy(fs.hook).sub(fs.rodTip);
      hook.current.rotation.y = Math.atan2(tmp.x, tmp.z);
      const blade = hook.current.getObjectByName('blade');
      if (blade) blade.rotation.z += fs.lureSpeed * 0.8 + 0.02;
      if (bait === 'softplastic') hook.current.rotation.z = Math.sin(sim.time * 12) * 0.25 * Math.min(1, fs.lureSpeed);
    }
    if (sinker.current) {
      sinker.current.visible = technique === 'bottom' && !caught;
      sinker.current.position.lerpVectors(fs.hook, end.copy(fs.rodTip), 0.012);
    }
  });

  return (
    <>
      <primitive object={line} />
      <primitive object={leader} />
      <group ref={bobber}>
        <mesh position={[0, -0.02, 0]}>
          <sphereGeometry args={[0.045, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
          <meshStandardMaterial color="#F37064" roughness={0.35} />
        </mesh>
        <mesh position={[0, -0.02, 0]}>
          <sphereGeometry args={[0.045, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#f5f2ea" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.005, 0.006, 0.1, 6]} />
          <meshStandardMaterial color="#ff6a1a" emissive="#ff4a00" emissiveIntensity={0.35} />
        </mesh>
      </group>
      <group ref={hook} scale={1.8}>
        <mesh rotation={[0, Math.PI / 2, Math.PI]} position={[0, -0.01, 0]}>
          <torusGeometry args={[0.009, 0.0016, 5, 12, Math.PI * 1.3]} />
          <meshStandardMaterial color="#b9bdc2" metalness={0.9} roughness={0.25} />
        </mesh>
        <BaitMesh bait={bait} />
      </group>
      <mesh ref={sinker}>
        <sphereGeometry args={[0.022, 10, 8]} />
        <meshStandardMaterial color="#6d7075" metalness={0.6} roughness={0.4} />
      </mesh>
    </>
  );
}
