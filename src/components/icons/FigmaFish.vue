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
  <svg class="food-svg" viewBox="0 0 58 40" aria-hidden="true">
    <path
      d="M42 20c0 8-10 14-22 14C13 34 7 29 4 25c-2-3-2-7 0-10 3-4 9-9 16-9 12 0 22 6 22 14Z"
      :fill="dark ? '#80b6c4' : '#82c5d3'"
      stroke="#263732"
      stroke-width="2.5"
    />
    <path
      d="m40 20 13-11c2 5 2 17 0 22L40 20Z"
      :fill="dark ? '#e09d66' : '#f3a86d'"
      stroke="#263732"
      stroke-linejoin="round"
      stroke-width="2.5"
    />
    <circle cx="14" cy="16" r="2.2" fill="#263732" />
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
