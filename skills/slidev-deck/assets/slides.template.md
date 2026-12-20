---
# Replace every {{placeholder}}. Delete slide types the brief does not need.
theme: default
title: "{{Talk title}}"
info: "{{One-line description}}"
author: "{{Speaker name}}"
colorSchema: auto # Terminal preset: dark
duration: "{{20min}}" # from the brief; shown in presenter mode
timer: countdown
fonts:
  sans: "{{Body font or Inter}}"
  mono: JetBrains Mono
htmlAttrs:
  lang: "{{es|en}}"
routerMode: hash
favicon: favicon.svg
seoMeta:
  ogTitle: "{{Talk title}}"
  ogDescription: "{{One-line description}}"
  ogImage: "{{https://user.github.io/repo/og.png}}"
  ogUrl: "{{https://user.github.io/repo/}}"
  twitterImage: "{{https://user.github.io/repo/og.png}}"
  twitterCard: summary_large_image
transition: slide-left
layout: cover
block: Opening
minute: 0–1
---

# {{Talk title}}

{{Promise: what the audience takes away}}

<!--
Introduce yourself in 30 seconds. Promise: by the end you can explain {{topic}} with one analogy.
-->

---
block: Opening
minute: 1–2
---

# {{Who am I}}

<SpeakerCard name="{{Speaker name}}" role="{{Role}}" :facts="['{{Fact 1}}', '{{Fact 2}}']" contact="{{@handle}}" />

<!--
Why this topic matters to you, in one sentence. Bridge: "and this talk happens in the chat".
-->

---
block: Opening
minute: 2–4
---

# {{This talk happens in the chat}}

<v-clicks>

- {{Every ~8 minutes I ask you something}}
- {{Answer with one word, letter, or emoji}}
- {{Leave questions in the chat: we read them at the end}}

</v-clicks>

> 💬 {{Icebreaker question}}

<!--
Read 3–4 answers aloud with the name. Confirms the chat works.
-->

---
layout: section
block: "{{Core block}}"
minute: 12
---

# {{Core block title}}

---
layout: agenda
block: Opening
minute: 4–5
---

# {{Agenda}}

1. {{Block 1}}
2. {{Block 2}}
3. {{Block 3}}

---
layout: kicker
kicker: "{{Services · 1/2}}"
block: "{{Core block}}"
minute: 6–8
---

# {{Title as a claim}}

<ServiceGrid :services="[
  { icon: '{{AWS-Lambda}}', name: '{{Lambda}}', role: '{{Analogy role · verb}}', accent: true },
  { icon: '{{Amazon-SNS}}', name: '{{SNS}}', role: '{{Analogy role · verb}}' },
]" />

<!--
Source and "as of" date. Bridge sentence.
-->

---
layout: kicker
kicker: "{{The problem}}"
block: "{{Core block}}"
minute: 8–10
---

# {{The pain, as a claim}}

<StatContrast :left="{ label: '{{A}}', value: '{{figure}}', sub: '{{who}}' }" :right="{ label: '{{B}}', value: '{{figure}}', sub: '{{who}}' }" />

<!--
Source and "as of" date for each figure, or remove the figures.
-->

---
layout: kicker
kicker: "{{The flow}}"
analogy: "{{Analogy role}}"
block: "{{Core block}}"
minute: 10–12
---

# {{Flow as a claim}}

<StepJourney :steps="[
  { verb: '{{Verb}}', service: '{{Service}}', role: '{{Analogy role}}', icon: '{{icon stem}}' },
  { verb: '{{Verb}}', service: '{{Service}}', role: '{{Analogy role}}', icon: '{{icon stem}}' },
]" outcome="{{What the audience should remember}}" />

---
layout: kicker
kicker: "{{Step 1 in code}}"
block: "{{Core block}}"
minute: 12–14
---

# {{What the snippet does}}

<CodeAnatomy file="{{handler.py}}" lang="{{Python}}" :lines="[
  { t: '{{def handler(event, context):}}' },
  { t: '{{    first = ...}}', step: 1 },
  { t: '{{    second = ...}}', step: 2 },
]" :steps="['{{Step 1}}', '{{Step 2}}']" />

---
block: "{{Core block}}"
minute: 14–16
---

# {{Concept}}

- {{Point 1}}
- {{Point 2}}

> 🍳 **{{Analogy label}}:** {{Concept mapped to the analogy thread}}

<!--
Say: {{key sentence}}.
Source: {{url}} (verified {{date}}).
Bridge: {{sentence that opens the next slide}}.
-->

---
clicks: 1
block: "{{Core block}}"
minute: 14–16
---

# {{Quiz question}}

<Quiz :options="['{{Option A}}', '{{Option B}}', '{{Option C}}']" :answer="1" why="{{One-line why}}" :reveal="$clicks > 0" />

<!--
Wait for 5–10 answers in the chat, then click to reveal.
Expected: {{answer}}. Bridge: {{sentence}}.
-->

---
layout: kicker
kicker: "{{Live}}"
block: "{{Core block}}"
minute: 16–18
---

# {{What the audience will see run}}

```python {monaco-run} {autorun:false}
{{print("short snippet from the user's code or the docs")}}
```

<!--
Run it once before the talk (online) so the runtime is cached. Click the play button here.
Delete this slide when the talk has no Python.
-->

---
block: Recap
minute: 50–55
---

# {{Recap}}

<v-clicks>

1. {{Takeaway 1}}
2. {{Takeaway 2}}
3. {{Takeaway 3}}

</v-clicks>

---
layout: end
block: Q&A
minute: 55–60
---

# {{Questions}}

{{Contact link or QR}}

<!--
Read the accumulated chat questions. Close with the contact link.
-->
