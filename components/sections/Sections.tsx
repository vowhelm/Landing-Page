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

export { AboutSection } from "./About";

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

/** The footer (with the join call to action) lives in components/SiteFooter.tsx. */
export { SiteFooter as Footer } from "../SiteFooter";
