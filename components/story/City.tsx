"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Grid, Html } from "@react-three/drei";
import type { StoryState } from "./Scene";
import { AMBULANCES, CRASH, DISPATCH_ROUTE, HANDOVER_ROUTE, NODES, ROAD, STREETS_X, STREETS_Z, buildings } from "./world";
import { REST, T, ambulancePose, lin, markerPose, rideU, sm } from "./timeline";

/** The alarm always goes out from the helmet: on the fallen rider, then inside the ambulance. */
const HELMET_DOWN = markerPose(T.tumbleEnd + 0.01).pos;
function setArcStart(c: THREE.QuadraticBezierCurve3, from: THREE.Vector3) {
  c.v0.copy(from);
  c.v1.copy(from).lerp(c.v2, 0.5);
  c.v1.y = from.distanceTo(c.v2) * 0.42 + 2;
}

const CYAN = new THREE.Color("#5FD0E8");
const GLOW = (c: THREE.Color, k: number) => c.clone().multiplyScalar(k); // >1 so bloom picks it up
const RED = new THREE.Color("#FF4D4D");
const GREEN = new THREE.Color("#3DD68C");

/* ---------- geometry helpers ---------- */
function ribbon(curve: THREE.Curve<THREE.Vector3>, width: number, y: number, segs: number) {
  const pos: number[] = [];
  const idx: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const p = curve.getPointAt(u);
    const t = curve.getTangentAt(u);
    const n = new THREE.Vector3().crossVectors(up, t).normalize().multiplyScalar(width / 2);
    pos.push(p.x + n.x, y, p.z + n.z, p.x - n.x, y, p.z - n.z);
    if (i < segs) {
      const a = i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const straight = (a: THREE.Vector3, b: THREE.Vector3) => new THREE.LineCurve3(a, b);

function arcCurve(from: THREE.Vector3, to: THREE.Vector3) {
  const mid = from.clone().lerp(to, 0.5);
  mid.y = from.distanceTo(to) * 0.42 + 2;
  return new THREE.QuadraticBezierCurve3(from.clone(), mid, to.clone().setY(1));
}

function windowsTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 128;
  const x = c.getContext("2d")!;
  x.fillStyle = "#000";
  x.fillRect(0, 0, 64, 128);
  for (let r = 0; r < 12; r++)
    for (let k = 0; k < 5; k++) {
      const lit = Math.random();
      if (lit < 0.24) {
        x.fillStyle = lit < 0.05 ? "#5FD0E8" : lit < 0.12 ? "#d9e6f2" : "#6f7f92";
        x.fillRect(4 + k * 12, 5 + r * 10, 7, 5);
      }
    }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---------- pieces ---------- */
function Buildings() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const list = useMemo(buildings, []);
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({ color: "#0d1017", roughness: 0.75, metalness: 0.25, emissiveMap: windowsTexture(), emissive: "#ffffff", emissiveIntensity: 0.9 }),
    [],
  );
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    list.forEach((b, i) => {
      o.position.set(b.x, b.h / 2, b.z);
      o.scale.set(b.w, b.h, b.d);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, [list]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, list.length]} material={mat} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
    </instancedMesh>
  );
}

function Roads() {
  const g = useMemo(() => {
    const road = ribbon(ROAD, 2.4, 0.02, 400);
    const streets = [
      ...STREETS_X.map((x) => ribbon(straight(new THREE.Vector3(x, 0, -45), new THREE.Vector3(x, 0, 45)), 1.1, 0.015, 1)),
      ...STREETS_Z.map((z) => ribbon(straight(new THREE.Vector3(-65, 0, z), new THREE.Vector3(65, 0, z)), 1.1, 0.015, 1)),
    ];
    // centre-line dashes
    const dashes: THREE.Matrix4[] = [];
    const o = new THREE.Object3D();
    const L = ROAD.getLength();
    for (let d = 0; d < L; d += 1.6) {
      const u = d / L;
      const p = ROAD.getPointAt(u);
      const t = ROAD.getTangentAt(u);
      o.position.set(p.x, 0.03, p.z);
      o.rotation.set(0, Math.atan2(t.x, t.z), 0);
      o.updateMatrix();
      dashes.push(o.matrix.clone());
    }
    return { road, streets, dashes };
  }, []);
  const dashRef = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = dashRef.current;
    if (!m) return;
    g.dashes.forEach((mx, i) => m.setMatrixAt(i, mx));
    m.instanceMatrix.needsUpdate = true;
  }, [g]);
  return (
    <group>
      <mesh geometry={g.road}>
        <meshStandardMaterial color="#141820" roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      {g.streets.map((s, i) => (
        <mesh key={i} geometry={s}>
          <meshStandardMaterial color="#0f1218" roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <instancedMesh ref={dashRef} args={[undefined, undefined, g.dashes.length]} frustumCulled={false}>
        <boxGeometry args={[0.1, 0.01, 0.7]} />
        <meshBasicMaterial color="#6d7785" />
      </instancedMesh>
    </group>
  );
}

function NodeBuilding({ id, h }: { id: string; h: number }) {
  const shell = <meshStandardMaterial color="#1a1f29" roughness={0.5} metalness={0.4} />;
  const light = <meshStandardMaterial color="#c9d1dc" roughness={0.35} metalness={0.3} />;
  switch (id) {
    case "hospital":
      return (
        <group>
          <mesh position={[0, h / 2, 0]}><boxGeometry args={[3.6, h, 2.8]} />{light}</mesh>
          <mesh position={[1.9, h * 0.35, 0]}><boxGeometry args={[1.4, h * 0.7, 2.2]} />{light}</mesh>
          <group position={[0, h + 0.75, 0]}>
            <mesh><boxGeometry args={[1.2, 0.34, 0.12]} /><meshBasicMaterial color={GLOW(CYAN, 2)} toneMapped={false} /></mesh>
            <mesh><boxGeometry args={[0.34, 1.2, 0.12]} /><meshBasicMaterial color={GLOW(CYAN, 2)} toneMapped={false} /></mesh>
          </group>
        </group>
      );
    case "control":
      return (
        <group>
          <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.75, 1.05, h, 24]} />{shell}</mesh>
          <mesh position={[0, h + 0.25, 0]}><cylinderGeometry args={[1.25, 1.25, 0.5, 24]} />{light}</mesh>
          <mesh position={[0, h + 1.8, 0]}><cylinderGeometry args={[0.04, 0.06, 2.6, 8]} />{light}</mesh>
          <mesh position={[0, h + 3.15, 0]}><sphereGeometry args={[0.12, 12, 12]} /><meshBasicMaterial color="#ffffff" /></mesh>
        </group>
      );
    case "police":
      return (
        <group>
          <mesh position={[0, h / 2, 0]}><boxGeometry args={[3, h, 2.4]} />{shell}</mesh>
          <mesh position={[0, h + 0.1, 0]}><boxGeometry args={[1, 0.2, 0.4]} /><meshBasicMaterial color={GLOW(new THREE.Color("#7aa7ff"), 2)} toneMapped={false} /></mesh>
        </group>
      );
    case "ops":
      return (
        <group>
          <mesh position={[0, h / 2, 0]}><boxGeometry args={[2.6, h, 2.6]} />{shell}</mesh>
          <mesh position={[0, h - 0.3, 0]}><boxGeometry args={[2.66, 0.12, 2.66]} /><meshBasicMaterial color={GLOW(CYAN, 2.2)} toneMapped={false} /></mesh>
        </group>
      );
    default:
      return (
        <group>
          <mesh position={[0, h / 2, 0]}><boxGeometry args={[2.3, h, 2.3]} /><meshStandardMaterial color="#202733" roughness={0.15} metalness={0.8} /></mesh>
          <mesh position={[0, h + 0.05, 0]}><boxGeometry args={[2.4, 0.1, 2.4]} />{light}</mesh>
        </group>
      );
  }
}

function Ambulance({ active = false, story, index }: { active?: boolean; story: StoryState; index: number }) {
  const group = useRef<THREE.Group>(null);
  const red = useRef<THREE.MeshBasicMaterial>(null);
  const blue = useRef<THREE.MeshBasicMaterial>(null);
  useFrame((s) => {
    const p = story.progress;
    const g = group.current;
    if (!g) return;
    if (active) {
      const a = ambulancePose(p);
      g.position.copy(a.pos);
      g.rotation.y = a.heading;
    }
    const on = p > T.ping[0] && (active ? p < T.driveB[1] + 0.02 : p < T.accept);
    const f = Math.floor(s.clock.elapsedTime * 6) % 2;
    red.current?.color.copy(on && f ? GLOW(RED, 3) : new THREE.Color("#3a1416"));
    blue.current?.color.copy(on && !f ? GLOW(CYAN, 3) : new THREE.Color("#0f2a33"));
  });
  return (
    <group ref={group} position={AMBULANCES[index]} rotation={[0, active ? 0 : index * 1.3, 0]}>
      <mesh position={[0, 0.55, -0.15]}><boxGeometry args={[0.85, 0.8, 1.55]} /><meshStandardMaterial color="#e8edf3" roughness={0.4} /></mesh>
      <mesh position={[0, 0.45, 0.85]}><boxGeometry args={[0.82, 0.6, 0.5]} /><meshStandardMaterial color="#e8edf3" roughness={0.4} /></mesh>
      <mesh position={[0, 0.58, 1.11]}><boxGeometry args={[0.7, 0.26, 0.02]} /><meshStandardMaterial color="#0b0f14" roughness={0.1} metalness={0.6} /></mesh>
      <mesh position={[0, 0.42, -0.15]}><boxGeometry args={[0.87, 0.09, 1.57]} /><meshBasicMaterial color={GLOW(CYAN, 1.6)} toneMapped={false} /></mesh>
      <mesh position={[-0.2, 1.0, 0.45]}><boxGeometry args={[0.34, 0.1, 0.16]} /><meshBasicMaterial ref={red} toneMapped={false} /></mesh>
      <mesh position={[0.2, 1.0, 0.45]}><boxGeometry args={[0.34, 0.1, 0.16]} /><meshBasicMaterial ref={blue} toneMapped={false} /></mesh>
      {[[-0.44, 0.6], [0.44, 0.6], [-0.44, -0.6], [0.44, -0.6]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.16, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.16, 0.16, 0.1, 16]} /><meshStandardMaterial color="#0a0b0d" /></mesh>
      ))}
    </group>
  );
}

/** A label that floats above a point. Copy is decorative here: every fact is also in the chapter text. */
function Label({ position, title, sub, show, story, tone = "cyan" }: {
  position: THREE.Vector3; title: string; sub: string; show: (p: number) => number; story: StoryState; tone?: "cyan" | "red" | "green";
}) {
  const ref = useRef<HTMLDivElement>(null);
  useFrame(() => {
    const o = show(story.progress);
    if (ref.current) {
      ref.current.style.opacity = String(o);
      ref.current.style.transform = `translateY(${(1 - o) * 8}px)`;
    }
  });
  return (
    <Html position={position} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
      <div ref={ref} className={`tag3d tag3d-${tone}`} aria-hidden="true" style={{ opacity: 0 }}>
        <b>{title}</b>
        <span>{sub}</span>
      </div>
    </Html>
  );
}

const window01 = (p: number, a: number, b: number, c: number, d: number) => Math.min(sm(a, b, p), 1 - sm(c, d, p));

/* ---------- the city ---------- */
export function City({ story }: { story: StoryState }) {
  const trailGeo = useMemo(() => ribbon(ROAD, 0.36, 0.05, 400), []);
  const trailSegs = 400;
  const pillarGeo = useMemo(() => new THREE.CylinderGeometry(0.32, 0.32, 40, 24, 1, true).translate(0, 20, 0), []);
  const routeA = useMemo(() => new THREE.TubeGeometry(DISPATCH_ROUTE, 160, 0.09, 6, false), []);
  const routeB = useMemo(() => new THREE.TubeGeometry(HANDOVER_ROUTE, 160, 0.09, 6, false), []);
  const targets = useMemo(() => [...NODES.map((n) => n.pos.clone().setY(n.h)), ...AMBULANCES.map((a) => a.clone().setY(1))], []);
  const arcs = useMemo(() => targets.map((t) => arcCurve(HELMET_DOWN, t)), [targets]);
  const arcGeos = useMemo(() => arcs.map((c) => new THREE.TubeGeometry(c, 96, 0.06, 6, false)), [arcs]);
  const arcFrom = useRef(HELMET_DOWN.clone());
  // order the alarm goes out: ops, 112/108, police, hospital, insurer, then the three ambulances
  const arcStart = (i: number) => T.signal[0] + i * 0.012;

  const refs = {
    trail: useRef<THREE.Mesh>(null),
    shock1: useRef<THREE.Mesh>(null),
    shock2: useRef<THREE.Mesh>(null),
    crashRing: useRef<THREE.Mesh>(null),
    crashLight: useRef<THREE.PointLight>(null),
    routeA: useRef<THREE.Mesh>(null),
    routeB: useRef<THREE.Mesh>(null),
    pillar: useRef<THREE.Mesh>(null),
    arcs: useRef<(THREE.Mesh | null)[]>([]),
    pulses: useRef<(THREE.Mesh | null)[]>([]),
    beams: useRef<(THREE.Mesh | null)[]>([]),
    rings: useRef<(THREE.Mesh | null)[]>([]),
    pings: useRef<(THREE.Mesh | null)[]>([]),
  };

  useFrame((s) => {
    const p = story.progress;
    const time = s.clock.elapsedTime;

    // rider's light trail along the highway, up to the crash
    const u = rideU(p);
    const trailOn = 1 - sm(0.36, 0.42, p);
    if (refs.trail.current) {
      trailGeo.setDrawRange(Math.max(0, Math.floor(trailSegs * (u - 0.12))) * 6, Math.floor(trailSegs * Math.min(0.12, u)) * 6);
      (refs.trail.current.material as THREE.MeshBasicMaterial).opacity = trailOn * lin(T.rideStart, T.rideStart + 0.02, p);
    }

    // impact shockwave + crash beacon
    const k1 = lin(T.crash, T.crash + 0.05, p);
    const k2 = lin(T.crash + 0.012, T.crash + 0.065, p);
    for (const [r, k] of [[refs.shock1, k1], [refs.shock2, k2]] as const) {
      const m = r.current;
      if (!m) continue;
      m.scale.setScalar(0.5 + k * 16);
      (m.material as THREE.MeshBasicMaterial).opacity = k > 0 && k < 1 ? (1 - k) * 0.9 : 0;
    }
    if (refs.crashLight.current) refs.crashLight.current.intensity = p > T.crash ? 30 * (1 - lin(T.crash, T.crash + 0.06, p)) : 0;
    if (refs.crashRing.current) {
      const live = p > T.crash && p < T.driveA[1];
      const ph = (time * 0.8) % 1;
      refs.crashRing.current.scale.setScalar(1 + ph * 2.2);
      (refs.crashRing.current.material as THREE.MeshBasicMaterial).opacity = live ? (1 - ph) * 0.8 : 0;
    }

    // signal arcs follow the helmet; rebuild them only when it has actually moved
    const helmet = markerPose(p).pos;
    const from = p < T.tumbleEnd ? HELMET_DOWN : helmet;
    if (from.distanceToSquared(arcFrom.current) > 0.0009) {
      arcFrom.current.copy(from);
      arcs.forEach((c, i) => {
        setArcStart(c, from);
        const old = arcGeos[i];
        arcGeos[i] = new THREE.TubeGeometry(c, 96, 0.06, 6, false);
        old.dispose();
        const m = refs.arcs.current[i];
        if (m) m.geometry = arcGeos[i];
      });
    }
    arcGeos.forEach((g, i) => {
      const a = arcStart(i);
      const d = sm(a, a + 0.03, p);
      g.setDrawRange(0, Math.floor(96 * d) * 6 * 6);
      const isAmb = i >= NODES.length;
      // ambulance lines: the others dim once one accepts; all fade once it is on its way
      const dim = isAmb ? (p > T.driveA[0] ? 0 : i !== NODES.length && p > T.accept ? 0.25 : 1) : 1;
      const mesh = refs.arcs.current[i];
      if (mesh) (mesh.material as THREE.MeshBasicMaterial).opacity = (d > 0 ? 0.85 : 0) * dim;
      const pulse = refs.pulses.current[i];
      if (pulse) {
        const t = (time * 0.45 + i * 0.17) % 1;
        arcs[i].getPointAt(t, pulse.position);
        pulse.visible = d >= 1 && dim === 1;
      }
    });

    // node beams + ground rings
    NODES.forEach((n, i) => {
      const on = sm(arcStart(i) + 0.025, arcStart(i) + 0.04, p);
      const beam = refs.beams.current[i];
      if (beam) {
        const m = beam.material as THREE.MeshBasicMaterial;
        m.opacity = on * 0.45;
        if (n.id === "hospital") m.color.copy(CYAN).lerp(GREEN, sm(T.bedHeld - 0.01, T.bedHeld + 0.01, p));
      }
      const ring = refs.rings.current[i];
      if (ring) {
        const ph = (time * 0.6 + i * 0.2) % 1;
        ring.scale.setScalar(1 + ph * 0.8);
        (ring.material as THREE.MeshBasicMaterial).opacity = on * (1 - ph) * 0.8;
      }
    });

    // ambulances ping, then routes draw
    AMBULANCES.forEach((_, i) => {
      const ping = refs.pings.current[i];
      if (!ping) return;
      const on = window01(p, T.ping[0], T.ping[0] + 0.01, i === 0 ? T.driveA[0] : T.accept, (i === 0 ? T.driveA[0] : T.accept) + 0.01);
      const ph = (time * 1.1 + i * 0.3) % 1;
      ping.position.copy(i === 0 ? ambulancePose(p).pos : AMBULANCES[i]).setY(0.08);
      ping.scale.setScalar(1 + ph * 3);
      (ping.material as THREE.MeshBasicMaterial).opacity = on * (1 - ph);
    });
    routeA.setDrawRange(0, Math.floor(160 * sm(T.accept, T.driveA[0], p)) * 6 * 6);
    routeB.setDrawRange(0, Math.floor(160 * sm(T.driveA[1], T.driveB[0], p)) * 6 * 6);
    if (refs.routeA.current) (refs.routeA.current.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - sm(T.driveB[0], T.driveB[0] + 0.02, p) * 0.7);
    if (refs.routeB.current) (refs.routeB.current.material as THREE.MeshBasicMaterial).opacity = 0.9;

    // the network pillar rising from the helmet in the finale
    if (refs.pillar.current) {
      refs.pillar.current.position.set(helmet.x, 0, helmet.z);
      const r = sm(T.rise[0], T.rise[1], p);
      refs.pillar.current.scale.set(1, Math.max(0.001, r), 1);
      (refs.pillar.current.material as THREE.MeshBasicMaterial).opacity = r * 0.55;
    }
  });

  const basic = (color: THREE.Color, opacity = 0) => (
    <meshBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} />
  );

  return (
    <group>
      {/* ground */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, 0]}>
        {/* reaches past the far plane, so it ends in full fog with no visible edge */}
        <planeGeometry args={[900, 900]} />
        <meshStandardMaterial color="#07090d" roughness={1} />
      </mesh>
      <Grid position={[0, 0.005, 0]} args={[220, 220]} cellSize={1.35} cellThickness={0.5} cellColor="#0f1620" sectionSize={13.5} sectionThickness={0.9} sectionColor="#123341" fadeDistance={95} fadeStrength={1.4} infiniteGrid />

      <Roads />
      <Buildings />

      <mesh ref={refs.trail} geometry={trailGeo}>{basic(GLOW(CYAN, 2.4))}</mesh>

      {/* crash */}
      <mesh ref={refs.shock1} rotation-x={-Math.PI / 2} position={[CRASH.x, 0.08, CRASH.z]}><ringGeometry args={[0.92, 1, 96]} />{basic(GLOW(RED, 2.5))}</mesh>
      <mesh ref={refs.shock2} rotation-x={-Math.PI / 2} position={[CRASH.x, 0.08, CRASH.z]}><ringGeometry args={[0.95, 1, 96]} />{basic(GLOW(RED, 2))}</mesh>
      <mesh ref={refs.crashRing} rotation-x={-Math.PI / 2} position={[REST.x, 0.07, REST.z]}><ringGeometry args={[0.7, 0.8, 64]} />{basic(GLOW(RED, 2))}</mesh>
      <pointLight ref={refs.crashLight} position={[CRASH.x, 1.5, CRASH.z]} color="#FF4D4D" intensity={0} distance={16} />

      {/* partners */}
      {NODES.map((n, i) => (
        <group key={n.id} position={n.pos}>
          <NodeBuilding id={n.id} h={n.h} />
          <mesh ref={(m) => { refs.beams.current[i] = m; }} position={[0, n.h + 4.5, 0]}><cylinderGeometry args={[0.1, 0.1, 9, 12, 1, true]} />{basic(GLOW(CYAN, 1.6))}</mesh>
          <mesh ref={(m) => { refs.rings.current[i] = m; }} rotation-x={-Math.PI / 2} position={[0, 0.06, 0]}><ringGeometry args={[2.3, 2.45, 64]} />{basic(GLOW(CYAN, 1.8))}</mesh>
        </group>
      ))}
      {NODES.map((n, i) => (
        <Label key={n.id} story={story} position={n.pos.clone().setY(n.h + 2.2)} title={n.title} sub={n.sub}
          show={(p) => window01(p, arcStart(i) + 0.03, arcStart(i) + 0.045, 0.555, 0.575) + (n.id === "hospital" ? window01(p, 0.745, 0.755, T.bedHeld - 0.01, T.bedHeld) : 0)} />
      ))}
      <Label story={story} position={NODES[3].pos.clone().setY(NODES[3].h + 2.2)} title="ER bed held" sub="Trauma team ready" tone="green" show={(p) => window01(p, T.bedHeld, T.bedHeld + 0.012, 0.85, 0.87)} />

      {/* signal arcs */}
      {arcGeos.map((g, i) => (
        <group key={i}>
          <mesh ref={(m) => { refs.arcs.current[i] = m; }} geometry={g}>{basic(GLOW(CYAN, 2.2))}</mesh>
          <mesh ref={(m) => { refs.pulses.current[i] = m; }} visible={false}><sphereGeometry args={[0.16, 12, 12]} /><meshBasicMaterial color={GLOW(CYAN, 4)} toneMapped={false} /></mesh>
        </group>
      ))}

      {/* ambulances */}
      {AMBULANCES.map((_, i) => (
        <group key={i}>
          <Ambulance story={story} index={i} active={i === 0} />
          <mesh ref={(m) => { refs.pings.current[i] = m; }} rotation-x={-Math.PI / 2}><ringGeometry args={[0.9, 1, 64]} />{basic(GLOW(CYAN, 2))}</mesh>
        </group>
      ))}
      <Label story={story} position={AMBULANCES[0].clone().setY(2.4)} title="Accepted" sub="1.8 km away · 4 min" show={(p) => window01(p, T.accept, T.accept + 0.01, T.driveA[0] + 0.005, T.driveA[0] + 0.02)} />
      <Label story={story} position={AMBULANCES[1].clone().setY(2.2)} title="Offered" sub="Not first to accept" tone="cyan" show={(p) => window01(p, T.ping[0] + 0.01, T.ping[0] + 0.02, T.accept + 0.005, T.accept + 0.015) * 0.75} />
      <mesh ref={refs.routeA} geometry={routeA}>{basic(GLOW(CYAN, 2.4), 0.9)}</mesh>
      <mesh ref={refs.routeB} geometry={routeB}>{basic(GLOW(GREEN, 1.8), 0.9)}</mesh>
      <Label story={story} position={REST.clone().setY(2)} title="Crash detected" sub="0.0 s · alert sent" tone="red" show={(p) => window01(p, T.crash + 0.004, T.crash + 0.014, 0.39, 0.41)} />

      {/* finale pillar */}
      <mesh ref={refs.pillar} position={[REST.x, 0, REST.z]} geometry={pillarGeo}>
        {basic(GLOW(CYAN, 1.4))}
      </mesh>
    </group>
  );
}

