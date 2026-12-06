"use client";

import { Suspense, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { Helmet } from "./Helmet";
import { City } from "./City";
import { RiderBike } from "./RiderBike";
import { T, cameraAt, heroLayout, markerPose, sm } from "./timeline";

export type StoryState = { progress: number };

/** The helmet: big studio hero first, then the rider's marker in the city. */
function HelmetActor({ story, lite }: { story: StoryState; lite: boolean }) {
  const group = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Group>(null);
  const hover = useRef({ y: 0, x: 0 });
  const size = useThree((s) => s.size);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const p = story.progress;
    const t = state.clock.elapsedTime;
    const hero = heroLayout(size.width / size.height);

    // hero pose: side view, idle sway, cursor parallax, slight turn as you start scrolling
    const k = 1 - Math.exp(-dt * 3);
    hover.current.y += (state.pointer.x * 0.28 - hover.current.y) * k;
    hover.current.x += (-state.pointer.y * 0.1 - hover.current.x) * k;
    const heroRotY = -1.42 + Math.sin(t * 0.25) * 0.08 + hover.current.y + sm(0, T.heroEnd, p) * 0.5;
    const heroRotX = -0.04 + hover.current.x;
    const heroPos = hero.pos.clone();
    heroPos.y += Math.sin(t * 1.1) * 0.05;

    // Drop: the helmet flies from the studio shot down onto the waiting rider's head.
    const m = markerPose(p);
    const b = sm(T.heroEnd, T.dropEnd, p);
    g.position.copy(heroPos).lerp(m.pos, b);
    // arc the flight so it sweeps down and settles from above, instead of sliding diagonally
    g.position.y += Math.sin(Math.PI * Math.min(1, b * 1.05)) * 1.4;
    g.scale.setScalar(THREE.MathUtils.lerp(hero.scale, m.scale, sm(T.heroEnd, T.dropEnd - 0.03, p)));
    const heroQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(heroRotX, heroRotY, 0, "YXZ"));
    g.quaternion.copy(heroQuat.slerp(m.quat, b));
    if (shadow.current) shadow.current.visible = p < T.heroEnd + 0.02;
    if (shadow.current) shadow.current.position.set(hero.pos.x, hero.pos.y - 1.05 * hero.scale, hero.pos.z);
  });

  return (
    <>
      <group ref={group}>
        <Helmet lite={lite} />
      </group>
      <group ref={shadow}>
        <ContactShadows opacity={0.55} scale={7} blur={2.6} far={2.4} color="#000000" />
      </group>
    </>
  );
}

function CameraRig({ story }: { story: StoryState }) {
  const size = useThree((s) => s.size);
  useFrame(({ camera }) => {
    const p = story.progress;
    const c = cameraAt(p, size.width / size.height);
    // one hard jolt at the impact, decaying fast
    const shake = p > T.crash && p < T.crash + 0.03 ? (1 - (p - T.crash) / 0.03) * 0.35 : 0;
    camera.position.copy(c.pos).add(new THREE.Vector3(Math.sin(p * 2400) * shake, Math.cos(p * 3100) * shake, 0));
    camera.lookAt(c.look);
    const cam = camera as THREE.PerspectiveCamera;
    if (Math.abs(cam.fov - c.fov) > 0.01) {
      cam.fov = c.fov;
      cam.updateProjectionMatrix();
    }
  });
  return null;
}

function Studio() {
  return (
    <Environment resolution={512} frames={1}>
      <Lightformer form="rect" intensity={2.2} position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[8, 3, 1]} color="#fff6ea" />
      <Lightformer form="rect" intensity={3} position={[-4, 1.2, 3]} rotation-y={Math.PI / 3} scale={[0.6, 6, 1]} color="#ffffff" />
      <Lightformer form="rect" intensity={1.4} position={[4, 0.5, 3]} rotation-y={-Math.PI / 3} scale={[0.4, 5, 1]} color="#ffffff" />
      <Lightformer form="rect" intensity={6} position={[5, 1, -3]} rotation-y={-Math.PI * 0.75} scale={[2, 6, 1]} color="#dfe8f5" />
      <Lightformer form="rect" intensity={0.9} position={[0, 2.5, -5]} rotation-x={Math.PI * 0.85} scale={[5, 1.2, 1]} color="#00A8CC" />
    </Environment>
  );
}

export default function Scene({ story, lite, active = true }: { story: StoryState; lite: boolean; active?: boolean }) {
  return (
    <Canvas
      dpr={lite ? [1, 1.25] : [1, 1.6]}
      camera={{ position: [0, 16.3, 8], fov: 30, near: 0.1, far: 400 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      aria-hidden="true"
      frameloop={active ? "always" : "never"}
    >
      <fogExp2 attach="fog" args={["#07080C", 0.012]} />
      <Suspense fallback={null}>
        <Studio />
        <hemisphereLight args={["#9fb4c8", "#05070a", 0.35]} />
        <directionalLight position={[20, 30, 10]} intensity={0.5} color="#cfe0f0" />
        <spotLight position={[4, 18, -4]} angle={0.5} penumbra={1} intensity={50} color="#d6ecff" />
        <CameraRig story={story} />
        <HelmetActor story={story} lite={lite} />
        <City story={story} />
        <RiderBike story={story} />
        {!lite && (
          <EffectComposer>
            <Bloom mipmapBlur luminanceThreshold={0.85} intensity={0.8} radius={0.7} />
            <Vignette eskil={false} offset={0.25} darkness={0.75} />
          </EffectComposer>
        )}
      </Suspense>
    </Canvas>
  );
}
