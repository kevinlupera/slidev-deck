# slidev-deck

[![skills.sh](https://skills.sh/b/kevinlupera/slidev-deck)](https://skills.sh/kevinlupera/slidev-deck)

An agent skill that builds interactive talk decks with [Slidev](https://sli.dev). It **asks for the visual style first**, then scaffolds the project, writes the slides with speaker notes and audience interaction, and checks that the deck builds.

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

Publish: the scaffold includes the Pages workflow; the skill offers to create the repo, enable Pages and verify the live site (it asks first).

Run the result:

```bash
pnpm install
pnpm dev      # http://localhost:3030, presenter view at /presenter
pnpm build    # static site in dist/
pnpm export   # PDF; needs Chromium: node node_modules/playwright-chromium/cli.js install chromium-headless-shell
```

## Example

A quiz slide generated from `assets/slides.template.md`:

```md
---
clicks: 1
block: Cloud basics
minute: 14–16
---

# What happens when one server is not enough?

<Quiz :options="['Buy a bigger server', 'Add servers on demand', 'Turn traffic away']" :answer="1" why="Elasticity: capacity follows demand." :reveal="$clicks > 0" />

<!--
Wait for 5–10 answers in the chat, then click to reveal.
Expected: B. Bridge: "and what does that cost?"
-->
```

The first click shows the correct option and the one-line explanation.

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
