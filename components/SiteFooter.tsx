"use client";

/**
 * Site footer: "the signal at the end of the road".
 * A full-width VOWHELM in the brand's two-tone, cropped by the page edge and fading into the dark,
 * fading into the dark. The VoWHELM mark sends signal rings above the join call to action. A cyan searchlight scans the letters
 * (and follows the cursor on desktop). Above it: the join call to action, links and contact details.
 */
import { useEffect, useRef, type MouseEvent } from "react";
import { Mark } from "./ui/Logo";

const LETTERS = ["V", "o", "W", "H", "E", "L", "M"];
const LINKS: [string, string][] = [
  ["About", "/#about"],
  ["Story", "/#story"],
  ["Network", "/#network"],
  ["Why VoWHELM", "/#why"],
  ["FAQ", "/#faq"],
];

function Word({ lit = false }: { lit?: boolean }) {
  return (
    <div className={`sf-word${lit ? " sf-lit" : ""}`}>
      {LETTERS.map((l, i) => (
        <span
          key={i}
          className={i >= 3 ? "helm" : undefined}
          style={{ ["--i" as string]: i }}
        >
          {l}
        </span>
      ))}
    </div>
  );
}

export function SiteFooter({ cta = true }: { cta?: boolean }) {
  const giant = useRef<HTMLDivElement>(null);
  // The word sits at the very bottom of the page, so reveal it as soon as any of it is on screen.
  useEffect(() => {
    const el = giant.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && (el.classList.add("in"), io.disconnect()),
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const move = (e: MouseEvent<HTMLDivElement>) => {
    const el = giant.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
    el.dataset.hover = "1";
  };
  const leave = () => {
    const el = giant.current;
    if (el) delete el.dataset.hover;
  };

  return (
    <footer
      className={`sf${cta ? "" : " sf-plain"}`}
      id={cta ? "join" : undefined}
    >
      <div className="sf-glow" aria-hidden="true" />
      {cta && (
        <div className="wrap sf-cta reveal">
          <div className="sf-mark" aria-hidden="true">
            <i className="sf-ring" />
            <i className="sf-ring r2" />
            <i className="sf-ring r3" />
            <Mark height={54} />
          </div>
          <p className="eyebrow">Join the network</p>
          <h2>
            Help us build India&apos;s fastest road to the{" "}
            <em>emergency ward.</em>
          </h2>
          <p className="sf-sub">
            Riders, hospitals, ambulance operators and insurers: there is a
            place for you in the network.
          </p>
          <div className="row-ctas center">
            <a
              className="pill pill-cyan"
              href="mailto:contact@vowhelm.com?subject=Join%20the%20VoWHELM%20community"
            >
              Join our community
            </a>
          </div>
        </div>
      )}

      <nav className="wrap sf-links" aria-label="Footer">
        {LINKS.map(([t, h]) => (
          <a key={t} href={h}>
            {t}
          </a>
        ))}
        <a href="mailto:contact@vowhelm.com">contact@vowhelm.com</a>
        <a href="tel:+918102234312">+91 81022 34312</a>
      </nav>

      <div className="sf-bottom">
        <div className="wrap sf-bottom-in">
          <span>
            CW-464, 3rd Floor, IIT Delhi Technopark (I-TEC) Plot No. 4B, RGEC, P
            O Rai, Sonipat, Haryana - 131029
          </span>
          <span>© 2026 VoWHELM Pvt. Ltd. · Made in India</span>
          <a href="#top" className="sf-top">
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
      <div
        className="sf-giant"
        ref={giant}
        onMouseMove={move}
        onMouseLeave={leave}
        aria-hidden="true"
      >
        <Word />
        <Word lit />
      </div>
      <p className="sr-only">VoWHELM</p>
    </footer>
  );
}
