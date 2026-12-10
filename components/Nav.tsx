"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Wordmark } from "./ui/Logo";

const LINKS: [string, string][] = [
  ["About", "/#about"],
  ["Story", "/#story"],
  ["Network", "/#network"],
  ["Why VoWHELM", "/#why"],
  ["FAQ", "/#faq"],
];

/**
 * Open, boxless nav: the logo, the links (a soft glass highlight slides to the one under the cursor) and the
 * partner button, whose border carries a slow cyan beam. Once the page scrolls, a blurred fade sits behind it.
 */
export function Nav() {
  const ref = useRef<HTMLElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  // close the phone menu with Escape, or when the screen grows past the phone layout
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const mq = window.matchMedia("(min-width: 901px)");
    const wide = () => mq.matches && setOpen(false);
    window.addEventListener("keydown", key);
    mq.addEventListener("change", wide);
    return () => {
      window.removeEventListener("keydown", key);
      mq.removeEventListener("change", wide);
    };
  }, [open]);
  const close = () => setOpen(false);
  useEffect(() => {
    const update = () => {
      if (ref.current)
        ref.current.dataset.scrolled = window.scrollY > 40 ? "1" : "0";
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header className="nav fade" ref={ref} data-scrolled="0">
      <a className="nav-logo" href="/" aria-label="VoWHELM home">
        <Wordmark height={19} />
      </a>
      <nav
        className="nav-links"
        aria-label="Main"
        onMouseLeave={() => setHover(null)}
      >
        {LINKS.map(([label, href], i) => (
          <a
            key={href}
            href={href}
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
          >
            {hover === i && (
              <motion.span
                className="nav-hl"
                layoutId="nav-hl"
                transition={{ type: "spring", stiffness: 420, damping: 36 }}
              />
            )}
            <span className="nav-t">{label}</span>
          </a>
        ))}
      </nav>
      <a className="nav-cta" href="/#join">
        <span className="nav-cta-t">Join our community</span>
        <span className="nav-cta-i" aria-hidden="true">
          <svg viewBox="0 0 16 16">
            <path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" />
          </svg>
        </span>
      </a>

      {/* phones: a menu button and a full-screen menu */}
      <button
        type="button"
        className="nav-burger"
        aria-expanded={open}
        aria-controls="nav-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="nb-lines" aria-hidden="true">
          <i />
          <i />
        </span>
      </button>
      <div
        id="nav-menu"
        className="nav-menu"
        data-open={open ? "1" : "0"}
        inert={!open}
      >
        <div className="nm-bg" aria-hidden="true" />
        <nav aria-label="Menu">
          <ol className="nm-list">
            {LINKS.map(([label, href], i) => (
              <li key={href} style={{ "--i": i } as React.CSSProperties}>
                <a href={href} onClick={close}>
                  <span className="nm-n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="nm-t">{label}</span>
                  <svg className="nm-a" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" />
                  </svg>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="nm-foot">
          <a className="pill pill-cyan" href="/#join" onClick={close}>
            Join our community
          </a>
          <p className="nm-tag">
            Ensure your survival <em>in case of accident</em>
          </p>
        </div>
      </div>
    </header>
  );
}
