<script setup lang="ts">
// Numbered agenda: write the title as `# Agenda` and the items as a markdown ordered list.
</script>

<template>
  <div class="slidev-layout agenda"><slot /></div>
</template>

<style scoped>
.agenda :deep(ol) { counter-reset: item; list-style: none; margin: 24px 0 0; padding: 0; display: grid; gap: 10px; }
.agenda :deep(li) { counter-increment: item; display: flex; align-items: center; gap: 16px; font-size: 24px; color: var(--fg); }
.agenda :deep(li)::before { content: counter(item); display: grid; place-items: center; flex: none; width: 36px; height: 36px; border-radius: 50%; background: var(--accent); color: var(--on-accent); font: 700 18px var(--font-mono); }
.agenda :deep(li)::marker { content: ''; }
</style>
