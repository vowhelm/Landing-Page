import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter_Tight, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const sans = Inter_Tight({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "VoWHELM — the helmet that calls for help",
  description:
    "VoWHELM is a smart helmet at the centre of an emergency network: it detects a crash on its own and alerts the nearest ambulance, a hospital with a free ER bed, the authorities and the rider's family.",
  icons: { icon: "/brand/mark-dark.png" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#07080C" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('js-anim')}catch(e){}`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
