"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { Helmet, type EyeState } from "./Helmet";
import { City } from "./City";
import { RiderBike } from "./RiderBike";
import { HERO_TILT, T, cameraAt, heroLayout, markerPose, sm } from "./timeline";

export type StoryState = { progress: number };

/** The helmet: big front-on studio hero first (eyes on), then the rider's marker in the city. */
function HelmetActor({ story, lite }: { story: StoryState; lite: boolean }) {
  const group = useRef<THREE.Group>(null);
  const hover = useRef({ y: 0, x: 0 });
  const eyes = useRef<EyeState>({ look: new THREE.Vector2(), awake: 1 }).current;
  const idle = useRef({ px: 0, py: 0, since: 0 });
  const size = useThree((s) => s.size);
  const tmp = useRef(new THREE.Vector3()).current;
  // the copy layer sits above the canvas, so follow the pointer on the whole window
  const ptr = useRef(new THREE.Vector2()).current;
  useEffect(() => {
    const move = (e: PointerEvent) => ptr.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
    };
  }, [ptr]);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const p = story.progress;
    const t = state.clock.elapsedTime;
    const hero = heroLayout(size.width / size.height);

    // where the cursor is; after a few still seconds (or on touch screens) the eyes wander on their own
    const id = idle.current;
    if (Math.abs(ptr.x - id.px) + Math.abs(ptr.y - id.py) > 0.002) {
      id.px = ptr.x;
      id.py = ptr.y;
      id.since = t;
    }
    const wander = smooth01((t - id.since - 3.5) / 1.5);
    const tx = THREE.MathUtils.lerp(ptr.x, Math.sin(t * 0.43) * 0.55 + Math.sin(t * 1.7) * 0.12, wander);
    const ty = THREE.MathUtils.lerp(ptr.y, Math.sin(t * 0.31 + 1) * 0.25 + 0.05, wander);

    // hero pose: facing the viewer, head slightly lowered, turning a little towards the cursor
    const k = 1 - Math.exp(-dt * 2.6);
    hover.current.y += (tx * 0.32 - hover.current.y) * k;
    hover.current.x += (-ty * 0.12 - hover.current.x) * k;
    const heroRotY = Math.sin(t * 0.3) * 0.04 + hover.current.y;
    const heroRotX = 0.1 + Math.sin(t * 0.45) * 0.015 + hover.current.x;
    const heroPos = hero.pos.clone();
    heroPos.y += Math.sin(t * 1.0) * 0.04;

    // the eyes look at the cursor: its offset from the helmet on screen, minus what the head already turned
    tmp.copy(g.position).project(state.camera);
    eyes.look.set(
      THREE.MathUtils.clamp((tx - tmp.x) * 1.5 - hover.current.y * 1.2, -1, 1),
      THREE.MathUtils.clamp((ty - tmp.y) * 1.4 + hover.current.x * 2 + 0.15, -1, 1),
    );
    // the eyes close as the helmet leaves the studio for the rider
    eyes.awake = 1 - sm(0.004, T.heroEnd * 0.75, p);

    // Drop: the helmet flies from the studio shot down onto the waiting rider's head.
    const m = markerPose(p);
    const b = sm(T.heroEnd, T.dropEnd, p);
    g.position.copy(heroPos).lerp(m.pos, b);
    // arc the flight so it sweeps down and settles from above, instead of sliding diagonally
    g.position.y += Math.sin(Math.PI * Math.min(1, b * 1.05)) * 1.4;
    g.scale.setScalar(THREE.MathUtils.lerp(hero.scale, m.scale, sm(T.heroEnd, T.dropEnd - 0.03, p)));
    const heroQuat = HERO_TILT.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(heroRotX, heroRotY, 0, "YXZ")));
    g.quaternion.copy(heroQuat.slerp(m.quat, b));
  });

  // draw the helmet after the city veil (keeping the helmet's own relative order)
  const ordered = useRef(false);
  useFrame(() => {
    if (ordered.current || !group.current) return;
    let n = 0;
    group.current.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.renderOrder += VEIL_ORDER + 5;
        n++;
      }
    });
    ordered.current = n > 0;
  });

  return (
    <group ref={group}>
      <Helmet lite={lite} eyes={eyes} />
    </group>
  );
}

const smooth01 = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};

/**
 * The city rises out of the hero instead of starting as a separate part: in the hero it is faded out from
 * mid-screen and shows faintly towards the bottom; scrolling lifts the fade until it is fully there as the helmet
 * takes off. A full-screen layer drawn after the city (render order 5) and before the helmet (10 and up, see
 * HelmetActor) scales what is already drawn towards transparent, so the hero's CSS gradients show through.
 */
const VEIL_ORDER = 5;
function CityVeil({ story }: { story: StoryState }) {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uShow: { value: 0 }, uOut: { value: 0 } },
        vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
        fragmentShader: `
          uniform float uShow;
          uniform float uOut;
          varying vec2 vUv;
          void main() {
            // hero: nothing above mid-screen, a soft presence towards the bottom edge
            float hero = 0.55 * pow(smoothstep(0.56, 0.0, vUv.y), 1.3);
            // then all of it, except a soft fade at the top that hides the far horizon during the flight
            float flight = smoothstep(0.97, 0.66, vUv.y);
            float vis = mix(mix(hero, flight, uShow), 1.0, uOut);
            gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0 - vis);
          }`,
        // multiply colour and alpha by (1 - a): fades to transparent, never paints
        blending: THREE.CustomBlending,
        blendSrc: THREE.ZeroFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        blendSrcAlpha: THREE.ZeroFactor,
        blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
        depthTest: false,
        depthWrite: false,
      }),
    [],
  );
  useFrame(() => {
    const p = story.progress;
    mat.uniforms.uShow.value = sm(0.004, T.heroEnd, p);
    const out = sm(T.heroEnd + 0.03, T.dropEnd, p);
    mat.uniforms.uOut.value = out;
    if (mesh.current) mesh.current.visible = out < 0.999;
  });
  return (
    <mesh ref={mesh} material={mat} renderOrder={VEIL_ORDER} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
    </mesh>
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
      {/* rim from behind-left, and a wide soft strip in front for the long highlight across the visor */}
      <Lightformer form="rect" intensity={4} position={[-5, 1.5, -3]} rotation-y={Math.PI * 0.75} scale={[1.5, 6, 1]} color="#dfe8f5" />
      <Lightformer form="rect" intensity={0.9} position={[0, -3, 3.5]} rotation-x={Math.PI * 0.3} scale={[6, 1.4, 1]} color="#cfe0f0" />
      <Lightformer form="rect" intensity={0.7} position={[0, 4.5, 4]} rotation-x={-Math.PI * 0.2} scale={[9, 1.6, 1]} color="#ffffff" />
    </Environment>
  );
}

/** Sits inside the Suspense boundary, so it starts once the textures are in; calls back after a few drawn frames. */
function FirstFrames({ onReady }: { onReady: () => void }) {
  const n = useRef(0);
  useFrame(() => {
    if (++n.current === 4) onReady();
  });
  return null;
}

type SceneProps = { story: StoryState; lite: boolean; active?: boolean; onReady: () => void };

export default function Scene({ story, lite, active = true, onReady }: SceneProps) {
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
        <CityVeil story={story} />
        <FirstFrames onReady={onReady} />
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
