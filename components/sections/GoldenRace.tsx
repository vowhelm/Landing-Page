"use client";

/**
 * "The difference": VoWHELM against a typical smart helmet, as a quiet spec sheet.
 * One real <table>; the VoWHELM column is softly lit like a highlighted product column, its rows fade in one by
 * one and a cyan line draws down its edge with the scroll. Fully readable without JS (rows are .reveal blocks).
 */
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

const ROWS: { label: string; typical: boolean }[] = [
  { label: "Detects the crash", typical: true },
  { label: "Texts your family", typical: true },
  { label: "Sends the nearest ambulance", typical: false },
  { label: "Finds a hospital with a free ER bed", typical: false },
  { label: "Hands you over to the ER team", typical: false },
  { label: "Works when your phone is dead", typical: false },
];

function Yes({ lit = false }: { lit?: boolean }) {
  return (
    <span className={`gr-mark gr-yes${lit ? " lit" : ""}`}>
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.4l3 3 6-6.8" /></svg>
      <span className="sr-only">Yes</span>
    </span>
  );
}
function No() {
  return (
    <span className="gr-mark gr-no">
      <i aria-hidden="true" />
      <span className="sr-only">No</span>
    </span>
  );
}

export function GoldenRace() {
  const table = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: table, offset: ["start 0.8", "end 0.6"] });
  const line = useTransform(scrollYProgress, [0, 1], still ? [1, 1] : [0, 1]);

  return (
    <div className="gr">
      <div className="gr-head reveal">
        <p className="eyebrow">The difference</p>
        <h2 className="sec-title">Other helmets send a text. <em>VoWHELM sends an ambulance.</em></h2>
      </div>

      <div className="gr-table" ref={table}>
        {/* the lit VoWHELM column sits behind the table cells */}
        <div className="gr-col" aria-hidden="true">
          <motion.i style={{ scaleY: line }} />
        </div>
        <table>
          <caption className="sr-only">What happens after a crash: a typical smart helmet compared with VoWHELM</caption>
          <thead>
            <tr>
              <td />
              <th scope="col" className="gr-typ">Typical smart helmet</th>
              <th scope="col" className="gr-vw">VoWHELM</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r, i) => (
              <tr key={r.label} className="reveal" style={{ transitionDelay: `${i * 70}ms` }}>
                <th scope="row">{r.label}</th>
                <td className="gr-typ">{r.typical ? <Yes /> : <No />}</td>
                <td className="gr-vw"><Yes lit /></td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Where it ends</th>
              <td className="gr-typ"><span className="gr-end">A text message</span></td>
              <td className="gr-vw"><span className="gr-end lit">In the emergency ward</span></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
