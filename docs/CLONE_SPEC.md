# Personal VedaJyoti-style app: clone spec

Goal: a local, personal-use app that is functionally similar to Vedic Samay / VedaJyoti, built with our own rules, prompts and knowledge base. No impersonation, no publishing, no bypass of sign-in or paid access.

Sources used for this spec:
- `https://vedajyoti.org/` and its sitemap (robots.txt allows public pages; `/admin`, `/api/`, `/login`, `/logout` are disallowed)
- `https://vedajyoti.org/products/`
- Google Play listing for `com.occultsanctum.myday`
- Apple App Store listing for id `6759082693`, including version history

## What we know from public sources

The public site is a reference library of 696 entries across 43 collections, plus a product platform on `myday.vedajyoti.org`. The API docs describe an org-key, stateless `POST /api/v1/query` oracle endpoint with file attachments. We will not use that endpoint without a key issued to the user.

The mobile apps describe these feature areas: Voice (Vani), 9 AI consultant cards, VRask-VRStellar, VR Daycast, VRASTRO, birth-time rectification, Vastu, free Muhurat Finder, Tatva, 360-degree dashboard, Prashna, numerology, charts, saved charts, reports, credits, widgets and Face ID lock.

Rules published in the App Store changelog that we can implement independently:
- Muhurat: 16 event types, scan 90 days and widen to a full year when empty
- Exclude windows inside Rahu Kaal, Gulika Kaal and Yamaganda; Abhijit inside Yamaganda is contested, not a clean yes
- Planetary hour anchored to true local sunrise
- Show end time and what follows for tithi, karana and yoga, not only nakshatra
- Pancha Pakshi: five-bird cycle with a live day band
- Chart: North and South Indian D1 and D9, dashas, transits, Sookshma (4th level), Parashara view
- 360-degree analysis: 30+ modules, CSL promise/negation, dasha chains, Sade Sati, day-level micro-timing
- Prashna: chart cast for the exact moment, optional KP horary number 1 to 249, verdict history
- BTR: life-event anchors for birth-time rectification
- Numerology: Vedic, Lo Shu and Chaldean, plus two-person compatibility

## Current implementation status in `vedic-samay-web`

Status read from source on 2026-12-09.

| Area | Status | Notes |
|---|---|---|
| Chart calculation | partial | 7 planets only; no Rahu/Ketu nodes, no D9 |
| Panchang | partial | sunrise, sunset, tithi, nakshatra, yoga, karana, Rahu Kaal. No Gulika, Yamaganda, hora, end times |
| Dasha | done | Mahadasha, Antardasha, Sookshma |
| KP | partial | divisions present; CSL promise/negation missing |
| Numerology | partial | Vedic and Lo Shu; no Chaldean, no compatibility |
| Rectification | partial | candidates generated, but `score` is `null`; no ranking |
| Prashna | partial | API route and cast exist; verdict history missing |
| Muhurat | missing | no engine or route |
| Reports | partial | API route; PDF output not verified |
| Vani voice | missing | no speech-to-text or text-to-speech |
| 360-degree modules | missing | 30+ modules not defined |
| Accounts, credits | partial | Supabase wiring, no live keys configured |

Known doc drift: `src/lib/astrology/README.md` names `vedic-samay-domain.ts` and `vedic-samay-numerology.ts`, but the files are `domain.ts` and `numerology.ts`. Update when the engine work starts.

## Phase plan

1. **Content mirror.** Crawl the public sitemap into Markdown and JSON with images, keeping source URL and date. Use Node `fetch` plus `cheerio` (already available in `D:\aios\web-check`); Scrapling is unavailable until Python is installed. Build a local full-text index for the knowledge base.
2. **Muhurat Finder.** Implement the published rules first: 16 event types, 90-day to 1-year widening, Rahu Kaal, Gulika Kaal, Yamaganda exclusion, Abhijit contested, local-sunrise hora, Pancha Pakshi, tithi/karana/yoga end times. Add `src/lib/astrology/muhurat.ts` and `src/app/api/muhurat/route.ts`.
3. **Engine gaps.** Add Rahu/Ketu nodes and D9 to the chart engine, Chaldean numerology and compatibility, rectification scoring, CSL promise/negation, and a Prashna verdict record.
4. **360-degree view.** Define our own 30+ modules from classical rules and the public library, with each module showing the rule and its input so results are traceable.
5. **Readings and voice.** Own prompt templates and retrieval over our local knowledge base, using a user-provided LLM key (free-tier provider preferred). Web Speech API for voice input and output; Bengali speech to Banglish transcript as a separate step.
6. **UI.** Study public screenshots and store listings, rebuild with the cloner template. Obscura can compare renders. Native widgets, Face ID lock and in-app purchases stay out of scope for the personal web app.

## Boundaries

- Own prompts, own knowledge base, own module rules. These will not match the original exactly.
- No extraction of private prompts, server weights or database contents from the hosted service.
- No sign-in bypass, no shared or stolen keys, no third-party APK mirrors.
- An iOS IPA from the user's own device can help study screens and embedded constants. App Store binaries are encrypted, so we will not attack DRM, and server-side logic will not be inside the binary anyway.
- Keep everything local unless the user explicitly asks to deploy.

## Verification

- Each engine gets golden test vectors with known dates and places before any interpretation is shown.
- API routes are checked with `curl` or `fetch` and real inputs.
- `npm run check` runs before any phase is called done.
- Visual comparison uses matched desktop and mobile screenshots.

## Phase 1 results (2026-12-09)

- `docs/CLONE_SPEC.md` drafted from the site, sitemap and both store listings.
- `scripts/crawl-public.mjs` crawled all 800 public URLs into `data/public-library/` (5.0 MB, `index.json` included). Python is absent, so the crawl uses Node `fetch` plus regex extraction instead of Scrapling.
- `src/lib/astrology/muhurat.ts` implements our rule set v1: 16 event types, 90-day to 365-day widening, Rahu Kaal, Gulika Kaal, Yamaganda, contested Abhijit, sunrise-anchored hora, tithi/karana/yoga end times, and Pancha Pakshi windows from the published rules in the local library.
- `src/app/api/muhurat/route.ts` exposes day and scan modes.
- `scripts/verify-muhurat.mjs` checks the engine against the published worked example for Friday 17 August 2007, Mumbai, Crow native. All ten personal Pancha Pakshi strengths match exactly.
- Pre-existing TypeScript errors in `prashna/page.tsx` and `rectification/page.tsx` were fixed with a typed state so the build can pass.

Verified: `npm run typecheck` clean, `npm run lint` 0 errors (4 pre-existing warnings), `npm run build` succeeded after clearing `.next` and using a consistent drive-letter casing, and the live API returned the golden-vector strengths plus a 45-day marriage scan with 11 candidates.

Still open: UI cloning, AI prompts and knowledge base wiring, voice, D9/Rahu-Ketu chart gaps, Chaldean numerology, rectification scoring, CSL modules, and the remaining report types. No private internals were extracted or used.

## Status

Phase 1 drafted and verified. This is a working foundation, not a cloned website.
