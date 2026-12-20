<script setup lang="ts">
// Embeds a standalone HTML file kept in public/ (for example an interactive Archify diagram) at 16:9.
// Usage: <Embed src="diagrams/pipeline.html" title="Pipeline" />   (relative path, never "/diagrams/...")
defineProps<{ src: string; title: string; ratio?: string }>()
</script>

<template>
  <iframe class="embed" :src="`${import.meta.env.BASE_URL}${src}`" :title="title" sandbox="allow-scripts" loading="eager" :style="{ aspectRatio: ratio ?? '16 / 9' }" />
</template>

<style scoped>
.embed { display: block; width: 100%; margin-top: 16px; border: 1px solid var(--line); border-radius: 8px; background: var(--panel); }
</style>
