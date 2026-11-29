<p align="center">
  <img src="assets/logo.png" alt="" width="72" height="72">
</p>

<h1 align="center">Carousel card</h1>

<p align="center">Text, number and chart cards. Export as images, a PDF, or an animation.</p>

<p align="center">
  <a href="https://electrifysimon.github.io/carousel-card/"><img alt="live" src="https://img.shields.io/badge/live-open-FFB020?style=flat-square&labelColor=0E1116"></a>
  <img alt="licence" src="https://img.shields.io/badge/licence-MIT-9AA3AD?style=flat-square&labelColor=0E1116">
  <img alt="stack" src="https://img.shields.io/badge/React%2019%20%2B%20Vite-9AA3AD?style=flat-square&labelColor=0E1116">
  <img alt="last commit" src="https://img.shields.io/github/last-commit/ElectrifySimon/carousel-card?style=flat-square&color=9AA3AD&labelColor=0E1116">
</p>

## What it does

Three card types in one editor, all drawn at exact pixel size.

- **Text cards.** Kicker, headline, subline, date and footer. Wrapping a phrase in brackets puts it in the accent colour.
- **Number cards.** One main figure that counts up, the change against the first point, and a sparkline.
- **Chart cards.** Line, area or bar, callouts pinned to chosen points, and a source line. The chart draws as the animation plays and each callout appears as the draw reaches it.

One card is 4:5 (1080 by 1350) or 1:1 (1080 by 1080). Background, accent, font, entrance and QR code are set in the rail.

## Export

| Output | What you get |
|---|---|
| One slide | PNG at full card size |
| Whole set | One PNG per slide |
| PDF carousel | One page per slide, for a LinkedIn document post |
| Animation | GIF, animated WebP or MP4, rendered from the same timeline as the preview |

## Run it

```bash
npm install
npm run dev      # local editor
npm run build    # dist/, which is what Pages serves
```

Push to `main`. The Pages workflow builds, applies the password gate when a `CARD_PASSWORD` secret exists, and deploys.

## How it works

React 19 and Vite, no backend. Cards are captured with SnapDOM, charts are drawn with ECharts, and the animation frames come from the same timeline the preview uses, so the file matches what you saw. Settings stay in the browser's local storage. Nothing is uploaded.

`docs/RUNBOOK.md` holds the architecture, the timing contract, the layout constants and the traps. `tools/` holds the headless checks.

## Limits

- One page, one author, no accounts.
- The published site is passphrase gated.
- Charts take a typed series, not a file upload.

## Licence

MIT. See `LICENSE`.


