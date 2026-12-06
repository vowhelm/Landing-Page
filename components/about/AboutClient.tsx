"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import type { ScanState } from "./BlueprintScene";

const BlueprintScene = dynamic(() => import("./BlueprintScene"), { ssr: false });

/* ---------- hero: from a question to a product ---------- */
const STAGES = [
  { k: "01", title: "It began with a question.", text: "When a rider crashes on an empty road at night and can't reach a phone, who calls for help?" },
  { k: "02", title: "A student project at BIT Sindri.", text: "Where the first prototype was built, and where VoWHELM was incubated at BITS-IIC." },
  { k: "03", title: "Now, a helmet built for Indian roads.", text: "A DPIIT-recognised startup in the Bharat Safety Program at AIC IIT Delhi." },
];

function Stage({ p, i, s }: { p: MotionValue<number>; i: number; s: (typeof STAGES)[number] }) {
  const ranges = [[0, 0.001, 0.26, 0.32], [0.3, 0.36, 0.6, 0.66], [0.64, 0.7, 0.999, 1]][i];
  const first = i === 0;
  const last = i === STAGES.length - 1;
  const opacity = useTransform(p, ranges, [first ? 1 : 0, 1, 1, last ? 1 : 0]);
  const y = useTransform(p, ranges, [first ? 0 : 30, 0, 0, last ? 0 : -24]);
  return (
    <motion.div className="ab-stage" style={{ opacity, y }}>
      <p className="ab-stage-k"><span>{s.k}</span> / 03</p>
      <h2>{s.title}</h2>
      <p>{s.text}</p>
    </motion.div>
  );
}

export function AboutHero() {
  const section = useRef<HTMLElement>(null);
  const scan = useRef<ScanState>({ progress: 0 }).current;
  const [lite, setLite] = useState(false);
  const [ready, setReady] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => (scan.progress = v));
  const bar = useTransform(scrollYProgress, [0, 1], [0, 1]);

  useEffect(() => {
    setLite(window.matchMedia("(max-width: 700px), (pointer: coarse)").matches);
    setReady(true);
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { rootMargin: "100px 0px" });
    if (section.current) io.observe(section.current);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={section} className="ab-hero" aria-label="About VoWHELM">
      <div className="ab-hero-stage">
        <div className="stage-glow" />
        <p className="ab-hero-giant" aria-hidden="true">Origin</p>
        <div className="canvas-wrap fade d1">{ready && <BlueprintScene scan={scan} lite={lite} active={onScreen} />}</div>
        <div className="grain" aria-hidden="true" />
        <div className="ab-hero-copy">
          <p className="eyebrow fade d1">About VoWHELM</p>
          <h1 className="ab-h1 rise d2">We exist for the <em>sixty minutes</em> after a crash.</h1>
        </div>
        <div className="ab-stages">
          {STAGES.map((s, i) => (
            <Stage key={s.k} p={scrollYProgress} i={i} s={s} />
          ))}
          <div className="ab-scanbar" aria-hidden="true"><motion.i style={{ scaleX: bar }} /></div>
        </div>
      </div>
    </section>
  );
}

/* ---------- manifesto: words light up as you read ---------- */
const MANIFESTO =
  "No one should die for lack of timely help. Nearly half of road-accident victims in India don't reach care within the golden hour. Not because help doesn't exist, but because no one tells it where to go. VoWHELM connects the helmet, the ambulance, the hospital and the authorities, so help is already moving before anyone picks up a phone.";
const HIGHLIGHT = new Set(["timely", "help.", "golden", "hour.", "already", "moving"]);

export function Manifesto() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => ref.current?.style.setProperty("--p", v.toFixed(3)));
  useEffect(() => {
    // Only dim the unread words once JS is running; without JS everything is fully visible (--p defaults to 1).
    ref.current?.style.setProperty("--p", scrollYProgress.get().toFixed(3));
  }, [scrollYProgress]);
  const words = MANIFESTO.split(" ");
  return (
    <section className="ab-sec ab-manifesto-sec">
      <div className="wrap">
        <p className="eyebrow">Why we exist</p>
        <p ref={ref} className="ab-manifesto" style={{ ["--n" as string]: words.length }}>
          {words.map((w, i) => (
            <span key={i} className={HIGHLIGHT.has(w) ? "hl" : undefined} style={{ ["--i" as string]: i }}>
              {w}{" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}

/* ---------- the road so far: a sideways journey ---------- */
const JOURNEY = [
  { k: "01", label: "Where it started", title: "A student project", items: [["BIT Sindri", "Where the first prototype was built"], ["BITS-IIC", "Incubated startup"]] },
  { k: "02", label: "Who backs us", title: "Grants and programmes", items: [["DST VISION grant", "via UTSAV Foundation"], ["JUT Ranchi grant", "Jharkhand University of Technology"], ["PedalStart", "Top 20% startup"]] },
  { k: "03", label: "Where we are today", title: "A recognised startup", items: [["DPIIT recognised", "DIPP213151"], ["AIC IIT Delhi", "Bharat Safety Program"]] },
  { k: "04", label: "What's next", title: "Our first pilot", items: [["Riders, ambulances, hospitals", "Preparing the first pilot of the full network"]] },
];

export function Journey() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  // hold the intro for a moment, then slide the whole road past
  const x = useTransform(scrollYProgress, (v) => -Math.min(1, Math.max(0, (v - 0.1) / 0.85)) * shift);
  const dot = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  useEffect(() => {
    const measure = () => {
      const t = track.current;
      if (t) setShift(Math.max(0, t.scrollWidth - window.innerWidth));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return (
    <section ref={section} className="ab-journey" aria-label="The road so far">
      <div className="ab-journey-stage">
        <motion.div ref={track} className="ab-track" style={{ x }}>
          <div className="ab-panel ab-panel-intro">
            <p className="eyebrow">The road so far</p>
            <h2 className="ab-h2">From a student project to the <em>Bharat Safety Program.</em></h2>
            <p className="ab-hint" aria-hidden="true">Keep scrolling <span>→</span></p>
          </div>
          {JOURNEY.map((j) => (
            <article key={j.k} className={`ab-panel${j.k === "04" ? " ab-panel-next" : ""}`}>
              <span className="ab-num" aria-hidden="true">{j.k}</span>
              <p className="eyebrow">{j.label}</p>
              <h3>{j.title}</h3>
              <ul>
                {j.items.map(([t, s]) => (
                  <li key={t}><b>{t}</b><span>{s}</span></li>
                ))}
              </ul>
            </article>
          ))}
        </motion.div>
        <div className="ab-road" aria-hidden="true">
          <motion.i style={{ left: dot }} />
        </div>
      </div>
    </section>
  );
}
