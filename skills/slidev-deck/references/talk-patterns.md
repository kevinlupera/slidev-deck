# Talk patterns

Extracted from a delivered 60-minute virtual talk. Apply them unless the user opts out.

## Structure

| Share of time | Block | Content |
|---|---|---|
| ~8% | Opening | Cover, speaker card, "this talk happens in the chat", promise of what they take away |
| ~10% | Problem | A pain the audience has lived; first chat question |
| ~65% | 2–3 core blocks | One concept per slide; one interaction per block |
| ~8% | Recap | Lightning quiz (3 questions) |
| ~8% | Q&A | Questions collected in chat, contact QR or link |

- Budget ~2 minutes per slide; flag decks that exceed `duration / 2` slides.
- Every slide frontmatter carries `block` and `minute` (e.g. `minute: 12–14`) so the README script table can be generated from it.

## Interaction cadence

- One chat question or quiz every ~8 minutes. Answers must fit in one word, letter, or emoji.
- Quiz: 3 options (A/B/C), answer revealed on the next click, one-line `why`.
- Interactive widgets (sliders, toggles) only where a concept is about trade-offs; build them as Vue components in `components/`.

## Analogy thread

- Pick ONE everyday analogy and map every concept to it (e.g. running a food business: on-prem = building your own kitchen).
- Show the analogy on the slide in a callout; list the full mapping in the README.

## Speaker notes

Every slide gets a `<!-- -->` notes block with:
1. What to say in 1–2 sentences.
2. Expected chat answers, if the slide asks something.
3. The bridge sentence to the next slide.
4. When the slide names services, tools, or terms: one line each with what it is and what it is for.

## Facts

- Keep each figure with its source URL and verification date in notes, and a single "as of" line in the README.
- Re-verify before each event.

## Delivery

- Speaker card: name, role, 2–4 facts, contact; photo in `public/speaker.jpg` (referenced as `speaker.jpg`, never `/speaker.jpg`), initials fallback.
- Deploy to GitHub Pages on push to `main` with `routerMode: hash`; set `seoMeta` with absolute URLs to an `og.png` (1200×630) in `public/`, plus `favicon.svg` and an `apple-touch-icon.png` linked from `index.html`.
- Footer on every slide (speaker name + `NN / total`) lives in `global-top.vue`, not in each slide.
- Warn the speaker: presenter mode (`/presenter`) keeps notes off the shared screen; never open notes on the shared tab.
