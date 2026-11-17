<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  activeChar?: string
}>()

// Keyboard rows definition
const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M']
]

// Finger assignment guide for 10-finger typing
function getFingerClass(key: string): string {
  const k = key.toUpperCase()
  if (['Q', 'A', 'Z'].includes(k)) return 'finger-pinky-l'
  if (['W', 'S', 'X'].includes(k)) return 'finger-ring-l'
  if (['E', 'D', 'C'].includes(k)) return 'finger-mid-l'
  if (['R', 'F', 'V', 'T', 'G', 'B'].includes(k)) return 'finger-index-l'
  if (['Y', 'H', 'N', 'U', 'J', 'M'].includes(k)) return 'finger-index-r'
  if (['I', 'K'].includes(k)) return 'finger-mid-r'
  if (['O', 'L'].includes(k)) return 'finger-ring-r'
  if (['P'].includes(k)) return 'finger-pinky-r'
  return ''
}

const targetChar = computed(() => props.activeChar?.toUpperCase() || '')
</script>

<template>
  <div class="virtual-keyboard">
    <div v-for="(row, rIdx) in KEYBOARD_ROWS" :key="rIdx" class="kb-row">
      <div
        v-for="key in row"
        :key="key"
        class="kb-key"
        :class="[
          getFingerClass(key),
          { 'is-target': key === targetChar, 'is-home': ['A', 'S', 'D', 'F', 'J', 'K', 'L'].includes(key) }
        ]"
      >
        <span class="key-letter">{{ key }}</span>
        <span v-if="['F', 'J'].includes(key)" class="home-bump"></span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.virtual-keyboard {
  display: flex;
  flex-direction: column;
  gap: clamp(3px, 0.7vh, 6px);
  background: color-mix(in srgb, var(--shell) 88%, white 12%);
  padding: clamp(6px, 1vh, 10px) clamp(10px, 1.8vw, 16px);
  border-radius: 16px;
  backdrop-filter: blur(8px);
  border: 1px solid var(--card-border);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.05);
  max-width: min(620px, 98vw);
  max-height: 100%;
  margin: 0 auto;
}

.kb-row {
  display: flex;
  justify-content: center;
  gap: clamp(3px, 0.5vw, 6px);
}

.kb-key {
  position: relative;
  width: clamp(28px, 4vw, 44px);
  height: clamp(30px, 5.5vh, 42px);
  border-radius: 7px;
  background: color-mix(in srgb, var(--shell) 75%, white 25%);
  border: 1px solid var(--card-border);
  color: var(--ink);
  font-family: inherit;
  font-weight: 800;
  font-size: clamp(11px, 1.8vh, 14px);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 0 var(--card-border);
  transition: all 0.15s ease;
  user-select: none;
}

.home-bump {
  position: absolute;
  bottom: 4px;
  width: 10px;
  height: 2px;
  background: var(--muted);
  border-radius: 1px;
}

/* Finger styling highlights */
.finger-pinky-l { border-bottom: 3px solid #ec4899; }
.finger-ring-l { border-bottom: 3px solid #a855f7; }
.finger-mid-l { border-bottom: 3px solid #3b82f6; }
.finger-index-l { border-bottom: 3px solid #06b6d4; }
.finger-index-r { border-bottom: 3px solid #10b981; }
.finger-mid-r { border-bottom: 3px solid #84cc16; }
.finger-ring-r { border-bottom: 3px solid #eab308; }
.finger-pinky-r { border-bottom: 3px solid #f97316; }

/* Active target key glowing pulse */
.kb-key.is-target {
  background: var(--btn-primary);
  color: #ffffff;
  border-color: var(--btn-primary);
  transform: translateY(-2px) scale(1.1);
  box-shadow: 0 4px 14px rgba(212, 122, 82, 0.45);
  z-index: 10;
  animation: keyPulse 0.6s infinite alternate ease-in-out;
}

@keyframes keyPulse {
  from { transform: translateY(-2px) scale(1.08); }
  to { transform: translateY(-4px) scale(1.15); }
}

@media (max-width: 640px) {
  .kb-key {
    width: 28px;
    height: 36px;
    font-size: 12px;
    gap: 3px;
  }
}
</style>
