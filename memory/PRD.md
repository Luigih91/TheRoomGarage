# PRD — TheRoomGarage.it (CLDIVULGO Editorial Vertical)

## Original problem statement
Build the first version of TheRoomGarage.it, a premium editorial digital media website on automotive, Formula 1 and motorsport. It is the first independent editorial vertical of the CLDIVULGO publishing group (CLDIVULGO stays discreet publicly). Phase 1 = public editorial experience only: premium homepage, strong editorial identity, featured stories, latest articles, editorial categories (F1, motorsport, automotive), multimedia space, responsive mobile-first, fast and SEO-friendly, excellent typography. NO auth, no user profiles, no fantasy game, no payments yet — but architecture must allow a future authenticated/platform layer without rebuild. Modular, migration-friendly, no domain hardcoding.

## User decisions (confirmed)
- Content language: bilingual structure, Italian primary, English-ready (IT|EN toggle in masthead)
- Visual identity: dark cinematic motorsport, artistic/editorial references
- Homepage sections: hero cover story, latest grid, F1 section, motorsport (MotoGP/WEC), automotive, video strip, newsletter
- Content: sample articles served from backend API (MongoDB-seeded), frontend fallback data for zero-flicker
- Fonts: Barlow Condensed (display), Cinzel (serif accents), IBM Plex Mono (telemetry), Plus Jakarta Sans (body)

## Architecture
- Backend: FastAPI (`/app/backend/server.py`) + `seed_data.py` content module. Endpoints: `/api/articles` (filters: category, kind, featured, limit), `/api/articles/{slug}`, `/api/categories`, `/api/standings/f1`, `/api/ticker`, `/api/newsletter/subscribe` (email + consent, upsert into `newsletter_subscribers`). Seeds `articles` collection on startup when empty.
- Frontend: React SPA, modular structure prepared for future app layer:
  - `src/config/site.js` — brand/domain/categories/nav (domain configurable via `REACT_APP_SITE_URL`, not hardcoded in code paths)
  - `src/i18n/LanguageContext.jsx` — IT/EN dictionary + `pick()` localized-field helper
  - `src/lib/api.js` — API client (uses `REACT_APP_BACKEND_URL`)
  - `src/data/fallback.js` — offline fallback editorial content
  - `src/components/*` — Logo (SVG mark + wordmark, also favicon.svg), Masthead, Ticker, Hero (parallax + masked headline), LatestGrid (filter pills), F1Section (standings widget + pit-wall quote), MotorsportSection (tabs), AutomotiveSection (spec bars), VideoStrip (lightbox), Newsletter, Footer
  - `src/pages/HomePage.jsx` — section composition
- Motion: framer-motion scroll reveals + hero word-mask reveal + parallax; lenis smooth scrolling; CSS marquee ticker; film-grain overlay
- SEO: static head (title/description/canonical/OG/Twitter/JSON-LD NewsMediaOrganization, lang=it), robots.txt (AI crawler groups, Disallow /api/), sitemap.xml (https://theroomgarage.it/), llms.txt, favicon.svg, real noscript content

## User personas
- Motorsport enthusiast reader (IT primary) seeking premium technical analysis
- F1 data/telemetry nerd (standings, telemetry ticker, onboard analysis)
- Future: registered club member / fantasy F1 player (phase 2+)

## Implemented (2026-07-08)
- Full homepage v1: masthead with IT/EN toggle + mobile drawer, telemetry ticker, kinetic hero, latest grid with category filters, F1 section with standings widget, motorsport tabs, automotive dossier with spec bars, Garage Cinema video strip with lightbox, Paddock Dispatch newsletter (working, stored in MongoDB), footer with CLDIVULGO credit + "Club/Fanta F1 2027" teaser
- Backend editorial API with 12 seeded bilingual articles
- Full SEO setup per farm-seo-setup skill
- Verified: all API endpoints curl-tested (200s, 404, 422 consent), newsletter flow e2e with toast, EN toggle, responsive 375/768/1366

## Backlog
- P0: Article detail pages (/articolo/:slug route, per-route meta via react-helmet-async), category archive pages
- P0: Real owned 1200x630 OG share image (currently uses the Unsplash hero image)
- P1: Deploy + attach theroomgarage.it domain, enable bot-prerender toggle, live-domain SEO re-verification, Google Search Console submission
- P1: Search functionality (masthead button is decorative)
- P1: Real video player integration (lightbox currently shows preview placeholder)
- P2: RSS feed endpoint, legal/privacy pages, editorial contacts page
- P2: CMS/admin for editorial team to publish articles without code changes
- P2 (future platform layer, DO NOT build before review): auth, profiles, private club area, Fanta F1 fantasy game, credits/rankings

## Next tasks
1. Article detail page + category archives
2. Deploy to production domain + SEO toggle + live verification
3. Editorial CMS or content workflow decision
