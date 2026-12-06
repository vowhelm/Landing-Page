"use client";

import { useEffect } from "react";

/** Fades `.reveal` blocks in once as they enter view. Content stays visible without JS or with reduced motion. */
export function Reveal() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("js-anim")) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
