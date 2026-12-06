# VoWHELM — implementation decisions (draft, updated 15 Nov 2026)

Status: hardware and dispatch items recommended, not yet confirmed by the team. Software hosting and build order confirmed on 15 Nov 2026.

## Hardware
- Controller: ESP32-S3 (replaces ESP32-WROOM-32): BLE 5, capacitive touch for a helmet-on sensor, room for on-device ML.
- Cellular: LTE Cat-1 with 2G fallback (SIMCom A7670C or Quectel EC200U). Never 2G-only (Jio has no 2G). Not NB-IoT or LTE-M (no rural coverage / not launched).
- Sensors: modern 6-axis IMU + high-g accelerometer (ADXL372, ±200 g) + capacitive helmet-on pad. Remove the piezo and vibration sensors.
- GNSS: modem-integrated or Quectel LC76G (retire NEO-6M). Cell-tower and phone location as backups.
- SIM: 13-digit M2M SIM (MFF2 embedded); register as an M2M Service Provider. Choose the operator by drive test in the pilot district.
- BOM estimate: about ₹2,600–5,000 per unit at low volume. A "Lite" variant (no modem, phone-dependent) can come later.

## Connectivity
- Hybrid, device first: the helmet sends over its own modem while the phone sends over BLE + HTTPS in parallel; the server drops duplicates by device-generated incident UUID.
- Fallback ladder: MQTT/TLS on LTE → 2G data → HMAC-signed SMS → store and retry + buzzer + bystander QR page. Server watchdog flags lost contact after a sudden stop.

## Crash detection
- Runs on the device: hardware trigger → context gate (helmet on, riding) → features + classifier → stillness check + countdown (10 s for severe, 30 s for probable, 5 s for SOS). The cloud adds context but never delays the alert.
- After the countdown, verify in parallel (automated "press 1 if safe" call), never in series.
- Needs an Indian riding dataset; freedom-to-operate search needed (LIVALL and other helmet crash-detection patents).

## Dispatch
- Offer to the 3 nearest drivers by road ETA at once; waves widen at 30 s (10 km) and 60 s (20 km + aggregator API).
- Ops desk brings in 108/112 at 0 s for severe crashes, otherwise at 90 s; rural areas with no drivers go straight to 108/112.
- Hospitals: prefer those designated under the cashless scheme (₹1.5 lakh, 7 days); ask the ER for a live yes/no before routing.

## Software stack
- TypeScript monorepo (Turborepo + pnpm). Apps: web (website), portal (Next.js: hospital app, ops console, tracking and bystander pages), backend (Express: API + worker entry points, one image), rider and driver (React Native with Expo, Android and iOS).
- Shared packages: contracts (Zod), db (Drizzle ORM + migrations), core (domain logic), sdk, ui, config, device-sim.
- PostgreSQL + PostGIS (partitioned tables for ride data), Redis (GEO, BullMQ timers, Socket.IO adapter), S3. AWS IoT Core → SQS → worker.
- Google Routes API behind a provider interface; evaluate Mappls for rural accuracy. SMS via DLT, WhatsApp utility templates, cloud telephony for voice escalation.
- Infra as code: AWS CDK (TypeScript). CI/CD: GitHub Actions. Observability: Sentry, Pino, CloudWatch.

## Hosting (confirmed 15 Nov 2026)
- Development on laptops with Docker Compose (no cloud cost).
- Website: Cloudflare Pages free plan.
- Backend, portal, data: AWS Mumbai (new AWS account under the VoWHELM ID), Hyderabad for disaster-recovery backups. Start lean, move to ECS Fargate + RDS + ElastiCache before the pilot.
- Render/Vercel free tiers rejected for the live system (Render sleeps after 15 min idle and deletes free Postgres after 30 days; Vercel Hobby is non-commercial only).
- Credits: AWS Free Tier (up to $200, 6 months) and AWS Activate Founders ($1,000, needs a live company website); ask incubators whether they are Activate Providers.
- Approximate AWS cost: lean pilot $30–50/month, full pilot $90–130/month, commercial launch $250–400+/month (estimates; messaging and maps extra).

## Build order (confirmed 15 Nov 2026)
1. Foundation (monorepo, CI, local stack) → 2. Website → 3. Backend core → 4. Hospital app → 5. Incident and dispatch engine + simulator → 6. Ops console and public pages → 7. Device ingestion → Gate A (full flow on simulator and bench helmet) → 8. Mobile apps (driver first, then rider) → Gate B (end-to-end drill + security audit) → pilot.

## Compliance
- MTCTE (tracking device with SIM), WPC ETA, BIS CRS (to confirm), IS 4151 helmet rules, possible SAR testing, DPDP Act (main duties from 13 May 2027).

## Open questions
Pilot district; operator choice; SMS on the M2M plan; certification fees and lead times; 112/108 MoUs; aggregator terms; Rah-Veer scheme status after 31 Mar 2026; pilot gate targets; SMS/WhatsApp/telephony providers; incident record retention period; languages beyond English and Hindi.
