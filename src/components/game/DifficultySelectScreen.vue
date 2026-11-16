<script setup lang="ts">
import { useGameStore } from '../../stores/gameStore'
import { LEVELS } from '../../engine/levels'
import type { LevelConfig } from '../../engine/types'

defineProps<{
  show: boolean
}>()

const emit = defineEmits<{
  (e: 'start', level: LevelConfig): void
}>()

const store = useGameStore()

function selectAndStart(lvl: LevelConfig) {
  store.selectDifficulty(lvl.id)
  emit('start', lvl)
}
</script>

<template>
  <div v-if="show" class="diff-screen-backdrop">
    <div class="diff-card-container">
      <!-- Header -->
      <div class="diff-header">
        <div class="header-icon">🐱🎮</div>
        <h2 class="title">CHỌN ĐỘ KHÓ & CHƠI NGAY</h2>
        <p class="subtitle">Chế độ chơi vô hạn • Chọn độ khó bạn muốn luyện tập bên dưới</p>
      </div>

      <!-- Quick Skin & Audio bar -->
      <div class="quick-settings">
        <div class="skin-pick">
          <span class="label">Chọn Mèo:</span>
          <button
            class="skin-btn"
            :class="{ active: store.catSkin === 'orange' }"
            @click="store.setSkin('orange')"
          >
            🐱 Mướp Vàng
          </button>
          <button
            class="skin-btn"
            :class="{ active: store.catSkin === 'black' }"
            @click="store.setSkin('black')"
          >
            🐈 Đen Mun
          </button>
          <button
            class="skin-btn"
            :class="{ active: store.catSkin === 'white' }"
            @click="store.setSkin('white')"
          >
            🤍 Trắng Tuyết
          </button>
        </div>

        <button
          class="audio-toggle-btn"
          @click="store.toggleSound()"
        >
          {{ store.soundEnabled ? '🔊 Âm thanh: Bật' : '🔇 Âm thanh: Tắt' }}
        </button>
      </div>

      <!-- Difficulty Cards Grid -->
      <div class="difficulty-grid">
        <div
          v-for="lvl in LEVELS"
          :key="lvl.id"
          class="diff-option-card"
          :class="`diff-tier-${lvl.id}`"
          @click="selectAndStart(lvl)"
        >
          <div class="card-top">
            <span class="badge">{{ lvl.difficultyBadge }}</span>
            <span class="high-score" v-if="store.levelHighScores[lvl.id]">
              🏆 Kỷ lục: {{ store.levelHighScores[lvl.id] }}
            </span>
          </div>

          <h3 class="card-title">{{ lvl.name }}</h3>
          <div class="card-subtitle">{{ lvl.subtitle }}</div>
          <p class="card-desc">{{ lvl.description }}</p>

          <div class="card-footer">
            <span class="keys-preview">
              <template v-if="lvl.mode === 'letters'">
                Phím: {{ lvl.pool.slice(0, 7).join(' ').toUpperCase() }}{{ lvl.pool.length > 7 ? '...' : '' }}
              </template>
              <template v-else>
                Từ: {{ lvl.pool.slice(0, 4).join(', ') }}...
              </template>
            </span>
            <button class="play-btn">▶️ CHƠI</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.diff-screen-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(11, 15, 25, 0.94);
  backdrop-filter: blur(12px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 120;
  padding: 16px;
  animation: fadeIn 0.25s ease;
}

.diff-card-container {
  background: #131b2e;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 20px;
  padding: 24px 28px;
  width: 100%;
  max-width: 820px;
  max-height: 92vh;
  overflow-y: auto;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.7);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.diff-header {
  text-align: center;
}

.header-icon {
  font-size: 40px;
  margin-bottom: 4px;
}

.title {
  margin: 0;
  font-size: 22px;
  font-weight: 900;
  letter-spacing: 0.5px;
  background: linear-gradient(90deg, #f59e0b, #ef4444, #38bdf8);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.subtitle {
  margin: 4px 0 0 0;
  font-size: 13px;
  color: #94a3b8;
}

.quick-settings {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #0b1120;
  padding: 8px 14px;
  border-radius: 10px;
  border: 1px solid #1e293b;
}

.skin-pick {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}
.skin-pick .label {
  color: #94a3b8;
  font-weight: bold;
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
  background: rgba(250, 204, 21, 0.15);
  color: #facc15;
}

.audio-toggle-btn {
  background: #1e293b;
  border: 1px solid #334155;
  color: #cbd5e1;
  padding: 4px 10px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
}
.audio-toggle-btn:hover {
  border-color: #64748b;
  color: white;
}

.difficulty-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.diff-option-card {
  background: #0f172a;
  border: 1px solid #334155;
  border-radius: 12px;
  padding: 14px 18px;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.diff-option-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
}

.diff-tier-1:hover { border-color: #10b981; }
.diff-tier-2:hover { border-color: #38bdf8; }
.diff-tier-3:hover { border-color: #f59e0b; }
.diff-tier-4:hover { border-color: #f97316; }
.diff-tier-5:hover { border-color: #ec4899; }

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.badge {
  font-size: 11px;
  font-weight: 800;
  padding: 3px 8px;
  border-radius: 4px;
}

.diff-tier-1 .badge { background: rgba(16, 185, 129, 0.2); color: #10b981; }
.diff-tier-2 .badge { background: rgba(56, 189, 248, 0.2); color: #38bdf8; }
.diff-tier-3 .badge { background: rgba(245, 158, 11, 0.2); color: #f59e0b; }
.diff-tier-4 .badge { background: rgba(249, 115, 22, 0.2); color: #f97316; }
.diff-tier-5 .badge { background: rgba(236, 72, 153, 0.2); color: #ec4899; }

.high-score {
  font-size: 12px;
  color: #facc15;
  font-weight: bold;
}

.card-title {
  margin: 0;
  font-size: 16px;
  color: #f8fafc;
  font-weight: 700;
}

.card-subtitle {
  font-size: 12px;
  color: #38bdf8;
  font-weight: 600;
  margin: 2px 0 4px 0;
}

.card-desc {
  margin: 0 0 10px 0;
  font-size: 12px;
  color: #94a3b8;
  line-height: 1.4;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  padding-top: 8px;
}

.keys-preview {
  font-size: 11px;
  font-family: monospace;
  color: #64748b;
}

.play-btn {
  background: #3b82f6;
  color: white;
  border: none;
  font-weight: bold;
  font-size: 12px;
  padding: 6px 14px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.diff-option-card:hover .play-btn {
  background: #2563eb;
  transform: scale(1.05);
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@media (max-width: 640px) {
  .diff-card-container {
    padding: 16px;
  }
  .quick-settings {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
}
</style>
