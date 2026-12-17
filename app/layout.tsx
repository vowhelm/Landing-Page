import type { Metadata, Viewport } from "next";
import { Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { LOADER_HEAD } from "@/lib/loaderHead";
import { SITE } from "@/lib/site";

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
  metadataBase: new URL(SITE.url),
  title: SITE.title,
  description: SITE.description,
  // link preview when the site is shared
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.description },
  // kept out of search results and AI training for now (see app/robots.ts)
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  icons: { icon: "/brand/mark-dark.png" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#07080C" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${serif.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script
          // before first paint: turns on the entrance animations and, where needed, the loader
          dangerouslySetInnerHTML={{ __html: LOADER_HEAD }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
