# Migrating an existing `.pptx` / PDF deck

Extracted from porting a 26-slide `.pptx` talk to Slidev. Apply unless the user opts out.

## Canvas

- Set `canvasWidth: 960` and `aspectRatio: 16/9`: a 16:9 pptx is 960×540 points, so absolute positions copy 1:1 into layout CSS.
- Pull the visual style from the original (or from the reference posts the user gives) through the Custom style option.

## Content

- Keep the original slide text verbatim at the top of each slide's notes (`Original text (pptx):` in the talk language), then add speaker guidance below.
- When a slide names services, tools, or terms, add one notes line per item: what it is and what it is for in this talk.
- Keep the original infographics in `public/img/slide-XX.png` and a `layouts/full-image.vue` (`image:` prop) as a fallback per slide.
- Rebuild each infographic as one animated Vue component (`components/<Concept>.vue`) instead of pasting the image; crop reusable illustrations into `public/img/art/`.
- Architecture diagrams and screenshots go in a reusable window-like frame component (`src`, `label`, `accent` props).

## Generated assets (optional scripts)

When the deck needs them, add Node scripts in `scripts/` that reuse the already-installed `playwright-chromium` (no new dependency) and wire them as `package.json` scripts:

| Script | Output |
|--------|--------|
| `pnpm brand` | `public/og.png` (1200×630), `public/apple-touch-icon.png` (180×180), from `favicon.svg` and the speaker photo |
| `pnpm icons` | SVG icons rendered from a user-named icon library (e.g. an Excalidraw library JSON in `diagrams/`), recolored to the deck tokens |

Document in the README which scripts need network access.
