# Project memory

## Product intent & audience

- ReFi-branded marketing/landing website (refi.trading) built with Vite + React (JSX, Tailwind, lucide-react icons; no extra UI packages unless requested).
- Audience: visitors interested in ReFi's offering; site includes SEO-visible pages (sitemap/search-engine listings maintained alongside content).
- Site includes a portfolio analyzer feature (has its own compiled script in the build output).

## Brand personality & voice

- Professional, production-quality, non-cookie-cutter presentation (per global design instructions, not restated here).
- Recognition/credibility claims should be conveyed subtly and tastefully, not prominently broadcast.

## Visual design & UX direction

- Headline badge pattern is used for recognitions (e.g. "Named among Canada's Top 100 AI Startups · 2026") subtly above the main headline — preferred over event banners.
- Recognition badges may be hyperlinked; links open in a new tab with a light underline to signal clickability while preserving subtle styling.
- Trusted Partners section uses matching partner cards with logos: recreated wordmark logos (styled to fit light card backgrounds) are preferred over raw promotional images/screenshots.
- Team profiles include photo, role, and personal links; removals must cover all these surfaces plus SEO listings.

## Decisions, constraints & rationale

- Daniel Oosthuyzen scrubbed site-wide (profile, photo, role, links, search listing, nav); founding team section removed from landing page; final state verified.
- Canada's Top 100 AI Startups (2026) recognition presented as a subtle headline badge linked to the ALL IN event's 2026 Top 100 blog article (external, new tab); expired "Meet ReFi at ALL IN 2026" banner removed.
- MongoDB removed from Trusted Partners; NEXT AI entry replaced with a clean wordmark (dark "NEXT", blue "AI").
- Service worker (`public/sw.js`, served at `/sw.js`) was the cause of blank pages for returning visitors: the old worker cached `/` HTML in `refi-trading-v2` and served it first forever, breaking after deploys when hashed `/assets` filenames changed. Fixed by replacing with `refi-trading-v3`: network-first for navigations (cache only as offline fallback for `/`), cache-first for hashed `/assets/`, old caches deleted on activate, stale-cache tabs reloaded once. `/api/` and non-GET requests bypass the cache. Existing registration in index.html and the `/sw.js` path kept so installed workers find the update. Not yet published — user will publish manually.

## Open questions & assumptions

- Unverified whether external/backlinks or cached search results still surface Daniel; may need monitoring.
- Whether future dated banners should auto-expire rather than requiring manual removal.
- Partner logo sourcing assumes official assets are available; confirm usage rights if new partners are added.
- Confirm whether MongoDB should return later with a proper logo or stay removed.
- After publishing the v3 service worker, verify returning visitors no longer see blank pages and no issues arise from the one-time tab reload.