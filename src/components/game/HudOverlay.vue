<script setup lang="ts">
import { useGameStore } from '../../stores/gameStore'
import type { LevelConfig } from '../../engine/types'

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
    <!-- Top Bar -->
    <div class="hud-top">
      <!-- Difficulty Info & Switch button -->
      <div class="level-badge" @click="emit('selectLevel')" title="Bấm để chọn lại độ khó">
        <span class="diff-tag">{{ level.difficultyBadge }}</span>
        <span class="level-title">{{ level.name }}</span>
        <span class="switch-hint">🔄 Đổi</span>
      </div>

      <!-- Lives -->
      <div class="lives-box">
        <span
          v-for="i in 3"
          :key="i"
          class="heart-icon"
          :class="{ 'is-lost': i > store.lives }"
        >
          ❤️
        </span>
      </div>

      <!-- Score & HighScore for current difficulty -->
      <div class="score-display">
        <div class="score-row">
          <span class="label">ĐIỂM:</span>
          <span class="value">{{ store.score }}</span>
        </div>
        <div class="highscore-row">
          <span class="label">KỶ LỤC:</span>
          <span class="value">{{ store.currentLevelHighScore }}</span>
        </div>
      </div>

      <!-- Actions (Sound, Pause) -->
      <div class="hud-actions">
        <button
          class="hud-btn"
          :class="{ active: store.soundEnabled }"
          @click="emit('toggleSound')"
          :title="store.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'"
        >
          {{ store.soundEnabled ? '🔊' : '🔇' }}
        </button>
        <button
          class="hud-btn pause-btn"
          @click="emit('togglePause')"
          title="Tạm dừng / Tiếp tục"
        >
          {{ isPaused ? '▶️' : '⏸️' }}
        </button>
      </div>
    </div>

    <!-- Stats & Combo Row (Below Top Bar) -->
    <div class="hud-subbar">
      <!-- Combo Badge -->
      <div v-if="store.combo >= 2" class="combo-pill animate-bounce">
        🔥 COMBO x{{ store.combo }}!
      </div>
      <div v-else class="mode-pill">
        ♾️ Chơi Vô Hạn
      </div>

      <!-- Real-time WPM & Accuracy -->
      <div class="stats-pills">
        <span class="stat-pill">⚡ {{ store.wpm }} WPM</span>
        <span class="stat-pill">🎯 {{ store.accuracy }}%</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hud-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  padding: 12px 18px;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
  z-index: 10;
}

.hud-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(15, 23, 42, 0.8);
  backdrop-filter: blur(8px);
  padding: 8px 14px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
  pointer-events: auto;
}

.level-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 10px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  transition: all 0.2s;
}
.level-badge:hover {
  background: rgba(255, 255, 255, 0.18);
  border-color: #facc15;
}

.diff-tag {
  background: #f59e0b;
  color: #0f172a;
  font-size: 11px;
  font-weight: 800;
  padding: 2px 6px;
  border-radius: 4px;
  white-space: nowrap;
}

.level-title {
  font-weight: 700;
  font-size: 13px;
  color: #f8fafc;
  white-space: nowrap;
}

.switch-hint {
  font-size: 11px;
  color: #94a3b8;
  font-weight: 600;
}

.lives-box {
  display: flex;
  gap: 4px;
  font-size: 18px;
}

.heart-icon {
  transition: filter 0.3s, opacity 0.3s;
}

.heart-icon.is-lost {
  filter: grayscale(1);
  opacity: 0.3;
}

.score-display {
  display: flex;
  flex-direction: column;
  text-align: right;
  font-family: 'Courier New', monospace;
}

.score-row .label {
  color: #fbbf24;
  font-size: 12px;
  font-weight: bold;
}
.score-row .value {
  color: #ffffff;
  font-size: 16px;
  font-weight: 900;
  margin-left: 6px;
}

.highscore-row {
  font-size: 11px;
  color: #94a3b8;
}
.highscore-row .value {
  color: #cbd5e1;
  margin-left: 4px;
}

.hud-actions {
  display: flex;
  gap: 8px;
}

.hud-btn {
  background: #334155;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  padding: 6px 10px;
  cursor: pointer;
  font-size: 15px;
  color: #ffffff;
  transition: all 0.2s;
}
.hud-btn:hover {
  background: #475569;
  transform: translateY(-1px);
}

.hud-subbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 4px;
}

.combo-pill {
  background: linear-gradient(135deg, #f97316, #ef4444);
  color: #ffffff;
  font-weight: 900;
  font-size: 13px;
  padding: 4px 12px;
  border-radius: 20px;
  box-shadow: 0 0 12px rgba(249, 115, 22, 0.6);
  letter-spacing: 0.5px;
}

.mode-pill {
  background: rgba(15, 23, 42, 0.65);
  backdrop-filter: blur(4px);
  color: #94a3b8;
  font-size: 12px;
  font-weight: bold;
  padding: 3px 10px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.stats-pills {
  margin-left: auto;
  display: flex;
  gap: 8px;
}

.stat-pill {
  background: rgba(15, 23, 42, 0.65);
  backdrop-filter: blur(4px);
  color: #38bdf8;
  font-size: 12px;
  font-weight: bold;
  padding: 3px 8px;
  border-radius: 6px;
  border: 1px solid rgba(56, 189, 248, 0.2);
}

@media (max-width: 640px) {
  .level-title {
    display: none;
  }
  .highscore-row {
    display: none;
  }
}
</style>
