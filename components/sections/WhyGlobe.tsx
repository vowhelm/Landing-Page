"use client";

/**
 * "Why VoWHELM" stats beside a slowly turning dot-matrix globe (cobe), India in focus.
 * Numbers are server-rendered in their final form (readable without JS) and count up once on reveal.
 */
import { useEffect, useRef } from "react";
import createGlobe from "cobe";
import { animate } from "motion/react";

// Indian cities, shown as pulsing points (where help needs to reach).
const CITIES: [number, number][] = [
  [28.61, 77.21], [19.08, 72.88], [12.97, 77.59], [22.57, 88.36], [23.8, 86.43],
  [13.08, 80.27], [17.39, 78.49], [23.02, 72.57], [26.91, 75.79], [26.85, 80.95],
];
const lon = 79; // centre of India
const PHI0 = Math.PI - ((lon * Math.PI) / 180 - Math.PI / 2);
const THETA = 0.32;

const STATS = [
  { to: 175142, dec: 0, suf: "", shown: "1,75,142", label: "Road deaths in India in 2024" },
  { to: 3, dec: 0, suf: " hours", shown: "3 hours", label: "Average time for crash victims to reach a health facility" },
  { to: 55, dec: 0, suf: "%", shown: "55%", label: "Of victims reach care within the golden hour" },
  { to: 48.6, dec: 1, suf: "%", shown: "48.6%", label: "Of delays come from no vehicle and slow communication" },
];

function Globe() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let size = el.offsetWidth;
    const markers = CITIES.map((location, i) => ({ location, size: i === 4 ? 0.026 : 0.018 }));
    const globe = createGlobe(el, {
      devicePixelRatio: dpr,
      width: size * dpr,
      height: size * dpr,
      phi: PHI0,
      theta: THETA,
      dark: 1,
      diffuse: 1.2,
      mapSamples: 22000,
      mapBrightness: 6.5,
      mapBaseBrightness: 0,
      baseColor: [0.1, 0.36, 0.44],
      markerColor: [0.37, 0.85, 0.95],
      glowColor: [0.02, 0.16, 0.2],
      markers,
      markerElevation: 0.01,
      opacity: 0.95,
    });
    el.style.opacity = "1";

    let raf = 0;
    let visible = true;
    const t0 = performance.now();
    const loop = (now: number) => {
      const t = now - t0;
      // a slow sway around India, with gently pulsing city points
      globe.update({
        phi: PHI0 + Math.sin(t * 0.00011) * 0.55,
        markers: markers.map((m, i) => ({ ...m, size: m.size * (1 + 0.35 * Math.sin(t * 0.0025 + i * 1.3)) })),
      });
      if (visible) raf = requestAnimationFrame(loop);
    };
    if (!reduce) raf = requestAnimationFrame(loop);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !reduce) raf = requestAnimationFrame(loop);
    });
    io.observe(el);
    const ro = new ResizeObserver(() => {
      const w = el.offsetWidth;
      if (w && Math.abs(w - size) > 2) {
        size = w;
        globe.update({ width: w * dpr, height: w * dpr });
      }
    });
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      globe.destroy();
    };
  }, []);
  return <canvas ref={canvas} className="globe-canvas" aria-hidden="true" />;
}

export function WhyGlobe() {
  const list = useRef<HTMLDListElement>(null);
  useEffect(() => {
    const el = list.current;
    if (!el || !document.documentElement.classList.contains("js-anim")) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        el.querySelectorAll<HTMLElement>("[data-to]").forEach((n, i) => {
          const to = +n.dataset.to!;
          const dec = +(n.dataset.dec || 0);
          const suf = n.dataset.suf || "";
          const fmt = (v: number) => (dec ? v.toFixed(dec) : Math.round(v).toLocaleString("en-IN")) + suf;
          n.textContent = fmt(0);
          animate(0, to, { duration: 1.8, delay: i * 0.12, ease: [0.2, 0.7, 0.2, 1], onUpdate: (v) => (n.textContent = fmt(v)) });
        });
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="why-globe">
      <div className="why-globe-art" aria-hidden="true">
        <div className="why-globe-halo" />
        <Globe />
      </div>
      <div className="why-globe-copy">
        <p className="eyebrow reveal">Why VoWHELM</p>
        <p className="why-lead reveal">
          India loses a life on its roads every few minutes. Most riders don&apos;t die from the crash alone. <em>They die waiting for help.</em>
        </p>
        <dl className="why-stats" ref={list}>
          {STATS.map((s) => (
            <div key={s.label} className="why-stat reveal">
              <dt data-to={s.to} data-dec={s.dec} data-suf={s.suf}>{s.shown}</dt>
              <dd>{s.label}</dd>
            </div>
          ))}
        </dl>
        <p className="sec-foot reveal">Sources: NCRB, Accidental Deaths &amp; Suicides in India 2024; study on time to care published by the US National Library of Medicine.</p>
      </div>
    </div>
  );
}
