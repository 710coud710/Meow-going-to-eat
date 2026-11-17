<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { GameEngine } from '../../engine/GameEngine'
import { soundManager } from '../../engine/SoundManager'
import { LEVELS } from '../../engine/levels'
import type { LevelConfig } from '../../engine/types'
import { useGameStore } from '../../stores/gameStore'
import {
  Play,
  Pause,
  SlidersHorizontal,
} from '@lucide/vue'
import { Button } from '../ui/button'

import HudOverlay from './HudOverlay.vue'
import VirtualKeyboard from './VirtualKeyboard.vue'
import GameOverModal from './GameOverModal.vue'

const props = defineProps<{
  initialLevelId?: number
}>()

const router = useRouter()
const store = useGameStore()
const containerRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
let engine: GameEngine | null = null

// UI States
const isPaused = ref(false)
const showGameOver = ref(false)
const activeChar = ref<string>('')

// Current active level configuration
const currentLevel = computed<LevelConfig>(() => {
  const targetId = props.initialLevelId || store.currentLevelId
  return LEVELS.find(l => l.id === targetId) || (LEVELS[0] as LevelConfig)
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
    if (!showGameOver.value) {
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
  isPaused.value = false

  if (engine) {
    engine.setLevel(lvl)
    engine.cat.skin = store.catSkin
    engine.cat.isNight = store.isNight
    engine.start()
  }
}

function restartGame() {
  startLevel(currentLevel.value)
}

function goBackHome() {
  if (engine) {
    engine.stop()
  }
  router.push('/')
}

function togglePause() {
  if (!engine) return
  isPaused.value = engine.togglePause()
}

function toggleSound() {
  store.toggleSound()
  soundManager.setEnabled(store.soundEnabled)
}

function handleToggleKeyboard() {
  store.toggleVirtualKeyboard()
}

function onWindowResize() {
  if (engine) {
    engine.resize()
  }
}

// Watch day/night switch from store to update engine and cat
watch(
  () => store.isNight,
  (val) => {
    if (engine) {
      engine.cat.isNight = val
    }
  }
)

// Tự động scale và cập nhật engine khi bật/tắt phím ảo
watch(
  () => store.showVirtualKeyboard,
  async () => {
    await nextTick()
    onWindowResize()
  }
)

onMounted(() => {
  if (!canvasRef.value) return

  const lvl = currentLevel.value
  store.selectDifficulty(lvl.id)

  engine = new GameEngine(canvasRef.value, store, lvl)

  engine.onGameOver = () => {
    showGameOver.value = true
  }

  engine.start()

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
  <div
    ref="containerRef"
    class="game-container"
    :class="{ 'has-keyboard': store.showVirtualKeyboard }"
  >
    <!-- Game Card Screen -->
    <section class="game-card" aria-label="Màn chơi của Miu">
      <div class="game-world">
        <!-- Top HUD Overlay -->
        <HudOverlay
          :level="currentLevel"
          :is-paused="isPaused"
          @toggle-pause="togglePause"
          @toggle-sound="toggleSound"
          @toggle-keyboard="handleToggleKeyboard"
          @restart="restartGame"
          @select-level="goBackHome"
        />

        <!-- Main 2D Canvas Screen -->
        <canvas ref="canvasRef" class="game-canvas"></canvas>

        <!-- Pause Backdrop -->
        <div v-if="isPaused" class="pause-overlay">
          <div class="pause-box">
            <div class="pause-icon-wrap">
              <Pause :size="28" class="pause-svg" />
            </div>
            <h2>ĐANG TẠM DỪNG</h2>
            <p>Gõ phím hoặc nhấn <strong>ESC</strong> để tiếp tục cuộc phiêu lưu</p>
            <div class="pause-actions">
              <Button variant="default" size="md" @click="togglePause">
                <Play :size="15" />
                <span>Tiếp tục</span>
              </Button>
              <Button variant="secondary" size="md" @click="goBackHome">
                <SlidersHorizontal :size="15" />
                <span>Đổi độ khó</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Virtual Keyboard (Hiển thị 30% chiều dọc bên dưới khi bật) -->
    <div v-if="store.showVirtualKeyboard" class="keyboard-wrapper">
      <VirtualKeyboard :active-char="activeChar" />
    </div>

    <!-- Game Over Modal -->
    <GameOverModal
      :show="showGameOver"
      @restart="restartGame"
      @select-level="goBackHome"
    />
  </div>
</template>

<style scoped>
.game-container {
  width: 100%;
  height: 100%;
  max-height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;
  transition: all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
}

/* Card Game */
.game-card {
  position: relative;
  overflow: hidden;
  border: 1px solid var(--card-border);
  border-radius: 20px;
  box-shadow: 0 16px 48px rgba(80, 65, 32, 0.12);
  transition: all 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
  background: var(--sky);
  aspect-ratio: 1000 / 560;
  display: flex;
  justify-content: center;
  align-items: center;
}

.night .game-card {
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.45);
}

/* =========================================================================
   1. BÌNH THƯỜNG ẨN BÀN PHÍM:
   Scale toàn bộ màn hình, tối ưu hết không gian, ko mất chiều ngang dọc.
   ========================================================================= */
.game-container:not(.has-keyboard) {
  justify-content: center;
}

.game-container:not(.has-keyboard) .game-card {
  height: 100%;
  max-height: 100%;
  width: auto;
  max-width: 100%;
}

@media (max-aspect-ratio: 1000/560) {
  .game-container:not(.has-keyboard) .game-card {
    width: 100%;
    height: auto;
    max-height: 100%;
  }
}

/* =========================================================================
   2. BẬT BÀN PHÍM:
   Màn hình game giữ tỉ lệ, thu nhỏ lại ~70% dịch lên trên.
   30% chiều dọc bên dưới là phần hiển thị của bàn phím.
   ========================================================================= */
.game-container.has-keyboard {
  justify-content: space-between;
  gap: 8px;
}

.game-container.has-keyboard .game-card {
  height: calc(70% - 6px);
  max-height: calc(70% - 6px);
  width: auto;
  max-width: 100%;
  aspect-ratio: 1000 / 560;
  flex-shrink: 0;
}

@media (max-aspect-ratio: 1000/560) {
  .game-container.has-keyboard .game-card {
    width: 100%;
    height: auto;
    max-height: calc(70% - 6px);
  }
}

.game-container.has-keyboard .keyboard-wrapper {
  height: calc(30% - 4px);
  max-height: calc(30% - 4px);
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
  animation: slideUp 0.25s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.game-world {
  position: relative;
  width: 100%;
  height: 100%;
  aspect-ratio: 1000 / 560;
  overflow: hidden;
  isolation: isolate;
  background: linear-gradient(var(--sky), var(--sky-bottom));
  display: flex;
  justify-content: center;
  align-items: center;
}

.game-canvas {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* Pause Overlay */
.pause-overlay {
  position: absolute;
  inset: 0;
  background: color-mix(in srgb, var(--shell) 85%, transparent);
  backdrop-filter: blur(12px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
}

.pause-box {
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  padding: 24px 32px;
  border-radius: 22px;
  text-align: center;
  color: var(--ink);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  align-items: center;
  max-width: 400px;
}

.pause-icon-wrap {
  width: 50px;
  height: 50px;
  border-radius: 16px;
  background: color-mix(in srgb, var(--btn-primary) 15%, transparent);
  border: 1px solid var(--card-border);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10px;
  color: var(--btn-primary);
}

.pause-box h2 {
  font-size: 18px;
  font-weight: 800;
  margin: 0 0 6px 0;
  letter-spacing: 0.05em;
}

.pause-box p {
  font-size: 13px;
  color: var(--muted);
  margin: 0 0 16px 0;
}

.pause-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
