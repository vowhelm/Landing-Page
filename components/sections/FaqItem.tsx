"use client";

import { useRef } from "react";

const EASE = "cubic-bezier(.22,.8,.2,1)";

/**
 * One FAQ answer. Still a native <details> (works without JS); with JS the answer glides open and closed
 * (height and a soft fade/rise of the text) instead of snapping. Clicking again mid-way reverses smoothly.
 */
export function FaqItem({ q, a, defaultOpen = false }: { q: string; a: string; defaultOpen?: boolean }) {
  const el = useRef<HTMLDetailsElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const anim = useRef<Animation | null>(null);
  const target = useRef(defaultOpen);

  const toggle = (e: React.MouseEvent) => {
    const d = el.current;
    const b = body.current;
    if (!d || !b) return;
    e.preventDefault();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      d.open = !d.open;
      target.current = d.open;
      return;
    }
    // current height, even mid-animation (a closed <details> still reports its content size, so use 0)
    const from = d.open ? b.getBoundingClientRect().height : 0;
    anim.current?.cancel();
    target.current = !target.current;
    if (target.current) {
      d.open = true;
      d.dataset.state = "opening";
      const to = b.scrollHeight;
      anim.current = b.animate(
        [{ height: `${from}px` }, { height: `${to}px` }],
        { duration: 520, easing: EASE },
      );
      b.firstElementChild?.animate(
        [{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }],
        { duration: 480, delay: 90, easing: EASE, fill: "backwards" },
      );
      anim.current.onfinish = () => {
        delete d.dataset.state;
        anim.current = null;
      };
    } else {
      d.dataset.state = "closing";
      anim.current = b.animate([{ height: `${from}px` }, { height: "0px" }], { duration: 420, easing: EASE });
      b.firstElementChild?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: "ease-out", fill: "forwards" });
      anim.current.onfinish = () => {
        d.open = false;
        delete d.dataset.state;
        b.firstElementChild?.getAnimations().forEach((x) => x.cancel());
        anim.current = null;
      };
    }
  };

  return (
    <details ref={el} className="qa reveal" open={defaultOpen}>
      <summary onClick={toggle}>
        {q}
        <span aria-hidden="true" />
      </summary>
      <div className="qa-body" ref={body}>
        <p>{a}</p>
      </div>
    </details>
  );
}
