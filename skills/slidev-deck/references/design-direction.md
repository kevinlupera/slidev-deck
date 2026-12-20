# Design direction: plan, tells, self-critique

Applies before any CSS or component is written, and again after `pnpm shoot`.

## Role

Act as the design lead of this talk. Ground every choice in the talk's subject, its audience, and the one claim each slide must leave behind. If the brief does not name a concrete subject, propose one (topic, audience, primary job of the deck) and confirm it before designing.

## Design plan (write it, show it, then build)

| Item | Content |
|---|---|
| Palette | 4–6 named hex values, each mapped to a token: `--bg --fg --muted --accent --panel --line` |
| Type | One display + one body family (or one family, two weights); sizes on the 960px canvas |
| Layout principles | 2–3 rules that every layout obeys (alignment, margins, density) |
| Signature move | ONE deliberate bold choice (cover, a recurring frame, a color flip). Spend boldness in one place |

Review the plan against the brief, rewrite every generic choice (default indigo, default system font, "clean and modern"), then present it together with the storyboard.

## Tells to avoid

- Gradient text; emoji as bullets; decorative stock icons.
- A tracked ALL-CAPS eyebrow above every title.
- Accenting one word of every title.
- Everything centered; three identical cards on every slide.
- Animations that only decorate (keep mount reveals, CSS-only).

## Copy

- Title = full assertion in sentence case, active voice.
- No hedging ("might", "can potentially"); no apologetic or filler microcopy.

## Quality floor

- Text >= 14px, WCAG contrast, at most ~7 nodes per diagram (see `visuals.md`).
- Mount animations disabled under `prefers-reduced-motion`.
- Visible focus on interactive components (`Quiz`).

## Self-critique (after `pnpm shoot`)

1. Open the shots next to the approved plan.
2. Check each slide against the tells list and the signature move (present once, not everywhere).
3. Fix, rerun `pnpm shoot`, and report what changed.
