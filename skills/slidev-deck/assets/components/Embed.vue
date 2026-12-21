<script setup lang="ts">
// Embeds a standalone HTML file kept in public/ (for example an interactive Archify diagram), scaled to fit a fixed box.
// Usage: <Embed src="diagrams/pipeline.html" title="Pipeline" />   (relative path, never "/diagrams/...")
// The page renders at 1/scale of its natural size (default 1.8x, shown at 0.55) inside a `height`px box, so a full page with
// header and toolbar fits under the slide title. Lower `scale` to show more of the page, raise it to enlarge the content.
const props = withDefaults(defineProps<{ src: string; title: string; height?: number; scale?: number }>(), { height: 360, scale: 0.55 })
const base = import.meta.env.BASE_URL // import.meta is not allowed inside a Vue template
</script>

<template>
  <div class="embed" :style="{ height: `${props.height}px` }">
    <iframe
      :src="`${base}${src}`"
      :title="title"
      sandbox="allow-scripts"
      loading="eager"
      :style="{ width: `${100 / props.scale}%`, height: `${props.height / props.scale}px`, transform: `scale(${props.scale})` }"
    />
  </div>
</template>

<style scoped>
.embed { margin-top: 12px; overflow: hidden; border: 1px solid var(--line); border-radius: 8px; background: var(--panel); }
iframe { display: block; border: 0; transform-origin: top left; }
</style>
