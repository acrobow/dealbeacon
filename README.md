# DealBeacon

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/acrobow/dealbeacon/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/acrobow/dealbeacon/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A Black Friday deal finder, built for the Make.fun competition
[`black-friday-deal-finder-01`](https://make.fun/bounty/black-friday-deal-finder-01). It lists 34 Black Friday deals from Amazon, Best Buy,
Target, and Walmart across 9 categories (Audio, Tech, Home, Kitchen, Smart home,
Toys, Gaming, Beauty, Fashion). Every price was checked live on 2026-11-28, and each
deal shows its sale price, usual price, discount, savings, a verdict (Strong deal /
Good deal / Routine sale) with the evidence behind it, the exact check time, and the
source the price was read from. Each deal links out to its store.

The best discount in the set is 70% off (Elden Ring, PS5, $15 down from $49.99);
20 of the 34 deals are rated Strong.

## What it does

- Deal grid with live search (product, store, category), category filter, store
  filter, minimum-discount filter (25%+, 40%+, 50%+), and sorting by biggest
  discount, lowest price, best verdict, or A–Z.
- A detail page for every deal (`#/deal/<id>`) with the full price breakdown,
  verdict evidence, check time, source, and store link.
- A stats strip: total deals, stores, best discount, number of strong deals.
- A phone layout under 620 px: single-column cards, stacked filters, no clipping.
- No network loads: no external fonts, images, or scripts; everything the page
  loads lives under `app/`. Store links are plain `<a href>` links.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 (use `--port <n>` for another port).

## Build the hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `app/` and `screenshots/` into `out/` and writes `out/dossier.json`.
Node 22 or newer, standard library only — no dependencies to install.

## Files

- `app/index.html` — shell: header, `<main id="app">`, footer.
- `app/data.js` — the 34 verified deals (id, title, store, category, price, was,
  url, checked, source, verdict, verdict_note).
- `app/main.js` — hash router (`#/` list, `#/deal/<id>` detail) and toolbar wiring.
- `app/views.js` — HTML builders, filters, sorting, discount math.
- `app/style.css` — the design.
- `main.ts` — hand-in builder. `serve.ts` — local static server.
- `vendor/makefun-frontend.ts` — vendored make.fun dossier library (unmodified).
- `shots.json` — the planned screenshot views. `screenshots/` — rendered screenshots.
- `BUILD.md` — how the entry was built and verified.

## License

MIT — see `LICENSE`.
