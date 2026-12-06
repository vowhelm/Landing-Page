import { Nav } from "@/components/Nav";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Reveal } from "@/components/Reveal";
import { Story } from "@/components/story/Story";
import {
  AboutSection, DriversSection, FaqSection, Footer, HospitalsSection, JoinSection, NetworkSection, WhySection,
} from "@/components/sections/Sections";

/* Without JavaScript the story is shown as a calm stacked read (same rules as reduced motion). */
const noJs = `<style>
.story{height:auto}.stage{position:relative;height:auto;overflow:visible}
.canvas-wrap,.clock,.giant{display:none}
.chapter{position:relative !important;inset:auto !important;translate:none !important;opacity:1 !important;transform:none !important;margin:0 auto 120px;width:min(1100px,calc(100% - 40px))}
.ch-hero{min-height:100svh;margin-bottom:60px}
</style>`;

export default function Home() {
  return (
    <>
      <noscript dangerouslySetInnerHTML={{ __html: noJs }} />
      <SmoothScroll />
      <Reveal />
      <Nav />
      <main id="top">
        <Story />
        <NetworkSection />
        <HospitalsSection />
        <DriversSection />
        <WhySection />
        <AboutSection />
        <FaqSection />
        <JoinSection />
      </main>
      <Footer />
    </>
  );
}
