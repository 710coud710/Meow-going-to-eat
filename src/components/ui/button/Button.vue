<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    variant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'accent' | 'destructive' | 'cute'
    size?: 'sm' | 'md' | 'lg' | 'icon'
    disabled?: boolean
  }>(),
  {
    variant: 'default',
    size: 'md',
    disabled: false,
  }
)

const classes = computed(() => {
  return [
    'shad-btn',
    `shad-btn--${props.variant}`,
    `shad-btn--${props.size}`,
    props.disabled ? 'is-disabled' : '',
  ].filter(Boolean).join(' ')
})
</script>

<template>
  <button :class="classes" :disabled="disabled">
    <slot />
  </button>
</template>

<style scoped>
.shad-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-family: inherit;
  font-weight: 700;
  border-radius: 12px;
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  user-select: none;
  white-space: nowrap;
  outline: none;
  position: relative;
}

.shad-btn:active:not(:disabled) {
  transform: scale(0.96);
}

.shad-btn.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
  pointer-events: none;
}

/* Sizes */
.shad-btn--sm {
  height: 32px;
  padding: 0 12px;
  font-size: 12px;
  border-radius: 10px;
}

.shad-btn--md {
  height: 40px;
  padding: 0 18px;
  font-size: 14px;
}

.shad-btn--lg {
  height: 48px;
  padding: 0 24px;
  font-size: 15px;
  border-radius: 14px;
}

.shad-btn--icon {
  width: 36px;
  height: 36px;
  padding: 0;
  border-radius: 10px;
}

/* Variants */
.shad-btn--default {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: #ffffff;
  box-shadow: 0 2px 10px rgba(37, 99, 235, 0.35);
}
.shad-btn--default:hover:not(:disabled) {
  background: linear-gradient(135deg, #60a5fa, #3b82f6);
  box-shadow: 0 4px 16px rgba(37, 99, 235, 0.5);
  transform: translateY(-1px);
}

.shad-btn--cute {
  background: linear-gradient(135deg, #f43f5e, #ec4899);
  color: #ffffff;
  box-shadow: 0 2px 12px rgba(244, 63, 94, 0.35);
}
.shad-btn--cute:hover:not(:disabled) {
  background: linear-gradient(135deg, #fb7185, #f43f5e);
  box-shadow: 0 4px 18px rgba(244, 63, 94, 0.55);
  transform: translateY(-1px);
}

.shad-btn--accent {
  background: linear-gradient(135deg, #f59e0b, #d97706);
  color: #ffffff;
  box-shadow: 0 2px 10px rgba(245, 158, 11, 0.35);
}
.shad-btn--accent:hover:not(:disabled) {
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  box-shadow: 0 4px 16px rgba(245, 158, 11, 0.5);
  transform: translateY(-1px);
}

.shad-btn--secondary {
  background: #1e293b;
  color: #e2e8f0;
  border-color: #334155;
}
.shad-btn--secondary:hover:not(:disabled) {
  background: #334155;
  color: #ffffff;
  border-color: #475569;
}

.shad-btn--outline {
  background: transparent;
  color: #cbd5e1;
  border-color: rgba(255, 255, 255, 0.15);
}
.shad-btn--outline:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
  border-color: rgba(255, 255, 255, 0.3);
}

.shad-btn--ghost {
  background: transparent;
  color: #94a3b8;
}
.shad-btn--ghost:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.06);
  color: #f1f5f9;
}

.shad-btn--destructive {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: #ffffff;
  box-shadow: 0 2px 10px rgba(239, 68, 68, 0.35);
}
.shad-btn--destructive:hover:not(:disabled) {
  background: linear-gradient(135deg, #f87171, #ef4444);
  box-shadow: 0 4px 16px rgba(239, 68, 68, 0.5);
  transform: translateY(-1px);
}
</style>
