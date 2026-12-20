<script setup lang="ts">
// Section label above the title + optional analogy badge top-right. Frontmatter: kicker, analogy.
// Usage: layout: kicker / kicker: "Step 1 · Detect" / analogy: "The senses" / analogyLabel: "analogía" (talk language)
const props = withDefaults(defineProps<{ kicker?: string; analogy?: string; analogyLabel?: string }>(), { analogyLabel: 'analogy' })
</script>

<template>
  <div class="slidev-layout kicker-layout">
    <header>
      <p v-if="kicker" class="kicker">{{ kicker }}</p>
      <span v-if="analogy" class="badge"><i>{{ props.analogyLabel }}</i><b>{{ analogy }}</b></span>
    </header>
    <slot />
  </div>
</template>

<style scoped>
header { display: flex; align-items: center; justify-content: space-between; min-height: 28px; margin-bottom: 4px; }
.kicker { margin: 0; font: 700 14px var(--font-mono); letter-spacing: 0.06em; text-transform: uppercase; color: var(--accent); }
.badge { display: inline-flex; align-items: baseline; gap: 8px; padding: 4px 12px; border: 1px solid var(--line); border-left: 3px solid var(--accent); border-radius: 4px; background: var(--panel); }
.badge i { font: 500 14px var(--font-mono); font-style: normal; color: var(--muted); }
.badge b { font: 700 16px var(--font-mono); color: var(--fg); }
</style>
