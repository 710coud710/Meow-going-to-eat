<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { GameEngine } from '../../engine/GameEngine'
import { soundManager } from '../../engine/SoundManager'
import { LEVELS } from '../../engine/levels'
import type { LevelConfig } from '../../engine/types'
import { useGameStore } from '../../stores/gameStore'
import {
  Play,
  Pause,
  RotateCcw,
  SlidersHorizontal,
  Keyboard,
} from '@lucide/vue'
import FigmaPaw from '../icons/FigmaPaw.vue'
import { Button } from '../ui/button'

import HudOverlay from './HudOverlay.vue'
import VirtualKeyboard from './VirtualKeyboard.vue'
import GameOverModal from './GameOverModal.vue'

const props = defineProps<{
  initialLevelId?: number
}>()

const router = useRouter()
const store = useGameStore()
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
  <div class="game-container">
    <!-- Figma Game Card -->
    <section class="game-card" aria-label="Màn chơi của Miu">
      <div class="game-world">
        <!-- Top HUD Overlay -->
        <HudOverlay
          :level="currentLevel"
          :is-paused="isPaused"
          @toggle-pause="togglePause"
          @toggle-sound="toggleSound"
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

    <!-- Figma Bottom Controls Bar -->
    <footer class="controls">
      <div class="controls-right">
        <!-- Skin selector -->
        <!-- <div class="skin-selector">
          <span class="label">
            <FigmaPaw :size="14" color="var(--btn-primary)" />
            <span>Mèo:</span>
          </span>
          <button
            class="skin-btn"
            :class="{ active: store.catSkin === 'orange' }"
            @click="store.setSkin('orange'); if (engine) engine.cat.skin = 'orange'"
            title="Mèo Vàng"
          >
            <span class="dot dot-orange"></span>
            <span>Vàng</span>
          </button>
          <button
            class="skin-btn"
            :class="{ active: store.catSkin === 'black' }"
            @click="store.setSkin('black'); if (engine) engine.cat.skin = 'black'"
            title="Mèo Đen"
          >
            <span class="dot dot-black"></span>
            <span>Đen</span>
          </button>
          <button
            class="skin-btn"
            :class="{ active: store.catSkin === 'white' }"
            @click="store.setSkin('white'); if (engine) engine.cat.skin = 'white'"
            title="Mèo Trắng"
          >
            <span class="dot dot-white"></span>
            <span>Trắng</span>
          </button>
        </div> -->

        <button
          class="ctrl-btn"
          @click="store.toggleVirtualKeyboard()"
          :title="store.showVirtualKeyboard ? 'Ẩn phím ảo' : 'Hiện phím ảo'"
        >
          <Keyboard :size="14" />
          <span>{{ store.showVirtualKeyboard ? 'Ẩn Phím' : 'Phím Ảo' }}</span>
        </button>

        <button class="reset-button" @click="restartGame">
          <RotateCcw :size="14" />
          <span>CHƠI LẠI</span>
        </button>
      </div>
    </footer>

    <!-- Virtual Keyboard for 10-finger typing guide -->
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
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* Figma Game Card */
.game-card {
  position: relative;
  overflow: hidden;
  border: 1px solid var(--card-border);
  border-radius: 24px;
  box-shadow: 0 22px 60px rgba(80, 65, 32, 0.12);
  transition: border-color 0.4s ease, box-shadow 0.4s ease;
  background: var(--sky);
}

.night .game-card {
  box-shadow: 0 22px 60px rgba(0, 0, 0, 0.4);
}

.game-world {
  position: relative;
  width: 100%;
  aspect-ratio: 1000 / 560;
  max-height: calc(100vh - 190px);
  min-height: 420px;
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
  padding: 28px 36px;
  border-radius: 24px;
  text-align: center;
  color: var(--ink);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  align-items: center;
  max-width: 420px;
}

.pause-icon-wrap {
  width: 54px;
  height: 54px;
  border-radius: 18px;
  background: color-mix(in srgb, var(--btn-primary) 15%, transparent);
  border: 1px solid var(--card-border);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
  color: var(--btn-primary);
}

.pause-box h2 {
  font-size: 20px;
  font-weight: 800;
  margin: 0 0 6px 0;
  letter-spacing: 0.05em;
}

.pause-box p {
  font-size: 13px;
  color: var(--muted);
  margin: 0 0 18px 0;
}

.pause-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

/* Figma Controls */
.controls {
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--muted);
  font-family: inherit;
}

.hint {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.hint-text {
  color: var(--muted);
  font-size: 11px;
  font-weight: 600;
}

.key {
  min-width: 26px;
  height: 25px;
  padding: 0 7px;
  display: grid;
  place-items: center;
  border: 1px solid var(--card-border);
  border-radius: 6px;
  color: var(--ink);
  background: color-mix(in srgb, var(--shell) 80%, white 10%);
  box-shadow: 0 2px 0 var(--card-border);
  font-size: 10px;
  font-weight: 800;
}

.key.wide {
  min-width: 52px;
}

.divider {
  width: 1px;
  height: 20px;
  margin: 0 6px;
  background: var(--card-border);
}

.controls-right {
  display: flex;
  align-items: center;
  gap: 14px;
}

.skin-selector {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--muted);
  font-weight: 700;
}

.skin-selector .label {
  display: flex;
  align-items: center;
  gap: 4px;
}

.skin-btn {
  background: color-mix(in srgb, var(--shell) 80%, white 10%);
  border: 1px solid var(--card-border);
  color: var(--ink);
  padding: 3px 8px;
  border-radius: 9999px;
  cursor: pointer;
  font-size: 11px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 5px;
  transition: all 0.2s ease;
  font-family: inherit;
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}
.dot-orange { background: #f59e0b; }
.dot-black { background: #475569; }
.dot-white { background: #f8fafc; border: 1px solid #cbd5e1; }

.skin-btn:hover {
  border-color: var(--btn-primary);
  transform: translateY(-1px);
}

.skin-btn.active {
  border-color: var(--btn-primary);
  color: var(--btn-primary);
  background: color-mix(in srgb, var(--btn-primary) 12%, var(--shell));
}

.ctrl-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  border: 1px solid var(--card-border);
  background: color-mix(in srgb, var(--shell) 80%, white 10%);
  color: var(--ink);
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
}

.ctrl-btn:hover {
  border-color: var(--btn-primary);
  transform: translateY(-1px);
}

.reset-button {
  display: flex;
  align-items: center;
  gap: 6px;
  border: 0;
  color: var(--muted);
  background: transparent;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  cursor: pointer;
  transition: color 0.2s ease;
  font-family: inherit;
}

.reset-button:hover {
  color: var(--ink);
}

.keyboard-wrapper {
  margin-top: 4px;
}

@media (max-width: 768px) {
  .controls {
    flex-direction: column;
    height: auto;
    gap: 10px;
    align-items: flex-start;
  }
  .hint-text {
    display: none;
  }
}
</style>
