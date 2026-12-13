/**
 * What the link preview shows (WhatsApp, LinkedIn, X, Slack…): used by the metadata in app/layout.tsx and the
 * share image. The site is deliberately kept out of search engines and AI crawlers for now (see app/robots.ts).
 *
 * NEXT_PUBLIC_SITE_URL sets the live address (default https://vowhelm.com) so preview images get absolute URLs.
 */
export const SITE = {
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://vowhelm.com").replace(/\/$/, ""),
  name: "VoWHELM",
  tagline: "Ensure your survival in case of accident",
  title: "VoWHELM: the smart helmet that calls an ambulance after a crash",
  description:
    "VoWHELM is a smart helmet at the heart of an emergency network. It detects a crash on its own and alerts the nearest ambulance, a hospital with a free ER bed, the authorities and the rider's family, with no call needed. Made in India.",
};
