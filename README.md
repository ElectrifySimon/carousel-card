<p align="center">
  <img src="assets/logo.png" alt="" width="72" height="72">
</p>

<h1 align="center">Carousel card</h1>

<p align="center">Cards for a social post, drawn at exact pixel size and exported as PNG, PDF or GIF.</p>

<p align="center">
  <a href="https://electrifysimon.github.io/carousel-card/"><img alt="live" src="https://img.shields.io/badge/live-open-FFB020?style=flat-square&labelColor=3A434E"></a>
  <img alt="licence" src="https://img.shields.io/badge/licence-MIT-2A323C?style=flat-square&labelColor=3A434E">
  <img alt="stack" src="https://img.shields.io/badge/React%2019%20%2B%20Vite-2A323C?style=flat-square&labelColor=3A434E">
  <img alt="last commit" src="https://img.shields.io/github/last-commit/ElectrifySimon/carousel-card?style=flat-square&color=2A323C&labelColor=3A434E">
</p>

Carousel card is a browser editor for the cards that sit beside a written post. It draws three card types on one canvas of fixed pixel dimensions, so a set stays aligned when the cards are exported and posted in sequence. A text card takes a kicker, headline, subline, date and footer, with any phrase in brackets drawn in the accent colour. A number card pairs one figure that counts up with the change against the first point of its series and a sparkline. Chart cards plot a line, area or bar series with callouts pinned to chosen points and a source line underneath, and any of the three can carry a QR code.

## Summary

| Field | Value |
|---|---|
| What it is | Browser editor for social-post cards, one card per screen, fixed pixel canvas |
| Card types | Text, number and chart, each with an optional QR code |
| Output | PNG, a multi-page PDF, or an animated GIF |
| Live page | https://electrifysimon.github.io/carousel-card/ |
| Stack | React 19, Vite, TypeScript, ECharts, jsPDF, gifenc |
| Build | `npm install`, then `npm run build` for a static bundle |
| Server | None; rendering, capture and encoding all run in the browser |

## Interface

Cards are edited one at a time, with a control rail on one side and the card at its true pixel size on the other. Each type exposes only the controls it needs, with type for text, series and change for numbers, and chart type and callouts for charts. Export writes the current card as a PNG, the set as a PDF or the set as a GIF, and seven typefaces are bundled, with the palette in the theme file.

## Data sources

No data sources ship with the repository, so every figure, label and series is typed or pasted into the editor, and a chart card holds only the series given to it.

## Local build

```bash
npm install
npm run dev      # local editor
npm run build    # static bundle
```

## Constraints

Card geometry is fixed by design, so a card is not a free canvas, and chart cards plot only the series pasted into them. Capture and encoding run in the browser through snapdom and gifenc, which keeps the tool serverless, ties output quality to the browser doing the rendering, and limits type to the seven bundled faces.

## Licence

The code in this repository is MIT licensed; see LICENSE.
