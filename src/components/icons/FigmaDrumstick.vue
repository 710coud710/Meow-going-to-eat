<script setup lang="ts">
withDefaults(
  defineProps<{
    dark?: boolean
  }>(),
  {
    dark: false,
  }
)
</script>

<template>
  <svg class="food-svg" viewBox="0 0 58 46" aria-hidden="true">
    <path
      d="M17 31 8 39M10 34l-5-2M13 38l-1 5"
      fill="none"
      stroke="#f8ecd8"
      stroke-linecap="round"
      stroke-width="5"
    />
    <path
      d="M20 33c-7-5-9-12-5-19C19 6 30 4 39 8c8 4 9 13 4 20-6 8-16 10-23 5Z"
      :fill="dark ? '#ca704d' : '#e77e55'"
      stroke="#382d29"
      stroke-width="2.5"
    />
    <path
      d="M22 13c4-3 10-3 14 0"
      fill="none"
      opacity=".55"
      stroke="#ffd2aa"
      stroke-linecap="round"
      stroke-width="3"
    />
  </svg>
</template>

<style scoped>
.food-svg {
  width: 100%;
  height: 100%;
  overflow: visible;
  display: block;
}
</style>
