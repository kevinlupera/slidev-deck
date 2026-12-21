<script setup lang="ts">
// Embeds a standalone HTML file kept in public/ (for example an interactive Archify diagram), scaled into a fixed box.
// Usage: <Embed src="diagrams/pipeline.html" title="Pipeline" theme="dark" />   (relative path, never "/diagrams/...")
// `?embed=1` is Archify's embed mode: it hides the page header, title, toolbar and export button and keeps only the diagram,
// so the slide title is the only title. `theme` ("light" | "dark") matches the deck. Set `embed` to false for other pages.
// The page renders at 1/scale of its natural size inside a `height`px box; lower `scale` to show more, raise it to enlarge.
const props = withDefaults(
  defineProps<{ src: string; title: string; height?: number; scale?: number; theme?: 'light' | 'dark'; embed?: boolean }>(),
  { height: 360, scale: 0.8, embed: true },
)
const base = import.meta.env.BASE_URL // import.meta is not allowed inside a Vue template
const params = [props.embed ? 'embed=1' : '', props.theme ? `theme=${props.theme}` : ''].filter(Boolean).join('&')
const url = `${base}${props.src}${params ? (props.src.includes('?') ? '&' : '?') + params : ''}`
</script>

<template>
  <div class="embed" :style="{ height: `${height}px` }">
    <iframe
      :src="url"
      :title="title"
      sandbox="allow-scripts"
      loading="eager"
      :style="{ width: `${100 / scale}%`, height: `${height / scale}px`, transform: `scale(${scale})` }"
    />
  </div>
</template>

<style scoped>
.embed { margin-top: 12px; overflow: hidden; border: 1px solid var(--line); border-radius: 8px; background: var(--panel); }
iframe { display: block; border: 0; transform-origin: top left; }
</style>
