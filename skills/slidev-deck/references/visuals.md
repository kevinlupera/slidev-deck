# Visual design: storyboard, grammar, diagrams as code, validation

Applies to every content slide. Content arc: `references/narrative.md`. Learned from rebuilding the architecture slides of a delivered AWS talk.

## Style references: sample the raw material

- Ask for screenshots or URLs of the reference, never accept only an adjective ("dark", "clean").
- Screenshot: read the image and sample background, foreground, accent, and line colors plus font families and sizes.
- URL: render it (browser tool) and read computed styles of body, headings, and accents.
- Show the derived tokens (`--bg --fg --muted --accent --panel --line`, fonts) before writing CSS.

## Storyboard gate (STOP before building)

One row per slide; the user approves it before any component is written:

| # | Claim (title as a full assertion) | Visual type | Why this type | Source of the content |
|---|---|---|---|---|
| 12 | GuardDuty triggers the response without a human | Flow diagram | Sequence of services over time | `cdk.out` + rule pattern |

- Title = the claim the audience must retain in 5 seconds (assertion-evidence); the visual is the evidence.
- Never choose the visual type without this approval; offer one alternative per row when the choice is close.

## Design sketches (Excalidraw MCP, optional)

When the `excalidraw` MCP tools are available, sketch wireframes before building, so the user approves the look and not only a table:

1. Call `read_me` once, then `create_view` with one sketch per key slide (cover, one content slide per visual type, closing). Use the approved palette names and the 960x540 proportion.
2. Sketches are throwaway wireframes: boxes, titles as full assertions, and where the visual goes. No final icons or colors beyond the design plan.
3. If the user cannot see the view in this runtime, describe each sketch in the reply (layout, hierarchy, where the signature move sits) and ask for approval on that.
4. Never ship the sketches in the deck; the built slide uses the deck tokens and `AwsDiagram`. If the tools are absent, use the storyboard table alone.

## Visual vocabulary (claim → type)

Based on the FT Visual Vocabulary. Pick by what the claim compares:

| Claim is about | Visual type | Slidev building block |
|---|---|---|
| Steps or events in order | Flow diagram | `AwsDiagram` (flow edges) |
| What depends on / deploys before what | Dependency diagram | `AwsDiagram` (dep edges) |
| Where things live (account, region, VPC) | Architecture with groups | `AwsDiagram` + `group` |
| Change over time | Line chart or timeline | Component with SVG |
| Magnitude, one number | Big number + context line | Layout text |
| Ranking or comparison | Sorted bar chart | Component with SVG |
| Part of a whole | Stacked bar (avoid pies over 3 parts) | Component with SVG |
| Before vs after, us vs them | Two-column comparison | `two-cols` layout |
| The pain, quantified | Two hero numbers | `StatContrast` |
| A cast of services, each with a role | Cards with icon and role | `ServiceGrid` |
| Stages with the service of each | Numbered journey | `StepJourney` |
| What a snippet does, in 3 steps | Annotated code | `CodeAnatomy` |

## Visual grammar (same in every diagram)

| Element | Meaning | Rendering |
|---|---|---|
| Card | One deployable thing | `--panel` fill, `--line` border, official icon |
| Accent card | The protagonist of the slide (one per slide) | `--accent` border, 2px |
| `flow` edge | Event or data moves now | Solid `--fg` arrow |
| `dep` edge | Prerequisite → dependent (deploy order) | Dashed `--muted` arrow |
| `assoc` edge | Related, no direction | Dotted `--muted` line |
| Group | Account / region boundary | Dashed `--line` box, official group icon top-left |

- Color never carries meaning alone: the accent also changes border width; edges differ by dash pattern.
- A legend appears when a slide mixes edge kinds (`legend` in the spec, in the talk language).

## Legibility on a projector (960px canvas)

- No text under 14px; diagram labels 16px, sublabels and edge labels 14px.
- At most ~7 nodes per diagram; split into two slides instead of shrinking.
- WCAG contrast: 4.5:1 for text, 3:1 for text ≥ 24px (or ≥ 18.66px bold).
- Keep tokens together with a non-breaking space (`≥\u00a07`) so a line never starts with an orphan.
- Mount animations only; respect `prefers-reduced-motion`; export with `--wait 3000`.

## Diagrams as code

Spec in `diagrams/<name>.diagram.json`, rendered by `<AwsDiagram name="<name>" />` (asset `components/AwsDiagram.vue`; its layout is the pure module `components/aws-diagram-layout.mjs`, pinned by `pnpm test`):

```json
{
  "title": "Accessible one-sentence description of the diagram",
  "card": "tall | wide",
  "group": { "label": "AWS account · region", "icon": "AWS-Account_32" },
  "legend": { "flow": "event", "dep": "deploys before", "assoc": "configures" },
  "nodes": [{ "id": "lambda", "label": "Lambda", "sub": "isolates EC2", "icon": "AWS-Lambda", "accent": true, "cfn": "AWS::Lambda::Function" }],
  "edges": [{ "from": "eventbridge", "to": "lambda", "label": "triggers", "kind": "flow" }]
}
```

- Layout is left to right: rank = longest path over `flow`/`dep` edges; row = order in `nodes`. Order nodes so the main path comes first (row 0).
- `tall` cards (icon above text) suit ≤ 5 ranks with sublabels; `wide` cards (icon left) suit long names like stack ids.
- Nodes without edges go to a bottom row; `assoc`-only nodes sit under their partner.
- `cfn` ties a node to a CloudFormation type so `pnpm check-diagrams` can verify it.
- A word too long for its card widens every card (down to 40px gaps); if it still cannot fit, rendering fails with "shorten it or split the diagram" instead of overflowing.

## Icons

- Only official packages, fetched by `pnpm icons` (page links resolved at run time, downloaded to a temp dir, only referenced SVGs copied byte for byte to `public/icons/<provider>/<stem>.svg`):

| Provider | Page | Stem | Notes |
|---|---|---|---|
| `aws` | https://aws.amazon.com/architecture/icons/ | `AWS-Lambda` → `Arch_AWS-Lambda_48.svg`; group `AWS-Account_32` | Quarterly release |
| `azure` | https://learn.microsoft.com/azure/architecture/icons/ | `Function-Apps` → `10029-icon-service-Function-Apps.svg` | Terms: architecture diagrams, training, documentation |
| `gcp` | https://cloud.google.com/icons | `Cloud-Run` (product folder) | Core products only (about 19); other products need a manual package |

- Spec: `"provider": "azure"` at the top level or per node (default `aws`); icons for components (`ServiceGrid`, `StepJourney`) go in `icons.json`: `{ "aws": ["AWS-Lambda"], "gcp": ["Cloud-Run"] }`.
- Stems are the package names, not abbreviations: `Amazon-Simple-Notification-Service`, not `Amazon-SNS`. `pnpm icons` fails naming every stem it cannot find, and `pnpm shoot` fails on any broken image.
- Offline or blocked: unzip the package yourself and run `pnpm icons <provider> --from <dir>`.
- Never recolor, crop, or redraw icons. The AWS page grants use "to create architecture diagrams"; Azure "in architectural diagrams, training materials, or documentation"; the Google page states no terms in the text, so read its site terms and credit Google Cloud in the README. Re-check each page before each event.
- Hand-drawn third-party sets (e.g. Excalidraw libraries) only when the user names them; credit the source in the README.

## Source of truth

- If the talk has a CDK app, run `cdk synth` there and `pnpm check-diagrams <path/to/cdk.out>` here. It fails when a stack or dependency is missing or extra, or a node's `cfn` type is in no template.
- Read the real resource definitions (rule patterns, env vars) before writing labels. A delivered deck drew GuardDuty → Security Hub → EventBridge, but the rule's `source` was `aws.guardduty`; the diagram must show the code's path and the notes must say so.

## Tool choice

| Tool | Use when | Trade-off |
|---|---|---|
| `AwsDiagram` + JSON spec (default) | AWS architecture or flow inside the deck | Animatable, uses deck tokens, diffable, checked against `cdk.out`; LR layout only, ~7 nodes |
| `awsdac` (awslabs/diagram-as-code) | A static PNG for docs or a quick draft from YAML or a CloudFormation template | Go/brew install, PNG output, not themed or animated |
| Mermaid (built into Slidev) | Generic flowcharts or sequences with no AWS icons | Zero setup; weak layout control, generic look |
| Excalidraw (library + render script) | The style is explicitly hand-drawn | Third-party icons, needs Chromium render, JSON hard to review |

Add rough.js (sketch strokes) or ELK.js (auto-layout) only when the style or a diagram over ~7 nodes requires it.

## Validation (evidence, not opinion)

1. `pnpm check-diagrams <cdk.out>` → exit 0.
2. `pnpm build && pnpm shoot [slides]` → `shots/NN.png` plus protanopia, deuteranopia, tritanopia, and achromatopsia variants, `shots/sheet.png` (contact sheet), and `shots/report.json`. Exit 1 on text under 14px, failing or unreadable contrast (translucent tints and translucent text are composited; an unparseable paint is reported, never assumed fine), text off the slide, text overflowing its bordered or filled box or its SVG card, or text on top of other text (the `global-top.vue` footer included). Exit 2 when it would audit nothing: no slides found (needs `routerMode: hash` and a fresh build) or an argument that is not a slide number. Text inside images is not measured, which is one more reason to draw diagrams as code.
3. Read `shots/sheet.png`: it catches what the audit cannot (crowding, misaligned rows, unreadable screenshots).
4. Five-second test: someone who does not know the talk looks at `shots/NN.png` and states the claim. If they cannot, change the visual, not the title.

## Raising text to the 14px minimum on an existing deck

- Never bump every `font-size` and stop: components laid out with fixed pixel coordinates overflow, wrap, and collide.
- Bump, then run `pnpm shoot` and diff its layout issues against the base commit built in a `mktemp -d` copy; every new issue is a regression to fix.
- Fix per component in this order: let grids shrink (`minmax(0, 1fr)`), widen the narrow column and move its connectors, shrink decorative art, wrap code on purpose (`white-space: pre` with an explicit `\n` from script, since Vue condenses template whitespace), truncate identifiers with `text-overflow: ellipsis`, give wrapping labels a two-line `min-height` so rows stay aligned, and only then shorten copy.
- Raise muted text colors until they pass 4.5:1 on their panel (`#6b6b6b` on black fails at 3.94:1; `#8a8a8a` passes).
