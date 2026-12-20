<script setup lang="ts">
// Two hero numbers side by side (the pain, quantified). `left` is the accent. Figures need a source in the notes.
// Usage: <StatContrast :left="{ label: 'The attack', value: '0.003 s', sub: 'a script' }" :right="{ label: 'The response', value: '4 h 12 min', sub: 'a human' }" />
type Stat = { label: string; value: string; sub?: string }
defineProps<{ left: Stat; right: Stat; vs?: string }>()
</script>

<template>
  <div class="stats">
    <section class="stat accent"><p>{{ left.label }}</p><b>{{ left.value }}</b><span v-if="left.sub">{{ left.sub }}</span></section>
    <span class="vs">{{ vs ?? 'VS' }}</span>
    <section class="stat"><p>{{ right.label }}</p><b>{{ right.value }}</b><span v-if="right.sub">{{ right.sub }}</span></section>
  </div>
</template>

<style scoped>
.stats { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 20px; margin-top: 28px; }
.stat { display: flex; flex-direction: column; gap: 8px; padding: 24px; background: var(--panel); border: 1px solid var(--line); border-radius: 8px; animation: pop 0.5s both ease-out; }
.stat:last-child { animation-delay: 0.2s; }
.stat.accent { border: 2px solid var(--accent); }
p { margin: 0; font: 600 14px var(--font-mono); color: var(--muted); text-transform: uppercase; }
b { font: 700 52px/1 var(--font-display); color: var(--fg); white-space: nowrap; }
.accent b { color: var(--accent); }
span { font-size: 16px; color: var(--muted); }
.vs { font: 700 18px var(--font-mono); color: var(--muted); }
@keyframes pop { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .stat { animation: none; } }
</style>
