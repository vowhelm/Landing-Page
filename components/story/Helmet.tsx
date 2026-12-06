"use client";

/**
 * VoWHELM sport full-face helmet, built in code.
 * Silhouette traced from a sport-helmet side profile (long shell, swept crown, angular chin, rising
 * bottom edge); livery painted onto a canvas texture. Cyan graphics stay outside the visor area.
 * Exterior only — internals are patent-pending and are never modelled.
 * Faces +Z, up +Y. About 1.9 long, 1.75 tall, 1.6 wide.
 */
import { useMemo } from "react";
import * as THREE from "three";
import { useTexture } from "@react-three/drei";

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* ---------- silhouette ---------- */
// Side profile (z = forward, y = up), counter-clockwise from the front. Star-shaped around the origin.
const PROFILE: [number, number][] = [
  [0.93, 0.05], [0.84, 0.36], [0.62, 0.62], [0.3, 0.8], [0.0, 0.86], [-0.35, 0.82], [-0.65, 0.68],
  [-0.88, 0.44], [-0.97, 0.12], [-0.93, -0.12], [-0.78, -0.24], [-0.4, -0.42], [0.0, -0.58],
  [0.4, -0.75], [0.72, -0.88], [0.88, -0.78], [0.95, -0.5], [0.95, -0.2],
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
      for (let k = -6; k <= 6; k++) sum += src[(i + k + N) % N];
      table[i] = sum / 13;
    }
  }
  return (a: number) => {
    const f = ((a + Math.PI) / (Math.PI * 2)) * N;
    const i = Math.floor(f);
    const t = f - i;
    return table[((i % N) + N) % N] * (1 - t) + table[(((i + 1) % N) + N) % N] * t;
  };
})();

/** Maps a unit direction to the helmet surface: the side view follows PROFILE, cross-sections are ellipses. */
export function shape(d: THREE.Vector3, out = new THREE.Vector3()) {
  const a = Math.atan2(d.y, d.z);
  const rs = RADIUS(a);
  const pz = Math.cos(a) * rs;
  const py = Math.sin(a) * rs;
  const w =
    0.8 -
    0.17 * smooth(0.3, 0.85, pz) * smooth(-0.1, -0.6, py) - // jaw narrows
    0.06 * smooth(0.5, 0.86, py) - // crown
    0.08 * smooth(-0.5, -0.95, pz) * smooth(0.2, -0.3, py); // rear lower
  // Near the centre of each side every profile angle meets in one point, so the width must not depend
  // on the angle there (otherwise the shell pinches). Blend to a constant width close to that point.
  const rho = Math.hypot(d.y, d.z);
  const wEff = 0.79 + (w - 0.79) * smooth(0.05, 0.75, rho);
  return out.set(d.x * wEff, d.y * rs, d.z * rs);
}

const sph = (theta: number, phi: number) =>
  new THREE.Vector3(-Math.cos(phi) * Math.sin(theta), Math.cos(theta), Math.sin(phi) * Math.sin(theta));

function deformed(geo: THREE.BufferGeometry, scale = 1) {
  const p = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    shape(v, v).multiplyScalar(scale);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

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
  [0.52, -0.6], [0.18, -0.22], [-0.12, 0.26], [-0.45, 0.63], [-0.78, 0.56], [-0.97, 0.2], [-0.92, -0.08],
  [-0.55, -0.22], [-0.12, -0.42],
];
const BLADE: [number, number][] = [[0.62, -0.3], [0.08, 0.48], [-0.2, 0.74], [-0.02, 0.76], [0.3, 0.5], [0.7, -0.12]];
const PORT: [number, number][] = [[0.97, 0.37], [0.58, 0.37], [0.44, 0.2], [0.43, -0.22], [0.62, -0.38], [0.97, -0.38]];
const BAND_TOP: [number, number][] = [[0.98, -0.66], [0.7, -0.74], [0.4, -0.62], [0.0, -0.45], [-0.4, -0.29], [-0.8, -0.1], [-1.05, -0.02]];

/** Shapes drawn in one side's coordinates (front of the helmet = right edge of the half). */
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

  // base shell
  c.fillStyle = kind === "color" ? "#090b0f" : kind === "spec" ? spec(255, 55, 40) : "#000";
  c.fillRect(0, 0, S, S);

  // brushed-silver armour panel with a fine scale pattern
  if (kind === "color") {
    const [x0, y0] = P(0.4, -0.5);
    const [x1, y1] = P(-0.8, 0.55);
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, "#2b3038");
    g.addColorStop(0.45, "#9aa4b1");
    g.addColorStop(0.7, "#cfd6de");
    g.addColorStop(1, "#5b636e");
    fill(PANEL, g);
    c.save();
    poly(c, PANEL);
    c.clip();
    c.strokeStyle = "rgba(9,11,15,.22)";
    c.lineWidth = 1.2;
    for (let yy = 0; yy < S; yy += 14) {
      for (let xx = (yy / 14) % 2 ? 0 : 11; xx < S; xx += 22) {
        c.beginPath();
        c.arc(xx, yy, 8, Math.PI * 0.1, Math.PI * 0.9);
        c.stroke();
      }
    }
    c.restore();
  } else if (kind === "spec") fill(PANEL, spec(200, 105, 120));

  // gloss-black blade cutting across the panel
  fill(BLADE, kind === "color" ? "#07080b" : kind === "spec" ? spec(255, 40, 40) : "#000");

  // matte lower band (and the underside) with exhaust vents
  const band: [number, number][] = [...BAND_TOP, [-1.1, -1], [1.1, -1]];
  fill(band, kind === "color" ? "#121418" : kind === "spec" ? spec(0, 225, 20) : "#000");
  if (kind !== "glow") {
    for (const [z, y] of [[-0.25, -0.37], [-0.42, -0.3], [-0.59, -0.23]] as [number, number][]) {
      const [x, yy] = P(z, y);
      c.save();
      c.translate(x, yy);
      c.rotate(0.38);
      c.fillStyle = kind === "color" ? "#050607" : spec(0, 255, 0);
      c.beginPath();
      c.roundRect(-34, -7, 68, 14, 7);
      c.fill();
      c.restore();
    }
  }

  // eye port (the opening behind the visor): matte black
  fill(PORT, kind === "color" ? "#020203" : kind === "spec" ? spec(0, 255, 0) : "#000");

  // top + chin vents
  if (kind !== "glow") {
    for (const [z, y, r, w] of [[0.56, 0.66, -0.75, 70], [0.36, 0.78, -0.4, 56], [0.86, -0.56, 1.25, 60]] as number[][]) {
      const [x, yy] = P(z, y);
      c.save();
      c.translate(x, yy);
      c.rotate(r);
      c.fillStyle = kind === "color" ? "#9aa4b1" : spec(255, 80, 200);
      c.beginPath();
      c.roundRect(-w / 2 - 4, -11, w + 8, 22, 8);
      c.fill();
      c.fillStyle = kind === "color" ? "#040506" : spec(0, 255, 0);
      c.beginPath();
      c.roundRect(-w / 2, -6, w, 12, 5);
      c.fill();
      c.restore();
    }
  }

  // cyan pinstripes + chin slash (these glow)
  const cyan = kind === "color" ? "#5FD0E8" : kind === "spec" ? spec(255, 40, 30) : "#5FD0E8";
  line([[0.5, -0.56], [0.17, -0.2], [-0.13, 0.28], [-0.46, 0.66]], cyan, 7);
  line([[-0.5, -0.2], [-0.9, -0.05]], cyan, 5);
  line([[0.34, -0.14], [0.17, 0.4], [-0.03, 0.77]], cyan, 4);
  fill([[0.85, -0.6], [0.75, -0.5], [0.72, -0.53], [0.8, -0.65]], cyan);
}

function drawLogo(c: CanvasRenderingContext2D, img: CanvasImageSource, cx: number, cy: number, w: number, h: number, rot: number) {
  c.save();
  c.translate(cx, cy);
  c.rotate(rot);
  c.drawImage(img, -w / 2, -h / 2, w, h);
  c.restore();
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
      const wmW = 340;
      const wmH = (wmW * 74) / 642;
      const [wx, wy] = P(-0.4, -0.05);
      drawLogo(c, wordmark, wx, wy, wmW, wmH, 0.2);
      drawLogo(c, wordmark, S * 2 - wx, wy, wmW, wmH, -0.2);
      const mkH = 70;
      const mkW = (mkH * 83) / 129;
      const [mx, my] = P(-0.86, 0.34);
      drawLogo(c, mark, mx, my, mkW, mkH, 0.5);
      drawLogo(c, mark, S * 2 - mx, my, mkW, mkH, -0.5);
    }
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = kind === "spec" ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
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

// Visor window, sphere angles (front = phi π/2)
const VIS = { phi: 1.0, th0: 0.92, th1: 1.92 };

/**
 * `override` swaps every material (used for the hologram on the about page);
 * `clip` adds clipping planes to the real materials (used for the scanner sweep).
 */
export function Helmet({ lite = false, override, clip }: { lite?: boolean; override?: THREE.Material; clip?: THREE.Plane[] }) {
  const [wordmark, mark] = useTexture(["/brand/wordmark-dark.png", "/brand/mark-dark.png"]);

  const g = useMemo(() => {
    const shell = liveryUVs(deformed(new THREE.SphereGeometry(1, 192, 144)));
    const visor = deformed(new THREE.SphereGeometry(1, 96, 48, Math.PI / 2 - VIS.phi, VIS.phi * 2, VIS.th0, VIS.th1 - VIS.th0), 1.035);
    const inner = deformed(new THREE.SphereGeometry(1, 64, 32, Math.PI / 2 - 0.86, 1.72, 1.0, 0.62), 1.014);
    const edge = (theta: number, s: number, r: number) => {
      const pts = Array.from({ length: 81 }, (_, i) =>
        shape(sph(theta, Math.PI / 2 - VIS.phi + (2 * VIS.phi * i) / 80)).multiplyScalar(s),
      );
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, r, 8, false);
    };
    const at = (theta: number, phi: number, s = 1) => shape(sph(theta, phi)).multiplyScalar(s);
    return {
      shell, visor, inner,
      visorTop: edge(VIS.th0, 1.036, 0.012),
      visorBot: edge(VIS.th1, 1.036, 0.016),
      pivots: [at(1.38, Math.PI / 2 - VIS.phi - 0.02, 1.03), at(1.38, Math.PI / 2 + VIS.phi + 0.02, 1.03)],
    };
  }, []);

  const mats = useMemo(() => {
    const tex = makeLivery(wordmark.image as HTMLImageElement, mark.image as HTMLImageElement);
    return {
      shell: new THREE.MeshPhysicalMaterial({
        map: tex.map,
        roughnessMap: tex.spec, roughness: 1,
        metalnessMap: tex.spec, metalness: 1,
        clearcoatMap: tex.spec, clearcoat: 1, clearcoatRoughness: 0.035,
        emissiveMap: tex.glow, emissive: "#ffffff", emissiveIntensity: 1.25,
      }),
      visor: lite
        ? new THREE.MeshPhysicalMaterial({ color: "#cfe6f2", transparent: true, opacity: 0.22, roughness: 0.02, clearcoat: 1, envMapIntensity: 2.5 })
        : new THREE.MeshPhysicalMaterial({ color: "#eaf6ff", transmission: 1, thickness: 0.04, ior: 1.5, roughness: 0.02, clearcoat: 1, envMapIntensity: 2 }),
      inner: new THREE.MeshPhysicalMaterial({ color: "#0b0f14", metalness: 0.6, roughness: 0.08, transparent: true, opacity: 0.85, clearcoat: 1 }),
      rubber: new THREE.MeshStandardMaterial({ color: "#0a0b0d", roughness: 0.7 }),
      silver: new THREE.MeshStandardMaterial({ color: "#c9d1dc", metalness: 1, roughness: 0.22 }),
      dark: new THREE.MeshStandardMaterial({ color: "#0b0c0f", metalness: 0.5, roughness: 0.4 }),
    };
  }, [wordmark, mark, lite]);
  useMemo(() => {
    if (clip) Object.values(mats).forEach((m) => (m.clippingPlanes = clip));
  }, [mats, clip]);

  const facing = (p: THREE.Vector3) => {
    const o = new THREE.Object3D();
    o.position.copy(p);
    o.lookAt(p.clone().multiplyScalar(2));
    return o.rotation;
  };

  return (
    <group>
      <mesh geometry={g.shell} material={override ?? mats.shell} castShadow />
      <mesh geometry={g.inner} material={override ?? mats.inner} />
      <mesh geometry={g.visor} material={override ?? mats.visor} />
      <mesh geometry={g.visorTop} material={override ?? mats.rubber} />
      <mesh geometry={g.visorBot} material={override ?? mats.rubber} />
      {g.pivots.map((p, i) => (
        <group key={i} position={p} rotation={facing(p)}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={override ?? mats.silver}>
            <cylinderGeometry args={[0.075, 0.085, 0.03, 40]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.018]} material={override ?? mats.dark}>
            <cylinderGeometry args={[0.04, 0.04, 0.02, 32]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
