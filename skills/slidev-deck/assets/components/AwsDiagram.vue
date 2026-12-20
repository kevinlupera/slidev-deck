<script setup lang="ts">
// Diagram as code: <AwsDiagram name="pipeline" /> renders diagrams/pipeline.diagram.json.
// Layout lives in ./aws-diagram-layout.mjs (pure, tested); this file only draws it.
// Icons: official cloud icons copied unmodified to public/icons/<provider>/<stem>.svg (scripts/icons.mjs); provider = node.provider ?? spec.provider ?? 'aws'.
// Spec and visual grammar: see the slidev-deck skill, references/visuals.md.
import { computed, useId } from 'vue'
import { layout } from './aws-diagram-layout.mjs'

const props = withDefaults(defineProps<{ name: string; width?: number }>(), { width: 854 })
const specs = import.meta.glob('../diagrams/*.diagram.json', { eager: true, import: 'default' }) as Record<string, any>
const uid = useId()
const icon = (stem: string, provider?: string) => `${import.meta.env.BASE_URL}icons/${provider ?? spec.value.provider ?? 'aws'}/${stem}.svg`

const spec = computed(() => {
  const s = specs[`../diagrams/${props.name}.diagram.json`]
  if (!s) throw new Error(`diagrams/${props.name}.diagram.json not found`)
  return s
})
const view = computed(() => layout(spec.value, props.width))
</script>

<template>
  <svg class="aws-diagram" :width="width" :height="view.height" :viewBox="`0 0 ${width} ${view.height}`" role="img" :aria-label="spec.title">
    <title>{{ spec.title }}</title>
    <defs>
      <marker v-for="k in ['flow', 'dep']" :id="`${uid}-${k}`" :key="k" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" :class="`head-${k}`" />
      </marker>
    </defs>

    <g v-if="view.groupBox" class="group">
      <rect :x="view.groupBox.x" :y="view.groupBox.y" :width="view.groupBox.w" :height="view.groupBox.h" rx="6" />
      <image v-if="spec.group?.icon" :href="icon(spec.group.icon)" x="1" y="1" width="28" height="28" />
      <text :x="spec.group?.icon ? 38 : 14" y="20">{{ spec.group?.label }}</text>
    </g>

    <g v-for="p in view.paths" :key="`e${p.i}`" class="edge" :class="p.kind" :style="{ animationDelay: `${p.delay}ms` }">
      <path :d="p.d" :marker-end="p.kind === 'assoc' ? undefined : `url(#${uid}-${p.kind})`" />
      <text v-if="p.label" :x="p.lx" :y="p.ly" :text-anchor="p.anchor">
        <tspan v-for="(l, j) in p.labelLines" :key="j" :x="p.lx" :dy="j ? 17 : 0">{{ l }}</tspan>
      </text>
    </g>

    <g v-for="n in view.nodes" :key="n.id" class="node" :class="{ accent: n.accent }" :style="{ animationDelay: `${n.rank * 140}ms` }">
      <rect :x="n.x" :y="n.y" :width="view.w" :height="view.h" rx="6" />
      <image v-if="n.iconBox" :href="icon(n.icon, n.provider)" :x="n.iconBox.x" :y="n.iconBox.y" width="40" height="40" />
      <text :text-anchor="n.anchor">
        <tspan v-for="(l, j) in n.text" :key="j" :class="l.cls" :x="n.textX" :y="l.y">{{ l.t }}</tspan>
      </text>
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
