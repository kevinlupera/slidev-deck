# slidev-deck

[![skills.sh](https://skills.sh/b/kevinlupera/slidev-deck)](https://skills.sh/kevinlupera/slidev-deck)

An agent skill that builds interactive talk decks with [Slidev](https://sli.dev). It shows the **same real slides in every style** so you pick by looking, writes a storyboard you approve, then scaffolds the project, writes the slides with speaker notes, checks them with an automated audit, and can publish them to GitHub Pages.

## What you get

Every slide carries one claim and one purpose-built visual, not a bullet list. Live decks:

| [Respuesta automática a incidentes con AWS](https://kevinlupera.github.io/aws-sbg-espol/) · 26 slides | [Diseño y control de estado para arquitecturas agénticas](https://kevinlupera.github.io/devfest-ecuador-2026-agentes/) · 30 slides |
|---|---|
| ![Cover](docs/img/espol-cover.png) | ![Agent diagram](docs/img/devfest-agent.png) |

<table>
<tr>
<td width="50%"><img src="docs/img/espol-services.png" alt="Service cards with an icon and a role from the talk's analogy"><br><sub><b>Services as cards</b>: official icon, role in the talk's analogy.</sub></td>
<td width="50%"><img src="docs/img/espol-stats.png" alt="Two hero numbers contrasted"><br><sub><b>The pain, quantified</b>: two hero numbers, each with a source in the notes.</sub></td>
</tr>
<tr>
<td><img src="docs/img/espol-journey.png" alt="Numbered journey through five services"><br><sub><b>A journey</b>: numbered stages, the service and its analogy role.</sub></td>
<td><img src="docs/img/espol-code.png" alt="Annotated code with three numbered steps"><br><sub><b>Code anatomy</b>: the real snippet, three steps.</sub></td>
</tr>
<tr>
<td><img src="docs/img/espol-pipeline.png" alt="Architecture diagram drawn as code with official icons"><br><sub><b>Diagrams as code</b>, checked against the CDK output.</sub></td>
<td><img src="docs/img/devfest-sequence.png" alt="Hand-drawn style sequence diagram"><br><sub><b>Hand-drawn diagrams</b> for a lighter tone.</sub></td>
</tr>
<tr>
<td><img src="docs/img/devfest-quiz.png" alt="Quiz slide with three options"><br><sub><b>Audience interaction</b>: a quiz with a reveal on click.</sub></td>
<td><img src="docs/img/devfest-trace.png" alt="Waterfall of an agent run"><br><sub><b>Custom visuals</b> when a claim needs its own chart.</sub></td>
</tr>
</table>

Made with the current version of the skill (Terminal style, 10 slides, 20 minutes): [kevinlupera.github.io/powertools-deck](https://kevinlupera.github.io/powertools-deck/)

<table>
<tr>
<td width="50%"><img src="docs/img/powertools-live-logger.png" alt="Python running in the slide"><br><sub><b>Run Python live</b>: real Powertools runs in the browser and prints its JSON.</sub></td>
<td width="50%"><img src="docs/img/powertools-archify.png" alt="Interactive Archify diagram embedded in a slide"><br><sub><b>Archify diagram</b> embedded, without its own title or toolbar.</sub></td>
</tr>
<tr>
<td><img src="docs/img/powertools-icons-diagram.png" alt="Flow with official AWS icons"><br><sub><b>Official icons</b> fetched from AWS, Azure or GCP.</sub></td>
<td><img src="docs/img/powertools-cover.png" alt="Terminal style cover"><br><sub><b>Terminal style</b>, chosen from rendered previews.</sub></td>
</tr>
</table>

## Install

```bash
npx skills add kevinlupera/slidev-deck
```

Works with Claude Code, Cursor, Codex, and the other agents supported by the [skills CLI](https://github.com/vercel-labs/skills).

Claude Code plugin (also registers the Excalidraw MCP used for storyboard wireframes):

```bash
/plugin install slidev-deck --marketplace kevinlupera/slidev-deck
```

Manual install for Claude Code:

```bash
git clone https://github.com/kevinlupera/slidev-deck.git
ln -s "$PWD/slidev-deck/skills/slidev-deck" ~/.claude/skills/slidev-deck
```

Requirements: Node >= 22.12 and `pnpm`.

## Usage

Ask your agent for a talk or deck:

> Make me a Slidev deck for a 45-minute talk on Kubernetes basics for students, in Spanish.

The skill then:

1. **Shows style previews** (the same real slides rendered in each style) and asks which one (blocks until you answer):

   | Style | Look |
   |---|---|
   | Clean | Slate + indigo, light and dark |
   | Terminal | Dark, monospace, green prompt |
   | Keynote | Bold type, gradient covers |
   | Custom | Built from your references: URL, screenshot, brand colors, fonts |

2. Writes a short design plan (palette, type, one signature move) and a storyboard for your approval (with Excalidraw wireframes when the Excalidraw MCP is installed).
3. Asks for any missing brief: topic, audience, duration, language, chat/quiz yes or no, speaker info.
4. Scaffolds a Slidev project with the chosen CSS, `Quiz` and `SpeakerCard` components, and a GitHub Pages workflow.
5. Writes `slides.md` and a `README.md` with the minute-by-minute script.
6. Runs `pnpm build` until it passes.

Publish: the scaffold includes the Pages workflow; the skill offers to create the repo, enable Pages and verify the live site (it asks first). See [Publish for free on GitHub Pages](#publish-for-free-on-github-pages).

Run the result:

```bash
pnpm install
pnpm dev      # http://localhost:3030, presenter view at /presenter
pnpm build    # static site in dist/
pnpm export   # PDF; needs Chromium: node node_modules/playwright-chromium/cli.js install chromium-headless-shell
```

## Publish for free on GitHub Pages

A deck builds to a static site, so it can be hosted on [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) at no cost: Pages is free for public repositories on GitHub Free, and the GitHub Actions minutes for the build are free on public repositories too. Private repositories need a paid plan (Pro, Team or Enterprise) for Pages.

The scaffold already ships `.github/workflows/deploy.yml` ([`assets/deploy.yml`](skills/slidev-deck/assets/deploy.yml)): on every push to `main` it installs, fetches the official icons, runs `pnpm build --base /<repo>/` and deploys `dist/` to Pages. You only create the repo and turn Pages on once.

Example, for a deck in `powertools-deck/` published as `kevinlupera/powertools-deck`:

```bash
cd powertools-deck
git init -b main && git add . && git commit -m "First version of the deck"

# 1. public repo + first push
gh repo create kevinlupera/powertools-deck --public --source . --remote origin --push \
  --description "Powertools for AWS Lambda in 20 minutes"

# 2. turn Pages on with GitHub Actions as the source (prints the site URL)
gh api -X POST repos/kevinlupera/powertools-deck/pages -f build_type=workflow -q .html_url

# 3. wait for the deploy; rerun it once if it started before Pages existed
gh run watch "$(gh run list --limit 1 --json databaseId -q '.[0].databaseId')" --exit-status
```

The deck goes live at `https://kevinlupera.github.io/powertools-deck/`, and every later `git push` to `main` republishes it. Before the first push, set `seoMeta` in `slides.md` to that absolute URL (plus `og.png`) and keep `routerMode: hash`, so links and previews work under the `/<repo>/` path.

Free tier limits that matter for a deck: the published site can be up to 1 GB and has a soft limit of 100 GB of bandwidth per month ([GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)). Keep large videos out of `public/`.

The full procedure the agent follows, with the checks it runs before saying the site is live, is in [`references/publishing.md`](skills/slidev-deck/references/publishing.md).

## Supported features

Legend: ✅ run and checked end to end · 📖 documented from the Slidev docs, not run here.

| Area | Supported | |
|---|---|---|
| **Design options** | Style previews (`pnpm previews`): the same sampler slides rendered in Clean, Terminal and Keynote, with the audit result of each. Custom style from your screenshots or URLs. Design plan and storyboard approved before any slide | ✅ |
| **Content patterns** | One analogy per talk, a `kicker` label per slide, `ServiceGrid`, `StepJourney`, `CodeAnatomy`, `StatContrast`, `Quiz`, `SpeakerCard`, `agenda` and `kicker` layouts, full narrative in the speaker notes | ✅ |
| **Diagrams** | `AwsDiagram` (diagrams as code, animated, checked against `cdk.out`), [Archify](https://github.com/tt-a1i/archify) interactive diagrams through `Embed`, Mermaid, Excalidraw wireframes in the storyboard | ✅ |
| **Official icons** | `pnpm icons` downloads the current AWS, Azure or GCP package from the official page and copies only the SVGs you reference, unmodified | ✅ |
| **Code** | Line highlighting per click, Magic Move, TypeScript runner, **live Python** with Pyodide (`{monaco-run}`), readable themes and 16px editor | ✅ Python, 📖 Magic Move |
| **Math and text** | LaTeX (KaTeX), Iconify icons, Mermaid with your preset's colors | ✅ |
| **Presenter** | Countdown timer from the brief, click markers in notes, presenter view | 📖 timer and markers compile, not run interactively |
| **Interaction** | Quiz with reveal, draggable elements, zoom, recording, drawing | 📖 drag, recording, drawing |
| **Sharing** | Open Graph (`seoMeta`, `og.png`), PDF export, GitHub Pages workflow plus an offer to create the repo, enable Pages and verify the live site | ✅ |
| **Quality gates** | `pnpm shoot`: font size, WCAG contrast, overflow, overlap, broken images, color-vision variants, refuses a stale build. `pnpm test` for the layout and icon logic | ✅ |

Details and syntax: [`slidev-features.md`](skills/slidev-deck/references/slidev-features.md), a verified showcase deck in [`assets/slides.features.md`](skills/slidev-deck/assets/slides.features.md).

## Example slides

Each snippet is a slide of `slides.md`; the notes (`<!-- -->`) hold what to say, the source and the bridge to the next slide.

**Services as cards** (`assets/components/ServiceGrid.vue`):

```md
---
layout: kicker
kicker: "Services · 1/2"
analogy: "The senses"
---

# Detect and respond

<ServiceGrid :services="[
  { icon: 'Amazon-GuardDuty', name: 'Amazon GuardDuty', role: 'The senses · detect' },
  { icon: 'AWS-Lambda', name: 'AWS Lambda', role: 'The muscle · act', accent: true },
]" />
```

**The pain, quantified** (`StatContrast`):

```md
<StatContrast :left="{ label: 'The attack', value: '0.003 s', sub: 'a script' }"
              :right="{ label: 'The response', value: '4 h 12 min', sub: 'a human' }" />
```

**Run Python in the slide** (`setup/code-runners.ts`, press play):

````md
```python {monaco-run} {autorun:false}
import micropip
await micropip.install("aws-lambda-powertools")
from aws_lambda_powertools import Logger
Logger(service="payments").info("payment received")
```
````

**An interactive Archify diagram**, only the diagram (no page title, toolbar or Export button):

```md
<Embed src="diagrams/powertools.html" title="Lambda with Powertools and the AWS services each tool uses" theme="dark" />
```

**A quiz with a reveal on click:**

```md
---
clicks: 1
---

# What happens when one server is not enough?

<Quiz :options="['Buy a bigger server', 'Add servers on demand', 'Turn traffic away']" :answer="1" why="Elasticity: capacity follows demand." :reveal="$clicks > 0" />

<!--
Wait for 5–10 answers in the chat, then click to reveal. Expected: B.
-->
```

## What's inside

```
.claude-plugin/              # plugin.json + marketplace.json
.mcp.json                    # Excalidraw MCP (optional wireframes)
skills/slidev-deck/
├── SKILL.md                 # runtime instructions for the agent
├── assets/
│   ├── styles/              # clean, terminal, keynote, custom template
│   ├── components/          # Quiz, SpeakerCard, AwsDiagram (+ layout module), ServiceGrid, StepJourney, CodeAnatomy, StatContrast, Embed
│   ├── layouts/             # kicker (section label + analogy badge), agenda
│   ├── setup/               # code-runners.ts (run Python live with Pyodide), monaco.ts, shiki.ts (readable code)
│   ├── scripts/             # icons (official AWS/Azure/GCP), previews (style options), check-diagrams (vs cdk.out), shoot (screenshots + audit), layout tests
│   ├── slides.template.md
│   ├── deploy.yml           # GitHub Pages workflow
│   ├── pnpm-workspace.yaml  # skips the Chromium download in CI
│   └── gitignore            # copied as .gitignore
└── references/              # talk patterns, Slidev cheat sheet, pptx migration, visuals, design direction, narrative, design options
```

All styles share the same CSS tokens (`--bg --fg --muted --accent --panel --line ...`) scoped under `.slidev-layout`, so the components work with any style.

## License

Apache-2.0
