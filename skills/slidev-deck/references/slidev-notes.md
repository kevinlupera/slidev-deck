# Slidev syntax used by this skill

Source: Context7 `/slidevjs/slidev` (checked 2026-11-29). Query it for anything not listed here.

## Project

```
deck/
├── slides.md          # entry; first frontmatter = headmatter (deck config)
├── components/        # auto-imported Vue components
├── layouts/           # custom layouts
├── public/            # static assets, served at /
├── styles/index.css   # injected globally (also presenter UI → scope under .slidev-layout)
```

Commands: `pnpm dev` (http://localhost:3030), `pnpm build` (SPA in `dist/`), `pnpm export` (PDF, needs `playwright-chromium`). Sub-path deploy: `slidev build --base /repo/` (must start and end with `/`).

## Slides

- Separate slides with `---` on its own line; per-slide frontmatter goes right after it.
- Speaker notes: the last `<!-- ... -->` comment of a slide.
- Built-in layouts: `cover`, `center`, `default`, `two-cols` (`::right::`), `image-right` (`image:`), `section`, `quote`, `end`.
- Click reveals: `<v-click>…</v-click>`, `v-click` attribute, `<v-clicks>` for lists.
- `$clicks` is the current click count; set `clicks: N` in slide frontmatter when a component reacts to `$clicks`.
- Per-slide CSS: a `<style>` block inside the slide is scoped to that slide.

## Headmatter keys used

`theme`, `title`, `info`, `author`, `colorSchema` (`auto|light|dark`), `fonts` (`sans`, `mono`, `serif`; Google Fonts auto-import), `htmlAttrs.lang`, `seoMeta` (`ogTitle`, `ogDescription`, `ogImage`, `ogUrl`, `twitterCard`), `transition`, `download`, `exportFilename`.
