<script setup lang="ts">
import { useGameStore } from '../../stores/gameStore'
import type { LevelConfig } from '../../engine/types'
import {
  Heart,
  Flame,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
} from '@lucide/vue'
import FigmaFish from '../icons/FigmaFish.vue'

defineProps<{
  level: LevelConfig
  isPaused: boolean
}>()

const emit = defineEmits<{
  (e: 'togglePause'): void
  (e: 'toggleSound'): void
  (e: 'selectLevel'): void
}>()

const store = useGameStore()
</script>

<template>
  <div class="hud-overlay">
    <!-- Main Top HUD Bar -->
    <div class="hud-bar">
      <!-- Left: Level Badge & Switcher -->
      <button
        class="level-pill"
        @click="emit('selectLevel')"
        title="Bấm để đổi độ khó"
        aria-label="Đổi độ khó"
      >
        <span class="diff-tag">{{ level.difficultyBadge }}</span>
        <span class="level-name">{{ level.name }}</span>
        <span class="switch-icon">
          <RotateCcw :size="12" />
        </span>
      </button>

      <!-- Center: Score & Hearts -->
      <div class="hud-center">
        <!-- Figma Score Pill -->
        <div class="hud-score-pill" title="Điểm số hiện tại">
          <div class="fish-icon-box">
            <FigmaFish :dark="store.isNight" />
          </div>
          <strong class="score-num">{{ store.score }}</strong>
          <span class="score-max">/ ∞</span>
        </div>

        <!-- 3 Lives Hearts -->
        <div class="lives-container" title="Mạng sống của Miu">
          <span
            v-for="i in 3"
            :key="i"
            class="heart-item"
            :class="{ 'is-lost': i > store.lives }"
          >
            <Heart :size="18" class="heart-svg" />
          </span>
        </div>
      </div>

      <!-- Right: Stats & Controls -->
      <div class="hud-right">
        <!-- Combo Pill -->
        <div v-if="store.combo >= 2" class="combo-pill animate-bounce">
          <Flame :size="13" class="flame-svg" />
          <span>x{{ store.combo }}!</span>
        </div>

        <!-- WPM & Acc Indicator -->
        <div class="speed-pill">
          <span>{{ store.wpm }} WPM</span>
          <span class="speed-divider">·</span>
          <span>{{ store.accuracy }}%</span>
        </div>

        <!-- Audio Toggle -->
        <button
          class="hud-btn"
          @click="emit('toggleSound')"
          :title="store.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'"
          :aria-label="store.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'"
        >
          <Volume2 v-if="store.soundEnabled" :size="15" />
          <VolumeX v-else :size="15" class="muted-svg" />
        </button>

        <!-- Pause / Resume Toggle -->
        <button
          class="hud-btn pause-toggle"
          @click="emit('togglePause')"
          :title="isPaused ? 'Tiếp tục' : 'Tạm dừng'"
          :aria-label="isPaused ? 'Tiếp tục' : 'Tạm dừng'"
        >
          <Play v-if="isPaused" :size="15" class="play-svg" />
          <Pause v-else :size="15" />
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hud-overlay {
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
  pointer-events: none;
  z-index: 10;
}

.hud-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 18px;
  background: color-mix(in srgb, var(--shell) 85%, transparent);
  backdrop-filter: blur(8px);
  border: 1px solid var(--card-border);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  pointer-events: auto;
}

/* Level Pill */
.level-pill {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 4px 10px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--shell) 90%, white 10%);
  border: 1px solid var(--card-border);
  color: var(--ink);
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
}

.level-pill:hover {
  transform: translateY(-1px);
  border-color: var(--btn-primary);
  background: var(--shell);
}

.diff-tag {
  font-size: 10px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--btn-primary);
}

.level-name {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink);
}

.switch-icon {
  display: flex;
  align-items: center;
  color: var(--muted);
}

/* Center Score & Lives */
.hud-center {
  display: flex;
  align-items: center;
  gap: 12px;
}

.hud-score-pill {
  height: 34px;
  padding: 0 12px 0 6px;
  display: flex;
  align-items: center;
  gap: 5px;
  border: 1px solid var(--card-border);
  border-radius: 17px;
  background: color-mix(in srgb, var(--shell) 92%, white 8%);
  color: var(--ink);
}

.fish-icon-box {
  width: 26px;
  height: 20px;
  display: flex;
  align-items: center;
}

.score-num {
  font-size: 15px;
  font-weight: 800;
}

.score-max {
  font-size: 11px;
  font-weight: 700;
  color: var(--muted);
}

.lives-container {
  display: flex;
  align-items: center;
  gap: 4px;
}

.heart-item {
  display: flex;
  align-items: center;
  color: #f43f5e;
  transition: all 0.25s ease;
}

.heart-item .heart-svg {
  fill: #f43f5e;
  filter: drop-shadow(0 2px 4px rgba(244, 63, 94, 0.3));
}

.heart-item.is-lost {
  opacity: 0.2;
  transform: scale(0.85);
}

.heart-item.is-lost .heart-svg {
  fill: none;
  stroke: var(--muted);
  filter: none;
}

/* Right Controls */
.hud-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.combo-pill {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 3px 8px;
  border-radius: 9999px;
  background: #f43f5e;
  color: white;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.05em;
  box-shadow: 0 2px 8px rgba(244, 63, 94, 0.4);
}

.flame-svg {
  fill: currentColor;
}

.speed-pill {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 4px 9px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--shell) 88%, white 12%);
  border: 1px solid var(--card-border);
  font-size: 11px;
  font-weight: 700;
  color: var(--muted);
}

.speed-divider {
  opacity: 0.5;
}

.hud-btn {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  border: 1px solid var(--card-border);
  background: color-mix(in srgb, var(--shell) 88%, white 12%);
  color: var(--ink);
  cursor: pointer;
  transition: all 0.2s ease;
}

.hud-btn:hover {
  background: var(--shell);
  border-color: var(--ink);
  transform: translateY(-1px);
}

.pause-toggle {
  color: var(--btn-primary);
}

.muted-svg {
  color: var(--muted);
}

.play-svg {
  fill: currentColor;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-3px); }
}

.animate-bounce {
  animation: bounce 0.6s infinite ease-in-out;
}

@media (max-width: 768px) {
  .speed-pill {
    display: none;
  }
  .level-name {
    display: none;
  }
}
</style>
