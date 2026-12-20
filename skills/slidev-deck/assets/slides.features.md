---
# Feature showcase: copy the slides you need into slides.md. Every slide here builds and passes `pnpm shoot`.
# Needs: pnpm add -D @iconify-json/mdi (the carbon set is bundled); setup/mermaid.ts for the themed diagrams.
theme: default
title: Slidev features
colorSchema: auto
duration: 20min
timer: countdown
routerMode: hash
seoMeta:
  ogTitle: Slidev features
  ogDescription: Examples of each feature
  ogImage: https://USER.github.io/REPO/og.png
  ogUrl: https://USER.github.io/REPO/
  twitterCard: summary_large_image
  twitterImage: https://USER.github.io/REPO/og.png
layout: cover
---

# Slidev features

---
layout: kicker
kicker: Mermaid
---

# A flow without cloud icons

```mermaid {theme: 'neutral', scale: 0.8}
graph LR
  A[Event] --> B{Severity}
  B -->|High| C[Isolate]
  B -->|Low| D[Log]
```

---
layout: kicker
kicker: Icons and LaTeX
---

# Inline icons and formulas

<carbon-badge /> Carbon · <mdi-account-circle /> Material

Inline: $\sqrt{3x-1}+(1+x)^2$

$$ {1|3|all}
\begin{aligned}
\nabla \cdot \vec{E} &= \frac{\rho}{\varepsilon_0} \\
\nabla \cdot \vec{B} &= 0 \\
\nabla \times \vec{E} &= -\frac{\partial\vec{B}}{\partial t}
\end{aligned}
$$

---
dragPos:
  note: 520,180,300,80
zoom: 0.9
clicks: 2
layout: kicker
kicker: Draggable, zoom and click markers
---

# Draggable note, zoomed slide, notes that follow the clicks

<v-drag pos="note">
  <div class="p-3 border rounded">Drag me in dev mode</div>
</v-drag>

<v-click>

First click

</v-click>

<v-click>

Second click

</v-click>

<!--
Before the first click.

[click] Highlighted after the first click.

[click] Highlighted after the second click.
-->
