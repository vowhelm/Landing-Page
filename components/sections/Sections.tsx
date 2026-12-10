import { WhyGlobe } from "./WhyGlobe";
import { FaqItem } from "./FaqItem";
import { GoldenRace } from "./GoldenRace";

const partners = [
  { k: "01", t: "The helmet", d: "Detects a crash on its own and triggers the emergency response." },
  { k: "02", t: "Ambulances", d: "Nearby drivers get the case at once. The first to accept takes it and follows the fastest route to the rider's shared map location." },
  { k: "03", t: "Hospitals", d: "Update the availability of ER beds and doctors in real time, and know who is coming before the ambulance arrives." },
  { k: "04", t: "Ambulance helpline & police administration", d: "Brought in for severe crashes, or wherever no partner ambulance is close enough." },
  { k: "05", t: "VoWHELM command centre", d: "People who watch and track every incident live, and step in the moment anything stalls." },
  { k: "06", t: "Your family", d: "Your emergency contacts get a live tracking link that follows you from the crash site to the emergency ward." },
];

export function NetworkSection() {
  return (
    <section className="sec" id="network">
      <div className="wrap">
        <div className="sec-head reveal">
          <p className="eyebrow">The network</p>
          <h2 className="sec-title">Six parts, <em>one response,</em> from crash site to ER.</h2>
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
  ["Who gets alerted after a crash?", "The nearest available ambulance, a nearby hospital with a free emergency bed, the emergency contacts you chose, and the VoWHELM command centre. For severe crashes, 108 and 112 are brought in too."],
  ["When can I get one?", "We are preparing our first pilot. Join our community and we will tell you when helmets are available in your area."],
];

export function FaqSection() {
  return (
    <section className="sec" id="faq">
      <div className="wrap narrow">
        <p className="eyebrow reveal">Questions</p>
        <h2 className="sec-title reveal">What riders ask us most</h2>
        <div className="faq">
          {faqs.map(([q, a], i) => (
            <FaqItem key={q} q={q} a={a} defaultOpen={i === 0} />
          ))}
        </div>
      </div>
    </section>
  );
}

/** The footer (with the join call to action) lives in components/SiteFooter.tsx. */
export { SiteFooter as Footer } from "../SiteFooter";
