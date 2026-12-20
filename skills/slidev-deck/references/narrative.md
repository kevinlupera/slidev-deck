# Narrative: content arc and how each slide is shown

Extracted from a delivered 26-slide security talk. Copy the structure and the way content is shown, never its topic, look, or figures.

## Arc

| Block | Slides | Content | Shown as |
|---|---|---|---|
| Opening | cover, speaker, agenda | One-line promise ("Nobody pressed a button") | `cover` + tags, `SpeakerCard`, `agenda` layout |
| Cast | 1–2 | Every service or concept, each with its analogy role | `ServiceGrid` (3 per slide) |
| Problem | 1–2 | The pain, quantified; the external pressure (law, cost, outage) | `StatContrast`, a timeline or table |
| Solution | 1 | The whole system through the analogy, then the flow in order | analogy slide, `StepJourney` |
| Deep dive | 1 per step | One concept per slide: what it does, why it matters | one purpose-built component per slide |
| In code | 1 | The real snippet, 3 steps | `CodeAnatomy` |
| Judgment | 2–3 | Before vs after, safety rules (how to adopt without harm), metrics that prove it | two-column table, rules slide, dashboard component |
| Close | 1–2 | Three actions the audience can take today | `StepJourney` or numbered cards |
| Evidence | optional | Pipeline, IaC structure, internal logic, live demo, result | `AwsDiagram`, screenshots |
| Exit | 2 | Questions, contact | `cover`, `SpeakerCard`-style contact |

## Rules

- ONE analogy for the whole talk. Give every concept a role in it ("The senses", "The brain") and show it as the `role` on cards and the `analogy` badge of the `kicker` layout. List the full mapping in the README.
- Every slide carries a `kicker` (section or step label: `Step 2 · Aggregate`). Steps are numbered the same way everywhere.
- Title = the claim; the component is the evidence. Never a bullet list when a component fits (`references/visuals.md`).
- Problem slides use numbers with a source and an "as of" date in the notes, or no numbers.
- Close with three concrete actions, ordered from cheapest to most involved.
- Notes hold the full narrative of the slide (what to say, the analogy mapping, source, bridge) as in `references/talk-patterns.md`; the slide holds only the claim and the evidence.
- When migrating a `.pptx`, keep its original text at the top of the notes (`Original text (pptx):`) so nothing is lost.

## Kicker vocabulary

`Services · 1/2` · `The problem` · `Legal pressure` · `The solution` · `The flow` · `Step N · <verb>` · `Step N in code` · `Human vs. machine` · `Safe-to-fail` · `Metrics` · `Close` · `Architecture` · `Live` · `Demo` · `Your turn` · `Let's keep talking`
