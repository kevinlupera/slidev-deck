# Slidev features with examples

Source: Context7 `/slidevjs/slidev` (checked 2026-12-20). Every example is in `assets/slides.features.md`, which builds and passes `pnpm shoot`. Anything not listed: query Context7 before using it.

## Mermaid

````md
```mermaid {theme: 'neutral', scale: 0.8}
graph LR
  A[Event] --> B{Severity}
  B -->|High| C[Isolate]
```
````

- Options go in the braces as a JS object (single quotes). Theme it once with `setup/mermaid.ts` (`assets/setup/mermaid.ts`): `themeVariables` need literal hex colors, so copy them from the chosen preset.
- No cloud icons: for AWS, Azure, or GCP architecture use `AwsDiagram` (`references/visuals.md`).

## Icons

```md
<carbon-badge /> <mdi-account-circle />
```

- Syntax `<collection-name />`. In the test only `carbon` worked out of the box; any other set fails the build with `Icon ... not found` until you run `pnpm add -D @iconify-json/<collection>` (for example `mdi`).
- Generic UI icons only. Cloud service icons come from the official packages (`pnpm icons`); brand logos (for example the `logos` set) only when the user names them.

## LaTeX

```md
Inline: $\sqrt{3x-1}+(1+x)^2$

$$ {1|3|all}
\begin{aligned}
\nabla \cdot \vec{E} &= \frac{\rho}{\varepsilon_0} \\
\nabla \cdot \vec{B} &= 0
\end{aligned}
$$
```

- `{1|3|all}` highlights lines per click; the dimmed lines are intentional, `pnpm shoot` ignores KaTeX's internal boxes and its hidden MathML copy.

## Draggable elements

```md
---
dragPos:
  note: 520,180,300,80   # left, top, width, height
---

<v-drag pos="note">Drag me in dev mode</v-drag>
```

Keep the final position in `dragPos` so the static build matches what you arranged.

## Click animations and motion

```md
<v-click>Shown on the next click</v-click>

<div v-motion :initial="{ x: -100, opacity: 0 }" :enter="{ x: 0, opacity: 1 }">Slides in</div>
<div v-motion :initial="{ scale: 1 }" :click-1="{ scale: 1.5 }">Grows on click 1</div>
```

Set `clicks: N` in the slide frontmatter when a component reacts to `$clicks`. Slidev's built-in animation set is `v-click`, `v-motion` (@vueuse/motion) and Magic Move (`references/slidev-notes.md`); an external library such as anime.js is not part of it.

## Click markers in presenter notes

```md
<!--
Before the first click.

[click] Highlighted after the first click.

- [click] Highlighted after the second click.

[click:4] Highlighted after the fourth click (skips two).
-->
```

Use it on every slide with `v-click`, so the speaker reads the right sentence at each click.

## Canvas size and zoom

```md
---
aspectRatio: 16/9
canvasWidth: 960   # this skill designs for 960 x 540
zoom: 0.9          # one crowded slide; other slides are unaffected
---

<Transform :scale="0.5" origin="top center"><YourElements /></Transform>
```

Zoom shrinks text: run `pnpm shoot` to keep it at 14px or more. Canva, the design product, is not a Slidev feature; to reuse a Canva design export it as an image into `public/img/`.

## Presenter timer

```md
---
duration: 20min   # take it from the brief
timer: countdown  # or stopwatch
---
```

Shown with the progress bar in presenter mode (`/presenter`).

## Recording and drawing

- Recording: press `G` for the camera; `record: dev` (the default) keeps it out of the production build.
- Drawing: the pen icon in the navigation bar; drawings sync across instances. Defaults: `drawings: { enabled: true, persist: false, presenterOnly: false, syncAll: true }`.

## Open Graph

```md
---
seoMeta:
  ogTitle: Talk title
  ogDescription: One line
  ogImage: https://USER.github.io/REPO/og.png
  ogUrl: https://USER.github.io/REPO/
  twitterCard: summary_large_image
  twitterImage: https://USER.github.io/REPO/og.png
---
```

URLs must be absolute; `public/og.png` is 1200 x 630.
