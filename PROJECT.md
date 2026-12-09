# PROJECT — vedic-samay

## Purpose
A complete, self-hosted web application that reproduces the **entire product surface** of
VedaJyoti / Vedic Samay (`vedajyoti.org` + `myday.vedajyoti.org`) on our own engines,
our own knowledge base and our own rules.

Scope is *feature parity*, not content theft:
- Every public page type, every app screen, every option and setting exists and works.
- All calculations are ours (re-implementation of published classical rules).
- Interpretive text is generated from our own rule set and templates.
- No sign-in bypass, no borrowed API keys, no extraction of private prompts or weights.

## Decisions
| Decision | Why |
|---|---|
| Next.js 15 App Router + React 19 + Tailwind v4 | inherited from the cloner template that produced Phase 1 |
| File-backed JSON store (`data/store/`) | zero cost, runs offline, no DB to provision |
| Cookie session + scrypt password hashing | no OAuth keys needed; swap-in point for Google later |
| Local catalogue baked in `src/lib/catalog.ts` | the product surface is public data (`/api/showcase`) |
| 800-page library mirrored to Markdown in Phase 1 | powers search + RAG locally |
| Own report generator (chart → structured sections → prose) | replaces the paid AI reports without copying them |
| Voice via `D:\OpenBot-Voice` (optional adapter) | already built and running on this machine |

## Layout
```
src/app            public site + /app workspace routes
src/app/api        route handlers (tools, auth, store)
src/lib/astrology  calculation engines (chart, dasha, panchang, muhurat, KP, numerology, vastu)
src/lib/reports    report spec + generator
src/lib/store.ts   JSON persistence
data/public-library 800 mirrored entries + index.json
data/catalog.json  cards, reports, programs, apps, credit packs
data/store/        runtime state (users, ledgers, history, settings)
```

## Boundaries
- Personal / private use. Not published under the VedaJyoti name. No impersonation.
- Credits are a local ledger; no payment gateway is wired.
- No crawling of authenticated surfaces.
