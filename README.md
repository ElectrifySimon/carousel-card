# Carousel cards

Three card types in one editor: big-text carousels, single numbers, and story charts. Export PNG or a multi-page PDF that LinkedIn accepts as a document post.

Live at https://electrifysimon.github.io/carousel-card/

## What it does

- Big text: three default slides on electrification, each with its own kicker, headline and subline. The headline runs the full width between the rules.
- Add, duplicate and delete slides; step through them with the arrows or the counter.
- Background effect picked from seventeen drawn effects, plus flat.
- Animation preset per document, including a typing effect that types the headline behind an accent caret.
- QR code from a dropdown: none, link, text, or an uploaded image.
- Number cards with a count-up hero value, delta against the first point, and a sparkline.
- Chart cards with line, area or bar, callouts pinned to points, and a source line.
- Background and accent set by colour picker or swatch, with the text colour derived from the ground.
- 4:5 (1080 by 1350) or 1:1 (1080 by 1080).
- Brackets in a headline, [like this], put that phrase in the accent colour.
- Export: one slide, the whole PNG set, or a one-page-per-slide PDF.
- Test animation button, then export the motion as GIF, animated WebP, or MP4. The frames are rendered from the same timeline the preview uses, so the file matches the card.

Nothing is uploaded. Content is kept in the browser's local storage.

## Run it

```bash
npm install
npm run dev      # local editor
npm run build    # dist/, which is what Pages serves
```

## Deploy

Push to `main`. The Pages workflow builds, applies the password gate when a `CARD_PASSWORD` secret exists, and deploys.

## Licence

MIT.

## Operating it

`docs/RUNBOOK.md` is the full runbook: architecture, timing contract, export rules, layout constants, deploy and the traps. `tools/` holds the headless checks (`test_ui.py`, `test_anim.py`, `test_typing.py`) that drive the built app in chromium.
