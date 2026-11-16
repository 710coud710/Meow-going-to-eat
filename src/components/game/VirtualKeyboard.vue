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
  gap: 6px;
  background: rgba(15, 23, 42, 0.85);
  padding: 10px 16px;
  border-radius: 12px;
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  max-width: 620px;
  margin: 0 auto;
}

.kb-row {
  display: flex;
  justify-content: center;
  gap: 6px;
}

.kb-key {
  position: relative;
  width: 44px;
  height: 42px;
  border-radius: 6px;
  background: #334155;
  color: #f1f5f9;
  font-family: 'Courier New', monospace;
  font-weight: bold;
  font-size: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 3px 0 #1e293b;
  transition: all 0.1s ease;
  user-select: none;
}

.home-bump {
  position: absolute;
  bottom: 4px;
  width: 10px;
  height: 2px;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 1px;
}

/* Finger styling highlights */
.finger-pinky-l { border-bottom: 2px solid #ec4899; }
.finger-ring-l { border-bottom: 2px solid #a855f7; }
.finger-mid-l { border-bottom: 2px solid #3b82f6; }
.finger-index-l { border-bottom: 2px solid #06b6d4; }
.finger-index-r { border-bottom: 2px solid #10b981; }
.finger-mid-r { border-bottom: 2px solid #84cc16; }
.finger-ring-r { border-bottom: 2px solid #eab308; }
.finger-pinky-r { border-bottom: 2px solid #f97316; }

/* Active target key glowing pulse */
.kb-key.is-target {
  background: #facc15;
  color: #0f172a;
  transform: translateY(-3px) scale(1.12);
  box-shadow: 0 0 16px #facc15, 0 4px 0 #ca8a04;
  z-index: 10;
  animation: keyPulse 0.5s infinite alternate ease-in-out;
}

@keyframes keyPulse {
  from { transform: translateY(-3px) scale(1.1); box-shadow: 0 0 12px #facc15; }
  to { transform: translateY(-5px) scale(1.16); box-shadow: 0 0 22px #fef08a; }
}

@media (max-width: 640px) {
  .kb-key {
    width: 30px;
    height: 36px;
    font-size: 13px;
    gap: 4px;
  }
}
</style>
