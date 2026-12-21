# Design options: choose by looking, not by name

Goal: one pass instead of many iterations. The user sees the same real content in every option before any slide is built.

## Style previews

1. After the scaffold, `styles/presets/` holds `clean.css`, `terminal.css`, `keynote.css`; `styles/index.css` does not exist yet.
2. Write `previews/sampler.md` with the real brief, in the talk language: headmatter (`routerMode: hash`, `fonts`, `htmlAttrs.lang`), a `cover` slide with the real title, one `kicker` slide whose claim is the talk's own, using a component from `references/narrative.md`, and one diagram slide with a real diagram spec.
3. Run `pnpm previews previews/sampler.md [preset ...]`. Each preset builds in a temp copy and is audited like `pnpm shoot`; `previews/index.html` shows every preset side by side with its audit issues.
4. Open `previews/index.html` for the user (`open` on macOS, `xdg-open` on Linux) and ask the Style question. Audit issues are evidence: name them next to the option they belong to.
5. Custom from references: build `styles/presets/custom.css` from the sampled tokens, rerun `pnpm previews previews/sampler.md custom`, show it, then continue.

## Diagram engines

| Engine | Strength | Cost |
|---|---|---|
| `AwsDiagram` (default) | Deck tokens, mount animation, checked against `cdk.out`, official icons | Left to right, about 7 nodes |
| Archify | Interactive HTML (click, explore), 10 diagram types, 8 presets (4 hand-drawn), `.excalidraw` and `.pptx` export | Separate look from the deck tokens; needs its skill installed |
| Mermaid | Zero setup | Generic look, no icons |

Offer the engine per diagram in the storyboard; when two fit, show both on the sampler's diagram slide so the user compares.

## Archify

Verified end to end on a real deck (architecture diagram, `finalize` passed validate, deliver, check and browser-check).

- Install and check (only with the user's confirmation, global or project, one agent): `npx -y skills@latest add https://archify.si --skill archify --agent <agent> --copy --yes`, then `node <installed-path>/bin/archify.mjs doctor`. If it is already installed, skip this.
- Work from the deck folder. Write `.archify/architecture-<slug>-<timestamp>/candidate.json` (schema `schemas/architecture.schema.json` of the installed skill, `meta.locale` in the talk language, `meta.output: "public/diagrams/<name>.html"`, at most 8 nodes, positions that keep every relationship straight), then run `node <installed-path>/bin/archify.mjs finalize architecture <candidate.json> public/diagrams/<name>.html --quality showcase --json`. Use the same facts as the storyboard row. A non-zero exit is a failure: repair per the Archify skill.
- `finalize` also writes `<name>.finalize.json`, `<name>.finalize-summary.json` and `<name>.browser-check.json` beside the HTML: move them out of `public/` (for example to `.archify/receipts/`). `.archify/` is gitignored.
- Embed with `<Embed src="diagrams/<name>.html" title="<what it shows>" theme="dark" />` (relative path, never `/diagrams/...`; `theme` matches the deck). `Embed` adds `?embed=1`, Archify's embed mode, which hides the page title, toolbar, style selector, Export button and cards, so the slide title is the only title.
- The diagram fits the width of the box, so its height on the slide is `canvas height x box width / canvas width`: author it at least 2.2 times wider than tall (about 3 columns of 4 rows with 160px gaps between rows 80px apart, not a tall pyramid) or the bottom is cut at the 360px box. Pin `fromSide`/`toSide` when a fan-out lands on a corner.
- Limits: the iframe content is not audited by `pnpm shoot`, so inspect the shot by eye (the box, not the text, is what can overflow). In embed mode the labels are about 11px on the slide; keep the `AwsDiagram` version when the room reads from afar.
- `finalize` reports when a newer Archify exists. Tell the user and never update on your own.
- Use `.excalidraw` or `.pptx` export when the user wants to edit the diagram outside the deck. Credit Archify in the README and keep its license.
