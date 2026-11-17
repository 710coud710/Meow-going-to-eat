<script setup lang="ts">
withDefaults(
  defineProps<{
    interactive?: boolean
    cute?: boolean
  }>(),
  {
    interactive: false,
    cute: false,
  }
)
</script>

<template>
  <div class="shad-card" :class="{ 'is-interactive': interactive, 'is-cute': cute }">
    <slot />
  </div>
</template>

<style scoped>
.shad-card {
  background: #111827;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 18px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  position: relative;
}

.shad-card.is-cute {
  border-color: rgba(244, 63, 94, 0.2);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4), 0 0 20px rgba(244, 63, 94, 0.05);
}

.shad-card.is-interactive {
  cursor: pointer;
}

.shad-card.is-interactive:hover {
  transform: translateY(-3px);
  border-color: rgba(255, 255, 255, 0.2);
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.5);
}
</style>
