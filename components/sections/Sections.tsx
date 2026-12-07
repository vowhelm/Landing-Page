import { Mark, Wordmark } from "../ui/Logo";
import { WhyGlobe } from "./WhyGlobe";
import { GoldenRace } from "./GoldenRace";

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

export function WhySection() {
  return (
    <section className="sec sec-why" id="why">
      <WhyGlobe />
      <div className="wrap">
        <GoldenRace />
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
          <div><h4>Partners</h4><a href="/#network">Hospitals</a><a href="/#network">Ambulance drivers</a><a href="/#join">Insurers</a><a href="/#join">Riders</a></div>
          <div><h4>Company</h4><a href="/about">About</a><a href="/#join">Contact</a></div>
        </nav>
      </div>
      <div className="wrap legal"><span>© 2026 VoWHELM Pvt. Ltd. · DPIIT recognition DIPP213151</span><span>Made in India</span></div>
    </footer>
  );
}
