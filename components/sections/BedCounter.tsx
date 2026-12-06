"use client";

import { useState } from "react";

export function BedCounter() {
  const [beds, setBeds] = useState(4);
  return (
    <div className="mock-card beds">
      <div>
        <p className="faint" id="beds-label" style={{ fontSize: 13 }}>ER beds free</p>
        <span className="beds-n" key={beds} aria-live="polite" aria-labelledby="beds-label">{beds}</span>
      </div>
      <div className="stepper">
        <button type="button" onClick={() => setBeds((b) => Math.max(0, b - 1))} aria-label="One fewer bed">−</button>
        <button type="button" onClick={() => setBeds((b) => b + 1)} aria-label="One more bed">+</button>
      </div>
    </div>
  );
}
