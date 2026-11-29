---
name: slidev-deck
description: "Trigger: slides, deck, presentation, talk, charla, Slidev, sli.dev. Ask the visual style first, then scaffold and write an interactive Slidev talk deck."
license: Apache-2.0
metadata:
  author: "kevinlupera"
  version: "1.0"
---

## Activation Contract

Load when the user asks to create, scaffold, or restyle a presentation, talk, or deck with Slidev (sli.dev).

## Hard Rules

- Run the Style Gate BEFORE any scaffold or file write. Never pick a style for the user.
- All presets share the token names in `assets/styles/clean.css`; components use only those tokens.
- Scope custom CSS under `.slidev-layout` so it never leaks into presenter mode.
- Write slide content, notes, and README in the language the user chose for the talk.
- Never invent stats or facts: cite the source and an "as of" date for every figure, or omit it.
- Use logos, photos, or brand assets only when the user provides them.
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

## Execution Steps

1. Run the Style Gate; STOP until answered.
2. Collect missing brief in one question: topic, audience, duration, language, live interaction (chat/quiz) yes/no, speaker name/role.
3. Scaffold: `pnpm create slidev <dir>` (Node >= 22.12); if unavailable, create `package.json` with `@slidev/cli` and `@slidev/theme-default`.
4. Copy the chosen CSS to `<dir>/styles/index.css`, `assets/components/*.vue` to `<dir>/components/`, `assets/deploy.yml` to `.github/workflows/deploy.yml`.
5. Write `slides.md` from `assets/slides.template.md` following `references/talk-patterns.md`.
6. Write `README.md`: run commands, minute-by-minute script table, analogy table, controls.
7. Run `pnpm build`; fix every error until `dist/` exists. Offer `pnpm export` (needs `playwright-chromium`).

## Output Contract

Return: chosen style, deck path, slide count vs. planned minutes, `pnpm build` result, commands to run (`pnpm dev` → http://localhost:3030, presenter at `/presenter`), facts needing re-verification before the event.

## References

- `references/talk-patterns.md` — talk structure, interaction cadence, notes format.
- `references/slidev-notes.md` — Slidev syntax used by this skill.
- `assets/slides.template.md` — starter deck with every slide type.
