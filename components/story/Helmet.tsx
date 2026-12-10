"use client";

/**
 * VoWHELM sport full-face helmet, built in code (v4: 10 Dec 2026, after the user's front-view sketch).
 * A rounded-square front view; angular brow scoops with intake slots either side of the mark; one solid
 * gloss-black visor band across the whole front over a wide, eye-height eyeport (rubber gasket, padded lining); pivots at
 * the sides; two silver ridges sweeping down the chin bar. Inside, in the hero only, the rider's eyes glow through
 * the black visor (sharp, aggressive anime eyes, cyan irises, no brows or lashes); they follow the cursor and blink.
 * Livery: gloss black, brushed-silver side armour, cyan pinstripes.
 * Exterior only — internals are patent-pending and are never modelled.
 * Faces +Z, up +Y. About 1.95 long, 1.7 tall, 1.48 wide.
 */
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const HALF_PI = Math.PI / 2;
const DEG = Math.PI / 180;


/* ---------- silhouette ---------- */
// Side profile (z = forward, y = up), counter-clockwise from the front. Star-shaped around the origin.
// After the user's reference (10 Dec 2026): a full round crown, a balanced middle, a short compact chin bar, a small tail kick.
const PROFILE: [number, number][] = [
  [0.94, 0.12], [0.88, 0.42], [0.68, 0.71], [0.37, 0.9], [0.0, 0.96], [-0.37, 0.92], [-0.69, 0.76],
  [-0.91, 0.5], [-1.01, 0.18], [-1.02, -0.04], [-0.93, -0.19], [-0.76, -0.29], [-0.4, -0.43], [0.0, -0.54],
  [0.4, -0.64], [0.72, -0.72], [0.91, -0.64], [0.98, -0.4], [0.97, -0.13],
];

const RADIUS = (() => {
  const curve = new THREE.CatmullRomCurve3(PROFILE.map(([z, y]) => new THREE.Vector3(z, y, 0)), true, "centripetal");
  const N = 1440;
  const table = new Float32Array(N);
  const pts = curve.getSpacedPoints(4000).map((p) => ({ a: Math.atan2(p.y, p.x), r: Math.hypot(p.x, p.y) }));
  pts.sort((p, q) => p.a - q.a);
  for (let i = 0; i < N; i++) {
    const a = -Math.PI + (i / N) * Math.PI * 2;
    let lo = 0;
    let hi = pts.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (pts[mid].a < a) lo = mid;
      else hi = mid;
    }
    const span = pts[hi].a - pts[lo].a || 1;
    const t = Math.min(1, Math.max(0, (a - pts[lo].a) / span));
    table[i] = pts[lo].r * (1 - t) + pts[hi].r * t;
  }
  // light circular smoothing so the surface has no ripples
  for (let pass = 0; pass < 3; pass++) {
    const src = table.slice();
    for (let i = 0; i < N; i++) {
      let sum = 0;
      for (let k = -5; k <= 5; k++) sum += src[(i + k + N) % N];
      table[i] = sum / 11;
    }
  }
  return (a: number) => {
    const f = ((a + Math.PI) / (Math.PI * 2)) * N;
    const i = Math.floor(f);
    const t = f - i;
    return table[((i % N) + N) % N] * (1 - t) + table[(((i + 1) % N) + N) % N] * t;
  };
})();

/** Front view squared off like the user's sketch: widens horizontal slices towards the top and bottom (capped). */
const squircle = (t: number) => {
  const a = Math.min(Math.abs(t), 0.9999);
  const r = Math.pow(1 - Math.pow(a, 2.6), 1 / 2.6) / Math.sqrt(1 - a * a);
  const k = 0.1; // smooth min with the cap, so the top and bottom stay rounded
  return -k * Math.log(Math.exp(-r / k) + Math.exp(-1.5 / k));
};

/** Maps a unit direction to the helmet surface: the side view follows PROFILE, the front view is a rounded square. */
export function shape(d: THREE.Vector3, out = new THREE.Vector3()) {
  const a = Math.atan2(d.y, d.z);
  const rs = RADIUS(a);
  const pz = Math.cos(a) * rs;
  const py = Math.sin(a) * rs;
  const w =
    0.71 +
    0.03 * smooth(-0.5, 0.3, py) -
    0.04 * smooth(0.35, 0.95, pz) * smooth(-0.1, -0.72, py) - // broad chin bar, only slightly narrower
    0.06 * smooth(-0.5, -0.95, pz) * smooth(0.2, -0.3, py); // rear lower
  // Near the centre of each side every profile angle meets in one point, so the width must not depend
  // on the angle there (otherwise the shell pinches). Blend to a constant width close to that point.
  const rho = Math.hypot(d.y, d.z);
  const wEff = (0.729 + (w - 0.729) * smooth(0.05, 0.75, rho)) * squircle(d.y);
  const s = Math.abs(d.x);
  // crown spine: a crisp ridge from the top of the forehead to the tail
  const ridge = 0.012 * Math.pow(Math.max(0, 1 - s / 0.17), 2) * smooth(0.2, 0.55, d.y) * (1 - smooth(0.45, 0.72, d.z));
  const k = 1 + ridge;
  // the lower sides come down further, so the front view keeps a broad bottom instead of tapering to the chin
  const low = 1 + 0.55 * d.x * d.x * smooth(-0.05, -0.65, d.y);
  return out.set(d.x * wEff, d.y * rs * k * low, d.z * rs * k);
}

const sph = (theta: number, phi: number) =>
  new THREE.Vector3(-Math.cos(phi) * Math.sin(theta), Math.cos(theta), Math.sin(phi) * Math.sin(theta));
/** A point on the shell at sphere angles (front = dphi 0), pushed out by s. */
const at = (theta: number, dphi: number, s = 1) => shape(sph(theta, HALF_PI + dphi)).multiplyScalar(s);


/** Deforms a unit sphere onto the shell; keeps each vertex's sphere direction in `dir` (used to cut the eyeport). */
function deformed(geo: THREE.BufferGeometry, scale = 1) {
  const p = geo.attributes.position as THREE.BufferAttribute;
  const dir = new Float32Array(p.count * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    v.toArray(dir, i * 3);
    shape(v, v).multiplyScalar(scale);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.setAttribute("dir", new THREE.BufferAttribute(dir, 3));
  geo.computeVertexNormals();
  return geo;
}

type Edge = (dp: number) => number;

/**
 * A patch of the shell between two edges, in sphere angles: dphi from a to b, theta from top(dphi) to bot(dphi).
 * Details (visor, vents, logo) are patches, so they hug the shell exactly. `uv` is 0–1 across the patch.
 */
function patch(top: Edge, bot: Edge, a: number, b: number, s: number, nu = 64, nv = 24) {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const dp = a + ((b - a) * i) / nu;
      const th = top(dp) + ((bot(dp) - top(dp)) * j) / nv;
      const p = at(th, dp, s);
      pos.push(p.x, p.y, p.z);
      uv.push(i / nu, 1 - j / nv);
    }
  }
  const row = nu + 1;
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const p0 = j * row + i;
      idx.push(p0, p0 + row, p0 + 1, p0 + row, p0 + row + 1, p0 + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const flat = (v: number) => () => v;

/** A closed loop as a strip between two shell offsets (s0 inside, s1 outside): vent walls, the eyeport wall. */
function wall(loop: [number, number][], s0: number, s1: number) {
  const pos: number[] = [];
  const idx: number[] = [];
  loop.forEach(([th, dp]) => {
    const o = at(th, dp, s1);
    const i = at(th, dp, s0);
    pos.push(o.x, o.y, o.z, i.x, i.y, i.z);
  });
  const n = loop.length;
  for (let k = 0; k < n; k++) {
    const a = k * 2;
    const b = ((k + 1) % n) * 2;
    idx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** The outline of a patch as (theta, dphi) pairs. */
function outline(top: Edge, bot: Edge, a: number, b: number, n = 60): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const dp = a + ((b - a) * i) / n;
    out.push([top(dp), dp]);
  }
  for (let i = 1; i < 8; i++) out.push([top(b) + ((bot(b) - top(b)) * i) / 8, b]);
  for (let i = n; i >= 0; i--) {
    const dp = a + ((b - a) * i) / n;
    out.push([bot(dp), dp]);
  }
  for (let i = 1; i < 8; i++) out.push([bot(a) - ((bot(a) - top(a)) * i) / 8, a]);
  return out;
}

/* ---------- the eyeport: a wide rounded rectangle, only as tall as the eyes (after the user's sketch) ---------- */
const VHALF = 1.0; // half-width of the opening, radians of phi
const portRaw = (q: number) => [1.235 + 0.015 * q * q, 1.67 - 0.02 * Math.exp(-((q / 0.2) ** 2)) - 0.03 * q * q];
/** Rounds the ends of an opening so top and bottom meet; a higher power gives squarer corners. */
const rounded = ([top, bot]: number[], q: number, from: number, pw = 2) => {
  const mid = (top + bot) / 2;
  const k = q > from ? Math.pow(Math.max(0, 1 - ((q - from) / (1 - from)) ** pw), 1 / pw) : 1;
  return [mid + (top - mid) * k, mid + (bot - mid) * k];
};
const port = (dp: number) => {
  const q = Math.min(1, Math.abs(dp) / VHALF);
  return rounded(portRaw(q), q, 0.8, 3);
};
const pTop: Edge = (dp) => port(dp)[0];
const pBot: Edge = (dp) => port(dp)[1];
// the same test in GLSL, to cut the opening out of the shell and the lining exactly
const PORT_GLSL = /* glsl */ `
  bool inPort(vec3 d) {
    if (d.z <= 0.0) return false;
    float th = acos(clamp(d.y, -1.0, 1.0));
    float dp = atan(d.z, -d.x) - 1.5707963;
    float q = abs(dp) / ${VHALF.toFixed(3)};
    if (q >= 1.0) return false;
    float top = 1.235 + 0.015 * q * q;
    float bot = 1.67 - 0.02 * exp(-pow(q / 0.2, 2.0)) - 0.03 * q * q;
    float mid = 0.5 * (top + bot);
    float k = q > 0.8 ? pow(max(0.0, 1.0 - pow((q - 0.8) / 0.2, 3.0)), 1.0 / 3.0) : 1.0;
    return th > mid + (top - mid) * k && th < mid + (bot - mid) * k;
  }
`;

/* ---------- the visor: one dark band across the whole front, flat on top, curving up to the pivots ---------- */
const SHIELD = 1.034; // the visor sits just proud of the shell
const SH = 1.5;
const shieldEdge = (dp: number) => {
  const q = Math.min(1, Math.abs(dp) / SH);
  return rounded([1.04 + 0.02 * q * q, 1.81 - 0.3 * smooth(0.5, 1, q)], q, 0.9);
};
const sTop: Edge = (dp) => shieldEdge(dp)[0];
const sBot: Edge = (dp) => shieldEdge(dp)[1];

/* ---------- livery (side-projected texture, one half per side so text reads correctly) ---------- */
const S = 1024; // each half is S×S; the texture is 2S×S
const P = (z: number, y: number): [number, number] => [((z + 1.1) / 2.2) * S, (1 - (y + 1) / 2) * S];

function poly(ctx: CanvasRenderingContext2D, pts: [number, number][]) {
  ctx.beginPath();
  pts.forEach(([z, y], i) => {
    const [x, yy] = P(z, y);
    if (i) ctx.lineTo(x, yy);
    else ctx.moveTo(x, yy);
  });
  ctx.closePath();
}

const PANEL: [number, number][] = [
  [0.5, -0.62], [0.16, -0.22], [-0.14, 0.26], [-0.47, 0.62], [-0.8, 0.55], [-0.99, 0.2], [-0.95, -0.08],
  [-0.58, -0.24], [-0.14, -0.44],
];
const BLADE: [number, number][] = [[0.62, -0.32], [0.06, 0.48], [-0.24, 0.74], [-0.04, 0.77], [0.3, 0.5], [0.7, -0.14]];
const BAND_TOP: [number, number][] = [[1.05, -0.7], [0.7, -0.76], [0.4, -0.64], [0.0, -0.47], [-0.4, -0.3], [-0.8, -0.12], [-1.1, -0.04]];

/** Shapes drawn in one side's coordinates (front of the helmet = right edge of the half). Front-facing detail is geometry, not paint. */
function drawShapes(c: CanvasRenderingContext2D, kind: "color" | "spec" | "glow") {
  const fill = (pts: [number, number][], style: string | CanvasGradient) => {
    poly(c, pts);
    c.fillStyle = style;
    c.fill();
  };
  const line = (pts: [number, number][], style: string, w: number) => {
    c.beginPath();
    pts.forEach(([z, y], i) => {
      const [x, yy] = P(z, y);
      if (i) c.lineTo(x, yy);
      else c.moveTo(x, yy);
    });
    c.strokeStyle = style;
    c.lineWidth = w;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.stroke();
  };
  // spec channels: R = clearcoat, G = roughness, B = metalness
  const spec = (cc: number, ro: number, me: number) => `rgb(${cc},${ro},${me})`;

  // base shell: deep gloss black
  c.fillStyle = kind === "color" ? "#07080b" : kind === "spec" ? spec(255, 70, 10) : "#000";
  c.fillRect(0, 0, S, S);

  // brushed-silver armour panel with a fine brushed grain
  if (kind === "color") {
    const [x0, y0] = P(0.4, -0.5);
    const [x1, y1] = P(-0.8, 0.55);
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, "#22272e");
    g.addColorStop(0.45, "#8e98a5");
    g.addColorStop(0.7, "#c9d1dc");
    g.addColorStop(1, "#4d555f");
    fill(PANEL, g);
    c.save();
    poly(c, PANEL);
    c.clip();
    for (let i = 0; i < 900; i++) {
      const yy = Math.random() * S;
      const xx = Math.random() * S;
      c.strokeStyle = `rgba(${Math.random() < 0.5 ? "255,255,255" : "8,10,14"},${0.03 + Math.random() * 0.05})`;
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(xx, yy);
      c.lineTo(xx + 60 + Math.random() * 120, yy - 22 - Math.random() * 40);
      c.stroke();
    }
    c.restore();
  } else if (kind === "spec") fill(PANEL, spec(170, 95, 150));

  // gloss-black blade cutting across the panel
  fill(BLADE, kind === "color" ? "#050608" : kind === "spec" ? spec(255, 40, 10) : "#000");

  // matte lower band (and the underside) with exhaust vents
  const band: [number, number][] = [...BAND_TOP, [-1.1, -1], [1.1, -1]];
  fill(band, kind === "color" ? "#101215" : kind === "spec" ? spec(0, 215, 20) : "#000");
  if (kind !== "glow") {
    for (const [z, y] of [[-0.27, -0.39], [-0.44, -0.32], [-0.61, -0.25]] as [number, number][]) {
      const [x, yy] = P(z, y);
      c.save();
      c.translate(x, yy);
      c.rotate(0.4);
      c.fillStyle = kind === "color" ? "#030304" : spec(0, 255, 0);
      c.beginPath();
      c.roundRect(-34, -7, 68, 14, 7);
      c.fill();
      c.restore();
    }
  }

  // cyan pinstripes (these glow)
  const cyan = kind === "color" ? "#5FD0E8" : kind === "spec" ? spec(255, 40, 30) : "#5FD0E8";
  line([[0.48, -0.58], [0.15, -0.2], [-0.15, 0.28], [-0.48, 0.65]], cyan, 7);
  line([[-0.52, -0.22], [-0.92, -0.07]], cyan, 5);
  line([[0.32, -0.15], [0.15, 0.4], [-0.05, 0.78]], cyan, 4);
}

function drawLogo(c: CanvasRenderingContext2D, img: CanvasImageSource, cx: number, cy: number, w: number, h: number, rot: number) {
  c.save();
  c.translate(cx, cy);
  c.rotate(rot);
  c.drawImage(img, -w / 2, -h / 2, w, h);
  c.restore();
}

function canvasTex(cv: HTMLCanvasElement, color = true) {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
}

function makeLivery(wordmark: HTMLImageElement, mark: HTMLImageElement) {
  const make = (kind: "color" | "spec" | "glow") => {
    const cv = document.createElement("canvas");
    cv.width = S * 2;
    cv.height = S;
    const c = cv.getContext("2d")!;
    drawShapes(c, kind); // left half: the helmet's −X side
    c.save();
    c.translate(S * 2, 0);
    c.scale(-1, 1);
    drawShapes(c, kind); // right half: +X side, mirrored so the front stays at the front
    c.restore();
    if (kind === "color") {
      // logos drawn un-mirrored on both halves so they read correctly from either side
      const wmW = 330;
      const wmH = (wmW * 74) / 642;
      const [wx, wy] = P(-0.42, -0.07);
      drawLogo(c, wordmark, wx, wy, wmW, wmH, 0.2);
      drawLogo(c, wordmark, S * 2 - wx, wy, wmW, wmH, -0.2);
      const mkH = 70;
      const mkW = (mkH * 83) / 129;
      const [mx, my] = P(-0.88, 0.34);
      drawLogo(c, mark, mx, my, mkW, mkH, 0.5);
      drawLogo(c, mark, S * 2 - mx, my, mkW, mkH, -0.5);
    }
    return canvasTex(cv, kind !== "spec");
  };
  return { map: make("color"), spec: make("spec"), glow: make("glow") };
}

/** Side-projection UVs; every triangle uses the half of the texture for the side it is on. */
function liveryUVs(indexed: THREE.BufferGeometry) {
  const geo = indexed.toNonIndexed();
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = new Float32Array(pos.count * 2);
  for (let t = 0; t < pos.count; t += 3) {
    const side = pos.getX(t) + pos.getX(t + 1) + pos.getX(t + 2) >= 0 ? 1 : 0;
    for (let k = 0; k < 3; k++) {
      const i = t + k;
      const a = Math.min(1, Math.max(0, (pos.getZ(i) + 1.1) / 2.2));
      const v = Math.min(1, Math.max(0, (pos.getY(i) + 1) / 2));
      uv[i * 2] = side ? 1 - 0.5 * a : 0.5 * a;
      uv[i * 2 + 1] = v;
    }
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geo;
}


/** Vent grille for the brow intakes and the chin vent: brushed frame, dark slots, slats. */
function ventTexture(slats: number) {
  const W = 512;
  const H = 256;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const c = cv.getContext("2d")!;
  const fr = c.createLinearGradient(0, 0, W, H);
  fr.addColorStop(0, "#3a4049");
  fr.addColorStop(0.5, "#aeb7c2");
  fr.addColorStop(1, "#353b44");
  c.fillStyle = fr;
  c.beginPath();
  c.roundRect(0, 0, W, H, 60);
  c.fill();
  c.fillStyle = "#020203";
  c.beginPath();
  c.roundRect(22, 22, W - 44, H - 44, 44);
  c.fill();
  for (let i = 1; i <= slats; i++) {
    const y = 22 + ((H - 44) * i) / (slats + 1);
    const g = c.createLinearGradient(0, y - 9, 0, y + 9);
    g.addColorStop(0, "#9aa3ae");
    g.addColorStop(0.5, "#3b4149");
    g.addColorStop(1, "#0b0c0e");
    c.fillStyle = g;
    c.fillRect(22, y - 9, W - 44, 18);
  }
  return canvasTex(cv);
}

/**
 * Inside the helmet the studio lights are blocked by the shell. Three.js has no per-object shadows here, so
 * interior materials scale down the directional, spot and sky light; the warm inner light (a point light) is kept.
 */
function interior<M extends THREE.Material>(m: M, occ: number) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uOcc = { value: occ };
    sh.fragmentShader =
      "uniform float uOcc;\n" +
      sh.fragmentShader.replace(
        "#include <lights_fragment_begin>",
        THREE.ShaderChunk.lights_fragment_begin
          .replace("getDirectionalLightInfo( directionalLight, directLight );", "$& directLight.color *= uOcc;")
          .replace("getSpotLightInfo( spotLight, geometryPosition, directLight );", "$& directLight.color *= uOcc;")
          .replace(
            "irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );",
            "irradiance += uOcc * getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );",
          ),
      );
  };
  m.customProgramCacheKey = () => `interior-${occ}`;
  return m;
}

/** Cuts the eyeport out of a shell-shaped material, using each vertex's sphere direction. */
function withPort<M extends THREE.Material>(m: M) {
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev?.call(m, sh, r);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 dir;\nvarying vec3 vDir;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvDir = dir;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vDir;\n${PORT_GLSL}`)
      .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (inPort(normalize(vDir))) discard;");
  };
  const key = m.customProgramCacheKey.bind(m);
  m.customProgramCacheKey = () => `port-${key()}`;
  return m;
}

/* ---------- the rider: only the eyes show, glowing out of the black visor ---------- */
const EYE = { x: 0.27, y: 0.1, w: 0.185 }; // eye centres and half-width, helmet units

/** The surface behind the visor that carries the eyes: flat across the eyes, wrapping back hard at the sides. */
function faceGeo() {
  const nu = 220;
  const nv = 150;
  const pos: number[] = [];
  const idx: number[] = [];
  const g = (x: number, s: number) => Math.exp(-((x / s) ** 2));
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const x = -0.5 + (1.0 * i) / nu;
      const y = 0.44 - (0.74 * j) / nv;
      const ax = Math.abs(x);
      const yc = y - EYE.y; // relative to the eyes
      const rr = Math.hypot(x, (yc - 0.0) * 1.3);
      let z = 0.8 - 0.5 * x * x - 0.25 * (yc - 0.01) ** 2 - 3.0 * Math.max(0, rr - 0.3) ** 2;
      z -= 0.016 * g(ax - EYE.x, 0.14) * g(yc - 0.02, 0.09); // eye socket
      z += 0.012 * g(ax - EYE.x, 0.11) * g(yc, 0.05); // the eyeball under the lids
      z += 0.012 * g(yc - 0.15, 0.06) * g(ax - 0.2, 0.2); // brow
      z += 0.03 * g(x, 0.035 + 0.05 * Math.max(0, -0.07 - yc)) * smooth(0.05, -0.12, yc); // nose bridge
      pos.push(x, y, z);
    }
  }
  const row = nu + 1;
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const p0 = j * row + i;
      idx.push(p0, p0 + row, p0 + 1, p0 + row, p0 + row + 1, p0 + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/**
 * The eyes, painted in a shader after the user's anime reference (10 Dec 2026): sharp, narrowed eyes (a straight
 * upper lid that drops towards the nose, a deep curved lower lid, pointed corners), a big iris cut off by the upper
 * lid, dark at the top and glowing towards the bottom with a bright crescent, a faint pupil ring, a large oval
 * catchlight and a small one. No brows, lashes or skin: only the eye itself shows, glowing out of the black visor.
 * They are drawn after the visor (which writes no depth), so they show through it while the shell still hides them.
 */
const EYE_GLSL = /* glsl */ `
  uniform vec2 uLook;
  uniform float uBlink;
  uniform float uLit;
  varying vec3 vLocal;

  vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
  float blob(vec2 p, vec2 c, vec2 r) { return exp(-dot((p - c) / r, (p - c) / r)); }
  float ell(vec2 p, vec2 c, vec2 r, float aa) { return 1.0 - smoothstep(1.0 - aa, 1.0 + aa, length((p - c) / r)); }

  // eye units: x from -1 (inner corner) to 1 (outer corner), y up
  float lidTop(float x) { float t = 0.5 * (x + 1.0); float b = max(0.0, 1.0 - x * x); return mix(-0.14, 0.3, t) + 0.08 * pow(b, 0.6); }
  float lidBot(float x) { float t = 0.5 * (x + 1.0); float b = max(0.0, 1.0 - x * x); return mix(-0.14, 0.3, t) - 0.46 * pow(b, 0.75) * (1.0 + 0.3 * x); }

  // returns colour (rgb) and coverage (a)
  vec4 paintEye(vec2 e, vec2 look) {
    float aa = max(fwidth(e.y), 1e-4) * 1.2;
    float x = e.x;
    float b = max(0.0, 1.0 - x * x);
    float top0 = lidTop(x);
    float bot0 = lidBot(x);
    // blink: both lids meet on a line and the eye vanishes into the black
    float shut = mix(bot0, top0, 0.45);
    float top = mix(top0, shut, uBlink);
    float bot = mix(bot0, shut, uBlink);
    float inX = 1.0 - smoothstep(0.98, 1.0, abs(x));
    float open = smoothstep(bot - aa, bot + aa, e.y) * (1.0 - smoothstep(top - aa, top + aa, e.y)) * inX;

    // the white: bright below, a cool shadow under the upper lid and into the inner corner
    vec3 col = lin(vec3(0.92, 0.94, 0.98));
    col = mix(col, lin(vec3(0.36, 0.4, 0.55)), smoothstep(0.3, 0.0, top - e.y) * 0.9);
    col = mix(col, lin(vec3(0.5, 0.54, 0.68)), smoothstep(-0.4, -1.0, x) * 0.6);

    // the iris: deep at the top, glowing towards the bottom, a bright crescent low down
    vec2 ic = vec2(0.05, -0.1) + look * vec2(0.32, 0.08);
    vec2 q = (e - ic) / vec2(0.41, 0.46);
    float r = length(q);
    float ra = max(fwidth(r), 1e-4);
    float irisM = 1.0 - smoothstep(1.0 - ra, 1.0 + ra, r);
    vec3 iris = mix(IRIS_DEEP, IRIS_MID, smoothstep(0.55, -0.35, q.y));
    iris = mix(iris, IRIS_GLOW, smoothstep(-0.1, -0.85, q.y) * smoothstep(1.0, 0.5, r));
    float cres = smoothstep(0.08, 0.0, abs(length(q - vec2(0.0, 0.18)) - 0.78)) * smoothstep(-0.25, -0.6, q.y);
    iris = mix(iris, IRIS_HOT, cres * 0.9);
    float ring = smoothstep(0.06, 0.0, abs(r - 0.38)) * 0.55 + (1.0 - smoothstep(0.36, 0.4, r)) * 0.25;
    iris *= 1.0 - ring * smoothstep(-0.3, 0.3, q.y + 0.2);
    iris = mix(iris, IRIS_DEEP * 0.5, smoothstep(0.86, 1.0, r));
    iris *= mix(1.0, 0.4, smoothstep(0.16, 0.0, top - e.y));
    col = mix(col, iris, irisM);
    // catchlights: a big oval over the upper inner edge of the iris, a small drop low on the outer side
    float hl = ell(e, ic + vec2(-0.22, 0.12), vec2(0.13, 0.085), aa * 6.0);
    hl = max(hl, ell(e, ic + vec2(0.2, -0.26), vec2(0.055, 0.04), aa * 10.0));
    col = mix(col, vec3(1.0), hl);
    return vec4(col * 1.25, open);
  }
`;

type FaceUniforms = { uLook: { value: THREE.Vector2 }; uBlink: { value: number }; uLit: { value: number } };

/** Iris colours in sRGB: deep, mid, glow, hot (the crescent). Brand cyan by default. */
const IRIS = { deep: [0.01, 0.07, 0.16], mid: [0.0, 0.36, 0.55], glow: [0.0, 0.66, 0.8], hot: [0.7, 0.96, 1.0] };

function eyeMaterial(U: FaceUniforms) {
  const m = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthWrite: false });
  const v3 = (c: number[]) => `pow(vec3(${c.map((n) => n.toFixed(3)).join(", ")}), vec3(2.2))`;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vLocal;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLocal = position;");
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        #define IRIS_DEEP ${v3(IRIS.deep)}
        #define IRIS_MID ${v3(IRIS.mid)}
        #define IRIS_GLOW ${v3(IRIS.glow)}
        #define IRIS_HOT ${v3(IRIS.hot)}
        ${EYE_GLSL}`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float sd = vLocal.x < 0.0 ? -1.0 : 1.0;
        vec2 ep = vec2((vLocal.x - sd * ${EYE.x.toFixed(3)}) * sd, vLocal.y - ${EYE.y.toFixed(3)}) / ${EYE.w.toFixed(3)};
        vec4 eyeC = paintEye(ep, vec2(uLook.x * sd, uLook.y));
        diffuseColor = vec4(eyeC.rgb, eyeC.a * uLit);`,
      );
  };
  m.customProgramCacheKey = () => "anime-eyes-v4";
  return m;
}

export type EyeState = { look: THREE.Vector2; awake: number };

/* ---------- the helmet ---------- */
const facing = (p: THREE.Vector3) => {
  const o = new THREE.Object3D();
  o.position.copy(p);
  o.lookAt(p.clone().multiplyScalar(2));
  return o.rotation;
};

export function Helmet({ lite = false, eyes }: { lite?: boolean; eyes?: EyeState }) {
  const [wordmark, mark] = useTexture(["/brand/wordmark-dark.png", "/brand/mark-dark.png"]);

  const g = useMemo(() => {
    const shell = liveryUVs(deformed(new THREE.SphereGeometry(1, 224, 168)));
    const lining = deformed(new THREE.SphereGeometry(1, 96, 72), 0.94);
    const portLoop = outline(pTop, pBot, -VHALF, VHALF, 120);
    const gasket = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(portLoop.map(([th, dp]) => at(th, dp, 1.004)), true, "centripetal"),
      480, 0.017, 10, true,
    );
    const shieldLoop = outline(sTop, sBot, -SH, SH, 120);
    const shieldRim = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(shieldLoop.map(([th, dp]) => at(th, dp, SHIELD + 0.001)), true, "centripetal"),
      480, 0.0065, 6, true,
    );
    // brow scoops (after the user's sketch): a raised wedge each side of the mark, tall at its inner edge and
    // tapering towards the temple, its bottom edge just above the visor; a slanted intake slot inside
    const scoop = (side: number) => {
      const IN = 0.36;
      const OUT = 0.9;
      const s = (dp: number) => (Math.abs(dp) - IN) / (OUT - IN);
      const [a, b] = side < 0 ? [-OUT, -IN] : [IN, OUT];
      const top: Edge = (dp) => 0.42 + 0.42 * s(dp);
      const bot: Edge = (dp) => 0.98 - 0.05 * s(dp);
      const sTopE: Edge = (dp) => 0.74 + 0.25 * (s(dp) - 0.35);
      const sBotE: Edge = (dp) => sTopE(dp) + 0.11;
      const [c, d] = side < 0 ? [-(IN + 0.7 * (OUT - IN)), -(IN + 0.35 * (OUT - IN))] : [IN + 0.35 * (OUT - IN), IN + 0.7 * (OUT - IN)];
      return {
        top: patch(top, bot, a, b, 1.026, 40, 24),
        side: wall(outline(top, bot, a, b, 40), 0.996, 1.026),
        slot: patch(sTopE, sBotE, c, d, 1.0275, 16, 8),
      };
    };
    // chin: two raised ridges sweeping from below the visor ends down towards the bottom centre
    const ridge = (side: number) =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          ([[1.84, 0.92], [1.98, 0.74], [2.11, 0.53], [2.2, 0.35], [2.2, 0.25]] as [number, number][]).map(([t, d]) => at(t, d * side, 1.004)),
          false,
          "centripetal",
        ),
        96, 0.012, 8, false,
      );
    const mid = (sTop(SH * 0.97) + sBot(SH * 0.97)) / 2;
    const tabAt = at(sBot(-0.5) + 0.012, -0.5, SHIELD + 0.006);
    return {
      shell,
      lining,
      portWall: wall(portLoop, 0.93, 1.0),
      gasket,
      shield: patch(sTop, sBot, -SH, SH, SHIELD, 112, 36),
      shieldRim,
      scoops: [scoop(-1), scoop(1)],
      ridges: [ridge(-1), ridge(1)],
      logo: patch(flat(0.8), flat(1.0), -0.1, 0.1, 1.004, 12, 12),
      pivots: [at(mid, -SH * 0.97, 1.03), at(mid, SH * 0.97, 1.03)],
      tab: { pos: tabAt, rot: facing(tabAt) },
      face: faceGeo(),
    };
  }, []);

  const mats = useMemo(() => {
    const tex = makeLivery(wordmark.image as HTMLImageElement, mark.image as HTMLImageElement);
    const decal = { transparent: true, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false };
    const grille = { roughness: 0.38, metalness: 0.75 };
    return {
      shell: withPort(
        new THREE.MeshPhysicalMaterial({
          map: tex.map,
          roughnessMap: tex.spec, roughness: 1,
          metalnessMap: tex.spec, metalness: 1,
          clearcoatMap: tex.spec, clearcoat: 1, clearcoatRoughness: 0.025,
          emissiveMap: tex.glow, emissive: "#ffffff", emissiveIntensity: 0.55,
        }),
      ),
      lining: withPort(interior(new THREE.MeshStandardMaterial({ color: "#0b0a0a", roughness: 0.95, side: THREE.BackSide, envMapIntensity: 0.2 }), 0.06)),
      rubber: interior(new THREE.MeshStandardMaterial({ color: "#0d0e10", roughness: 0.62, metalness: 0.05, side: THREE.DoubleSide }), 0.5),
      // a solid black gloss visor. It writes no depth and draws after the rest of the helmet, so the eyes
      // (drawn after it) show through while the shell still hides them
      shield: new THREE.MeshPhysicalMaterial({
        color: "#020203", roughness: 0.05, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.75, depthWrite: false,
      }),
      scoop: new THREE.MeshPhysicalMaterial({ color: "#3a424d", roughness: 0.3, metalness: 0.75, clearcoat: 0.6, clearcoatRoughness: 0.1 }),
      trim: new THREE.MeshPhysicalMaterial({ color: "#aeb8c4", roughness: 0.22, metalness: 1, clearcoat: 0.5 }),
      shieldRim: new THREE.MeshPhysicalMaterial({ color: "#20272e", roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.9, clearcoat: 1 }),
      ventTop: new THREE.MeshStandardMaterial({ map: ventTexture(3), ...grille }),
      ventSide: new THREE.MeshStandardMaterial({ color: "#08090b", roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide }),
      logo: new THREE.MeshStandardMaterial({ map: mark, roughness: 0.3, metalness: 0.4, ...decal }),
      plate: new THREE.MeshPhysicalMaterial({ color: "#0c0d10", roughness: 0.35, metalness: 0.3, clearcoat: 0.6 }),
      silver: new THREE.MeshStandardMaterial({ color: "#c9d1dc", metalness: 1, roughness: 0.25 }),
    };
  }, [wordmark, mark, lite]);

  const faceU = useRef<FaceUniforms>({ uLook: { value: new THREE.Vector2() }, uBlink: { value: 0 }, uLit: { value: 1 } }).current;
  const faceMat = useMemo(() => eyeMaterial(faceU), [faceU]);

  // the rider: eyes look and blink, the head breathes and turns a little inside the shell; all of it
  // settles (eyes closed and faded out) as the helmet leaves the hero
  const head = useRef<THREE.Group>(null);
  const st = useRef({ look: new THREE.Vector2(), head: new THREE.Vector2(), next: 2.4, start: -1, double: false });
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const s = st.current;
    const awake = eyes ? eyes.awake : 0;
    if (eyes) s.look.lerp(eyes.look, 0.14);
    // blink every few seconds, sometimes twice
    if (t > s.next && s.start < 0) {
      s.start = t;
      s.double = Math.random() < 0.2;
    }
    let blink = 0;
    if (s.start >= 0) {
      const k = (t - s.start) / 0.22;
      const one = (x: number) => (x >= 0 && x <= 1 ? Math.sin(Math.PI * Math.min(1, x * 1.2)) : 0);
      blink = Math.max(one(k), s.double ? one(k - 1.3) : 0);
      if (k > (s.double ? 2.4 : 1.1)) {
        s.start = -1;
        s.next = t + 2.6 + Math.random() * 3.4;
      }
    }
    faceU.uLook.value.copy(s.look);
    faceU.uBlink.value = Math.max(blink, 1 - smooth(0.15, 0.8, awake));
    // the head lags behind the eyes: a small turn towards where they look, and a slow breath
    s.head.lerp(s.look, 0.04);
    if (head.current) {
      head.current.rotation.set(-s.head.y * 0.035, s.head.x * 0.05, 0);
      head.current.position.set(0, Math.sin(t * 1.1) * 0.004, Math.sin(t * 1.1 + 1) * 0.003);
    }
    faceU.uLit.value = smooth(0, 0.4, awake);
  });

  return (
    <group>
      <mesh geometry={g.shell} material={mats.shell} castShadow />
      <mesh geometry={g.lining} material={mats.lining} />
      <mesh geometry={g.portWall} material={mats.rubber} />
      <mesh geometry={g.gasket} material={mats.rubber} />
      {/* inside: the rider's eyes, seen through the black visor */}
      <group ref={head}>
        <mesh geometry={g.face} material={faceMat} renderOrder={4} />
      </group>

      {g.scoops.map((v, i) => (
        <group key={i}>
          <mesh geometry={v.top} material={mats.scoop} />
          <mesh geometry={v.side} material={mats.ventSide} />
          <mesh geometry={v.slot} material={mats.ventTop} />
        </group>
      ))}
      {g.ridges.map((r, i) => (
        <mesh key={i} geometry={r} material={mats.trim} />
      ))}
      <mesh geometry={g.logo} material={mats.logo} renderOrder={1} />

      <mesh geometry={g.shield} material={mats.shield} renderOrder={3} />
      <mesh geometry={g.shieldRim} material={mats.shieldRim} />
      <group position={g.tab.pos} rotation={g.tab.rot}>
        <mesh position={[0, -0.03, 0.006]} material={mats.shieldRim}>
          <boxGeometry args={[0.11, 0.05, 0.014]} />
        </mesh>
      </group>
      {g.pivots.map((p, i) => (
        <group key={i} position={p} rotation={facing(p)}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.plate}>
            <cylinderGeometry args={[0.1, 0.11, 0.025, 48]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.016]} material={mats.silver}>
            <cylinderGeometry args={[0.03, 0.03, 0.012, 32]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
