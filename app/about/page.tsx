import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Reveal } from "@/components/Reveal";
import { Footer } from "@/components/sections/Sections";
import { Mark } from "@/components/ui/Logo";
import { AboutHero, Journey, Manifesto } from "@/components/about/AboutClient";

export const metadata: Metadata = {
  title: "About VoWHELM — built for the golden hour",
  description:
    "VoWHELM started as a student project at BIT Sindri. Today it is a DPIIT-recognised startup in the Bharat Safety Program at AIC IIT Delhi, building India's fastest road to the emergency ward.",
};

const PRINCIPLES = [
  { k: "01", t: "Every second is someone's life.", d: "We measure ourselves in minutes saved, not features shipped." },
  { k: "02", t: "Help should never wait for a phone call.", d: "The person who needs help most is often the one who can't ask for it. So the helmet asks for them." },
  { k: "03", t: "Built for every road in India.", d: "Highways, city streets and the village road with patchy signal. Help has to reach all of them." },
  { k: "04", t: "One network, many hands.", d: "Riders, drivers, hospitals, authorities and insurers each do one part. We make sure they move together." },
];

const RECOGNITION = ["DPIIT recognised", "AIC IIT Delhi", "Bharat Safety Program", "BITS-IIC", "DST VISION", "JUT Ranchi", "PedalStart top 20%"];

/* Without JavaScript the sideways journey is shown as a normal vertical list. */
const noJs = `<style>
.ab-journey{height:auto}.ab-journey-stage{position:relative;height:auto;overflow:visible}
.ab-track{flex-direction:column;transform:none !important;width:auto;padding:80px clamp(20px,4vw,48px)}
.ab-panel{width:auto;min-height:0}.ab-road,.ab-hint{display:none}
.ab-hero{height:auto}.ab-hero-stage{position:relative;height:auto;min-height:100svh}
.ab-stage{position:relative;opacity:1 !important;transform:none !important;margin-bottom:24px}
</style>`;

export default function AboutPage() {
  return (
    <>
      <noscript dangerouslySetInnerHTML={{ __html: noJs }} />
      <SmoothScroll />
      <Reveal />
      <Nav current="about" />
      <main id="top" className="about">
        <AboutHero />
        <Manifesto />
        <Journey />

        <section className="ab-sec" aria-labelledby="believe">
          <div className="wrap ab-believe">
            <div className="ab-believe-head">
              <p className="eyebrow">What we believe</p>
              <h2 id="believe" className="ab-h2">Four ideas we build <em>every decision</em> on.</h2>
            </div>
            <ol className="ab-cards">
              {PRINCIPLES.map((p, i) => (
                <li key={p.k} className="ab-card" style={{ ["--i" as string]: i }}>
                  <span className="ab-card-k">{p.k}</span>
                  <h3>{p.t}</h3>
                  <p>{p.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="ab-sec ab-recog" aria-label="Recognised and backed by">
          <p className="eyebrow wrap reveal">Recognised and backed by</p>
          <div className="ab-marquee" aria-hidden="true">
            <div className="ab-marquee-row">
              {[...RECOGNITION, ...RECOGNITION].map((r, i) => (
                <span key={i}>{r}<i /></span>
              ))}
            </div>
          </div>
          <ul className="sr-only">{RECOGNITION.map((r) => <li key={r}>{r}</li>)}</ul>
        </section>

        <section className="ab-sec ab-close">
          <div className="wrap">
            <div className="ab-close-mark reveal"><span className="join-ping" aria-hidden="true" /><Mark height={60} /></div>
            <h2 className="ab-close-title reveal">The golden hour is sixty minutes. <em>We&apos;re working to make every one of them count.</em></h2>
            <div className="row-ctas center reveal">
              <a className="pill pill-cyan" href="mailto:contact@vowhelm.com?subject=Partnership">Partner with us</a>
              <a className="pill pill-ghost" href="/#story">Watch the story</a>
            </div>
            <div className="ab-visit reveal">
              <div><p className="eyebrow">Find us</p><p>IC-26, BIT Sindri Innovation &amp; Incubation Centre<br />Dhanbad, Jharkhand 828123</p></div>
              <div><p className="eyebrow">Write to us</p><p><a className="link" href="mailto:contact@vowhelm.com">contact@vowhelm.com</a></p></div>
              <div><p className="eyebrow">Call us</p><p><a className="link" href="tel:+918102234312">+91 81022 34312</a></p></div>
            </div>
          </div>
        </section>
      </main>
      <Footer cta={false} />
    </>
  );
}
