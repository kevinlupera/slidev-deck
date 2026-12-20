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

- Install and check (only with the user's confirmation, global or project, one agent): `npx -y skills@latest add https://archify.si --skill archify --agent <agent> --copy --yes`, then `node <installed-path>/bin/archify.mjs doctor`. If it is already installed, skip this.
- Ask the `archify` skill for the diagram from the same facts as the storyboard row (never different facts), and save the standalone HTML as `public/diagrams/<name>.html`.
- Embed with `<Embed src="diagrams/<name>.html" title="<what it shows>" />` (relative path, never `/diagrams/...`). The embed is an iframe: `pnpm shoot` audits the slide frame, not the text inside it, so inspect the shot by eye.
- Use `.excalidraw` or `.pptx` export when the user wants to edit the diagram outside the deck.
- Treat Archify output like any third-party asset: credit it in the README and keep its license.
