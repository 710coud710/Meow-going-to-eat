<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: number | string
    color?: string
  }>(),
  {
    size: 20,
    color: 'currentColor',
  }
)
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 28 28" aria-hidden="true" class="figma-paw-svg">
    <ellipse cx="14" cy="18" rx="7" ry="6" :fill="color" />
    <circle cx="6.5" cy="12" r="3" :fill="color" />
    <circle cx="12" cy="7.5" r="3" :fill="color" />
    <circle cx="18.2" cy="8.5" r="3" :fill="color" />
    <circle cx="22" cy="14" r="3" :fill="color" />
  </svg>
</template>

<style scoped>
.figma-paw-svg {
  display: inline-block;
  vertical-align: middle;
}
</style>
