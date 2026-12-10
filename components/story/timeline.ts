/**
 * The Golden Hour story timeline. Everything is a pure function of scroll progress p (0–1),
 * so scrubbing forwards and backwards always gives the same picture.
 */
import * as THREE from "three";
import { AMBULANCES, BIKE_REST, CAR_HALF, CRASH, CRASH_U, DISPATCH_ROUTE, HANDOVER_ROUTE, HOSPITAL, REST, ROAD } from "./world";
export { REST };

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const sm = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const lin = (a: number, b: number, x: number) => clamp01((x - a) / (b - a));

/** Key moments. */
export const T = {
  heroEnd: 0.07,
  dropEnd: 0.165, // helmet settles on the rider's head
  rideStart: 0.175, // bike pulls away
  crash: 0.285,
  tumbleEnd: 0.31,
  signal: [0.395, 0.52] as const,
  ping: [0.545, 0.585] as const,
  accept: 0.585,
  driveA: [0.6, 0.7] as const,
  driveB: [0.72, 0.82] as const,
  pickup: 0.705, // patient into the ambulance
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

/* ---------- rider, bike and helmet ---------- */
const L = ROAD.getLength();
const U0 = 0.035; // where the rider waits for the helmet
const U_HIT = CRASH_U - (0.9 + CAR_HALF) / L; // bike centre when the front wheel meets the car's side
const Y = new THREE.Vector3(0, 1, 0);
const X = new THREE.Vector3(1, 0, 0);
const Z = new THREE.Vector3(0, 0, 1);
const qFrom = (yaw: number, roll = 0, pitch = 0) =>
  new THREE.Quaternion().setFromAxisAngle(Y, yaw).multiply(new THREE.Quaternion().setFromAxisAngle(Z, roll)).multiply(new THREE.Quaternion().setFromAxisAngle(X, pitch));
const headingAt = (u: number) => {
  const t = ROAD.getTangentAt(THREE.MathUtils.clamp(u, 0, 1));
  return Math.atan2(t.x, t.z);
};

/** Distance along the road: waits, then pulls away and keeps accelerating until the impact. */
export function rideU(p: number) {
  const t = lin(T.rideStart, T.crash, p);
  return U0 + (U_HIT - U0) * (0.45 * t + 0.55 * t * t);
}

function ridingPose(p: number) {
  const u = rideU(p);
  const pos = ROAD.getPointAt(u).setY(0);
  const h = headingAt(u);
  const turn = headingAt(u + 0.01) - h;
  const speed = lin(T.rideStart, T.rideStart + 0.04, p);
  const lean = THREE.MathUtils.clamp(-turn * 9, -0.4, 0.4) * speed;
  return { pos, quat: qFrom(h, lean), heading: h };
}

const HIT = ridingPose(T.crash);
const BIKE_DOWN = qFrom(HIT.heading + 0.7, -1.42);
const RIDER_DOWN = qFrom(HIT.heading + 1.1, -1.45);

export function bikePose(p: number) {
  if (p < T.crash) return ridingPose(p);
  const k = sm(T.crash, T.crash + 0.022, p);
  const pos = HIT.pos.clone().lerp(BIKE_REST, k);
  pos.y = 0.17 * k;
  const quat = HIT.quat.clone().slerp(BIKE_DOWN, k).multiply(new THREE.Quaternion().setFromAxisAngle(X, Math.sin(Math.PI * k) * 0.45));
  return { pos, quat, heading: HIT.heading };
}

export function riderPose(p: number) {
  if (p < T.crash) return ridingPose(p);
  const k = sm(T.crash, T.tumbleEnd, p);
  const pos = HIT.pos.clone().lerp(REST, k);
  pos.y = Math.sin(Math.PI * k) * 1.6 + 0.24 * k; // high enough to clear the car's roof
  // thrown forward over the car: one forward roll on the way to the roadside
  const quat = HIT.quat.clone().slerp(RIDER_DOWN, k).multiply(new THREE.Quaternion().setFromAxisAngle(X, Math.PI * 2 * k));
  return { pos, quat, heading: HIT.heading };
}

/** Head position in the rider's frame, and the helmet scale that fits it. */
export const HEAD_LOCAL = new THREE.Vector3(0, 1.47, 0.24);
export const HEAD_SCALE = 0.125;
const HEAD_TILT = new THREE.Quaternion().setFromAxisAngle(X, 0.12);

/** The helmet in the city: on the rider's head, then (finale) rising above the network as its pillar. */
export function markerPose(p: number) {
  const r = riderPose(p);
  const pos = HEAD_LOCAL.clone().applyQuaternion(r.quat).add(r.pos);
  const quat = r.quat.clone().multiply(HEAD_TILT);
  let scale = HEAD_SCALE;
  // Pickup: the patient (and the helmet with them) goes into the ambulance, so from here the
  // helmet — and every signal line it sends — travels with the ambulance to the hospital.
  const pick = sm(T.pickup, T.pickup + 0.012, p);
  if (pick > 0) pos.lerp(ambulancePose(p).pos.setY(0.55), pick);
  const rise = sm(T.rise[0], T.rise[1], p);
  if (rise > 0) {
    // finale: rises straight up from wherever the patient is now, as the pillar of the network
    pos.lerp(pos.clone().setY(4.2), rise);
    quat.slerp(qFrom(HIT.heading + (p - T.rise[0]) * 12), rise);
    scale = THREE.MathUtils.lerp(HEAD_SCALE, 2.4, rise);
  }
  return { pos, quat, scale };
}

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

/**
 * Where the big hero helmet sits (depends on screen shape): centred and front-on, its crown overlapping the
 * lower half of the giant VoWHELM word, its chin breaking out of the bottom of the hero frame.
 */
/**
 * The hero camera looks a little down, so the city already lies in the lower half of the hero (faded in by the
 * veil in Scene.tsx) and the story does not start as a separate part. The helmet's hero pose is rotated with it,
 * so on screen it is unchanged.
 */
export const HERO_TILT = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -THREE.MathUtils.degToRad(14));
const HERO_EYE = HERO_ORIGIN.clone().add(new THREE.Vector3(0, 0.3, HERO_DIST));

export function heroLayout(aspect: number) {
  const h = 2 * HERO_DIST * Math.tan(THREE.MathUtils.degToRad(HERO_FOV / 2));
  const w = h * aspect;
  const portrait = aspect < 0.9;
  const scale = portrait ? Math.min(1.2, (w * 0.8) / 1.6) : Math.min(1.45, (h * 0.6) / 1.75, (w * 0.35) / 1.7);
  const topOfView = 0.3 + h / 2;
  const top = portrait ? 0.27 : 0.32; // helmet crown, as a share of the screen height from the top
  const off = new THREE.Vector3(0, topOfView - top * h - 0.94 * scale, 0);
  // relative to the camera, then turned with the camera's tilt
  const rel = HERO_ORIGIN.clone().add(off).sub(HERO_EYE).applyQuaternion(HERO_TILT);
  return { pos: HERO_EYE.clone().add(rel), scale, portrait };
}

type Shot = (p: number, aspect: number) => { pos: THREE.Vector3; look: THREE.Vector3 };

const hero: Shot = () => ({
  pos: HERO_EYE.clone(),
  look: HERO_EYE.clone().add(new THREE.Vector3(0, 0, -HERO_DIST).applyQuaternion(HERO_TILT)),
});
const ride: Shot = (p, aspect) => {
  const u = rideU(Math.min(p, T.crash));
  const b = ROAD.getPointAt(u).setY(0);
  const t = ROAD.getTangentAt(u);
  const side = new THREE.Vector3(t.z, 0, -t.x); // points to the left of the screen in this shot
  // Wide screens: aim left of the bike so it sits right of centre, clear of the copy. Portrait: re-centre it.
  const aim = aspect >= 0.9 ? 1.7 : 0.75;
  return {
    pos: b.clone().addScaledVector(t, -4.6).addScaledVector(side, -2.6).add(new THREE.Vector3(0, 2.3, 0)),
    look: b.clone().addScaledVector(t, 2.2).addScaledVector(side, aim).add(new THREE.Vector3(0, 0.8, 0)),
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
  // centred on where the helmet ends up (with the patient, at the hospital)
  const c = ambulancePose(1).pos;
  return { pos: c.clone().add(off), look: c.clone().add(new THREE.Vector3(0, 0, -11).applyAxisAngle(new THREE.Vector3(0, 1, 0), a)) };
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
