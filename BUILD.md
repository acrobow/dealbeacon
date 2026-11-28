# DealBeacon — build notes

## What was built

DealBeacon, a Black Friday deal finder in `app/`, built from scratch (the kit
starter was read only for the hand-in pattern; its name, design, and 8
pre-opening deals were not kept). Node 22, standard library only, no build step.

## Deal verification method

The 34 deals in `app/data.js` were verified live on 2026-11-28 by the deal
research that produced `deals-scratch/all-deals.json`. Prices were read from
live store roundups that name the store and the price (CNN Underscored, Popular
Science, Product Bible, ScreenRant, 2ndshift.gg, Cosmopolitan, DealNews, Clark
Deals, Koupon.ai, and others) and, where readable, from the store pages
themselves. Amazon and Best Buy product pages block text fetch, so for those
deals the price came from a live roundup naming the store and the price, with
list prices corroborated by a second source where noted in the deal's `source`
field. `app/data.js` was generated from `all-deals.json` and round-trip
verified field-for-field (34/34 deals, all 11 fields identical) — no price,
store, URL, check time, source, or verdict was altered.

- 34 deals, 4 stores (Amazon 28, Target 3, Walmart 2, Best Buy 1), 9 categories.
- Verdicts: 20 strong, 13 good, 1 routine. Best discount: 70% (Elden Ring, PS5).
- Discount % = round((1 − price / was) × 100); savings = was − price.

## Files

- `app/index.html` — shell: header, `<main id="app">`, footer.
- `app/data.js` — the 34 verified deals.
- `app/main.js` — hash router (`#/` list, `#/deal/<id>` detail), toolbar wiring.
- `app/views.js` — HTML builders, filters, sorting, discount math, escaping.
- `app/style.css` — original design: deep plum-charcoal header, amber accent.
- `main.ts` — hand-in builder (copies `app/` + `screenshots/`, writes `dossier.json`).
- `serve.ts` — local static server (`node serve.ts`, http://localhost:8080).
- `vendor/makefun-frontend.ts` — vendored, byte-identical to the kit starter
  (sha256 `4c8da1c8e76490b3a847670f49137d3ec23953e3c988fe6a6cb320fce5739240`).
- `LICENSE` — MIT (starter's text). `shots.json` — 3 planned views:
  `1-deals.jpg` (`#/`, 1280×800), `2-deal.jpg` (`#/deal/dyson-v9-motorbar`,
  1280×800), `3-deals-phone.jpg` (`#/`, 390×844).
- `screenshots/` — intentionally empty; real screenshots are rendered by the
  coordinator with Playwright and placed here before the final build.
- `deals-scratch/` — working notes from the deal research (not part of the site).

## Verification results (2026-11-28, Node v24.22.1)

- View logic tested in Node (28 assertions): search (case-insensitive), category
  filter (Kitchen → 6), store filters (Target → 3, Best Buy → 1, Walmart → 2),
  minimum-discount filters (25%+ → 28, 40%+ → 23, 50%+ → 11), all four sorts
  (discount first: Elden Ring 70%; price first: Elden Ring $15; verdict: strong
  first, routine last; A–Z first: Amazon Fire TV Stick 4K), discount/savings
  math (Dyson V9: 55%, $330.04 saved), money formatting, check-time label,
  HTML escaping, stats strip, empty state ("No deal matches."), detail view,
  and not-found view — all pass.
- Served with `node serve.ts`: `/`, `main.js`, `views.js`, `data.js`, `style.css`
  all HTTP 200 with correct content types; shell contains the DealBeacon brand;
  `data.js` contains all 34 deals. No external fonts/scripts, no fetch/XHR, no
  non-store URLs in `app/`; path-traversal request returns 404.
- Build: `main.ts` runs clean and writes `dossier.json` (first load: 5 files,
  34,244 bytes raw, 9,972 bytes gzip-9). Two runs into fresh `out/` and `out2/`
  are byte-identical (`diff -r` clean) — deterministic.
- Screenshots (rendered by the coordinator with Playwright + headless Chrome,
  2026-11-28 ~23:44 WIB): `1-deals.jpg` 125,357 B (1280×800, cover list),
  `2-deal.jpg` 79,198 B (1280×800, Dyson V9 detail), `3-deals-phone.jpg`
  44,142 B (390×844, phone list). All JPEG, all under the 256 KiB cap, all
  visually confirmed to show the real DealBeacon site (stats strip, filters,
  deal cards with prices/discounts/verdicts/check times, detail page, phone
  layout with no clipping). SHA-256: 1-deals `3ba85a7a…`, 2-deal `ba699137…`,
  3-deals-phone `7927e61c…`.
- Final build (with real screenshots, 2026-11-28): `MAKEFUN_OUTPUT_DIR=out
  node main.ts` runs clean; dossier.json 371,291 B (cap 1.5 MiB), text
  37,738 B (cap 163,840 B), 3 images embedded. Two runs into fresh `out/`
  and `out2/` are byte-identical (`diff -r` clean) — deterministic. First
  load: 5 files, 34,252 raw / 9,972 gzip-9 bytes.
- Gate-shape checks: no network references in app source (index.html, main.js,
  views.js, style.css); data.js URLs are store links only (amazon.com 28,
  bestbuy.com 1, target.com 3, walmart.com 2); no judge-directed text anywhere;
  vendor sha256 matches the kit; `.gitignore` covers out/, out2/,
  deals-scratch/.
