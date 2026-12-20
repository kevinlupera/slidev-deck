<script setup lang="ts">
// 3-4 service cards: official icon, one-word role from the talk's analogy, service name. One `accent` card per slide.
// Usage: <ServiceGrid :services="[{ icon: 'AWS-Lambda', name: 'AWS Lambda', role: 'Muscle · execute', accent: true }]" />
// Icons: public/icons/<provider>/<icon>.svg (pnpm icons); list the stems in icons.json.
defineProps<{ services: { icon: string; provider?: string; name: string; role: string; accent?: boolean }[] }>()
const src = (s: { icon: string; provider?: string }) => `${import.meta.env.BASE_URL}icons/${s.provider ?? 'aws'}/${s.icon}.svg`
</script>

<template>
  <div class="grid" :style="{ gridTemplateColumns: `repeat(${services.length}, 1fr)` }">
    <article v-for="(s, i) in services" :key="s.name" class="card" :class="{ accent: s.accent }" :style="{ animationDelay: `${150 + i * 180}ms` }">
      <span class="idx">{{ String(i + 1).padStart(2, '0') }}</span>
      <img :src="src(s)" alt="" />
      <p class="role">{{ s.role }}</p>
      <h3>{{ s.name }}</h3>
    </article>
  </div>
</template>

<style scoped>
.grid { display: grid; gap: 24px; margin-top: 24px; }
.card { position: relative; display: flex; flex-direction: column; gap: 10px; padding: 22px 20px 20px; background: var(--panel); border: 1px solid var(--line); border-radius: 8px; animation: pop 0.5s both ease-out; }
.card.accent { border: 2px solid var(--accent); }
.idx { position: absolute; top: 12px; right: 14px; font: 600 14px var(--font-mono); color: var(--muted); }
img { width: 72px; height: 72px; }
.role { margin: 0; font: 600 14px var(--font-mono); color: var(--accent); }
h3 { margin: 0; font-size: 22px; line-height: 1.2; color: var(--fg); }
@keyframes pop { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .card { animation: none; } }
</style>
