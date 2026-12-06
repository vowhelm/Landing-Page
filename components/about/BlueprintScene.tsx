"use client";

/**
 * About-page hero: the helmet starts as a cyan hologram and a scanner ring sweeps up it, turning it
 * into the finished product ("from a question to a product"). Exterior only — never any internals.
 */
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { Helmet } from "../story/Helmet";

export type ScanState = { progress: number };

function hologram() {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color("#5FD0E8") }, uScale: { value: 46 } },
    vertexShader: /* glsl */ `
      #include <clipping_planes_pars_vertex>
      varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vW = wp.xyz;
        vec4 mvPosition = viewMatrix * wp;
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
        #include <clipping_planes_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #include <clipping_planes_pars_fragment>
      uniform vec3 uColor; uniform float uScale;
      varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main() {
        #include <clipping_planes_fragment>
        float rim = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
        float lines = smoothstep(0.9, 1.0, abs(sin(vW.y * uScale)));
        float a = rim * 0.85 + lines * 0.3 + 0.03;
        gl_FragColor = vec4(uColor * (1.0 + rim * 1.6), a);
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    clipping: true,
  });
}

function Scanner({ scan }: { scan: ScanState }) {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const size = useThree((s) => s.size);
  const holo = useMemo(hologram, []);
  // solid keeps everything below the line, hologram everything above it
  const below = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), []);
  const above = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  const solidClip = useMemo(() => [below], [below]);
  useMemo(() => (holo.clippingPlanes = [above]), [holo, above]);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const portrait = size.width / size.height < 0.9;
    const s = portrait ? 0.8 : 1.32;
    g.scale.setScalar(s);
    g.position.set(portrait ? 0.05 : 1.35, portrait ? 0.02 : -0.05, 0);
    const t = state.clock.elapsedTime;
    const k = 1 - Math.exp(-dt * 3);
    const ty = -1.35 + Math.sin(t * 0.3) * 0.12 + state.pointer.x * 0.3 + scan.progress * 0.9;
    g.rotation.y += (ty - g.rotation.y) * k;
    g.rotation.x += (-0.03 - state.pointer.y * 0.08 - g.rotation.x) * k;

    // scan line rises from below the chin to above the crown as the hero scrolls
    const level = THREE.MathUtils.lerp(-1.05, 1.0, THREE.MathUtils.smoothstep(scan.progress, 0.12, 0.78));
    const worldY = g.position.y + level * s;
    below.constant = worldY;
    above.constant = -worldY;
    if (ring.current) {
      ring.current.position.set(g.position.x, worldY, 0);
      ring.current.scale.setScalar(s * (1.05 + Math.sin(t * 2) * 0.01));
      const m = ring.current.material as THREE.MeshBasicMaterial;
      m.opacity = scan.progress < 0.8 ? 0.9 : Math.max(0, 0.9 - (scan.progress - 0.8) * 6);
    }
  });

  return (
    <>
      <group ref={group}>
        <Helmet clip={solidClip} />
        <Helmet override={holo} />
      </group>
      <mesh ref={ring} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[1.05, 1.1, 96]} />
        <meshBasicMaterial color={new THREE.Color("#5FD0E8").multiplyScalar(3)} transparent toneMapped={false} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </>
  );
}

export default function BlueprintScene({ scan, lite, active }: { scan: ScanState; lite: boolean; active: boolean }) {
  return (
    <Canvas
      dpr={lite ? [1, 1.25] : [1, 1.6]}
      camera={{ position: [0, 0.2, 8], fov: 30 }}
      gl={{ antialias: true, alpha: true, localClippingEnabled: true, toneMapping: THREE.ACESFilmicToneMapping }}
      onCreated={({ gl }) => (gl.localClippingEnabled = true)}
      frameloop={active ? "always" : "never"}
      aria-hidden="true"
    >
      <Suspense fallback={null}>
        <Environment resolution={512} frames={1}>
          <Lightformer form="rect" intensity={2.2} position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[8, 3, 1]} color="#fff6ea" />
          <Lightformer form="rect" intensity={3} position={[-4, 1.2, 3]} rotation-y={Math.PI / 3} scale={[0.6, 6, 1]} color="#ffffff" />
          <Lightformer form="rect" intensity={6} position={[5, 1, -3]} rotation-y={-Math.PI * 0.75} scale={[2, 6, 1]} color="#dfe8f5" />
          <Lightformer form="rect" intensity={0.9} position={[0, 2.5, -5]} rotation-x={Math.PI * 0.85} scale={[5, 1.2, 1]} color="#00A8CC" />
        </Environment>
        <spotLight position={[4, 2, -4]} angle={0.5} penumbra={1} intensity={50} color="#d6ecff" />
        <Scanner scan={scan} />
        <ContactShadows position={[0, -1.55, 0]} opacity={0.5} scale={8} blur={2.6} far={2.4} />
        {!lite && (
          <EffectComposer>
            <Bloom mipmapBlur luminanceThreshold={0.8} intensity={0.9} radius={0.7} />
          </EffectComposer>
        )}
      </Suspense>
    </Canvas>
  );
}
