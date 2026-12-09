"use client";

/**
 * About us (home page, id="about"). Layout after the 21st.dev "about-page" template, rebuilt in our own CSS:
 * wide image → split headline / story → header row → bento (one tall card, two stacked cards) → recognition strip.
 * Facts only from the docs. Photos are Unsplash stock (unsplash.com/photos/<id>), self-hosted in public/about/:
 *   hero  1558981806-ec527fa84c39 · start 1581092160562-40aa08e78837
 *   care  1504439468489-c8920d796a29 · today 1558980664-10e7170b5df9
 */
import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

const spring = { type: "spring", stiffness: 250, damping: 22 } as const;

const RECOGNITION = [
  { v: "DPIIT", l: "Recognised startup" },
  { v: "AIC IIT Delhi", l: "Bharat Safety Program" },
  { v: "2", l: "Research grants" },
  { v: "Top 20%", l: "PedalStart" },
];

function Card({ className, img, alt, children }: { className: string; img: string; alt: string; children: ReactNode }) {
  const still = useReducedMotion();
  return (
    <div className={`ab2-cell ${className}-cell reveal`}>
    <motion.article
      className={`ab2-card ${className}`}
      whileHover={still ? undefined : "hover"}
      variants={{ hover: { scale: 1.02 } }}
      transition={spring}
    >
      <motion.div className="ab2-media" variants={{ hover: { scale: 1.05 } }} transition={{ duration: 0.5 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img} alt={alt} loading="lazy" draggable={false} />
      </motion.div>
      <div className="ab2-body">{children}</div>
    </motion.article>
    </div>
  );
}

function Facts({ items }: { items: [string, string][] }) {
  return (
    <ul className="ab2-facts">
      {items.map(([b, s]) => (
        <li key={b}><b>{b}</b><span>{s}</span></li>
      ))}
    </ul>
  );
}

export function AboutSection() {
  const hero = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: hero, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], still ? ["0%", "0%"] : ["-8%", "8%"]);

  return (
    <section className="sec ab2" id="about">
      <div className="wrap">
        {/* wide image */}
        <div className="ab2-hero reveal" ref={hero}>
          <motion.img
            src="/about/hero.webp"
            alt="A motorcyclist riding an open highway at dusk"
            style={{ y }}
            draggable={false}
          />
          <span className="ab2-hero-tag">Every ride, someone is waiting at home.</span>
        </div>

        {/* split: headline / story */}
        <div className="ab2-split">
          <h2 className="ab2-h reveal">
            No one should die <em>for lack of timely help.</em>{" "}
            <span>That is the whole reason VoWHELM exists.</span>
          </h2>
          <div className="ab2-story reveal">
            <p>
              VoWHELM started as a student project at BIT Sindri. Today it is a DPIIT-recognised startup in the Bharat
              Safety Program at AIC IIT Delhi, building India&apos;s fastest road to the emergency ward.
            </p>
            <p>
              A helmet that notices a crash on its own, and a network that knows which ambulance and which hospital bed
              to send.
            </p>
            <a className="pill pill-ghost" href="#join">Join the network <span aria-hidden="true">→</span></a>
          </div>
        </div>

        {/* header row */}
        <div className="ab2-head">
          <div className="reveal">
            <p className="eyebrow">About us</p>
            <h3 className="ab2-title">The road so far</h3>
          </div>
          <p className="ab2-made reveal">Made in India, for every road in India.</p>
        </div>

        {/* bento */}
        <div className="ab2-bento">
          <Card className="ab2-tall" img="/about/start.webp" alt="An engineer sketching product drawings on a workbench">
            <p className="ab2-k"><span>01</span> Where it started</p>
            <h4>A student project</h4>
            <Facts items={[["BIT Sindri", "Where the first prototype was built"], ["BITS-IIC", "Incubated startup"]]} />
          </Card>
          <div className="ab2-col">
            <Card className="ab2-strip" img="/about/care.webp" alt="An emergency surgical team at work in an operating theatre">
              <p className="ab2-k"><span>02</span> Who backs us</p>
              <h4>Grants and programmes</h4>
              <Facts items={[["DST VISION grant", "via UTSAV Foundation"], ["JUT Ranchi grant", "Jharkhand University of Technology"], ["PedalStart", "Top 20% startup"]]} />
            </Card>
            <Card className="ab2-over" img="/about/today.webp" alt="A rider in a full-face helmet leaning into a bend on a mountain road">
              <p className="ab2-k"><span>03</span> Where we are today</p>
              <h4>A recognised startup</h4>
              <Facts items={[["DPIIT recognised", "DIPP213151"], ["AIC IIT Delhi", "Bharat Safety Program"]]} />
            </Card>
          </div>
        </div>

        {/* recognition strip */}
        <ul className="ab2-recog" aria-label="Recognised and backed by">
          {RECOGNITION.map((r, i) => (
            <li key={r.l} className="reveal" style={{ transitionDelay: `${i * 90}ms` }}>
              <b>{r.v}</b>
              <span>{r.l}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
