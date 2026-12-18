---
name: slidev-deck
description: "Trigger: slides, deck, presentation, talk, charla, Slidev, sli.dev, migrate pptx to Slidev. Ask the visual style first, then scaffold and write an interactive Slidev talk deck."
license: Apache-2.0
metadata:
  author: "kevinlupera"
  version: "1.1"
---

## Activation Contract

Load when the user asks to create, scaffold, restyle, or migrate (from `.pptx`/PDF) a presentation, talk, or deck with Slidev (sli.dev).

## Hard Rules

- Run the Style Gate BEFORE any scaffold or file write. Never pick a style for the user.
- All presets share the token names in `assets/styles/clean.css`; components and layouts use only those tokens.
- Scope custom CSS under `.slidev-layout`; every custom layout's root element carries the `slidev-layout` class.
- Write slide content, notes, and README in the language the user chose for the talk.
- Never invent stats or facts: cite the source and an "as of" date for every figure, or omit it.
- Use logos, photos, icons, or brand assets only when the user provides them or names their source.
- Reference `public/` assets with relative paths (`img/x.png`, never `/img/x.png`) so they load under the GitHub Pages base path.
- Prefer one purpose-built visual component per content slide over bullet lists; keep animations CSS-only on mount.
- For Slidev features not in `references/slidev-notes.md`, query Context7 `/slidevjs/slidev` before using them.

## Decision Gates

Style Gate: one AskUserQuestion, header "Style", options:

| Option | Asset |
|--------|-------|
| Clean (light/dark, slate + indigo) | `assets/styles/clean.css` |
| Terminal (dark, mono, green) | `assets/styles/terminal.css` |
| Keynote (bold type, gradient covers) | `assets/styles/keynote.css` |
| Custom from references | `assets/styles/custom.template.css` |

Custom → ask for references (URL, screenshot, brand colors, fonts). Derive every `--token` from them, set `fonts:` in headmatter, show the palette, then continue.

| Source | Action |
|--------|--------|
| New talk | Follow `references/talk-patterns.md` |
| Existing `.pptx`/PDF | Follow `references/migration.md`, then `references/talk-patterns.md` for notes |

## Execution Steps

1. Run the Style Gate; STOP until answered.
2. Collect missing brief in one question: topic, audience, duration, language, live interaction (chat/quiz) yes/no, speaker name/role, GitHub repo name (for `seoMeta` URLs).
3. Scaffold: `pnpm create slidev <dir>` (Node >= 22.12); if unavailable, create `package.json` with `@slidev/cli`, `@slidev/theme-default`, `vue`, `"packageManager": "pnpm@<version>"`, and `playwright-chromium` as devDependency.
4. Copy the chosen CSS to `<dir>/styles/index.css`, `assets/components/*.vue` to `<dir>/components/`, `assets/deploy.yml` to `.github/workflows/deploy.yml`, `assets/pnpm-workspace.yaml` and `assets/gitignore` (as `.gitignore`) to `<dir>/`.
5. Write `slides.md` from `assets/slides.template.md`; add custom layouts and `global-top.vue` per `references/slidev-notes.md` when the style needs a frame or footer.
6. Write `README.md`: run commands, file structure table, minute-by-minute script table, analogy table, controls.
7. Run `pnpm build`; fix every error until `dist/` exists. Offer `pnpm export` (`slidev export --wait 3000` so mount animations finish).

## Output Contract

Return: chosen style, deck path, slide count vs. planned minutes, `pnpm build` result, commands to run (`pnpm dev` → http://localhost:3030, presenter at `/presenter`), facts needing re-verification before the event.

## References

- `references/talk-patterns.md` — talk structure, interaction cadence, notes format, delivery assets.
- `references/slidev-notes.md` — Slidev syntax, layouts, GitHub Pages pitfalls.
- `references/migration.md` — porting an existing `.pptx`/PDF deck.
- `assets/slides.template.md` — starter deck with every slide type.
