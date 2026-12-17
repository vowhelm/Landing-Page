"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import type { StoryState } from "./Scene";
import { CHAPTERS, T, clockAt } from "./timeline";
import { loaderDone, loaderSkip, loaderStep } from "@/lib/loader";

const loadScene = () => import("./Scene");
const Scene = dynamic(loadScene, { ssr: false });
// start fetching the 3D code straight away instead of after the first render
if (typeof window !== "undefined") loadScene().catch(() => {});

/** If the 3D scene can't load or the device has no WebGL, the page carries on without it instead of going blank. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    loaderSkip();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Chapter({
  progress,
  win,
  className = "",
  children,
  label,
}: {
  progress: MotionValue<number>;
  win: readonly number[];
  className?: string;
  children: ReactNode;
  label: string;
}) {
  const [a, b, c, d] = win;
  const first = a <= 0;
  const last = d >= 1;
  const opacity = useTransform(
    progress,
    [a, b, c, d],
    [first ? 1 : 0, 1, 1, last ? 1 : 0],
  );
  const y = useTransform(
    progress,
    [a, b, c, d],
    [first ? 0 : 36, 0, 0, last ? 0 : -28],
  );
  const pointerEvents = useTransform(opacity, (o) =>
    o > 0.6 ? "auto" : "none",
  );
  return (
    <motion.section
      className={`chapter ${className}`}
      style={{ opacity, y, pointerEvents }}
      aria-label={label}
    >
      {children}
    </motion.section>
  );
}

function GoldenClock({ progress }: { progress: MotionValue<number> }) {
  const root = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const sub = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLElement>(null);
  const update = (p: number) => {
    const el = root.current;
    if (!el) return;
    const visible = p > T.crash && p < 0.89;
    el.dataset.on = visible ? "1" : "0";
    el.dataset.state = p < 0.38 ? "crash" : p >= T.freeze ? "saved" : "running";
    const c = clockAt(p);
    if (time.current) time.current.textContent = c.text;
    if (bar.current) bar.current.style.transform = `scaleX(${c.frac})`;
    if (sub.current)
      sub.current.textContent = c.frozen
        ? "In the ER with 46 min to spare"
        : "Left in the golden hour";
  };
  useMotionValueEvent(progress, "change", update);
  useEffect(() => update(progress.get()));
  return (
    <div className="clock" ref={root} data-on="0" aria-hidden="true">
      <span className="clock-label">
        <i />
        Golden hour
      </span>
      <span className="clock-time" ref={time}>
        60:00
      </span>
      <span className="clock-sub" ref={sub}>
        Left in the golden hour
      </span>
      <span className="clock-bar">
        <b ref={bar} />
      </span>
    </div>
  );
}

export function Story() {
  const section = useRef<HTMLElement>(null);
  const story = useRef<StoryState>({ progress: 0 }).current;
  const [lite, setLite] = useState(false);
  const [ready, setReady] = useState(false);
  const [onScreen, setOnScreen] = useState(true);

  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start start", "end end"],
  });
  useMotionValueEvent(scrollYProgress, "change", (v) => (story.progress = v));
  // the hero frame and the giant word give way to the story as the helmet takes off
  const frameOpacity = useTransform(scrollYProgress, [0, 0.05], [1, 0]);
  const wordOpacity = useTransform(scrollYProgress, [0, 0.04], [1, 0]);
  const wordY = useTransform(scrollYProgress, [0, 0.06], [0, -70]);
  const storyFx = useTransform(scrollYProgress, [0.03, 0.08], [0, 1]);

  useEffect(() => {
    setLite(window.matchMedia("(max-width: 700px), (pointer: coarse)").matches);
    setReady(true);
    // the loader follows the real steps: page running, 3D code here, first frames drawn (onReady below)
    loaderStep(0.35);
    loadScene().then(() => loaderStep(0.7)).catch(loaderSkip);
    // below the story there is no 3D to wait for (normally decided before first paint in lib/loaderHead.ts)
    const restored = () => section.current && section.current.getBoundingClientRect().bottom <= 0 && loaderSkip();
    restored();
    window.addEventListener("scroll", restored, { passive: true });
    // stop rendering the 3D scene once the story has scrolled out of view
    const io = new IntersectionObserver(
      ([e]) => setOnScreen(e.isIntersecting),
      { rootMargin: "100px 0px" },
    );
    if (section.current) io.observe(section.current);
    // depth: the giant word drifts a little against the cursor
    const stage = section.current?.querySelector<HTMLElement>(".stage");
    const move = (e: PointerEvent) => {
      if (!stage || window.scrollY > innerHeight) return;
      stage.style.setProperty(
        "--mx",
        ((e.clientX / innerWidth) * 2 - 1).toFixed(3),
      );
      stage.style.setProperty(
        "--my",
        ((e.clientY / innerHeight) * 2 - 1).toFixed(3),
      );
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", restored);
    };
  }, []);

  return (
    <section
      ref={section}
      id="story"
      className="story"
      aria-label="The VoWHELM story: one crash, the golden hour"
    >
      <div className="stage">
        <motion.div
          className="stage-glow"
          aria-hidden="true"
          style={{ opacity: storyFx }}
        />
        <motion.div
          className="hero-bg"
          aria-hidden="true"
          style={{ opacity: frameOpacity }}
        />
        <motion.div
          className="hero-word"
          aria-hidden="true"
          style={{ opacity: wordOpacity, y: wordY }}
        >
          <div className="hero-word-in">
            {["V", "o", "W", "H", "E", "L", "M"].map((l, i) => (
              <span
                key={i}
                className={i >= 3 ? "helm" : undefined}
                style={{ ["--i" as string]: i }}
              >
                {l}
              </span>
            ))}
          </div>
        </motion.div>
        <div className="canvas-wrap fade d1">
          {ready && (
            <SceneBoundary>
              <Scene story={story} lite={lite} active={onScreen} onReady={loaderDone} />
            </SceneBoundary>
          )}
        </div>
        <motion.div
          className="stage-shade"
          aria-hidden="true"
          style={{ opacity: storyFx }}
        />
        <div className="grain" aria-hidden="true" />
        <GoldenClock progress={scrollYProgress} />

        <Chapter
          progress={scrollYProgress}
          win={CHAPTERS.hero}
          className="ch-hero"
          label="Introduction"
        >
          <div className="hero-copy">
            <h1 className="hero-h1">
              <span className="hl hl-1">
                <span>Ensure your survival</span>
              </span>
              <span className="hl hl-2">
                <span>
                  <em>in case of accident</em>
                </span>
              </span>
            </h1>
            <button
              type="button"
              className="scroll-badge fade d4"
              aria-label="Scroll to follow one crash"
              onClick={() =>
                window.scrollBy({
                  top: window.innerHeight * 1.2,
                  behavior: "smooth",
                })
              }
            >
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <defs>
                  <path
                    id="sb-ring"
                    d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0"
                  />
                </defs>
                <text>
                  <textPath
                    href="#sb-ring"
                    textLength="280"
                    lengthAdjust="spacing"
                  >
                    Scroll to follow one crash ·
                  </textPath>
                </text>
              </svg>
              <span className="sb-core">
                <i />
              </span>
            </button>
          </div>
        </Chapter>

        <Chapter
          progress={scrollYProgress}
          win={CHAPTERS.ride}
          label="The ride"
        >
          <p className="ch-step">01 · The ride</p>
          <h2 className="ch-title">
            Every hour on Indian roads, <em>20 people</em> don&apos;t make it
            home.
          </h2>
          <div className="ch-stats">
            <div>
              <b>1,75,142</b>
              <span>road deaths in 2024</span>
            </div>
            <div>
              <b>48.3%</b>
              <span>of road deaths were on two&#8209;wheelers</span>
            </div>
          </div>
          <p className="ch-note">
            Source: NCRB, Accidental Deaths &amp; Suicides in India 2024.
          </p>
        </Chapter>

        <Chapter
          progress={scrollYProgress}
          win={CHAPTERS.impact}
          label="Impact"
          className="ch-impact"
        >
          <p className="ch-step ch-red">02 · Impact</p>
          <h2 className="ch-title">
            Crash detected. <em>No one called.</em>
          </h2>
          <p className="ch-text">
            The helmet tells a real crash from hard braking or a pothole. A
            short countdown lets the rider cancel, then it acts on its own.
          </p>
        </Chapter>

        <Chapter
          progress={scrollYProgress}
          win={CHAPTERS.signal}
          label="Signal"
        >
          <p className="ch-step">03 · Signal</p>
          <h2 className="ch-title">
            In seconds, everyone who can <em>save a life</em> is told.
          </h2>
          <ul className="ch-list">
            <li>Nearby ambulances</li>
            <li>Nearby hospitals</li>
            <li>112 / 108 emergency lines</li>
            <li>Police administration</li>
            <li>VoWHELM command centre</li>
            <li>Cashless-treatment insurer</li>
          </ul>
        </Chapter>

        <Chapter
          progress={scrollYProgress}
          win={CHAPTERS.dispatch}
          label="Dispatch"
        >
          <p className="ch-step">04 · Dispatch</p>
          <h2 className="ch-title">
            Nearby ambulances get the case. <em>The first to accept</em> takes
            it.
          </h2>
          <p className="ch-text">
            The driver is guided to the rider by the fastest route.
          </p>
        </Chapter>

        <Chapter
          progress={scrollYProgress}
          win={CHAPTERS.handover}
          label="Handover"
        >
          <p className="ch-step">05 · Handover</p>
          <h2 className="ch-title">
            The ER is ready <em>before the doors open.</em>
          </h2>
          <p className="ch-text">
            Hospitals share real-time availability of ER beds, doctors and
            attendants. The one that says yes knows who is coming: location, ETA
            and basics. The family follows every step on a live link.
          </p>
        </Chapter>

        <Chapter
          progress={scrollYProgress}
          win={CHAPTERS.network}
          className="ch-final"
          label="The network"
        >
          <p className="ch-step">The VoWHELM network</p>
          <h2 className="final-title">
            One helmet. <em>A whole network</em> behind it.
          </h2>
          <div className="hero-ctas final-ctas">
            <a className="pill pill-cyan" href="#join">
              Join our community
            </a>
          </div>
        </Chapter>
      </div>
    </section>
  );
}
