<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { GameEngine } from '../../engine/GameEngine'
import { soundManager } from '../../engine/SoundManager'
import { LEVELS } from '../../engine/levels'
import type { LevelConfig } from '../../engine/types'
import { useGameStore } from '../../stores/gameStore'

import HudOverlay from './HudOverlay.vue'
import VirtualKeyboard from './VirtualKeyboard.vue'
import GameOverModal from './GameOverModal.vue'
import DifficultySelectScreen from './DifficultySelectScreen.vue'

const store = useGameStore()
const canvasRef = ref<HTMLCanvasElement | null>(null)
let engine: GameEngine | null = null

// UI States
const isPaused = ref(false)
const showGameOver = ref(false)
const showDifficultySelect = ref(true) // Open at start to choose difficulty
const activeChar = ref<string>('')

// Current active level configuration
const currentLevel = computed<LevelConfig>(() => {
  return LEVELS.find(l => l.id === store.currentLevelId) || (LEVELS[0] as LevelConfig)
})

// Interval for updating activeChar for virtual keyboard
let charPollInterval: number | null = null

function updateActiveChar() {
  if (!engine) return
  const target = engine.getCurrentTarget()
  if (target && target.typedLength < target.label.length) {
    activeChar.value = target.label[target.typedLength] || ''
  } else {
    activeChar.value = ''
  }
}

function handleKeydown(e: KeyboardEvent) {
  // Prevent spacebar scrolling page
  if (e.code === 'Space') {
    e.preventDefault()
  }

  // Escape to toggle pause
  if (e.key === 'Escape') {
    if (!showDifficultySelect.value && !showGameOver.value) {
      togglePause()
    }
    return
  }

  if (showGameOver.value) {
    if (e.key === 'Enter') {
      restartGame()
    }
    return
  }

  if (showDifficultySelect.value) {
    return
  }

  if (!engine) return

  // Only pass single alphanumeric characters or valid symbols
  if (e.key.length === 1) {
    engine.handleKeyPress(e.key)
    updateActiveChar()
  }
}

function startLevel(lvl: LevelConfig) {
  store.selectDifficulty(lvl.id)
  showGameOver.value = false
  showDifficultySelect.value = false
  isPaused.value = false

  if (engine) {
    engine.setLevel(lvl)
    engine.cat.skin = store.catSkin
    engine.start()
  }
}

function restartGame() {
  startLevel(currentLevel.value)
}

function openDifficultySelect() {
  if (engine) {
    engine.stop()
  }
  showGameOver.value = false
  showDifficultySelect.value = true
}

function togglePause() {
  if (!engine) return
  isPaused.value = engine.togglePause()
}

function toggleSound() {
  store.toggleSound()
  soundManager.setEnabled(store.soundEnabled)
}

function onWindowResize() {
  if (engine) {
    engine.resize()
  }
}

onMounted(() => {
  if (!canvasRef.value) return

  engine = new GameEngine(canvasRef.value, store, currentLevel.value)

  engine.onGameOver = () => {
    showGameOver.value = true
  }

  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('resize', onWindowResize)

  charPollInterval = window.setInterval(updateActiveChar, 100)
})

onUnmounted(() => {
  if (engine) {
    engine.stop()
  }
  if (charPollInterval) {
    clearInterval(charPollInterval)
  }
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('resize', onWindowResize)
})
</script>

<template>
  <div class="game-wrapper">
    <!-- Top HUD Overlay -->
    <HudOverlay
      v-if="!showDifficultySelect"
      :level="currentLevel"
      :is-paused="isPaused"
      @toggle-pause="togglePause"
      @toggle-sound="toggleSound"
      @select-level="openDifficultySelect"
    />

    <!-- Main 2D Canvas Screen -->
    <div class="canvas-container">
      <canvas ref="canvasRef" class="game-canvas"></canvas>

      <!-- Pause Backdrop -->
      <div v-if="isPaused" class="pause-overlay">
        <div class="pause-box">
          <div class="pause-icon">⏸️</div>
          <h2>ĐANG TẠM DỪNG</h2>
          <p>Nhấn nút bên dưới hoặc phím <strong>ESC</strong> để tiếp tục</p>
          <div class="pause-actions">
            <button class="resume-btn" @click="togglePause">▶️ Tiếp tục chơi</button>
            <button class="change-diff-btn" @click="openDifficultySelect">🎛️ Đổi độ khó</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Controls & Virtual Keyboard -->
    <div class="bottom-panel">
      <div class="panel-header">
        <div class="skin-selector">
          <span class="label">Màu lông Mèo:</span>
          <button
            class="skin-btn orange"
            :class="{ active: store.catSkin === 'orange' }"
            @click="store.setSkin('orange'); if (engine) engine.cat.skin = 'orange'"
            title="Mèo Vàng Mướp"
          >
            🐱 Vàng
          </button>
          <button
            class="skin-btn black"
            :class="{ active: store.catSkin === 'black' }"
            @click="store.setSkin('black'); if (engine) engine.cat.skin = 'black'"
            title="Mèo Đen Mun"
          >
            🐈 Đen
          </button>
          <button
            class="skin-btn white"
            :class="{ active: store.catSkin === 'white' }"
            @click="store.setSkin('white'); if (engine) engine.cat.skin = 'white'"
            title="Mèo Trắng Tuyết"
          >
            🤍 Trắng
          </button>
        </div>

        <div class="header-right-actions">
          <button
            v-if="!showDifficultySelect"
            class="diff-btn"
            @click="openDifficultySelect"
          >
            🎛️ Đổi Độ Khó
          </button>
          <button
            class="toggle-kb-btn"
            @click="store.toggleVirtualKeyboard()"
          >
            {{ store.showVirtualKeyboard ? 'Ẩn Phím Ảo' : 'Hiện Phím Ảo' }}
          </button>
        </div>
      </div>

      <!-- Virtual Keyboard for 10-finger typing guide -->
      <VirtualKeyboard
        v-if="store.showVirtualKeyboard"
        :active-char="activeChar"
      />
    </div>

    <!-- Start / Difficulty Selection Screen (Displayed at the beginning) -->
    <DifficultySelectScreen
      :show="showDifficultySelect"
      @start="startLevel"
    />

    <!-- Game Over Modal -->
    <GameOverModal
      :show="showGameOver"
      @restart="restartGame"
      @select-level="openDifficultySelect"
    />
  </div>
</template>

<style scoped>
.game-wrapper {
  position: relative;
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: #090d16;
  border-radius: 18px;
  padding: 12px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.canvas-container {
  position: relative;
  width: 100%;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: inset 0 0 20px rgba(0, 0, 0, 0.5);
  background: #000;
  display: flex;
  justify-content: center;
}

.game-canvas {
  display: block;
  width: 100%;
  height: 480px;
  background: #5c94fc;
}

.pause-overlay {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.8);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
}

.pause-box {
  background: #1e293b;
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 24px 32px;
  border-radius: 14px;
  text-align: center;
  color: white;
}

.pause-icon {
  font-size: 36px;
  margin-bottom: 6px;
}

.pause-actions {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin-top: 14px;
}

.resume-btn {
  background: #10b981;
  color: white;
  border: none;
  font-weight: bold;
  padding: 10px 18px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  transition: transform 0.2s, background 0.2s;
}
.resume-btn:hover {
  background: #059669;
  transform: scale(1.05);
}

.change-diff-btn {
  background: #334155;
  color: #f8fafc;
  border: 1px solid #475569;
  font-weight: bold;
  padding: 10px 18px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}
.change-diff-btn:hover {
  background: #475569;
}

.bottom-panel {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 6px;
}

.skin-selector {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #94a3b8;
}

.skin-btn {
  background: #1e293b;
  border: 1px solid #334155;
  color: #cbd5e1;
  padding: 4px 10px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
}

.skin-btn.active {
  border-color: #facc15;
  color: #facc15;
  background: rgba(250, 204, 21, 0.1);
}

.header-right-actions {
  display: flex;
  gap: 8px;
}

.diff-btn {
  background: #1e293b;
  border: 1px solid #f59e0b;
  color: #f59e0b;
  padding: 4px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s;
}
.diff-btn:hover {
  background: rgba(245, 158, 11, 0.2);
}

.toggle-kb-btn {
  background: #1e293b;
  border: 1px solid #334155;
  color: #94a3b8;
  padding: 4px 12px;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}
.toggle-kb-btn:hover {
  color: #ffffff;
  border-color: #64748b;
}

@media (max-width: 640px) {
  .game-canvas {
    height: 360px;
  }
}
</style>
