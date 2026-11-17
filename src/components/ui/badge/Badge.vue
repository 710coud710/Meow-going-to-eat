<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    variant?: 'default' | 'secondary' | 'outline' | 'cute' | 'success' | 'warning' | 'purple'
    pill?: boolean
  }>(),
  {
    variant: 'default',
    pill: true,
  }
)

const classes = computed(() => {
  return [
    'shad-badge',
    `shad-badge--${props.variant}`,
    props.pill ? 'is-pill' : '',
  ].filter(Boolean).join(' ')
})
</script>

<template>
  <span :class="classes">
    <slot />
  </span>
</template>

<style scoped>
.shad-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  padding: 4px 10px;
  border-radius: 8px;
  border: 1px solid transparent;
  white-space: nowrap;
  letter-spacing: 0.3px;
}

.shad-badge.is-pill {
  border-radius: 9999px;
}

.shad-badge--default {
  background: rgba(59, 130, 246, 0.15);
  color: #60a5fa;
  border-color: rgba(59, 130, 246, 0.3);
}

.shad-badge--cute {
  background: rgba(244, 63, 94, 0.15);
  color: #fb7185;
  border-color: rgba(244, 63, 94, 0.35);
  box-shadow: 0 0 10px rgba(244, 63, 94, 0.2);
}

.shad-badge--success {
  background: rgba(16, 185, 129, 0.15);
  color: #34d399;
  border-color: rgba(16, 185, 129, 0.3);
}

.shad-badge--warning {
  background: rgba(245, 158, 11, 0.15);
  color: #fbbf24;
  border-color: rgba(245, 158, 11, 0.35);
}

.shad-badge--purple {
  background: rgba(168, 85, 247, 0.15);
  color: #c084fc;
  border-color: rgba(168, 85, 247, 0.35);
}

.shad-badge--secondary {
  background: #1e293b;
  color: #94a3b8;
  border-color: #334155;
}

.shad-badge--outline {
  background: transparent;
  color: #cbd5e1;
  border-color: rgba(255, 255, 255, 0.18);
}
</style>
