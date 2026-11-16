<script setup lang="ts">
import { useGameStore } from '../../stores/gameStore'
import { LEVELS } from '../../engine/levels'
import type { LevelConfig } from '../../engine/types'

defineProps<{
  show: boolean
  currentLevelId: number
}>()

const emit = defineEmits<{
  (e: 'select', level: LevelConfig): void
  (e: 'close'): void
}>()

const store = useGameStore()

function handleSelect(lvl: LevelConfig) {
  if (lvl.id <= store.unlockedLevel) {
    emit('select', lvl)
  }
}
</script>

<template>
  <div v-if="show" class="modal-backdrop">
    <div class="modal-card">
      <div class="modal-header">
        <h2 class="modal-title">🗺️ CHỌN MÀN CHƠI</h2>
        <button class="close-btn" @click="emit('close')">✕</button>
      </div>
      <p class="modal-desc">Độ khó tăng dần từ từng phím cơ sở đến từ vựng và câu ngắn.</p>

      <div class="levels-list">
        <div
          v-for="lvl in LEVELS"
          :key="lvl.id"
          class="level-card"
          :class="{
            'is-locked': lvl.id > store.unlockedLevel,
            'is-current': lvl.id === currentLevelId,
            'is-completed': lvl.id < store.unlockedLevel
          }"
          @click="handleSelect(lvl)"
        >
          <div class="level-num">
            <span v-if="lvl.id > store.unlockedLevel">🔒</span>
            <span v-else-if="lvl.id === currentLevelId">▶️</span>
            <span v-else>⭐</span>
          </div>

          <div class="level-info">
            <div class="level-name">{{ lvl.name }}</div>
            <div class="level-sub">{{ lvl.subtitle }}</div>
            <div class="level-detail">{{ lvl.description }}</div>
          </div>

          <div class="level-target">
            <span class="target-badge">Mục tiêu: {{ lvl.targetScore }}đ</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.85);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 110;
  animation: fadeIn 0.25s ease;
}

.modal-card {
  background: #1e293b;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 16px;
  padding: 24px;
  width: 92%;
  max-width: 580px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-title {
  color: #facc15;
  font-size: 20px;
  font-weight: 800;
  margin: 0;
}

.close-btn {
  background: transparent;
  border: none;
  color: #94a3b8;
  font-size: 20px;
  cursor: pointer;
  padding: 4px 8px;
}
.close-btn:hover {
  color: #ffffff;
}

.modal-desc {
  color: #94a3b8;
  font-size: 13px;
  margin: 6px 0 16px 0;
}

.levels-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow-y: auto;
  padding-right: 4px;
}

.level-card {
  display: flex;
  align-items: center;
  gap: 14px;
  background: #0f172a;
  padding: 12px 16px;
  border-radius: 10px;
  border: 1px solid #334155;
  cursor: pointer;
  transition: all 0.2s;
}

.level-card:not(.is-locked):hover {
  background: #1e293b;
  border-color: #facc15;
  transform: translateX(4px);
}

.level-card.is-current {
  border-color: #38bdf8;
  background: rgba(56, 189, 248, 0.1);
}

.level-card.is-locked {
  opacity: 0.5;
  cursor: not-allowed;
  filter: grayscale(0.8);
}

.level-num {
  font-size: 22px;
}

.level-info {
  flex: 1;
}

.level-name {
  color: #f8fafc;
  font-weight: bold;
  font-size: 15px;
}

.level-sub {
  color: #38bdf8;
  font-size: 12px;
  font-weight: 600;
  margin-top: 2px;
}

.level-detail {
  color: #94a3b8;
  font-size: 12px;
  margin-top: 2px;
}

.target-badge {
  background: #334155;
  color: #facc15;
  font-size: 11px;
  font-weight: bold;
  padding: 4px 8px;
  border-radius: 6px;
  white-space: nowrap;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>
