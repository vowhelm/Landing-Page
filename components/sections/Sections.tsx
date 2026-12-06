import { Mark, Wordmark } from "../ui/Logo";
import { BedCounter } from "./BedCounter";

const partners = [
  { k: "01", t: "The helmet", d: "Detects a crash on its own and raises the alarm, even when the rider's phone is dead or left at home." },
  { k: "02", t: "Ambulances", d: "The three nearest drivers get the case at once. The first to accept takes it, on the fastest route." },
  { k: "03", t: "Hospitals", d: "Share free ER beds and doctors on duty, and know who is coming before the ambulance arrives." },
  { k: "04", t: "112 / 108 & police", d: "Brought in for severe crashes, and wherever no partner ambulance is close enough." },
  { k: "05", t: "VoWHELM ops desk", d: "People who watch every incident live and step in the moment anything stalls." },
  { k: "06", t: "Insurers", d: "Cashless-treatment partners, so care can start before the paperwork does." },
];

export function NetworkSection() {
  return (
    <section className="sec" id="network">
      <div className="wrap">
        <div className="sec-head reveal">
          <p className="eyebrow">The network</p>
          <h2 className="sec-title">Not just a helmet. <em>An emergency network</em> with the helmet as its first responder.</h2>
        </div>
        <ol className="partners">
          {partners.map((p, i) => (
            <li key={p.k} className={`partner reveal${i === 0 ? " partner-main" : ""}`} style={{ transitionDelay: `${(i % 3) * 80}ms` }}>
              <span className="partner-k">{p.k}</span>
              <h3>{p.t}</h3>
              <p>{p.d}</p>
            </li>
          ))}
        </ol>
        <p className="sec-foot reveal">Families get a live tracking link from the crash site to the emergency ward.</p>
      </div>
    </section>
  );
}

export function HospitalsSection() {
  return (
    <section className="sec" id="hospitals">
      <div className="wrap split">
        <div className="reveal">
          <p className="eyebrow">For hospitals</p>
          <h2 className="sec-title">Know who is coming <em>before the ambulance arrives.</em></h2>
          <ul className="ticks">
            <li>A live request for each incoming patient, answered with one tap</li>
            <li>Bed and doctor availability you update in seconds</li>
            <li>Patients arrive with location, ETA and basics already shared</li>
          </ul>
          <div className="row-ctas">
            <a className="pill pill-cyan" href="#join">Register your hospital</a>
            <a className="pill pill-ghost" href="#join">Hospital login</a>
          </div>
        </div>
        <div className="mock reveal" aria-label="Example of the hospital app">
          <div className="mock-card">
            <div className="mock-top"><span className="badge-red"><i />Incoming · severe</span><span className="mono faint">ETA 9 min</span></div>
            <h3>Can you take this patient?</h3>
            <p className="muted">Two-wheeler crash · rider, blood group on file · ambulance BLS</p>
            <div className="mock-actions"><button className="pill pill-cyan" type="button">Yes, bed free</button><button className="pill pill-ghost" type="button">Not now</button></div>
          </div>
          <BedCounter />
        </div>
      </div>
    </section>
  );
}

export function DriversSection() {
  return (
    <section className="sec" id="drivers">
      <div className="wrap split split-rev">
        <div className="mock reveal" aria-label="Example of the driver app">
          <div className="mock-card offer">
            <div className="offer-ring" aria-hidden="true"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" /><circle className="arc" cx="22" cy="22" r="19" /></svg><b className="mono">0:24</b></div>
            <div>
              <p className="mono faint" style={{ fontSize: 12, letterSpacing: ".14em" }}>NEW CASE</p>
              <h3>Two-wheeler crash · 1.8 km</h3>
              <p className="muted">[landmark] · 4 min to the rider</p>
            </div>
            <button className="pill pill-cyan offer-btn" type="button">Accept and navigate</button>
          </div>
        </div>
        <div className="reveal">
          <p className="eyebrow">For ambulance partners</p>
          <h2 className="sec-title">Emergency cases near you, <em>one tap to accept.</em></h2>
          <p className="sec-text">Receive nearby cases on your phone, accept in one tap and follow the fastest route to the rider, then to a hospital that has already said yes.</p>
          <div className="row-ctas"><a className="pill pill-cyan" href="#join">Become a partner driver</a></div>
        </div>
      </div>
    </section>
  );
}

const stops = ["Crash detected", "Family texted", "Ambulance sent", "ER bed found", "Live tracking to handover"];
const stats = [
  { n: "1,53,972", t: "road deaths in India in 2021, about 18 every hour" },
  { n: "3 hours", t: "average time for accident victims to reach a health facility" },
  { n: "55%", t: "of victims reach care within the golden hour" },
  { n: "48.6%", t: "of delays come from no vehicle to transport and slow communication" },
];

export function WhySection() {
  return (
    <section className="sec" id="why">
      <div className="wrap">
        <div className="sec-head reveal">
          <p className="eyebrow">Why VoWHELM</p>
          <h2 className="sec-title">Other helmets send a text. <em>VoWHELM sends an ambulance.</em></h2>
        </div>
        <div className="stats">
          {stats.map((s, i) => (
            <div key={s.n} className="stat reveal" style={{ transitionDelay: `${i * 80}ms` }}><b>{s.n}</b><p>{s.t}</p></div>
          ))}
        </div>
        <p className="sec-foot reveal">Sources: MoRTH, Road Accidents in India 2021; study on time to care published by the US National Library of Medicine.</p>
        <div className="compare reveal">
          <div className="lane">
            <h3>Typical smart helmet</h3>
            <ol>{stops.map((s, i) => <li key={s} className={i < 2 ? "ok" : "no"}><span aria-hidden="true">{i < 2 ? "✓" : "✕"}</span>{s}<span className="sr-only">{i < 2 ? " (yes)" : " (no)"}</span></li>)}</ol>
            <p className="lane-end">Stops at a text message</p>
          </div>
          <div className="lane lane-vw">
            <h3>VoWHELM</h3>
            <ol>{stops.map((s) => <li key={s} className="ok"><span aria-hidden="true">✓</span>{s}<span className="sr-only"> (yes)</span></li>)}</ol>
            <p className="lane-end">Patient handed to the ER</p>
          </div>
        </div>
      </div>
    </section>
  );
}

const journey = [
  { l: "Where it started", h: "A student project", b: [["BIT Sindri", "Where the first prototype was built"], ["BITS-IIC", "Incubated startup"]] },
  { l: "Who backs us", h: "Grants and programmes", b: [["DST VISION grant", "via UTSAV Foundation"], ["JUT Ranchi grant", "Jharkhand University of Technology"], ["PedalStart", "Top 20% startup"]] },
  { l: "Where we are today", h: "A recognised startup", b: [["DPIIT recognised", "DIPP213151"], ["AIC IIT Delhi", "Bharat Safety Program"]] },
];

export function AboutSection() {
  return (
    <section className="sec" id="about">
      <div className="wrap">
        <p className="eyebrow reveal">About us</p>
        <p className="manifesto reveal">
          No one should die for lack of timely help. VoWHELM started as a student project at BIT Sindri. Today it is a
          DPIIT-recognised startup in the Bharat Safety Program at AIC IIT Delhi, building <em>India&apos;s fastest road to the emergency ward.</em>
        </p>
        <div className="journey">
          {journey.map((j, i) => (
            <div key={j.l} className={`jstep reveal${i === 2 ? " now" : ""}`} style={{ transitionDelay: `${i * 120}ms` }}>
              <p className="eyebrow">{j.l}</p>
              <h3>{j.h}</h3>
              <ul>{j.b.map(([t, s]) => <li key={t}><b>{t}</b><span>{s}</span></li>)}</ul>
            </div>
          ))}
        </div>
        <p className="made reveal">Made in India, for every road in India.</p>
        <p className="reveal" style={{ marginTop: 28 }}><a className="pill pill-ghost" href="/about">Read our story <span aria-hidden="true">→</span></a></p>
      </div>
    </section>
  );
}

const faqs = [
  ["Is VoWHELM a helmet or an add-on?", "It is a complete helmet. Crash detection, the network link and location are built in, so there is nothing to fit or pair before a ride."],
  ["What if I fall but I'm fine?", "A short countdown starts on the helmet and in the app. Cancel it with a long press or one tap, and nothing is sent."],
  ["What if there is no mobile network?", "The helmet tries its own data link first, then SMS, then your phone. If all of them fail it keeps retrying and sounds a buzzer so people nearby can help."],
  ["Who gets alerted after a crash?", "The nearest available ambulance, a nearby hospital with a free emergency bed, the emergency contacts you chose, and the VoWHELM ops desk. For severe crashes, 108 and 112 are brought in too."],
  ["When can I get one?", "We are preparing our first pilot. Join the rider waitlist and we will tell you when helmets are available in your area."],
];

export function FaqSection() {
  return (
    <section className="sec" id="faq">
      <div className="wrap narrow">
        <p className="eyebrow reveal">Questions</p>
        <h2 className="sec-title reveal">What riders ask us most</h2>
        <div className="faq">
          {faqs.map(([q, a], i) => (
            <details key={q} className="qa reveal" open={i === 0}>
              <summary>{q}<span aria-hidden="true" /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function JoinSection() {
  return (
    <section className="sec" id="join">
      <div className="wrap">
        <div className="join reveal">
          <div className="join-mark"><span className="join-ping" aria-hidden="true" /><Mark height={56} /></div>
          <h2 className="sec-title">Help us build India&apos;s <em>fastest road to the emergency ward.</em></h2>
          <p className="sec-text">Riders, hospitals, ambulance operators and insurers: there is a place for you in the network.</p>
          <div className="row-ctas center">
            <a className="pill pill-cyan" href="mailto:contact@vowhelm.com?subject=Rider%20waitlist">Join the rider waitlist</a>
            <a className="pill pill-ghost" href="mailto:contact@vowhelm.com?subject=Hospital%20registration">Register your hospital</a>
            <a className="pill pill-ghost" href="mailto:contact@vowhelm.com?subject=Partnership">Partner with us</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-grid">
        <div>
          <Wordmark height={20} />
          <p className="muted" style={{ marginTop: 16, maxWidth: 320 }}>Ensure your survival in case of accident.</p>
          <p className="faint" style={{ marginTop: 14, fontSize: 14 }}>IC-26, BIT Sindri Innovation &amp; Incubation Centre, Dhanbad, Jharkhand 828123</p>
          <p style={{ marginTop: 10, fontSize: 14 }}><a className="link" href="mailto:contact@vowhelm.com">contact@vowhelm.com</a> · <a className="link" href="tel:+918102234312">+91 81022 34312</a></p>
        </div>
        <nav aria-label="Footer" className="foot-links">
          <div><h4>Story</h4><a href="/#story">The golden hour</a><a href="/#network">The network</a><a href="/#why">Why VoWHELM</a><a href="/#faq">FAQ</a></div>
          <div><h4>Partners</h4><a href="/#hospitals">Hospitals</a><a href="/#drivers">Ambulance drivers</a><a href="/#join">Insurers</a><a href="/#join">Riders</a></div>
          <div><h4>Company</h4><a href="/about">About</a><a href="/#join">Contact</a></div>
        </nav>
      </div>
      <div className="wrap legal"><span>© 2026 VoWHELM Pvt. Ltd. · DPIIT recognition DIPP213151</span><span>Made in India</span></div>
    </footer>
  );
}
