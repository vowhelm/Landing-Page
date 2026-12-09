import type { Metadata, Viewport } from "next";
import { Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

/*
 * Type (chosen 10 Dec 2026, "Editorial"): Boska (display) + Switzer (body) from Fontshare by Indian Type Foundry,
 * self-hosted in app/fonts; Geist Mono (Google Fonts, OFL) for the clock and IDs.
 */
const serif = localFont({
  src: [
    { path: "./fonts/Boska-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Boska-400i.woff2", weight: "400", style: "italic" },
    { path: "./fonts/Boska-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Boska-500i.woff2", weight: "500", style: "italic" },
  ],
  variable: "--font-serif",
  display: "swap",
});
const sans = localFont({
  src: [
    { path: "./fonts/Switzer-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Switzer-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Switzer-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
});
const mono = Geist_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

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
