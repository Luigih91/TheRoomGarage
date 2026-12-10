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

## Implemented (2026-10-08)
- Article pages `/articolo/:slug`: full bilingual body (3 paragraphs per language per article, backfilled into MongoDB), drop-cap typography, author/date/read-time meta, related stories, 404 state, per-route title/description/canonical/OG (single canonical tag, mutated in place — react-helmet-async was installed then dropped to avoid duplicate head tags)
- Category archives `/categoria/:slug` (f1, motogp, motorsport, automotive, video) with bento grid; masthead/footer/cards all link to real routes; routes added to sitemap.xml
- Race calendar strip under hero: `/api/calendar/f1` endpoint, next-GP countdown ticking every second (currently → US GP Austin), upcoming-race list (past races filtered out)
- Reading progress on article pages: slim red progress bar + "Giro" lap-time read meter (elapsed/total mm:ss + %) driven by native scroll listener
- Fixed: Lenis scroll reset on SPA navigation (window.__lenis.scrollTo immediate), calendar rollover past season dates

## Backlog
- P0: Real owned 1200x630 OG share image (currently uses the Unsplash hero image)
- P1: Deploy + attach theroomgarage.it domain, enable bot-prerender toggle, live-domain SEO re-verification (incl. per-route canonical on live), Google Search Console submission
- P1: Search functionality (masthead button is decorative)
- P1: Real video player integration (lightbox currently shows preview placeholder)
- P1: Dynamic sitemap including article URLs (endpoint or build-time generation)
- P2: RSS feed endpoint, legal/privacy pages, editorial contacts page
- P2: CMS/admin for editorial team to publish articles without code changes
- P2 (future platform layer, DO NOT build before review): auth, profiles, private club area, Fanta F1 fantasy game, credits/rankings

## Implemented (2026-10-08, batch 3)
- "La Redazione" newsroom index page `/redazione`: all six authors with monogram avatar, role, bio and live article count, each card linking to the author profile; linked from the footer and added to sitemap.xml; `/api/authors` list endpoint
- Reading Time Sync: article read time is now computed server-side from the actual body word count (200 wpm) on every article endpoint; video entries derive read time from their duration. Cards, article meta and the "Giro" lap meter all consume the computed value. NOTE: sample bodies are ~130 words, so articles honestly read "1 min" — values will scale automatically when full-length pieces are published

## Implemented (2026-10-08, batch 4 — CONTENT INTEGRITY CORRECTION)
- Removed all six fictional author personas (names, roles, bios, credentials) from seed data, fallback data, article bylines, cards, pages, sitemap and APIs; MongoDB migrated: every article now bylined "La Redazione" with role "The Room Garage" (migration guarded by RETIRED_DEMO_BYLINES list, idempotent)
- /redazione redesigned as institutional page: TRG = independent CLDIVULGO editorial vertical; note that individual authors/roles/bios/pages will be introduced progressively; single institutional "La Redazione" profile card links to /autore/la-redazione archive (12 articles)
- Author architecture preserved for future real contributors: AUTHORS model supports name/photo/role/bio/slug, /api/authors endpoints and /autore/:slug pages remain functional (currently serving only the institutional profile)
- Also neutralized other fabricated claims: removed invented Bagnaia quote and Verstappen lap-time from ticker (now editorial/self-referential items), pit-wall quote relabeled "Nota editoriale", newsletter "18.400 iscritti" claim replaced with "Iscrizione gratuita", F1 calendar labeled "date indicative · calendario dimostrativo"
- Verified: grep of codebase + rendered pages shows zero fictional names/claims; API returns only "La Redazione" bylines; retired author slugs return 404; institutional archive serves all 12 articles

## Implemented (2026-10-08, batch 5 — ECOSYSTEM ARCHITECTURE CONSOLIDATION)
- Definitive hierarchy encoded: CLDIVULGO (publisher) → SPORT (macro-area) → The Room Garage (autonomous brand) → TheRoomGarage.it (its site). `ECOSYSTEM` model in `src/config/site.js`; backend root reports brand/domain/macro_area/publisher; no hard-coded coupling to the future CLDIVULGO domain
- Branding: logo subline changed from "Magazine · CLDIVULGO" to "Motorsport Magazine" (CLDIVULGO out of the wordmark; publisher stays discreet: tiny topbar credit + footer credit "brand editoriale dell'area SPORT, pubblicato da CLDIVULGO")
- New institutional pages: /chi-siamo (About — brand autonomy, ecosystem relationship, links to Redazione and Podcast) and /podcast (The Room Garage Podcast as a FORMAT of the brand: /api/podcast/episodes endpoint + empty state "Prima stagione in preparazione"; NO invented hosts/episodes/guests)
- Breadcrumbs on article and category pages (Home › Section › Title); nav + footer now include Podcast; footer includes Chi siamo; La Redazione and institutional bios updated to the SPORT-area wording
- Metadata: JSON-LD updated (NewsMediaOrganization with parentOrganization CLDIVULGO + department CLDIVULGO SPORT); llms.txt describes the full hierarchy and routes; sitemap.xml includes /chi-siamo, /podcast, /autore/la-redazione
- Content integrity from batch 4 preserved (all bylines remain "La Redazione")
- Verified: API root + podcast endpoints curl-tested; screenshots of /chi-siamo, /podcast, article breadcrumb, footer and masthead confirmed

## Implemented (2026-10-08, batch 6)
- RSS feed live at /api/rss.xml (application/rss+xml, 20 latest articles, IT titles/excerpts, canonical article links, RFC-822 pubDate); auto-discovery <link rel="alternate"> in the static head; footer RSS link now points to the real feed. Feed URL is domain-relative, works on preview and on theroomgarage.it

## Implemented (2026-10-08, batch 7)
- Per-section RSS feeds: /api/rss/f1.xml, /api/rss/motorsport.xml (MotoGP + motorsport combined), /api/rss/automotive.xml — same RSS 2.0 builder, 404 for unknown sections; category pages advertise their section feed via per-page <link rel="alternate" type="application/rss+xml"> (MotoGP page points to the motorsport feed); footer discreetly links all three section feeds next to the main RSS

## Implemented (2026-10-08, batch 8)
- Podcast RSS feed at /api/podcast/feed.xml, Apple Podcasts/Spotify-compatible (iTunes namespace: author, Sports > Motor Sports category, explicit=false, episodic type; items carry enclosure audio/mpeg, itunes:duration/episode/season, guid). Serves from the podcast_episodes MongoDB collection — currently empty, no invented episodes. itunes:owner email and cover artwork are read from optional env vars PODCAST_OWNER_EMAIL / PODCAST_COVER_URL (must be set with REAL values before submitting to Apple/Spotify). Podcast page links the feed and declares it via head alternate tag.
- Verified: empty feed is valid XML with correct content-type; a temporary test episode rendered correctly (enclosure, duration, episode number) and was deleted immediately after the check.

## Implemented (2026-10-08, batch 9 — SPORTS DATA ACCURACY + EDITORIAL STRUCTURE)
- AUDIT: removed all invented F1 standings (drivers/constructors points were fabricated demo) — standings now show "Dati in aggiornamento" until a verified official source is integrated; removed invented F1 calendar dates; neutralized dated ticker items to editorial-only lines; old /api/standings/f1 and /api/calendar/f1 endpoints removed (404)
- New common sports data layer `backend/sports_data.py`: reusable championship model (championship, season, events with circuit/country/dates, classes, standings=None, results=None) covering 10 series: F1 (22 events), WEC (8, Hypercar/LMGT3), WRC (13, Rally1/WRC2/WRC3, season concluded), MotoGP (22), Moto2/Moto3 (shared MotoGP weekends), WorldSBK (12), F2 (14), F3 (9, concluded), Formula Regional (calendar pending). All dates from official published 2026 calendars (FIA/series organisers), verified via web sources
- Endpoints: /api/championships (summaries with computed last/next event vs current date), /api/championships/{slug} (full detail); countdown and last/next race are computed dynamically server-side
- New main menu: Formula 1 (red, priority) · WEC · Rally · Formule Minori · MotoGP · Motobike · Automotive · Garage Cinema · Podcast; masthead "Prossimo GP" pill now dynamic from real F1 calendar
- Homepage hierarchy: Hero F1 → F1 data strip (last race, next race, live countdown, remaining calendar) → F1 articles + standings placeholders → latest grid → other-series teasers (MotoGP/WEC/Rally/Formule Minori/Motobike with real next events) → Automotive → Garage Cinema → Newsletter
- Category pages now host championship panels (last/next event, classes, calendar, standings placeholders) above editorial archives; empty sections show "Contenuti editoriali in preparazione" instead of fake content
- Article categories remapped in DB: le-mans → wec, panigale → motogp; RSS motorsport feed covers motogp/wec/rally/formule-minori/motobike
- Verified: all championship endpoints curl-tested (correct last/next per series on 2026-10-08), code scan shows zero invented driver/team/points data, category pages render panels (WEC classes, WRC concluded, F2/F3/FREC, Moto2/3/WorldSBK), mobile menu navigates correctly, F1 countdown dynamic (Singapore, ~12h)

## Next tasks
1. Deploy to production domain + SEO toggle + live verification (crons.yml syncs automatically at deploy; platform crons pause while the preview pod sleeps)
2. ACTIVATION (blocked, awaits user): register at ocblacktop.com, set BLACKTOP_API_KEY in backend/.env, confirm publication-rights clearance → live MotoGP/Moto2/Moto3/WEC/WRC data activates with no further code changes
3. Real video player for Garage Cinema

## Implemented (2026-12-10, batch 17 — 2026 SEASON REVIEW PAGE)
- New page /stagione-2026 ("Riepilogo stagione 2026") built entirely from cached Jolpica-F1 data (no new upstream dependency): stats band (drivers' champion Antonelli 442pt, constructors' champion Mercedes 736pt, 23 races held, 6 different winners), full "Vincitori di ogni Gran Premio" table — all 23 rounds with podium (1°/2°/3° + team) and fastest lap, each round linking to its /gran-premio/:round page — wins & podiums per driver (Antonelli 10 vittorie/18 podi, Verstappen 5/14, Russell 3/9, Norris 3/7, Hamilton 1/7), wins per team (Mercedes 13, Red Bull 5, McLaren 3, Ferrari 2), final full drivers' and constructors' standings with Jolpica attribution
- Backend: GET /api/f1/season/{year} computes the review from f1_cache (404 other years, 503 if no cache)
- Entry points: banner link on the F1 category panel (visible when season concluded) + link under the homepage F1 section heading
- Verified: API stats/rows/FL per round, 23 winner rows, GP row link navigation, both entry links, responsive 375/768/1366, no console errors

## Implemented (2026-12-10, batch 16 — DISTINCT COVERS + 2027 COUNTDOWN)
- Cover images: championship article image_url was pointing to a missing local file (/api/files/covers/... 404, likely from another session) — replaced with a design_agent-curated championship trophy image; test article was duplicating the "guerra-di-telemetrie" image — replaced with a curated pit-garage testing image; DB audit confirms zero duplicate image_url across all articles; both URLs return 200; seed_data.py aligned
- Countdown to the new season: sports_data F1 now carries next_season (officially verified: 2027 opens in Bahrain, 12–14 March 2027, source formula1.com/en/racing/2027); RaceCalendar strip shows "Si riparte · Stagione 2027 — GP del Bahrain" with live countdown (91 days at verification) and ChampionshipPanel's next-event card shows the 2027 opener when the current season is concluded; last event remains Abu Dhabi 4–6 Dec
- Data re-refreshed on request (standings final 2026, correct as of today); reminder recorded: preview pod sleeps pause crons; the user's live site (if deployed) has separate code+database and only changes on Deploy
- Verified in browser: countdown desktop+mobile, F1 panel next-season card, zero broken images, distinct covers on homepage and article pages

## Implemented (2026-12-10, batch 15 — SEASON-END DATA REFRESH + LEGAL PAGES + CHAMPIONSHIP ARTICLES)

- Root cause of "stale standings": preview pod sleeps on inactivity, platform cron ran only once (20 Oct); today is 2026-12-10 and the 2026 F1 season ended 6 Dec. Manual refresh executed: final standings live (Antonelli champion 442 pts, Verstappen 341, Russell 294; Mercedes constructors' 736), season_concluded, last event Abu Dhabi, all 23 race results + Abu Dhabi GP sessions cached; first attempt hit shared-egress 429s on rounds 16–23 (no data overwritten), second attempt 26 ok / 0 failed; cron cadence changed 6h → 3h as requested; stale-flag computation fixed to ignore weekend/round-id cache docs (badge now reflects only standings-relevant freshness)
- New featured homepage article "Kimi Antonelli è campione del mondo: la stagione perfetta della Mercedes" (IT+EN, facts web-verified: youngest champion ever at 20y68d, 10 wins, 442 pts, title in Mexico; Mercedes 736 pts clinched in Brazil, 9th title, first since 2021; Wolff ties Frank Williams; sources cited in body) + article "Test di Abu Dhabi" with verified post-season test data (Hadjar 1:24.870, top-5 times, Pirelli 2027 C3–C6 programme, 14,000+ km, Ferrari PU issues, Beganovic 152 laps, Bahrain pre-season 24–27 Feb 2027, sources cited); both inserted into MongoDB and added to seed_data.py/article_bodies.py; ticker updated to lead with the two stories; old featured flag cleared
- Testing data: Jolpica-F1 does not carry test sessions (verified: no 2027 rounds, no test endpoints) — test coverage delivered as sourced editorial article instead of a data block
- Legal pages completed (was mid-build at interruption): /note-legali (6 sections incl. Legge 62/2001 verbatim, project nature, third-party trademarks, Jolpica CC BY-NC-SA 4.0 data sources with links, privacy cross-link, transparency disclaimer) and /privacy (GDPR: controller info@theroomgarage.it, newsletter as only personal-data processing with art. 6.1.a basis, rights artt. 15–22, Garante link, truthful cookie note — site uses no cookies/localStorage at all, language pref in memory only, no banner required per Garante 2021); footer links real (fake #top Privacy/Contatti removed), sitemap updated with both routes
- Verified in browser: hero + ticker + final standings + no stale badge, article pages, legal pages via footer, 375/768/1366; API checks for standings/sessions/featured; no console errors

## Implemented (2026-10-16, batch 14 — PER-SESSION RACE RESULTS PAGES)
- New per-Grand-Prix pages at /gran-premio/:round (F1): header with round, GP name (IT/EN), circuit, dates; session tabs shown only for sessions that actually exist for that weekend — Prove Libere 1/2/3, Sprint Shootout, Sprint, Qualifiche, Gara — each with a full classified table (position, driver, team, time/gap, points where awarded) and per-block Jolpica-F1 attribution + update timestamp + stale badge support; future GPs show "Dati in aggiornamento" with official source link; unknown rounds 404
- Backend: GET /api/f1/races/{round} with lazy MongoDB caching (f1_cache keys weekend:/rounds:) against the Jolpica alpha API (results-per-session endpoints, probed and verified live: codes FP1-3/SQ/SR/Q/R, available-results discovery per round, internal round-id map with cancelled-round handling); cache policy 6h while race not cached, 7 days once final; failures serve the last valid copy flagged stale; int-key Mongo bug fixed (round map stored with string keys); 0.35s throttle respected
- F1 category calendar rows are now links to their GP page (only for F1 rounds; other series unchanged)
- Verified: API for round 17 (sprint weekend: FP1/SQ/SR/Q/R, Verstappen pole+sprint+race, correct points), round 1 (FP1/FP2/FP3/Q/R), round 18 (future → empty state), round 99 (404); browser: calendar link navigation, tab switching, tables, attribution links, empty state for Austin, responsive 375/768/1366, no console errors

## Implemented (2026-10-16, batch 13 — PROJECT TRANSPARENCY: CHI SIAMO + FOOTER NATURE NOTE)
- /chi-siamo rewritten with the six user-supplied sections (A: nascita, B: visione, C: progetto amatoriale e indipendente, D: rapporto con CLDIVULGO, E: fonti e accuratezza, F: assenza di affiliazione ufficiale) — Italian texts verbatim, faithful EN translations, existing design system (red-left-border sections, display/mono type, Reveal), correct h1→h2 hierarchy, CTA cards to /redazione and /podcast preserved; superseded "media digitale indipendente" claims removed (i18n keys aboutP1-3 replaced by aboutMetaDesc)
- «Chi siamo» added to the main navigation: desktop nav (xl breakpoint) and mobile drawer, plus existing footer legal link; label via aboutTitle (IT "Chi siamo" / EN "About")
- Footer: legal note (Legge 62/2001, unchanged) now followed by the exact project-nature note (progetto personale, amatoriale, divulgativo, senza finalità commerciali), data-testid footer-project-note
- Fixed a pre-existing visual bug found during verification: the mobile menu overlay was a child of the header whose backdrop-blur creates a containing block, so the fixed overlay was only header-height and menu items rendered over page content without background — overlay moved outside the header; mobile menu now covers the full viewport opaque
- Verified: desktop menu click → /chi-siamo with all six sections; mobile menu full-opaque with 10 voices incl. Chi siamo, navigation works; footer texts exact-match (both notes); EN rendering; 375/768/1366 layouts; no console errors; no changes to sports data, integrations, branding or other pages; no deploy
- NOT done (per scope instruction "esclusivamente le modifiche descritte"): per-session results feature deferred pending explicit confirmation; OCB activation still awaits user account/key/rights

## Implemented (2026-10-16, batch 12 — F1 STARTING GRID + OCB PREPARATION)
- F1 starting grid: refresh_f1 also fetches next-round qualifying results (empty responses skipped, never overwrite); when qualifying exists, the F1 category page shows a "Griglia di partenza — GP" card (3-col list, pole in red) with Jolpica-F1 attribution + update time; appears automatically after qualifying, hidden before; verified with a temporary test injection (deleted immediately after) at 375/768/1366
- Fixed: Jolpica refresh hit the 4 req/s burst limit — added 0.35s throttle between upstream requests (refresh now 20 ok / 1 expected empty / 0 failed)
- Official standings links (user-approved): verified URLs (HTTP 200 checks) added next to every "Dati in aggiornamento" card — WEC and WRC → fia.com season standings pages, MotoGP/Moto2/Moto3 → motogp.com/en/world-standing, WorldSBK → worldsbk.com/en/standings, F2/F3 → official standings pages; i18n key officialStandings
- backend/ocb_data.py (new, PREPARATION ONLY, DISABLED): Blacktop Data provider module verified against public docs (api.ocblacktop.com, x-api-key header, /v1/moto-gp|moto2|moto3|wec|wrc events + standings, /v1/wec/standings Hypercar/LMGT3 tables, session results endpoint); env config BLACKTOP_API_KEY (empty = disabled, no upstream request ever made, logged as skipped); ocb_cache MongoDB collection with same never-overwrite-valid-data policy, stale meta and idempotent authenticated cron handler; build_ocb_champ maps the documented events shape and tolerantly normalizes standings (mapper to validate against a real response at activation); get_championship merges live OCB data for motogp/moto2/moto3/wec/wrc only when cache exists
- .emergent/crons.yml: second cron "ocb-data-refresh" (37 */6 * * *) → /api/cron/ocb-refresh; disabled mode costs zero requests; free-tier budget at activation ≈ 40 calls/day ≈ 1,200/month of 7,500
- Verified: OCB cron 401 without token / accepted with enabled:false / log confirms "integration disabled, no request"; WEC/MotoGP/WRC pages unchanged except the new official standings links; F1 live data and grid unaffected; no deploy
- PENDING before activation (user action): OCB account + API key; written clarification of publication rights for championship data (OCB explicitly states API access does not grant those rights); validation of the standings mapper against a real payload

## Implemented (2026-10-16, batch 11 — PHASE 2: LIVE F1 DATA VIA JOLPICA-F1)
- Provider evaluation (Fase A): Jolpica-F1 (api.jolpi.ca, Ergast-compatible) tested live — real 2026 season data (23-race calendar, driver/constructor standings at round 17, per-round results). Free, no API key, limits 4 req/s + 500 req/h. License CC BY-NC-SA 4.0 (non-commercial): user explicitly confirmed the project is non-commercial at this stage and approved integration with attribution + link in every data block
- backend/f1_data.py (new): async refresh_f1() fetches calendar, driver standings, constructor standings and results for all completed rounds; only valid non-empty payloads overwrite the MongoDB f1_cache collection (failures never destroy valid data); build_live_champ() maps cache to the existing championship model (standings tables, last-result podium, per-race winners attached to calendar events, Italian GP names preserved via static round map); cron_f1_refresh_handler with constant-time Bearer auth (WEBHOOK_CRON_SECRET in backend/.env) + run_id idempotency (cron_runs collection), work enqueued via asyncio.create_task
- .emergent/crons.yml (new): platform cron "f1-data-refresh" every 6 hours (7 */6 * * *, UTC) → POST /api/cron/f1-refresh; cadence is prod-safe (>15 min)
- server.py: /api/championships/f1 merges live data when cached (adds `live` meta: label, url, license, last-successful-update ISO, stale flag when older than 12h); static Phase-1 data remains the fallback when cache is empty ("Dati in aggiornamento"); startup seeds the cache in background when empty
- Frontend (no design changes): SourceLine renders linked attribution "Jolpica-F1 · CC BY-NC-SA 4.0" + update timestamp (with time) + amber "ultimo dato valido · aggiornamento in corso" badge when stale; calendar rows show race winners; RaceCalendar strip source becomes Jolpica-F1 when live
- Verified: cron endpoint 401 without token / accepted with token / duplicate run_id idempotent; startup refresh cached 20 docs with 0 failures; stale simulation (fetched_at -2 days) → stale:true with last valid data retained, auto-restored by refresh; /api/championships/f1 returns real standings (Antonelli 340, Mercedes 578), Singapore podium (Verstappen/Leclerc/Antonelli), 17 races with winners; browser check: homepage + /categoria/f1 attribution links (jolpi.ca), timestamps, winners, legal note intact, responsive 375/768/1366
- Limits to note: Jolpica is community-maintained, no SLA; data license must be re-checked before any future commercial use; other series remain on Phase-1 state (static verified calendars + "Dati in aggiornamento")

## Implemented (2026-10-16, batch 10 — PHASE 1: SPORTS DATA INTEGRITY + LEGAL NOTE)
- Reference date verified against system clock: 16 October 2026 (UTC)
- sports_data.py rewritten: ALL standings, points and race results removed (were compiled from web-search snippets, not verifiable per-figure) and replaced by the "Dati in aggiornamento" state; each championship now carries a verified official source link (formula1.com/en/racing/2026, fiawec.com programme, fia.com WRC season page, motogp.com calendar announcement, worldsbk.com/en/calendar, fiaformula2.com Calendar, fiaformula3.com/en/racing/2026)
- Calendar corrections cross-checked via web sources: F1 — added GP del Bahrain relocated to Sepang (2–4 Oct, 23-race season after Saudi cancellation); WEC — full weekend ranges (Imola 17–19 Apr, Spa 7–9 May, Fuji 25–27 Sep, Barcelona 16–18 Oct, Monza 6–8 Nov); WRC — Croatia HQ Rijeka, Acropolis HQ Loutraki; F2 — removed cancelled Sakhir/Jeddah rounds, added Miami (1–3 May) and Montréal (22–24 May), Baku 24–26 Sep; MotoGP, F3, WorldSBK already correct
- Frontend: SourceLink component (official-source link) in championship panels, race calendar strip and updating cards; F1Section shows "Dati in aggiornamento" card when no verified standings; fixed dead LastResultMini import; AutomotiveSection guard reordered (empty-list crash vector removed); WEC Hypercar/LMGT3 tabs remain clickable, each class shows the updating state
- Footer: added exact legal note (Legge n. 62 del 7.03.2001), unmodified text, data-testid="footer-legal-note"
- Verified: curl on all 8 championship endpoints (F1 last=Singapore 9–11 Oct / next=USA 23–25 Oct; WEC next=Barcellona 16–18 Oct; WRC and F3 concluded; WorldSBK next=Jerez 16–18 Oct); browser automation confirmed no stale driver/rider names, legal note exact string match, LMGT3 tab switch, source links, responsive 375/768/1366; console free of app errors
- NOT done (per scope): no API integrations, no scraping, no deploy, no design changes; standings will return only from a verified official data source (Phase 2)

## Implemented (2026-10-08, batch 2)
- Share buttons on article pages (X, WhatsApp, Facebook, copy-link with clipboard + execCommand fallback and success toast), placed in the meta bar and in the end-of-article byline; share URLs use the canonical theroomgarage.it domain
- Author profile pages `/autore/:slug`: `/api/authors` + `/api/authors/{slug}` endpoints (author + their articles), 6 bilingual author bios, initials avatar, role, bio, full story archive grid, 404 state, per-route SEO; bylines on article pages (meta bar + end block) link to author pages; author URLs added to sitemap.xml
- Verified: author endpoints curl-tested (articles by author, 404), byline click navigates to author page, copy link shows success toast
