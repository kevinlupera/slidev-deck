<script setup lang="ts">
// Annotated code: a short snippet on the left, numbered labels on the right, linked by color-free numbers.
// Usage: <CodeAnatomy file="handler.py" lang="Python" :lines="[{ t: 'def handler(event, context):' }, { t: '    id = event[\'id\']', step: 1 }]" :steps="['Identify', 'Isolate', 'Report']" />
// Keep it to ~8 lines and 3 steps; the real source must come from the user's code or docs.
defineProps<{ file: string; lang?: string; lines: { t: string; step?: number }[]; steps: string[] }>()
</script>

<template>
  <div class="anat">
    <section class="editor">
      <header><span>{{ file }}</span><em v-if="lang">{{ lang }}</em></header>
      <pre><code><span v-for="(l, i) in lines" :key="i" class="row" :class="{ hot: l.step }"><i>{{ i + 1 }}</i><span class="t">{{ l.t }}</span><b v-if="l.step" class="tag">{{ l.step }}</b>
</span></code></pre>
    </section>
    <ol>
      <li v-for="(s, i) in steps" :key="s" :style="{ animationDelay: `${300 + i * 250}ms` }"><span class="n">{{ i + 1 }}</span>{{ s }}</li>
    </ol>
  </div>
</template>

<style scoped>
.anat { display: grid; grid-template-columns: 1.7fr 1fr; gap: 28px; align-items: start; margin-top: 20px; }
.editor { background: var(--panel); border: 1px solid var(--line); border-radius: 8px; overflow: hidden; }
header { display: flex; justify-content: space-between; padding: 8px 14px; border-bottom: 1px solid var(--line); font: 600 14px var(--font-mono); color: var(--muted); }
header em { font-style: normal; color: var(--accent); }
pre { margin: 0; padding: 12px 0; background: transparent; }
code { display: block; font: 400 16px/1.7 var(--font-mono); color: var(--fg); }
.row { display: flex; align-items: baseline; gap: 12px; padding: 0 14px 0 0; border-left: 3px solid transparent; white-space: pre; }
.row i { width: 36px; text-align: right; font-style: normal; color: var(--muted); }
.row.hot { border-left-color: var(--accent); background: var(--accent-dim); }
.tag { margin-left: auto; display: grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; background: var(--accent); color: var(--on-accent); font: 700 14px var(--font-mono); }
ol { margin: 0; padding: 0; list-style: none; display: grid; gap: 14px; }
li { display: flex; align-items: center; gap: 12px; padding: 12px 14px; background: var(--panel); border: 1px solid var(--line); border-radius: 8px; font-size: 20px; font-weight: 700; color: var(--fg); animation: rise 0.5s both ease-out; }
.n { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: var(--accent); color: var(--on-accent); font: 700 16px var(--font-mono); }
@keyframes rise { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { li { animation: none; } }
</style>
