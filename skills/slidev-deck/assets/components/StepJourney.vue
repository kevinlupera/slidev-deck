<script setup lang="ts">
// Numbered stages left to right: verb + service + its role in the talk's analogy. Up to 5 steps.
// Usage: <StepJourney :steps="[{ verb: 'Detect', service: 'GuardDuty', role: 'The senses', icon: 'Amazon-GuardDuty' }]" outcome="Nobody pressed a button" />
defineProps<{ steps: { verb: string; service: string; role?: string; icon?: string; provider?: string }[]; outcome?: string }>()
const src = (s: { icon?: string; provider?: string }) => `${import.meta.env.BASE_URL}icons/${s.provider ?? 'aws'}/${s.icon}.svg`
</script>

<template>
  <div class="journey">
    <ol :style="{ gridTemplateColumns: `repeat(${steps.length}, 1fr)` }">
      <li v-for="(s, i) in steps" :key="s.service" :style="{ animationDelay: `${150 + i * 200}ms` }">
        <span class="n">{{ i + 1 }}</span>
        <img v-if="s.icon" :src="src(s)" alt="" />
        <b>{{ s.verb }}</b>
        <span class="svc">{{ s.service }}</span>
        <span v-if="s.role" class="role">{{ s.role }}</span>
      </li>
    </ol>
    <p v-if="outcome" class="outcome">✓ {{ outcome }}</p>
  </div>
</template>

<style scoped>
ol { display: grid; gap: 20px; margin: 28px 0 0; padding: 0; list-style: none; position: relative; }
ol::before { content: ''; position: absolute; left: 4%; right: 4%; top: 15px; border-top: 2px dashed var(--line); }
li { position: relative; display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 0 6px; text-align: center; animation: rise 0.5s both ease-out; }
.n { position: relative; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; background: var(--accent); color: var(--on-accent); font: 700 16px var(--font-mono); }
img { width: 56px; height: 56px; }
b { font-size: 20px; color: var(--fg); }
.svc { font-size: 16px; color: var(--muted); }
.role { font: 600 14px var(--font-mono); color: var(--accent); }
.outcome { margin: 28px 0 0; padding: 10px 16px; display: inline-block; border: 2px solid var(--accent); border-radius: 8px; font: 700 20px var(--font-display); color: var(--fg); background: var(--accent-dim); }
@keyframes rise { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { li { animation: none; } }
</style>
