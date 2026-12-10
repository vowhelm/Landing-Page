/**
 * The night city the story happens in. Pure data: curves, node positions and generated buildings.
 * Units are metres-ish; the city spans roughly 80 × 80 around the origin. Ground is y = 0.
 */
import * as THREE from "three";

const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** The highway the rider is on. */
export const ROAD = new THREE.CatmullRomCurve3(
  [v3(-38, 0, 15), v3(-24, 0, 10), v3(-13, 0, 8), v3(-4, 0, 6), v3(3, 0, 2.5), v3(9, 0, -3.5), v3(16, 0, -9), v3(26, 0, -12), v3(38, 0, -15)],
  false,
  "centripetal",
);
export const CRASH_U = 0.47;
/** Where a car stopped across the lane stands; the bike hits its side here. */
export const CRASH = ROAD.getPointAt(CRASH_U);
const CRASH_T = ROAD.getTangentAt(CRASH_U);
/** Sideways unit vector at the crash (pointing to the roadside the rider is thrown to). */
export const SIDE = new THREE.Vector3(CRASH_T.z, 0, -CRASH_T.x).normalize();
/** Where the rider comes to rest, thrown over the car and off to the side. */
export const REST = CRASH.clone().addScaledVector(SIDE, 1.6).addScaledVector(CRASH_T, 1.25);
/** Where the bike ends up, on its side just short of the car. */
export const BIKE_REST = CRASH.clone().addScaledVector(SIDE, -0.4).addScaledVector(CRASH_T, -1.45);
/** Half the car's depth along the road (it stands across the lane). */
export const CAR_HALF = 0.52;

export type NodeKind = "hospital" | "ops" | "control" | "police" | "insurer";
export const NODES: { id: NodeKind; title: string; sub: string; pos: THREE.Vector3; h: number }[] = [
  { id: "ops", title: "VoWHELM command centre", sub: "Watching live", pos: v3(-6, 0, -8), h: 3.4 },
  { id: "control", title: "112 / 108", sub: "Emergency lines alerted", pos: v3(-17, 0, -15), h: 4.6 },
  { id: "police", title: "Police administration", sub: "Informed of the crash", pos: v3(5, 0, -19), h: 2.2 },
  { id: "hospital", title: "Hospital", sub: "ER bed free", pos: v3(18, 0, -1), h: 2.8 },
  { id: "insurer", title: "Insurer", sub: "Cashless treatment", pos: v3(25, 0, 11), h: 4.8 },
];
export const HOSPITAL = NODES.find((n) => n.id === "hospital")!.pos;

/** Three nearest ambulances; index 0 is the nearest and accepts the case. */
export const AMBULANCES = [v3(13, 0, 11), v3(-15, 0, -3), v3(-21, 0, 17)];

const lift = (v: THREE.Vector3, y = 0.06) => v.clone().setY(y);
export const DISPATCH_ROUTE = new THREE.CatmullRomCurve3(
  [lift(AMBULANCES[0]), v3(11, 0.06, 7.5), v3(8, 0.06, 5.5), v3(6, 0.06, 4.6), lift(REST.clone().addScaledVector(SIDE, 0.9))],
  false,
  "centripetal",
);
export const HANDOVER_ROUTE = new THREE.CatmullRomCurve3(
  [lift(REST.clone().addScaledVector(SIDE, 0.9)), lift(ROAD.getPointAt(0.53)), lift(ROAD.getPointAt(0.58)), v3(13.5, 0.06, -4), v3(16.2, 0.06, -1.6)],
  false,
  "centripetal",
);

/* ---------- generated buildings ---------- */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const STREETS_X = [-55, -41, -27, -14, 0, 14, 28, 42, 56];
export const STREETS_Z = [-27, -13, 0, 14, 28];

export function buildings() {
  const rand = rng(7);
  const roadPts = ROAD.getSpacedPoints(500);
  const keepOut = [...NODES.map((n) => n.pos), ...AMBULANCES, CRASH, REST];
  const routes = [...DISPATCH_ROUTE.getSpacedPoints(60), ...HANDOVER_ROUTE.getSpacedPoints(60)];
  const out: { x: number; z: number; w: number; d: number; h: number }[] = [];
  // wider than tall, so the closing overhead shot has buildings to the edges of wide screens
  for (let x = -62; x <= 62; x += 2.7) {
    for (let z = -40; z <= 40; z += 2.7) {
      const px = x + (rand() - 0.5) * 0.8;
      const pz = z + (rand() - 0.5) * 0.8;
      if (rand() < 0.18) continue;
      const p = new THREE.Vector3(px, 0, pz);
      if (roadPts.some((r) => r.distanceToSquared(p) < 3.2 * 3.2)) continue;
      if (routes.some((r) => r.distanceToSquared(p) < 1.9 * 1.9)) continue;
      if (keepOut.some((k) => k.distanceToSquared(p) < 3.6 * 3.6)) continue;
      if (STREETS_X.some((s) => Math.abs(px - s) < 1.6) || STREETS_Z.some((s) => Math.abs(pz - s) < 1.6)) continue;
      const tall = rand() < 0.08;
      const h = tall ? 4 + rand() * 4 : 0.5 + Math.pow(rand(), 2) * 3;
      out.push({ x: px, z: pz, w: 1.2 + rand() * 0.9, d: 1.2 + rand() * 0.9, h });
    }
  }
  return out;
}
