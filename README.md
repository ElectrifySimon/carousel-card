# Carousel cards

A carousel builder: one sentence per slide, exported as a numbered PNG set or a single PDF that LinkedIn accepts as a document post.

Live at https://electrifysimon.github.io/carousel-card/

## What it does

- Three default slides on electrification, edit each one separately: kicker, headline, subline.
- Add, duplicate and delete slides; step through them with the arrows or the counter.
- Background effect picked from seventeen drawn effects, plus flat.
- Animation preset per document: rise and fade, fade only, wipe up, blur in, static.
- Background and accent set by colour picker or swatch, with the text colour derived from the ground.
- 4:5 (1080 by 1350) or 1:1 (1080 by 1080).
- Brackets in a headline, [like this], put that phrase in the accent colour.
- Export: one slide, the whole PNG set, or a one-page-per-slide PDF.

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
