<script setup lang="ts">
// Diagram as code: <AwsDiagram name="pipeline" /> renders diagrams/pipeline.diagram.json.
// Icons: official AWS Architecture Icons copied unmodified to public/icons/aws/<stem>.svg (scripts/aws-icons.mjs).
// Spec and visual grammar: see the slidev-deck skill, references/visuals.md.
// ponytail: left-to-right layered layout only (rank = longest path, row = spec order).
// Add a top-to-bottom mode or ELK.js when a diagram outgrows ~7 nodes or needs a vertical flow.
import { computed, useId } from 'vue'

type Kind = 'flow' | 'dep' | 'assoc'
interface Node { id: string; label: string; sub?: string; icon?: string; accent?: boolean; cfn?: string }
interface Edge { from: string; to: string; label?: string; kind?: Kind }
interface Spec {
  title: string
  card?: 'tall' | 'wide'
  group?: { label: string; icon?: string }
  legend?: Partial<Record<Kind, string>>
  nodes: Node[]
  edges: Edge[]
}

const props = withDefaults(defineProps<{ name: string; width?: number }>(), { width: 854 })
const specs = import.meta.glob('../diagrams/*.diagram.json', { eager: true, import: 'default' }) as Record<string, Spec>
const uid = useId()
const icon = (stem: string) => `${import.meta.env.BASE_URL}icons/aws/${stem}.svg`

// Projector minimum on the 960px canvas: no text under 14px.
const FS = { label: 16, sub: 14, edge: 14 }
const LH = { label: 20, sub: 18 }

function wrap(text = '', px: number, fs: number, k = 0.56) {
  const max = Math.max(1, Math.floor(px / (fs * k)))
  const lines: string[] = []
  let line = ''
  for (const word of text.split(' ').filter(Boolean)) {
    const next = line ? `${line} ${word}` : word
    if (next.length > max && line) { lines.push(line); line = word } else line = next
  }
  if (line) lines.push(line)
  return lines
}

const view = computed(() => {
  const s = specs[`../diagrams/${props.name}.diagram.json`]
  if (!s) throw new Error(`diagrams/${props.name}.diagram.json not found`)
  const tall = (s.card ?? 'tall') === 'tall'
  const edges = s.edges.map(e => ({ kind: 'flow' as Kind, ...e }))
  const byId = Object.fromEntries(s.nodes.map(n => [n.id, n]))
  for (const e of edges) if (!byId[e.from] || !byId[e.to]) throw new Error(`edge ${e.from}->${e.to}: unknown node`)

  // Rank = longest path over flow/dep edges; nodes linked only by assoc share their partner's rank.
  const ranked = edges.filter(e => e.kind !== 'assoc')
  const rank: Record<string, number> = Object.fromEntries(s.nodes.map(n => [n.id, 0]))
  for (let i = 0; i < s.nodes.length; i++)
    for (const e of ranked) rank[e.to] = Math.max(rank[e.to], rank[e.from] + 1)
  const lone = (id: string) => !ranked.some(e => e.from === id || e.to === id)
  for (const e of edges.filter(e => e.kind === 'assoc')) {
    if (lone(e.to)) rank[e.to] = rank[e.from]
    else if (lone(e.from)) rank[e.from] = rank[e.to]
  }
  const ranks = Math.max(...Object.values(rank)) + 1
  // Nodes without any edge go to a bottom row so no edge has to cross them.
  const isolated = s.nodes.filter(n => !edges.some(e => e.from === n.id || e.to === n.id))
  const used = Array(ranks).fill(0)
  const row: Record<string, number> = {}
  for (const n of s.nodes) if (!isolated.includes(n)) row[n.id] = used[rank[n.id]]++
  const linkedRows = Math.max(...used)
  isolated.forEach((n, i) => { rank[n.id] = i % ranks; row[n.id] = linkedRows + Math.floor(i / ranks) })
  const rows = linkedRows + Math.ceil(isolated.length / ranks)

  const kinds = [...new Set(edges.map(e => e.kind))].filter(k => s.legend?.[k])
  const pad = s.group ? 18 : 0
  const top = pad + (s.group || kinds.length ? 34 : 0)
  const avail = props.width - 2 * pad
  const minGap = tall ? 64 : 72
  const w = Math.floor(Math.min(tall ? 150 : 240, (avail - (ranks - 1) * minGap) / ranks))
  const gap = ranks > 1 ? (avail - ranks * w) / (ranks - 1) : 0
  const textW = tall ? w - 12 : w - 68

  const nodes = s.nodes.map(n => ({
    ...n,
    lines: wrap(n.label, textW, FS.label, 0.6),
    subLines: wrap(n.sub, textW, FS.sub, 0.52),
    rank: rank[n.id],
  }))
  const textH = Math.max(...nodes.map(n => n.lines.length * LH.label + n.subLines.length * LH.sub))
  const h = tall ? 12 + 40 + 8 + textH + 10 : Math.max(60, 16 + textH + 16)
  const gapY = tall ? 32 : 22
  const placed = nodes.map(n => ({ ...n, x: pad + n.rank * (w + gap), y: top + row[n.id] * (h + gapY) }))
  const at = Object.fromEntries(placed.map(n => [n.id, n]))

  // Spread ports when several edges leave or enter the same side.
  const portY = (id: string, side: 'out' | 'in', e: Edge) => {
    const list = ranked.filter(x => (side === 'out' ? x.from : x.to) === id)
    const i = list.indexOf(e)
    return at[id].y + h / 2 + (i - (list.length - 1) / 2) * 18
  }

  // One label per source: a fan-out of edges with the same label shows it once.
  const shown = new Set<string>()
  const paths = edges.map((e) => {
    const label = e.label && !shown.has(`${e.from}|${e.label}`) ? (shown.add(`${e.from}|${e.label}`), e.label) : undefined
    const a = at[e.from]
    const b = at[e.to]
    if (e.kind === 'assoc') {
      const [up, down] = a.y < b.y ? [a, b] : [b, a]
      const x = up.x + w / 2
      return { ...e, label, d: `M ${x} ${up.y + h} V ${down.y}`, lx: x + 8, ly: (up.y + h + down.y) / 2 + 5, anchor: 'start', labelLines: [label ?? ''] }
    }
    const sx = a.x + w
    const ex = b.x
    const ey = portY(e.to, 'in', e)
    let sy = portY(e.from, 'out', e)
    if (Math.abs(sy - ey) <= 18) sy = ey // same row: straight line, no small jog
    if (sy === ey) return { ...e, label, d: `M ${sx} ${sy} H ${ex}`, lx: (sx + ex) / 2, ly: sy - 10, anchor: 'middle', labelLines: wrap(label, ex - sx - 8, FS.edge, 0.6) }
    // Bent edge: label sits right of the vertical segment, in the gap between rows.
    // ponytail: assumes adjacent rows; a label could hit a card when an edge spans several rows.
    const bend = ex - Math.min(gap / 2, 28)
    return { ...e, label, d: `M ${sx} ${sy} H ${bend} V ${ey} H ${ex}`, lx: bend + 8, ly: (sy + ey) / 2 + 5, anchor: 'start', labelLines: [label ?? ''] }
  })

  const contentH = top + rows * h + (rows - 1) * gapY + pad
  // Legend sits right-aligned in the header row.
  let lx = props.width - pad
  const legend = kinds.slice().reverse().map((k) => {
    lx -= 46 + s.legend![k]!.length * 8.4 + 18
    return { k, x: lx + 18, text: s.legend![k] }
  }).reverse()
  return {
    s, w, h, nodes: placed, paths, legend,
    height: contentH,
    groupBox: s.group ? { x: 1, y: 1, w: props.width - 2, h: contentH - 2 } : null,
  }
})
</script>

<template>
  <svg class="aws-diagram" :width="width" :height="view.height" :viewBox="`0 0 ${width} ${view.height}`" role="img" :aria-label="view.s.title">
    <title>{{ view.s.title }}</title>
    <defs>
      <marker v-for="k in ['flow', 'dep']" :id="`${uid}-${k}`" :key="k" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" :class="`head-${k}`" />
      </marker>
    </defs>

    <g v-if="view.groupBox" class="group">
      <rect :x="view.groupBox.x" :y="view.groupBox.y" :width="view.groupBox.w" :height="view.groupBox.h" rx="6" />
      <image v-if="view.s.group?.icon" :href="icon(view.s.group.icon)" x="1" y="1" width="28" height="28" />
      <text :x="view.s.group?.icon ? 38 : 14" y="20">{{ view.s.group?.label }}</text>
    </g>

    <g v-for="(p, i) in view.paths" :key="`e${i}`" class="edge" :class="p.kind" :style="{ animationDelay: `${(view.nodes.find(n => n.id === p.to)!.rank + 0.5) * 140}ms` }">
      <path :d="p.d" :marker-end="p.kind === 'assoc' ? undefined : `url(#${uid}-${p.kind})`" />
      <text v-if="p.label" :x="p.lx" :y="p.ly" :text-anchor="p.anchor">
        <tspan v-for="(l, j) in p.labelLines" :key="j" :x="p.lx" :dy="j ? 17 : 0">{{ l }}</tspan>
      </text>
    </g>

    <g v-for="n in view.nodes" :key="n.id" class="node" :class="{ accent: n.accent }" :style="{ animationDelay: `${n.rank * 140}ms` }">
      <rect :x="n.x" :y="n.y" :width="view.w" :height="view.h" rx="6" />
      <template v-if="view.s.card !== 'wide'">
        <image v-if="n.icon" :href="icon(n.icon)" :x="n.x + view.w / 2 - 20" :y="n.y + 12" width="40" height="40" />
        <text class="label" text-anchor="middle">
          <tspan v-for="(l, j) in n.lines" :key="j" :x="n.x + view.w / 2" :y="n.y + 76 + j * 20">{{ l }}</tspan>
        </text>
        <text class="sub" text-anchor="middle">
          <tspan v-for="(l, j) in n.subLines" :key="j" :x="n.x + view.w / 2" :y="n.y + 76 + n.lines.length * 20 + j * 18">{{ l }}</tspan>
        </text>
      </template>
      <template v-else>
        <image v-if="n.icon" :href="icon(n.icon)" :x="n.x + 14" :y="n.y + view.h / 2 - 20" width="40" height="40" />
        <text class="label">
          <tspan v-for="(l, j) in n.lines" :key="j" :x="n.x + (n.icon ? 66 : 14)" :y="n.y + view.h / 2 - ((n.lines.length + n.subLines.length) * 19) / 2 + 15 + j * 20">{{ l }}</tspan>
        </text>
        <text class="sub">
          <tspan v-for="(l, j) in n.subLines" :key="j" :x="n.x + (n.icon ? 66 : 14)" :y="n.y + view.h / 2 - ((n.lines.length + n.subLines.length) * 19) / 2 + 15 + (n.lines.length + j) * 19">{{ l }}</tspan>
        </text>
      </template>
    </g>

    <g v-for="l in view.legend" :key="l.k" class="legend edge" :class="l.k">
      <path :d="`M ${l.x} 15 h 36`" :marker-end="l.k === 'assoc' ? undefined : `url(#${uid}-${l.k})`" />
      <text :x="l.x + 46" y="20">{{ l.text }}</text>
    </g>
  </svg>
</template>

<style scoped>
.aws-diagram { display: block; overflow: visible; margin-top: 18px; }
.group rect { fill: none; stroke: var(--line); stroke-dasharray: 4 4; }
.group text { fill: var(--muted); font: 600 14px var(--font-mono); }
.node rect { fill: var(--panel); stroke: var(--line); stroke-width: 1.5; }
.node.accent rect { stroke: var(--accent); stroke-width: 2; }
.label { fill: var(--fg); font: 700 16px var(--font-body); }
.sub { fill: var(--muted); font: 400 14px var(--font-body); }
.edge path { fill: none; stroke-width: 2; }
.edge text { fill: var(--muted); font: 500 14px var(--font-mono); }
.edge.flow path { stroke: var(--fg); }
.edge.dep path { stroke: var(--muted); stroke-dasharray: 6 5; }
.edge.assoc path { stroke: var(--muted); stroke-dasharray: 2 5; stroke-linecap: round; }
.head-flow { fill: var(--fg); }
.head-dep { fill: var(--muted); }
.node, .edge:not(.legend) { animation: show 0.5s both ease-out; }
@keyframes show { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .node, .edge { animation: none; } }
</style>
