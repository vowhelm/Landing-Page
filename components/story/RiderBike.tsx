"use client";

/**
 * Stylised sport bike, rider and the car they hit. Built from simple shapes.
 * Local frame: origin on the ground under the bike's centre, +Z forward, +Y up. Bike ≈ 1.7 long.
 * The helmet is not part of the rider: it is its own actor that lands on HEAD_LOCAL.
 */
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { StoryState } from "./Scene";
import { HEAD_LOCAL, T, bikePose, riderPose } from "./timeline";
import { CRASH, SIDE } from "./world";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const UP = new THREE.Vector3(0, 1, 0);

/** A capsule from a to b (arms, legs, torso). */
function Limb({ a, b, r, material }: { a: THREE.Vector3; b: THREE.Vector3; r: number; material: THREE.Material }) {
  const { pos, quat, len } = useMemo(() => {
    const d = b.clone().sub(a);
    return { pos: a.clone().add(b).multiplyScalar(0.5), quat: new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize()), len: d.length() };
  }, [a, b]);
  return (
    <mesh position={pos} quaternion={quat} material={material} castShadow>
      <capsuleGeometry args={[r, Math.max(0.01, len), 6, 12]} />
    </mesh>
  );
}

function useMats() {
  return useMemo(
    () => ({
      paint: new THREE.MeshPhysicalMaterial({ color: "#0b0d12", metalness: 0.5, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 }),
      metal: new THREE.MeshStandardMaterial({ color: "#2a2f38", metalness: 0.9, roughness: 0.35 }),
      chrome: new THREE.MeshStandardMaterial({ color: "#c9d1dc", metalness: 1, roughness: 0.18 }),
      tyre: new THREE.MeshStandardMaterial({ color: "#08090b", roughness: 0.9 }),
      seat: new THREE.MeshStandardMaterial({ color: "#111317", roughness: 0.8 }),
      glass: new THREE.MeshPhysicalMaterial({ color: "#10161d", metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.6 }),
      cyan: new THREE.MeshBasicMaterial({ color: new THREE.Color("#5FD0E8").multiplyScalar(2), toneMapped: false }),
      head: new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffffff").multiplyScalar(3), toneMapped: false }),
      tail: new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff4d4d").multiplyScalar(1.5), toneMapped: false }),
      jacket: new THREE.MeshStandardMaterial({ color: "#1d222b", roughness: 0.7, metalness: 0.1 }),
      pants: new THREE.MeshStandardMaterial({ color: "#13161b", roughness: 0.85 }),
      boots: new THREE.MeshStandardMaterial({ color: "#0a0b0d", roughness: 0.6 }),
      skin: new THREE.MeshStandardMaterial({ color: "#8a5a3e", roughness: 0.65 }),
      hair: new THREE.MeshStandardMaterial({ color: "#121010", roughness: 0.9 }),
    }),
    [],
  );
}

function Bike({ m }: { m: ReturnType<typeof useMats> }) {
  const wheel = (z: number) => (
    <group position={[0, 0.3, z]} rotation={[0, Math.PI / 2, 0]}>
      <mesh material={m.tyre} castShadow><torusGeometry args={[0.24, 0.075, 12, 32]} /></mesh>
      <mesh material={m.chrome} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.17, 0.17, 0.05, 24]} /></mesh>
    </group>
  );
  return (
    <group>
      {wheel(0.62)}
      {wheel(-0.62)}
      {/* swingarm + engine */}
      <Limb a={v(0, 0.3, -0.62)} b={v(0, 0.48, -0.12)} r={0.04} material={m.metal} />
      <mesh position={[0, 0.47, 0.06]} material={m.metal}><boxGeometry args={[0.28, 0.3, 0.46]} /></mesh>
      {/* fork + bars */}
      <Limb a={v(0.09, 0.3, 0.62)} b={v(0.09, 0.86, 0.46)} r={0.025} material={m.chrome} />
      <Limb a={v(-0.09, 0.3, 0.62)} b={v(-0.09, 0.86, 0.46)} r={0.025} material={m.chrome} />
      <Limb a={v(-0.29, 0.9, 0.42)} b={v(0.29, 0.9, 0.42)} r={0.022} material={m.metal} />
      {/* tank, nose fairing, screen */}
      <mesh position={[0, 0.72, 0.17]} rotation={[-0.15, 0, 0]} material={m.paint} castShadow><boxGeometry args={[0.34, 0.26, 0.62]} /></mesh>
      <mesh position={[0, 0.74, 0.52]} rotation={[-0.55, 0, 0]} material={m.paint}><boxGeometry args={[0.3, 0.3, 0.26]} /></mesh>
      <mesh position={[0, 0.93, 0.5]} rotation={[-0.95, 0, 0]} material={m.glass}><boxGeometry args={[0.26, 0.2, 0.015]} /></mesh>
      <mesh position={[0.172, 0.72, 0.17]} rotation={[-0.15, 0, 0]} material={m.cyan}><boxGeometry args={[0.005, 0.03, 0.58]} /></mesh>
      <mesh position={[-0.172, 0.72, 0.17]} rotation={[-0.15, 0, 0]} material={m.cyan}><boxGeometry args={[0.005, 0.03, 0.58]} /></mesh>
      {/* seat + tail */}
      <mesh position={[0, 0.8, -0.27]} material={m.seat}><boxGeometry args={[0.26, 0.08, 0.42]} /></mesh>
      <mesh position={[0, 0.86, -0.6]} rotation={[0.28, 0, 0]} material={m.paint}><boxGeometry args={[0.24, 0.14, 0.36]} /></mesh>
      <mesh position={[0, 0.9, -0.79]} material={m.tail}><boxGeometry args={[0.14, 0.04, 0.02]} /></mesh>
      {/* exhaust */}
      <Limb a={v(0.17, 0.36, -0.05)} b={v(0.19, 0.55, -0.6)} r={0.05} material={m.chrome} />
      {/* headlight */}
      <mesh position={[0, 0.76, 0.66]} material={m.head}><sphereGeometry args={[0.055, 16, 16]} /></mesh>
    </group>
  );
}

function Rider({ m }: { m: ReturnType<typeof useMats> }) {
  // sport riding position: leaning forward, hands on the bars, feet on the pegs
  const hips = v(0, 0.88, -0.22);
  const chest = v(0, 1.26, 0.1);
  const neck = v(0, 1.36, 0.18);
  return (
    <group>
      <Limb a={hips} b={chest} r={0.16} material={m.jacket} />
      <Limb a={chest} b={neck} r={0.07} material={m.jacket} />
      {[1, -1].map((s) => (
        <group key={s}>
          <Limb a={v(0.17 * s, 1.27, 0.08)} b={v(0.25 * s, 1.06, 0.27)} r={0.06} material={m.jacket} />
          <Limb a={v(0.25 * s, 1.06, 0.27)} b={v(0.28 * s, 0.92, 0.42)} r={0.05} material={m.jacket} />
          <mesh position={[0.17 * s, 1.27, 0.08]} material={m.cyan}><sphereGeometry args={[0.018, 8, 8]} /></mesh>
          <Limb a={v(0.12 * s, 0.86, -0.2)} b={v(0.2 * s, 0.72, 0.2)} r={0.075} material={m.pants} />
          <Limb a={v(0.2 * s, 0.72, 0.2)} b={v(0.18 * s, 0.42, -0.04)} r={0.06} material={m.pants} />
          <mesh position={[0.18 * s, 0.38, 0.0]} material={m.boots}><boxGeometry args={[0.1, 0.1, 0.22]} /></mesh>
        </group>
      ))}
      {/* neck and head (the helmet lands on this) */}
      <Limb a={neck} b={HEAD_LOCAL.clone().add(v(0, -0.07, -0.01))} r={0.04} material={m.skin} />
      <group position={HEAD_LOCAL.clone().add(v(0, -0.01, 0))}>
        <mesh material={m.skin} scale={[0.9, 1.05, 1]} castShadow><sphereGeometry args={[0.082, 24, 18]} /></mesh>
        {/* short dark hair over the crown and back */}
        <mesh material={m.hair} scale={[0.95, 1.05, 1.04]} position={[0, 0.006, -0.006]}>
          <sphereGeometry args={[0.083, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        </mesh>
        {/* nose, so the face reads as a face from the side */}
        <mesh material={m.skin} position={[0, -0.004, 0.08]}><sphereGeometry args={[0.014, 10, 10]} /></mesh>
      </group>
      {/* cyan piping down the back of the jacket */}
      <Limb a={v(0, 0.98, -0.31)} b={v(0, 1.36, 0.02)} r={0.012} material={m.cyan} />
    </group>
  );
}

/** A silver sedan stopped across the lane (pulling out), headlights on. The bike hits its side. */
function Car() {
  const rotY = useMemo(() => Math.atan2(SIDE.x, SIDE.z), []);
  const beamTarget = useMemo(() => new THREE.Object3D(), []);
  const mats = useMemo(
    () => ({
      body: new THREE.MeshPhysicalMaterial({ color: "#8f98a4", metalness: 0.7, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }),
      glass: new THREE.MeshPhysicalMaterial({ color: "#0b1016", metalness: 0.4, roughness: 0.05, clearcoat: 1 }),
      trim: new THREE.MeshStandardMaterial({ color: "#0b0c0f", roughness: 0.7 }),
      tyre: new THREE.MeshStandardMaterial({ color: "#07080a", roughness: 0.9 }),
      rim: new THREE.MeshStandardMaterial({ color: "#c9d1dc", metalness: 1, roughness: 0.25 }),
      head: new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffffff").multiplyScalar(3), toneMapped: false }),
      tail: new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff4d4d").multiplyScalar(1.6), toneMapped: false }),
    }),
    [],
  );
  return (
    <group position={[CRASH.x, 0, CRASH.z]} rotation={[0, rotY, 0]}>
      {/* body, cabin, roof */}
      <mesh position={[0, 0.34, 0]} material={mats.body} castShadow><boxGeometry args={[1.0, 0.36, 2.1]} /></mesh>
      <mesh position={[0, 0.5, 0.62]} rotation={[0.12, 0, 0]} material={mats.body}><boxGeometry args={[0.98, 0.06, 0.7]} /></mesh>
      <mesh position={[0, 0.66, -0.08]} material={mats.glass}><boxGeometry args={[0.9, 0.3, 1.1]} /></mesh>
      <mesh position={[0, 0.82, -0.1]} material={mats.body}><boxGeometry args={[0.88, 0.04, 0.9]} /></mesh>
      {/* pillars */}
      {[-1, 1].map((x) => (
        <group key={x}>
          <mesh position={[0.44 * x, 0.66, 0.43]} rotation={[-0.5, 0, 0]} material={mats.body}><boxGeometry args={[0.04, 0.34, 0.05]} /></mesh>
          <mesh position={[0.44 * x, 0.66, -0.6]} rotation={[0.45, 0, 0]} material={mats.body}><boxGeometry args={[0.04, 0.34, 0.05]} /></mesh>
        </group>
      ))}
      {/* bumpers + lights */}
      <mesh position={[0, 0.2, 1.07]} material={mats.trim}><boxGeometry args={[1.02, 0.14, 0.06]} /></mesh>
      <mesh position={[0, 0.2, -1.07]} material={mats.trim}><boxGeometry args={[1.02, 0.14, 0.06]} /></mesh>
      {[-1, 1].map((x) => (
        <group key={x}>
          <mesh position={[0.34 * x, 0.38, 1.056]} material={mats.head}><boxGeometry args={[0.2, 0.06, 0.02]} /></mesh>
          <mesh position={[0.36 * x, 0.4, -1.056]} material={mats.tail}><boxGeometry args={[0.2, 0.05, 0.02]} /></mesh>
        </group>
      ))}
      {/* wheels */}
      {[[-0.5, 0.68], [0.5, 0.68], [-0.5, -0.68], [0.5, -0.68]].map(([x, z], i) => (
        <group key={i} position={[x, 0.17, z]} rotation={[0, 0, Math.PI / 2]}>
          <mesh material={mats.tyre}><cylinderGeometry args={[0.17, 0.17, 0.12, 20]} /></mesh>
          <mesh material={mats.rim} position={[0, 0.062 * Math.sign(x), 0]}><cylinderGeometry args={[0.1, 0.1, 0.01, 16]} /></mesh>
        </group>
      ))}
      {/* its headlights light the road ahead of it */}
      <primitive object={beamTarget} position={[0, 0, 5]} />
      <spotLight position={[0, 0.4, 1.1]} angle={0.5} penumbra={0.7} distance={9} intensity={18} color="#eef4ff" target={beamTarget} />
    </group>
  );
}

export function RiderBike({ story }: { story: StoryState }) {
  const m = useMats();
  const bike = useRef<THREE.Group>(null);
  const rider = useRef<THREE.Group>(null);
  const lamp = useRef<THREE.SpotLight>(null);
  const lampTarget = useMemo(() => new THREE.Object3D(), []);

  useFrame(() => {
    const p = story.progress;
    const b = bikePose(p);
    const r = riderPose(p);
    bike.current?.position.copy(b.pos);
    bike.current?.quaternion.copy(b.quat);
    rider.current?.position.copy(r.pos);
    // after pickup the rider is in the ambulance
    if (rider.current) rider.current.visible = p < T.pickup;
    rider.current?.quaternion.copy(r.quat);
    if (lamp.current) {
      lamp.current.target = lampTarget;
      // headlight dims after the crash (the bike is on its side)
      lamp.current.intensity = p < T.crash ? 40 : 40 * (1 - Math.min(1, (p - T.crash) / 0.08)) + 6;
    }
  });

  return (
    <>
      <group ref={bike}>
        <Bike m={m} />
        <spotLight ref={lamp} position={[0, 0.78, 0.7]} angle={0.42} penumbra={0.6} distance={14} color="#e8f2ff" intensity={40} />
        <primitive object={lampTarget} position={[0, 0, 6]} />
      </group>
      <group ref={rider}>
        <Rider m={m} />
      </group>
      <Car />
    </>
  );
}
