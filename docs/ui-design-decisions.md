# VoWHELM — UI/UX design decisions (updated 21 Nov 2026)

Approved screens are in `reference/` (exported from the design canvas). This doc explains the rules behind them.

## Product
VoWHELM builds a **complete smart helmet**, not a retrofit device. All copy says "helmet". Helmet internals stay vague (patent pending).

## Brand
- Colours from the logo: Navy `#142850`, Cyan `#00A8CC`, Off-white `#F5F5F5`. Logo files in `assets/` are used as given (dark and light versions of the wordmark and the mark); show only the one for the current theme.
- Shades: Navy 950 `#070E21`, 900 `#0B1530`, 800 `#142850`, 600 `#2A4A86`, 300 `#8FA3CC`, 100 `#DCE3F0`; Cyan 900 `#00475A`, 700 `#007A94`, 500 `#00A8CC`, 300 `#5FD0E8`, 100 `#D3F3FA`.
- Status colours, only for state: dark critical `#FF6B6B`, warning `#FFB547`, safe `#3DD68C`; light critical `#C62828`, warning `#8A5300`, safe `#157347`. Critical solid buttons (SOS, Alert 112, Call 112, Send help now) use a red gradient with white text.
- On light use `#007A94` for links and small text; in dark `#5FD0E8` for accent text.
- Fonts: **Sora** headings, **IBM Plex Sans** body, **IBM Plex Mono** for IDs, times, timers and HUD labels.
- Inspiration: CRED (dark-first, large confident type, restraint, small uppercase tracked labels). No copied components.

## Style system (both themes for every interface)
- Primary button: cyan gradient `linear-gradient(180deg,#2BC0DE,#00A8CC)`, navy text `#051022`, cyan glow. Critical actions are never soft. The rider "I'm OK, cancel" button is solid off-white on dark and solid navy on light.
- **Dark:** base `#05080F`; cards `linear-gradient(180deg,#121B30,#0B1222)` + 1px `rgba(255,255,255,.07)` + inset top highlight + `0 24px 48px rgba(0,0,0,.55)`; wells `#070C18`; soft cyan glows. Text `#F5F7FA` / `#A3AFC6` / `#7A879F`.
- **Light:** base `#F4F7FB` with soft brand glows. Surface treatments chosen per section so no single template repeats:
  - *Clay* (stats, About badges, hospital request cards, road step cards): white-to-`#F1F5FB` gradient, bright top inner edge, soft inner bottom shade, hairline ring, deep soft drop shadow. Stats get a short cyan accent bar on top.
  - *Deep glass* (helmet feature cards, hospital band, CTA, floating hero cards, mobile menu, sticky nav): `rgba(255,255,255,.80→.55)` + blur 22 px + saturate 170% + white border + hairline ring + large soft shadow.
  - *Spotlight* (audience cards): white card with a corner radial tint and a deep shadow.
  - *Card* (race, FAQ, app panels): white gradient card with layered shadows.
  - *Neumorphic* for the hero disc, helmet stage, network core, rings and countdown dials.
- Wells: dark `#070C18` inset; light inset neumorphic `#E8EEF6→#F6F9FC`.
- Radii: buttons 12–18, cards 18–24, bands and stages 36, phone frames 40. Touch targets at least 44 px.
- Responsive breakpoints (container queries): 1080 px (hamburger menu, single-column layouts) and 640 px (phone).
- Driver app is dark-first (night shifts).

## Landing page sections (animated version is approved)
Hero → The problem (stats) → The helmet → How it works → One safety network → For hospitals → Why VoWHELM → About us → FAQ → Final CTA → Footer.

- **The helmet — annotated helmet:** a large helmet on a raised stage with a faint HUD grid, breathing glow and slow scan light; it floats gently. Six numbered hotspots match six feature cards (1–3 left, 4–6 right, short connector lines). Scrolling through the section steps the highlight 1 → 6; hovering a card pins it. Status strip: "Helmet on" (live dot), "Own network" (signal bars), "Location fixed". Hotspots point to general areas only.
- **How it works — road journey (showpiece):** a winding road draws itself down the page as you scroll; an ambulance badge (cyan, red/cyan siren bar) drives along it. Five numbered nodes light up as the ambulance passes; each step card wakes up (dimmed and desaturated until reached). Desktop: road centred, cards alternate sides; tablet/phone: road on the left edge. Card loops: Detect = ECG spike; Alert = ripples + Family / Ops desk / Hospital chips; Dispatch = three drivers, one accepts; Route = dot travelling rider → hospital; Treat = beating "ER bed held" check.
- **One safety network:** helmet at the centre with lines to Rider, Ambulance, Hospital, Family; pulses travel out along each line. Highlight cycles every 3 s; hovering a card pins it.
- **Why VoWHELM — scroll race:** two lanes, five stops each (Crash detected, Family texted, Ambulance sent, ER bed found, Live tracking to handover) and a thin progress bar. Stops light one by one as you scroll. Typical helmet: two green stops, then greyed, struck-through ✕ stops and "Stops at a text message". VoWHELM: all five cyan, ends "Patient handed to the ER". Vertical on phones.
- **About us — manifesto + journey:** one large statement that fills with colour word by word as you scroll, then "Made in India, for every road in India." and a three-stage journey line: Where it started (BIT Sindri, BITS-IIC), Who backs us (DST VISION grant, JUT Ranchi grant, PedalStart top 20%), Where we are today (DPIIT recognised DIPP213151, AIC IIT Delhi Bharat Safety Program; pulsing node). No dates.

## Motion spec (rebuild in Framer Motion / GSAP)
- Easing: `cubic-bezier(.2,.7,.2,1)` for entrances and reveals; `cubic-bezier(.65,0,.35,1)` for the theme reveal; small overshoot `cubic-bezier(.2,.9,.3,1.2)` only for hero status cards and race dots.
- **Hero load:** chip 0.05 s; headline word by word (rise .45em + blur 8→0, 0.9 s, 60 ms stagger; "the helmet does." at 0.52–0.62 s, then a slow sheen loop); lead 0.75 s, buttons 0.9 s, recognition 1.05–1.2 s. Visual: disc scale .9→1 (1.1 s), ring arcs draw in (1.6 s), helmet fades up then floats ±10 px (6 s loop), two cyan pings every 3.6 s, status cards pop in at 1.0 / 1.3 / 1.6 s then bob ±8 px on 7 / 8 / 9 s loops; crash card icon has a red pulse ring. Ring rotates once per 120 s. Scroll cue.
- **Scroll reveals:** fade + rise 28 px, 0.9 s, 80 ms stagger in a group; side panels slide 40 px from the right; tiles zoom from .94. Trigger at 12% visible, once.
- **Problem stats:** ECG line draws (2.4 s); numbers count up over 1.8 s, ease-out cubic, Indian digit grouping (1,53,972).
- **Helmet:** highlight = floor(progress × 6) + 1, progress = (62% of viewport − stage top) ÷ stage height; no highlight before or after the stage. Transitions 0.45 s; active hotspot scale 1.35. Hotspot rings pulse every 2.4 s, staggered 0.4 s. Helmet float 7 s; glow breathe 6 s; scan 6 s.
- **Road journey:** progress = (55% of viewport − section top) ÷ section height, clamped 0–1; drawn road clipped to the ambulance's height; ambulance placed on the road path at that height; node on when reached (current node pulses); cards fade from 28% opacity and rise 24 px. GSAP: ScrollTrigger `scrub` + MotionPathPlugin. Framer Motion: `useScroll` + `useTransform` on `pathLength`, offset-path for the ambulance.
- **Network:** pulses 2.8 s per line, staggered 0.7 s; highlight cycle 3 s; transitions 0.5 s.
- **Race:** progress = (82% of viewport − lanes top) ÷ (50% of viewport); stops lit = round(progress × 5); each stop pops (0.5 s) and its connector fills (0.6 s); progress bar follows scroll; end tags fade in (typical at stop 3, VoWHELM at stop 5).
- **About:** manifesto fill = (82% of viewport − paragraph top) ÷ (paragraph height + 32% of viewport), hard-edged text gradient (filled = text colour, unfilled = 14% opacity). Journey line draws over 1.8 s on entering view; stages fade up at 0 / 0.7 / 1.3 s with nodes popping in.
- **Small interactions:** buttons lift 2 px with stronger glow; primary buttons get a sheen sweep on hover; cards lift 3–4 px; theme icon rotates 40°; FAQ "+" rotates to "×" and answers slide down 8 px; bed counter ticks.
- **Nav:** sticky; after 24 px of scroll it gets a frosted background and tightens.
- **Theme switch:** circular reveal from the toggle (0.8 s) via the View Transitions API where supported; instant elsewhere.
- **Ambient:** background glows drift (18–24 s); CTA mark pings.
- **Theme differences:** dark uses neon cyan glows; light uses soft shadows and a deeper teal `#0091B0` road with a soft shadow.
- **Accessibility:** `prefers-reduced-motion: reduce` turns off all animation and shows the finished state. Without JavaScript, everything is visible.

## App screens
- **Hospital app:** live request card (accept / decline with reasons, respond-in timer), incoming patients with ETA bars, ER/ICU bed steppers, doctors-on-duty switches, accepting-patients switch, cashless scheme note.
- **Ops console:** KPI bar, incident queue, map with wave-1 radius, offered drivers and hospitals, incident timeline, dispatch wave panel with countdown, "Alert 112 now", assign driver, call rider/contact, false alarm.
- **Driver app:** new-case offer (countdown ring, "Accept and navigate"), navigation to rider (turn card, stage bar, patient card, "Arrived at rider").
- **Rider app:** home (helmet status, crash protection switch, tiles, "Hold for SOS"), crash countdown ("I'm OK, cancel" / "Send help now", cancelled and help-sent states).
- **Public pages:** family live tracking (map, ETA, step list, hospital, call buttons), bystander QR page (Call 112, while-you-wait tips, share location).

## Rejected (do not reintroduce)
Navy `#0B1530` dark background; blue-grey dual shadows on dark; one neumorphic template on every light section; full-width sky-blue bands; plain frosted cards with minimal gradients; two logos showing at once; orbiting recognition badges; timer-based race animation.

## Open items
Hospital registration and login, ops driver/hospital management, rider onboarding (pairing, contacts, medical info), driver handover and shift screens and Hindi copy are not designed yet. Partner logo files (AIC IIT Delhi, BITS-IIC, DPIIT, DST) still needed. Bracketed text ([Rider name], [Hospital name], [landmark], [Vehicle no.]) is placeholder data.
