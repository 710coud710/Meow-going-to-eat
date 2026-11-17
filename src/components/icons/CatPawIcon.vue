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
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    class="cat-paw-svg"
  >
    <!-- Main pad -->
    <path
      d="M12 11C9.23858 11 7 13.0147 7 15.5C7 17.5 8.5 19.5 12 19.5C15.5 19.5 17 17.5 17 15.5C17 13.0147 14.7614 11 12 11Z"
      :fill="color"
    />
    <!-- Toe 1 -->
    <ellipse cx="6.5" cy="9" rx="2" ry="2.8" :fill="color" />
    <!-- Toe 2 -->
    <ellipse cx="10" cy="6.8" rx="2" ry="3" :fill="color" />
    <!-- Toe 3 -->
    <ellipse cx="14" cy="6.8" rx="2" ry="3" :fill="color" />
    <!-- Toe 4 -->
    <ellipse cx="17.5" cy="9" rx="2" ry="2.8" :fill="color" />
  </svg>
</template>

<style scoped>
.cat-paw-svg {
  display: inline-block;
  vertical-align: middle;
}
</style>
