/**
 * The Golden Hour story timeline. Everything is a pure function of scroll progress p (0–1),
 * so scrubbing forwards and backwards always gives the same picture.
 */
import * as THREE from "three";
import { AMBULANCES, CRASH, CRASH_U, DISPATCH_ROUTE, HANDOVER_ROUTE, HOSPITAL, ROAD } from "./world";

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const sm = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const lin = (a: number, b: number, x: number) => clamp01((x - a) / (b - a));

/** Key moments. */
export const T = {
  heroEnd: 0.07,
  dropEnd: 0.18,
  rideStart: 0.11,
  crash: 0.285,
  tumbleEnd: 0.31,
  signal: [0.395, 0.52] as const,
  ping: [0.545, 0.585] as const,
  accept: 0.585,
  driveA: [0.6, 0.7] as const,
  driveB: [0.72, 0.82] as const,
  bedHeld: 0.8,
  freeze: 0.82,
  rise: [0.86, 0.94] as const,
};

/** Chapter windows for the overlay copy: [fade in, fully in, start fade out, gone]. All within 0–1 (WAAPI offsets). */
export const CHAPTERS = {
  hero: [0, 0.001, 0.045, 0.085], // visible from the start
  ride: [0.115, 0.14, 0.25, 0.275],
  impact: [0.29, 0.305, 0.36, 0.385],
  signal: [0.405, 0.425, 0.53, 0.55],
  dispatch: [0.57, 0.59, 0.695, 0.715],
  handover: [0.725, 0.745, 0.835, 0.855],
  network: [0.9, 0.93, 0.999, 1], // stays visible to the end
} as const;

const tmp = new THREE.Vector3();

/** The helmet as the rider's marker in the city (after the hero shot). */
export function markerPose(p: number) {
  const pos = new THREE.Vector3();
  const rot = new THREE.Euler();
  let scale = 0.34;
  if (p < T.crash) {
    const u = THREE.MathUtils.lerp(0.02, CRASH_U, lin(T.rideStart, T.crash, p));
    ROAD.getPointAt(u, pos);
    const t = ROAD.getTangentAt(u, tmp);
    pos.y = 0.42;
    rot.set(0.08, Math.atan2(t.x, t.z), Math.sin(u * 40) * 0.05);
  } else {
    const t = ROAD.getTangentAt(CRASH_U, tmp).clone();
    const side = new THREE.Vector3(t.z, 0, -t.x).normalize();
    const k = sm(T.crash, T.tumbleEnd, p);
    pos.copy(CRASH).addScaledVector(side, 1.4 * k).addScaledVector(t, 0.8 * k);
    pos.y = 0.42 + Math.sin(Math.PI * k) * 0.9 - 0.14 * k;
    rot.set(0.08 + k * Math.PI * 2.4, Math.atan2(t.x, t.z) + k * 1.1, k * 1.45);
    // The network finale: the helmet rises upright above the city, the pillar of the network.
    const r = sm(T.rise[0], T.rise[1], p);
    if (r > 0) {
      pos.y = THREE.MathUtils.lerp(pos.y, 4.2, r);
      rot.set(rot.x * (1 - r), rot.y + r * (p - T.rise[0]) * 12, rot.z * (1 - r));
      scale = THREE.MathUtils.lerp(scale, 2.4, r);
    }
  }
  return { pos, rot, scale };
}

export const SIDE = (() => {
  const t = ROAD.getTangentAt(CRASH_U);
  return new THREE.Vector3(t.z, 0, -t.x).normalize();
})();
export const REST = CRASH.clone().addScaledVector(SIDE, 1.4).addScaledVector(ROAD.getTangentAt(CRASH_U), 0.8);

/** The accepting ambulance. */
export function ambulancePose(p: number) {
  const pos = new THREE.Vector3();
  let heading = 0;
  if (p < T.driveA[0]) {
    pos.copy(AMBULANCES[0]);
    const t = DISPATCH_ROUTE.getTangentAt(0);
    heading = Math.atan2(t.x, t.z);
  } else if (p < T.driveB[0]) {
    const u = sm(T.driveA[0], T.driveA[1], p);
    DISPATCH_ROUTE.getPointAt(u, pos);
    const t = DISPATCH_ROUTE.getTangentAt(Math.min(u, 0.999));
    heading = Math.atan2(t.x, t.z);
  } else {
    const u = sm(T.driveB[0], T.driveB[1], p);
    HANDOVER_ROUTE.getPointAt(u, pos);
    const t = HANDOVER_ROUTE.getTangentAt(Math.min(u, 0.999));
    heading = Math.atan2(t.x, t.z);
  }
  pos.y = 0;
  return { pos, heading };
}

/* ---------- camera ---------- */
export const HERO_ORIGIN = new THREE.Vector3(0, 16, 0);
const HERO_DIST = 8;
export const HERO_FOV = 30;
export const CITY_FOV = 42;

/** Where the big hero helmet sits, matching the studio framing (depends on screen shape). */
export function heroLayout(aspect: number) {
  const h = 2 * HERO_DIST * Math.tan(THREE.MathUtils.degToRad(HERO_FOV / 2));
  const w = h * aspect;
  const portrait = aspect < 0.9;
  const scale = portrait ? Math.min(1.15, (w * 0.82) / 2.25) : Math.min(1.6, (h * 0.62) / 1.75, (w * 0.58) / 2.2);
  const off = portrait ? new THREE.Vector3(-0.16 * scale, h * 0.5 - 0.75 - 0.9 * scale, 0) : new THREE.Vector3(w * 0.07, 0.12, 0);
  return { pos: HERO_ORIGIN.clone().add(off), scale, portrait };
}

type Shot = (p: number, aspect: number) => { pos: THREE.Vector3; look: THREE.Vector3 };

const hero: Shot = () => ({
  pos: HERO_ORIGIN.clone().add(new THREE.Vector3(0, 0.3, HERO_DIST)),
  look: HERO_ORIGIN.clone().add(new THREE.Vector3(0, 0.3, 0)),
});
const ride: Shot = (p) => {
  const m = markerPose(Math.min(p, T.crash - 0.0001)).pos;
  const u = THREE.MathUtils.lerp(0.02, CRASH_U, lin(T.rideStart, T.crash, p));
  const t = ROAD.getTangentAt(u);
  const side = new THREE.Vector3(t.z, 0, -t.x);
  return {
    pos: m.clone().addScaledVector(t, -5.5).addScaledVector(side, -3.2).add(new THREE.Vector3(0, 3.2, 0)),
    look: m.clone().addScaledVector(t, 2.5),
  };
};
const impact: Shot = (p) => {
  const k = sm(0.29, 0.37, p);
  return {
    pos: CRASH.clone().add(new THREE.Vector3(-6.5 + 2 * k, 4.6 - 1 * k, 6.5 - 1.5 * k)),
    look: REST.clone().add(new THREE.Vector3(0, 0.2, 0)),
  };
};
const signal: Shot = (p) => {
  const a = (p - 0.4) * 0.7;
  const off = new THREE.Vector3(-8, 34, 30).applyAxisAngle(new THREE.Vector3(0, 1, 0), a);
  return { pos: CRASH.clone().add(off), look: CRASH.clone().add(new THREE.Vector3(1, 0, -5)) };
};
const dispatch: Shot = (p) => {
  const a = ambulancePose(p).pos;
  return { pos: a.clone().add(new THREE.Vector3(9, 14, 13)), look: a.clone() };
};
const handover: Shot = (p) => {
  const a = ambulancePose(p).pos;
  const look = a.clone().lerp(HOSPITAL, 0.35 * sm(0.76, 0.83, p));
  return { pos: a.clone().add(new THREE.Vector3(9, 17, 15)), look };
};
const network: Shot = (p, aspect) => {
  const a = (p - 0.86) * 0.6;
  const far = aspect < 0.9 ? 1.5 : 1;
  const off = new THREE.Vector3(8, 44, 40).multiplyScalar(far).applyAxisAngle(new THREE.Vector3(0, 1, 0), a);
  // look beyond the helmet so the network sits in the lower half, under the title
  return { pos: REST.clone().add(off), look: REST.clone().add(new THREE.Vector3(0, 0, -11).applyAxisAngle(new THREE.Vector3(0, 1, 0), a)) };
};

const KEYS: [number, Shot][] = [
  [0, hero], [T.heroEnd, hero], [T.dropEnd, ride], [0.275, ride], [0.3, impact], [0.37, impact],
  [0.43, signal], [0.55, signal], [0.6, dispatch], [0.7, dispatch], [0.735, handover], [0.84, handover],
  [0.93, network], [1, network],
];

export function cameraAt(p: number, aspect: number) {
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
  const [p0, a] = KEYS[i];
  const [p1, b] = KEYS[i + 1];
  const A = a(p, aspect);
  const B = a === b ? A : b(p, aspect);
  const k = a === b ? 0 : sm(p0, p1, p);
  const fov = a === hero ? THREE.MathUtils.lerp(HERO_FOV, CITY_FOV, k) : CITY_FOV;
  const pos = A.pos.clone().lerp(B.pos, k);
  const look = A.look.clone().lerp(B.look, k);
  // Portrait: the copy sits in the lower half, so tilt the city camera down a little to lift the action up.
  const city = a === hero ? k : 1;
  if (aspect < 0.9 && city > 0) {
    const dir = look.clone().sub(pos);
    const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
    dir.applyAxisAngle(right, -THREE.MathUtils.degToRad(9) * city);
    look.copy(pos).add(dir);
  }
  return { pos, look, fov };
}

/** Golden-hour clock: 14 minutes of the 60 pass between the crash and the ER handover. */
export function clockAt(p: number) {
  const elapsed = 14 * 60 * lin(T.crash, T.freeze, p);
  const left = 3600 - elapsed;
  const mm = Math.floor(left / 60);
  const ss = Math.floor(left % 60);
  return { text: `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`, frac: left / 3600, frozen: p >= T.freeze };
}
