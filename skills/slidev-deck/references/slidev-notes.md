# Slidev syntax used by this skill

Source: Context7 `/slidevjs/slidev` (checked 2026-11-29). Query it for anything not listed here.

## Project

```
deck/
├── slides.md            # entry; first frontmatter = headmatter (deck config)
├── components/          # auto-imported Vue components
├── layouts/             # custom layouts (override built-ins with the same name)
├── global-top.vue       # rendered above every slide (frame lines, footer, page number)
├── index.html           # extra <head> tags only (apple-touch-icon, theme-color)
├── public/              # static assets, served at the base path
├── styles/index.css     # injected globally (also presenter UI → scope under .slidev-layout)
└── pnpm-workspace.yaml  # allowBuilds: playwright-chromium: false (CI install)
```

Commands: `pnpm dev` (http://localhost:3030), `pnpm build` (SPA in `dist/`), `pnpm export` (PDF, needs `playwright-chromium`; use `--wait 3000` when slides animate on mount). Sub-path deploy: `slidev build --base /repo/` (must start and end with `/`).

## Slides

- Separate slides with `---` on its own line; per-slide frontmatter goes right after it.
- Speaker notes: the last `<!-- ... -->` comment of a slide.
- Built-in layouts: `cover`, `center`, `default`, `two-cols` (`::right::`), `image-right` (`image:`), `section`, `quote`, `end`.
- Custom layout: `layouts/<name>.vue` with root `<div class="slidev-layout <name>">` and a `<slot />`; extra frontmatter keys (e.g. `image`, `tags`, `kicker`) arrive as props via `defineProps`.
- Click reveals: `<v-click>…</v-click>`, `v-click` attribute, `<v-clicks>` for lists.
- `$clicks` is the current click count; set `clicks: N` in slide frontmatter when a component reacts to `$clicks`.
- `$nav.currentPage` / `$nav.total` give the page number in `global-top.vue`.
- Per-slide CSS: a `<style>` block inside the slide is scoped to that slide.

## Headmatter keys used

`theme`, `title`, `info`, `author`, `colorSchema` (`auto|light|dark`), `aspectRatio` (`16/9`), `canvasWidth` (default 980; 960 matches a 16:9 pptx in points), `fonts` (`sans`, `mono`, `serif`, `weights`; Google Fonts auto-import), `htmlAttrs.lang`, `routerMode` (`hash` for static hosting), `favicon`, `seoMeta` (`ogTitle`, `ogDescription`, `ogImage`, `ogUrl`, `twitterCard`, `twitterImage`), `transition`, `download`, `exportFilename`.

## GitHub Pages pitfalls (seen in a delivered deck)

| Symptom | Fix |
|---------|-----|
| Image/photo 404 only on Pages | Relative path in markdown and frontmatter: `image: img/speaker.jpg`, not `/img/...`. In components use `import.meta.env.BASE_URL` |
| Refresh on a slide URL 404s | `routerMode: hash` |
| `pnpm install` fails in CI on blocked build scripts | `pnpm-workspace.yaml` → `allowBuilds: { playwright-chromium: false }` |
| `pnpm/action-setup` version conflict | Drop `with.version`; it reads `packageManager` from `package.json` |
| OG preview missing | `ogImage`/`twitterImage` must be absolute URLs (`https://<user>.github.io/<repo>/og.png`) |
