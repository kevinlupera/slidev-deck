---
name: slidev-deck
description: "Trigger: slides, deck, presentation, talk, charla, Slidev, sli.dev, pptx migration, AWS diagram. Ask style, approve design plan + storyboard, then scaffold an interactive Slidev deck with checked diagrams as code."
license: Apache-2.0
compatibility: "Node >= 22.12 and pnpm; Chromium (playwright) for shoot and export."
metadata:
  author: "kevinlupera"
  version: "1.7.1"
---

# Slidev Deck

## Activation Contract

Load when the user asks to create, scaffold, restyle, or migrate (from `.pptx`/PDF) a presentation, talk, or deck with Slidev (sli.dev).

## Hard Rules

- All presets share the token names in `assets/styles/clean.css`; components and layouts use only those tokens.
- Scope custom CSS under `.slidev-layout`; every custom layout's root element carries the `slidev-layout` class.
- Write slide content, notes, and README in the language the user chose for the talk.
- Never invent stats or facts: cite the source and an "as of" date for every figure, or omit it.
- Use logos, photos, icons, or brand assets only when the user provides them or names their source.
- Reference `public/` assets with relative paths (`img/x.png`, never `/img/x.png`) so they load under the GitHub Pages base path.
- Never pick a style, visual type, or diagram engine for the user: style comes from rendered previews, the rest from the approved storyboard. No slide is written before both gates.
- Follow `references/design-direction.md`: design plan reviewed against the brief before any CSS; none of its tells.
- Prefer one purpose-built visual per content slide over bullet lists; keep animations CSS-only on mount and off under `prefers-reduced-motion`.
- Draw architecture and flows as code with `AwsDiagram`; icons come only from the official AWS, Azure, or GCP packages via `pnpm icons`, unmodified; follow `references/visuals.md`.
- Give the talk ONE analogy and a `kicker` on every slide; shape content per `references/narrative.md`.
- No text under 14px; WCAG contrast; at most ~7 nodes per diagram. `pnpm shoot` is the judge, not your eye.
- For Slidev features not in `references/slidev-notes.md`, query Context7 `/slidevjs/slidev` before using them.

## Decision Gates

Design Options Gate (style and diagram engine, chosen by looking): scaffold with `styles/presets/*.css` and no `styles/index.css`, write `previews/sampler.md` from the real brief, run `pnpm previews previews/sampler.md`, open `previews/index.html`; procedure and diagram engines in `references/design-options.md`. Then one AskUserQuestion, header "Style":

| Option | Asset |
|--------|-------|
| Clean (light/dark, slate + indigo) | `assets/styles/clean.css` |
| Terminal (dark, mono, green) | `assets/styles/terminal.css` |
| Keynote (bold type, gradient covers) | `assets/styles/keynote.css` |
| Custom from references | `assets/styles/custom.template.css` |

Custom → ask for raw references (screenshots or URLs, not adjectives). Sample every `--token` and font from them per `references/visuals.md`, set `fonts:` in headmatter, preview it, then continue.

Storyboard Gate: present the design plan from `references/design-direction.md` and the storyboard table from `references/visuals.md` (claim, visual type, why, content source, diagram engine: `AwsDiagram`, Archify, or Mermaid) for every slide; when the `excalidraw` MCP is available, add wireframe sketches; STOP until approved.

| Source | Action |
|--------|--------|
| New talk | Follow `references/talk-patterns.md` and `references/narrative.md` |
| Existing `.pptx`/PDF | Follow `references/migration.md`, then `references/talk-patterns.md` for notes |

## Execution Steps

1. Collect missing brief in one question: topic, audience, duration, language, live interaction (chat/quiz) yes/no, speaker name/role, GitHub repo name (for `seoMeta` URLs), path to the CDK app or IaC behind the talk, if any.
2. Scaffold: `pnpm create slidev <dir>` (Node >= 22.12); if unavailable, create `package.json` with `@slidev/cli`, `@slidev/theme-default`, `vue`, `"packageManager": "pnpm@<version>"`, and `playwright-chromium` as devDependency. Copy `assets/styles/{clean,terminal,keynote}.css` to `<dir>/styles/presets/`, `assets/components/*` to `<dir>/components/`, `assets/layouts/*.vue` to `<dir>/layouts/`, `assets/setup/*.ts` to `<dir>/setup/`, `assets/scripts/*.mjs` to `<dir>/scripts/` (package.json scripts: `icons`, `check-diagrams`, `shoot`, `previews`, `test: node --test scripts/*.test.mjs`), `assets/deploy.yml` to `.github/workflows/deploy.yml`, `assets/pnpm-workspace.yaml` and `assets/gitignore` (as `.gitignore`).
3. Run the Design Options Gate; STOP until answered. Copy the chosen preset to `<dir>/styles/index.css`.
4. Read the raw sources (IaC, `cdk.out`, rule patterns, the speaker's script), then run the Storyboard Gate; STOP until approved.
5. Write `slides.md` from `assets/slides.template.md` and one `diagrams/<name>.diagram.json` per approved `AwsDiagram`; list icon stems in `icons.json` or the specs, then `pnpm icons`. Add `global-top.vue` and custom layouts per `references/slidev-notes.md` when the style needs a frame or footer.
6. Write `README.md`: run commands, file structure table, minute-by-minute script table, analogy table, controls.
7. Run `pnpm test`, `pnpm check-diagrams <cdk.out>` (when IaC exists), `pnpm build`, and `pnpm shoot`; fix every failure. Self-critique the shots against the design plan and tells list per `references/design-direction.md`, fix, rerun. Offer `pnpm export` (`slidev export --wait 3000` so mount animations finish), then offer to publish to GitHub Pages per `references/publishing.md`; publish only after the user confirms name and visibility.

## Output Contract

Return: chosen style, approved design plan, approved storyboard, deck path, slide count vs. planned minutes, `pnpm build`, `check-diagrams`, and `shoot` results (paths to `shots/`), any difference found between the slides and the code, site URL when published, commands to run (`pnpm dev` → http://localhost:3030, presenter at `/presenter`), facts needing re-verification before the event.

## References

- `references/talk-patterns.md` — talk structure, interaction cadence, notes format, delivery assets.
- `references/slidev-notes.md` — Slidev syntax, layouts, GitHub Pages pitfalls.
- `references/migration.md` — porting an existing `.pptx`/PDF deck.
- `references/design-direction.md` — design plan, slide tells to avoid, copy rules, self-critique.
- `references/design-options.md` — style previews, diagram engines, Archify embedding.
- `references/slidev-features.md` — examples: Mermaid, icons, LaTeX, drag, click markers, zoom, timer, recording, Open Graph.
- `references/publishing.md` — repo, Pages, deploy and verification commands.
- `references/narrative.md` — content arc, analogy thread, kicker vocabulary, component per slide type.
- `references/visuals.md` — style sampling, storyboard, visual vocabulary and grammar, diagrams as code, icons, validation.
- `assets/components/AwsDiagram.vue` + `aws-diagram-layout.mjs`, `assets/scripts/` — diagram renderer and its tested layout, icon copier, IaC checker, screenshot audit.
- `assets/slides.template.md` — starter deck with every slide type; `assets/slides.features.md` — verified feature showcase.
