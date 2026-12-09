# VoWHELM — instructions for Claude Code

VoWHELM is a smart helmet that detects a crash on its own and alerts the nearest ambulance, a hospital with a free emergency bed and the rider's family. This repo holds the software: website, hospital web app, ops console, public tracking/bystander pages, backend, and the driver and rider mobile apps.

## Read these first
- `docs/implementation-decisions.md` — stack, hosting, build order (confirmed 15 Nov 2026).
- `docs/ui-design-decisions.md` — brand, colours, fonts, light/dark style system, and the full **motion spec** for the landing page.
- `docs/software-decisions.md` — further software decisions (from a separate planning chat).
- If two docs disagree, ask me before choosing.

## Website (landing page) — v2 direction, replaces `Landing-motion.html` (decided 6 Dec 2026)
- The website no longer matches `design/pages/Landing-motion.html`. It is a 3D scroll story, "The Golden Hour", summarised here.
- Identity "Midnight Golden Hour", **dark only** (no theme toggle on the website): bg `#07080C`, cyan `#00A8CC` / text `#5FD0E8` (main accent: network, CTAs, helmet livery), silver `#C9D1DC` (highlights, clock), red `#FF4D4D` (crash only). No amber/yellow (rejected 6 Dec 2026), text `#F4EFE6`, muted `#A9A39A`. Fonts ("Editorial", chosen 10 Dec 2026 over Instrument Serif/Inter Tight and two other trial sets): Boska (display, with italic for the cyan emphasis) and Switzer (body), both Fontshare by Indian Type Foundry, self-hosted in `app/fonts/`; Geist Mono (clock, IDs). Display sizes are tuned with the `--ds/--dw/--dt/--dlh` tokens in globals.css.
- Stack: Next.js at repo root; `three` + `@react-three/fiber` + `@react-three/drei` + `@react-three/postprocessing` for the 3D story, `lenis` for smooth scrolling, `motion` for UI/scroll values, `cobe` (approved 7 Dec 2026) for the dotted globe in "Why VoWHELM" (`components/sections/WhyGlobe.tsx`; India in focus, cyan city points). The helmet comparison there is "The race against the golden hour" (`GoldenRace.tsx`): a scroll playhead lights the stops; no timers or times (removed 7 Dec 2026). In the story, the signal arcs always start from the helmet: on the fallen rider, then inside the ambulance after pickup (it travels with the patient to the hospital); the finale helmet and pillar rise from there. The home page has no "For hospitals" or "For ambulance partners" sections (removed 8 Dec 2026). Footer (`components/SiteFooter.tsx`): join CTA (home only, id="join"; the mark with signal rings above it, one "Join our community" button), grey links with no underline, link row, legal bar, then a giant two-tone VOWHELM cropped at the page edge with a cyan searchlight that scans the letters / follows the cursor.
- The helmet is modelled in code (`components/story/Helmet.tsx`), exterior only, shaped after a sport full-face reference (long shell, no spoiler, clear visor + smoked inner visor, angular chin, matte lower band) with a gloss-black / brushed-silver / glowing-cyan livery. Story chapters: hero helmet → the helmet flies onto the head of a rider waiting on a motorbike (`components/story/RiderBike.tsx`) → ride → the bike hits the side of a car stopped across the lane (impact, 60:00 clock starts) → signal to the ecosystem (hospitals, ambulances, 112/108, police — "Police", not "Traffic police" — ops desk, insurers) → dispatch → handover → network overview + CTAs, then normal sections.
- About is a section on the home page, not a separate page (the `/about` page was removed 9 Dec 2026). `components/sections/About.tsx` (id="about", after Why VoWHELM): layout after a 21st.dev "about-page" template rebuilt in our own CSS (no Tailwind/shadcn): wide image → split headline + story → "The road so far" header → bento (tall card + two stacked cards, Motion hover lift) → recognition strip. Photos are Unsplash stock in `public/about/` with a dark/cyan grade. Use only facts from the docs: no invented team members, dates, numbers or anecdotes.
- The rules below for `design/pages/` still apply to the other apps (hospital, ops, tracking, bystander, driver, rider).

## UI source of truth for the apps: `design/pages/`
Each file is an approved screen exported as a standalone page. Open it in a browser to see it working (add `?theme=light` to the URL for the light theme). Match it exactly: layout, spacing, colours, type, copy, states and animation.
- `Landing-motion.html` — v1 website landing page (superseded by the v2 direction above; keep for reference).
- `Hospital.html`, `Ops.html` — hospital web app and ops console.
- `Tracking.html`, `Bystander.html` — public family-tracking and bystander QR pages.
- `Driver-offer.html`, `Driver-route.html` — driver app.
- `Rider-home.html`, `Rider-crash.html` — rider app.

How the files are built (do not copy this structure into the app; rebuild the screens as real components):
- `<head><style>` is the real CSS: reuse the tokens (`.t-dark` / `.t-light` custom properties), surfaces (`card`, `clay`, `glass`, `spot`, `neu`, `well`), buttons, keyframes, container-query breakpoints (1080 px and 640 px) and the `prefers-reduced-motion` rules.
- The markup is in `<template id="dc-template">`. `{{name}}` is a value from `renderVals()` in the `Component` class at the bottom; `<sc-if value>` is a conditional, `<sc-for list as>` a loop, `onClick="{{fn}}"` an event handler. The first `<script>` is only a tiny runtime that renders this template; ignore it.
- In `Landing-motion.html`, `componentDidMount`, `updateRoad`, `updateScroll` and `countUp` are the reference logic for the scroll animations (road journey, helmet hotspots, race, About manifesto fill, count-ups, sticky nav, theme reveal).
- Logos are in `design/assets/` (dark and light versions of the wordmark and the mark). Show only the one for the current theme. Use them as given, never redraw them.
- Text in square brackets (`[Rider name]`, `[Hospital name]`, `[landmark]`, `[Vehicle no.]`) is placeholder data.

## UI rules
- Fonts (apps): Sora (headings), IBM Plex Sans (body), IBM Plex Mono (IDs, times, timers). The website uses its own v2 fonts (above).
- Every app screen supports dark and light themes with a toggle (the website is dark only).
- Build shared tokens and components once in `packages/ui` (web) and reuse them in every app; mobile apps reuse the same token values.
- Animation (website): React Three Fiber for the 3D story, Motion for scroll values and UI, Lenis for smooth scroll. Copy is always real DOM text (never only in the canvas); respect `prefers-reduced-motion`. Keep the story readable without JavaScript. For the apps, the motion spec in `docs/ui-design-decisions.md` still applies.
- Accessibility: real buttons and links, labels on icon-only buttons, text contrast at least 4.5:1, touch targets at least 44 px.
- The helmet internals are patent-pending: never add technical detail about components or their placement.

## How to work
- Follow the build order in `docs/implementation-decisions.md`.
- Build one screen or section at a time. Then open the matching file in `design/pages/` and your version side by side and compare them in both themes at 1440 px, 1080 px and 390 px widths before moving on. If you can run a headless browser, compare screenshots.
- Ask before adding a dependency that is not in the decisions docs.
