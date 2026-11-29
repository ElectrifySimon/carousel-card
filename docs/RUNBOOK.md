# Carousel card: operating runbook

Everything a fresh session needs to run, change and ship this tool. Written to be read without the chat history that built it.

## What it is

A single-page React app that builds Simon's social cards in three modes: big-text sentences, one big number, and one chart. Each mode exports PNG, a PNG set, a PDF carousel for LinkedIn, and a motion file (GIF, animated WebP, MP4).

- Live: <https://electrifysimon.github.io/carousel-card/> (password gated)
- Repo: <https://github.com/ElectrifySimon/carousel-card>
- Local: `/home/simon/projects/carousel-card`
- Branch: `main`. GitHub Pages, `build_type=workflow`.

The site is behind a staticrypt gate. The repo secret `CARD_PASSWORD` holds the password; without the secret the workflow deploys ungated. Current password is `card`.

## Run and ship

```bash
cd /home/simon/projects/carousel-card
npm install           # first time only
npm run dev           # local preview on vite
npm run build         # tsc --noEmit && vite build, must pass before any push
git add -A && git commit -m "..." && git push origin main
gh run list --limit 1 # expect success in ~40s
```

Pushing to `main` triggers `.github/workflows/deploy.yml`: node 22, `npm ci`, `npm run build`, optional staticrypt wrap of `dist/index.html`, then Pages upload and deploy.

Verify the live page, including the gate:

```bash
curl -s https://electrifysimon.github.io/carousel-card/ | grep -c staticrypt  # >0 means gated
```

To check inside the app, unlock with the password in a headless browser (see `tools/`). A gated page shows `input[type=password]`; after submitting, `.card.car` exists.

`vite.config.ts` sets `base: '/carousel-card/'`. The path must match the repo name or the Pages subpath serves blank.

## How it is built

| File | Job |
|---|---|
| `src/lib/types.ts` | `Mode = 'bigtext' \| 'number' \| 'chart'`, `Content`, `Slide`, `DIMS`, palettes, fonts, effects, `starter` default content |
| `src/lib/store.ts` | localStorage key `carousel-cards:v1`, merges saved content over `starter` so new fields survive |
| `src/lib/timeline.ts` | `DURATION` (ms) and `entrance()` presets: rise, fade, wipe, blur, none |
| `src/lib/typing.ts` | per-character typing schedule (see below) |
| `src/modes/Carousel.tsx` | big text: bracket parsing, typing, kicker, subline, counter, QR |
| `src/modes/StatCard.tsx` | number mode: hero value, delta, sparkline |
| `src/modes/StoryChart.tsx` | chart mode: ECharts line/area/bar, callouts |
| `src/components/ControlRail.tsx` | every control, grouped: modes, formats, per-mode fields, look, set, QR, animation, exports |
| `src/lib/gif.ts` | GIF encoder (gifenc) with one global palette |
| `src/lib/anim.ts` | animated WebP muxer and MP4 recorder |
| `src/lib/pdf.ts`, `export.ts` | PNG snapshot via snapdom, PDF assembly via jsPDF |

Everything renders from one `Content` object and one progress value `t` in 0..1. The preview drives `t` with rAF; the exporters drive the same `t` frame by frame. Never duplicate timing logic in an exporter.

## Layout contract

Card is 1080x1350 (4:5) or 1080x1080 (1:1). Big text uses `padX = 86`.

- Copy band: `top: 338px; bottom: 238px` (square `256 / 206`), flex column, `justify-content: flex-start`.
- Order inside the band: kicker, headline, subline. The accent rule sits at `bottom: 196px` (square 172), the footer at `bottom: 74px` (square 60).
- Headline size ladder by character count: 140 / 120 / 104 / 88 / 74 / 62 px, times 0.86 in square.
- Headline has `margin-left: -.02em` as an optical correction so the ink edge lines up with the kicker above it.
- Number and chart modes use the default card padding (72px) and their blocks run the full inner width: `.take`, `.chart-head`, `.chart-wrap` at `max-width: none` / `width: 100%`. The ECharts host div is `width: 100%` (not the `w` prop, which was a stale 912), the grid is `left 6 / right 6` with `containLabel`, and the category axis uses `boundaryGap: false` so the series reaches both edges. The sparkline is sized from the card width, not a constant.

If Simon says the block sits too high or too low, change one number, the band's `top`. 20px steps; 338 is the current accepted position.

## Animation contract

`DURATION = 5600ms`. For the typing animation the timeline is divided as:

| Window | What happens |
|---|---|
| 0.00-0.04 | kicker and masthead fade in |
| 0.04-0.70 | headline types, character by character |
| 0.70 | last character lands, caret disappears |
| 0.74-0.88 | subline rises |
| 0.87-0.97 | accent rule draws |

Typing is not uniform. `typingSchedule(text)` builds cumulative landing shares from a seeded generator: per key 0.55 to 1.55 of a base interval, space x1.35, comma/semicolon/colon x1.9, full stop/!/? x2.8, newline x3.2, and roughly one word break in four adds a 1.6 stall. Seed comes from the headline text, so the same copy always types identically. `typedCount()` converts progress to a character count.

The subline must never start before the headline finishes. If you retune the typing window, move the subline start at least 0.02 after it.

## Export contract

| Format | How | Size at defaults |
|---|---|---|
| PNG | snapdom snapshot of the card node | ~1.6 MB per slide |
| PNG set / PDF | every slide in order, jsPDF at 1080x1350 | PDF ~0.5 MB, 3 pages |
| GIF | 96 frames at 58ms + one held frame | ~8.2 MB, 97 frames, 8.4s |
| WebP | per-frame canvas WebP stills, ANMF chunks assembled by hand | ~4.6 MB, 4.8s |
| MP4 | canvas `captureStream`, MediaRecorder H.264 | ~430 KB, ~6s |

Rules learned the hard way:

- **GIF palette is global.** One palette is quantized from the finished card and reused for every frame. A palette per frame makes flat fields shift colour frame to frame and the loop shimmers. Do not reintroduce per-frame `quantize`.
- **No dithering.** Floyd-Steinberg and Bayer both blow the file up (24 to 35 MB) because noise defeats inter-frame compression. Palette 256, direct mapping, banding is acceptable.
- **Hide grain and freeze the caret while exporting.** `App.tsx` adds `is-exporting` to the card node; CSS kills the caret blink animation and the grain overlay.
- **MP4 captures first, records second.** Snapshotting the DOM costs hundreds of ms per frame and MediaRecorder timestamps by wall clock, so recording while capturing stretched a 2s clip to 28s. Capture all stills, then draw them at a fixed cadence.
- **Every animation holds the finished card.** 48 hold frames for motion, `holdMs` for GIF, duplicated ANMF frames for WebP. Aim for a third of the run, minimum a quarter.
- Export always ends with `setT(1)` so the editor shows the finished card.

## Chart motion

The chart is drawn from the card timeline, not from ECharts' animation clock, so a still frame, the preview and every export agree. `DRAW_FROM = 0.36`, `DRAW_TO = 0.82` in `EChart.tsx`.

`EChart` renders two canvases. The base one holds the axes, grid and labels and never changes. The overlay holds only the series and is masked left to right with `clip-path`. Line and area are drawn in full and revealed by the mask, so the spline geometry never changes while it grows. Do not go back to slicing the data per frame: ECharts refits the curve for every partial data set and the tail swings like a lasso. Bars are the exception, they scale each bar value so the bars rise one after another. `yAxis.max` is pinned to the full series and both layers share an explicit grid (`left 14 + digits*10.5`, `right 8`, `top 26`, `bottom 34`) so they stay aligned.

Callouts are DOM elements above both canvases, so the area wash never sits on top of a label. Their coordinates come from the grid rect the chart reports (`getModel().getComponent('grid').coordinateSystem.getRect()`), not from `convertToPixel` and not from hand-computed constants: both of those disagreed with the drawn line by tens of pixels. Each one fades in over 0.05 of the timeline once the draw reaches it: `calloutAt(index, n, kind)` returns `DRAW_FROM + share * (DRAW_TO - DRAW_FROM)`, where the share is `index/(n-1)` for line and area and `(index+1)/n` for bars, so a bar's callout lands when that bar has finished growing.

The number card follows the same rule through `Spark.tsx`: the sparkline is a dashed SVG path (`pathLength={1}`, `strokeDashoffset={1-p}`), the area is clipped by a rect that grows with the draw, and the tip dot rides the drawn segment so it never floats off the line. `SPARK_FROM = 0.44`, `SPARK_TO = 0.80`; the delta line fades in after the draw completes.

Do not go back to DOM overlays positioned from `convertToPixel` or from hand-computed grid maths. Both were tried: the DOM version landed dots 20 to 90px off because the anchor was the label stack, not the point, and hand-computed geometry drifted from ECharts' real grid. Do not put the callouts on the clipped overlay either, the mask cuts them.

## QR

`qrMode` is `off | link | text | image` and applies to all three modes, big text, number and chart. `link` and `text` are encoded client side with the `qrcode` package at 512px, margin 1, black on white, and drawn on a white plate. `image` runs the upload through `toWhiteQr()` which keeps a white mark on transparent and otherwise leaves it alone.

## Testing

`tools/` holds the headless harnesses used during the build. They need playwright with chromium and a built `dist`.

```bash
cd /home/simon/projects/carousel-card
npm run build
python3 tools/test_ui.py     # three modes render, QR generates, PDF exports
python3 tools/test_anim.py   # GIF, WebP, MP4 export and decode
python3 tools/test_typing.py # typing rhythm is non-uniform
```

Two traps in the harness:

- Each script serves `dist` from a temp dir through a symlink. The symlink **must be named `carousel-card`**, matching `base`, or the page 404s and Playwright times out waiting for `.card.car`.
- Always clear `localStorage` and reload before asserting on defaults, or a previous run's content leaks in.

## Where it lives in Simon's stack

This is the non-event card tool. Event cards, the earlier carousel-in-social-cards experiment and the D-Carbonize broadsheet look are documented in `social-card-factory`; the carousel work was reverted out of `social-cards` (commit `358fc4b`) and lives here instead.

Card copy rules that still apply: no em dashes, no en dashes, two colours maximum in one headline via `[brackets]`, and the accent comes from the palette picker.
