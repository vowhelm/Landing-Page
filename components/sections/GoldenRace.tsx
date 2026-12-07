"use client";

/**
 * "The race against the golden hour": two lanes and one playhead that sweeps with the scroll.
 * VoWHELM lights all five stops; a typical smart helmet stops after texting the family.
 * Server-rendered in its finished state, so it reads fully without JS.
 */
import { useRef } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";

const STOPS = ["Crash detected", "Family texted", "Ambulance sent", "ER bed found", "Handed to the ER"];
export function GoldenRace() {
  const root = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: root, offset: ["start 0.75", "end 0.45"] });

  useMotionValueEvent(scrollYProgress, "change", (q) => {
    const el = root.current;
    if (!el) return;
    el.style.setProperty("--q", q.toFixed(4));
    el.dataset.k = String(Math.min(5, Math.floor(q * 4 + 0.02) + 1));
    el.dataset.done = q >= 0.995 ? "1" : "0";
  });

  return (
    <div className="grace">
      <div className="grace-head reveal">
        <p className="eyebrow">The race against the golden hour</p>
        <h2 className="sec-title">Other helmets send a text. <em>VoWHELM sends an ambulance.</em></h2>
      </div>

      <div className="grace-board" ref={root} data-k="5" data-done="1">
        {/* VoWHELM */}
        <div className="grace-lane grace-vw">
          <div className="grace-meta">
            <b>VoWHELM</b>
            <span className="grace-end">Patient handed to the ER</span>
          </div>
          <div className="grace-trackwrap">
            <span className="grace-rail" aria-hidden="true"><i /></span>
            <ol className="grace-track">
            {STOPS.map((s, i) => (
              <li key={s} className="grace-stop" style={{ ["--i" as string]: i }}>
                <span className="grace-dot" aria-hidden="true" />
                <span className="grace-name">{s}</span>
              </li>
            ))}
            </ol>
          </div>
        </div>

        {/* Typical smart helmet */}
        <div className="grace-lane grace-typ">
          <div className="grace-meta">
            <b>Typical smart helmet</b>
            <span className="grace-end">Stops at a text message</span>
          </div>
          <div className="grace-trackwrap">
            <span className="grace-rail" aria-hidden="true"><i /></span>
            <ol className="grace-track">
            {STOPS.map((s, i) => (
              <li key={s} className={`grace-stop${i > 1 ? " no" : ""}`} style={{ ["--i" as string]: i }}>
                <span className="grace-dot" aria-hidden="true">{i > 1 ? "✕" : ""}</span>
                <span className="grace-name">{s}<span className="sr-only">{i > 1 ? " (does not happen)" : ""}</span></span>
              </li>
            ))}
            </ol>
          </div>
        </div>

        <span className="grace-playhead" aria-hidden="true" />
      </div>
      <p className="sec-foot reveal">
        And VoWHELM still sends alerts when the rider&apos;s phone is dead or left at home.
      </p>
    </div>
  );
}
