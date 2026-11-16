<script setup lang="ts">
import { useGameStore } from '../../stores/gameStore'
import type { LevelConfig } from '../../engine/types'

defineProps<{
  show: boolean
  level: LevelConfig
  hasNextLevel: boolean
}>()

const emit = defineEmits<{
  (e: 'nextLevel'): void
  (e: 'replay'): void
  (e: 'selectLevel'): void
}>()

const store = useGameStore()
</script>

<template>
  <div v-if="show" class="modal-backdrop">
    <div class="modal-card">
      <div class="modal-icon">🎉</div>
      <h2 class="modal-title">CHIẾN THẮNG!</h2>
      <p class="modal-desc">
        Chúc mừng bạn đã hoàn thành <strong>{{ level.name }}</strong>! Mèo ta đã no nê.
      </p>

      <div class="stats-summary">
        <div class="stat-item">
          <span class="label">Tổng điểm đạt được:</span>
          <span class="val highlight">+{{ store.score }}</span>
        </div>
        <div class="stat-item">
          <span class="label">Chuỗi Combo dài nhất:</span>
          <span class="val">🔥 x{{ store.maxCombo }}</span>
        </div>
        <div class="stat-item">
          <span class="label">Tốc độ gõ trung bình:</span>
          <span class="val">⚡ {{ store.wpm }} WPM</span>
        </div>
        <div class="stat-item">
          <span class="label">Độ chính xác:</span>
          <span class="val">🎯 {{ store.accuracy }}%</span>
        </div>
      </div>

      <div class="modal-actions">
        <button v-if="hasNextLevel" class="btn btn-primary" @click="emit('nextLevel')">
          🚀 Sang Màn Tiếp Theo
        </button>
        <button class="btn btn-secondary" @click="emit('replay')">
          🔄 Chơi Lại Màn Này
        </button>
        <button class="btn btn-tertiary" @click="emit('selectLevel')">
          🗺️ Danh Sách Màn
        </button>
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
  z-index: 100;
  animation: fadeIn 0.3s ease;
}

.modal-card {
  background: #1e293b;
  border: 2px solid #10b981;
  border-radius: 16px;
  padding: 28px;
  width: 90%;
  max-width: 440px;
  text-align: center;
  box-shadow: 0 16px 36px rgba(16, 185, 129, 0.3);
}

.modal-icon {
  font-size: 54px;
  margin-bottom: 8px;
}

.modal-title {
  color: #10b981;
  font-size: 24px;
  font-weight: 900;
  letter-spacing: 1px;
  margin: 0 0 6px 0;
}

.modal-desc {
  color: #94a3b8;
  font-size: 14px;
  margin-bottom: 20px;
}

.stats-summary {
  background: #0f172a;
  border-radius: 10px;
  padding: 14px 18px;
  margin-bottom: 22px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
}
.stat-item .label {
  color: #94a3b8;
}
.stat-item .val {
  color: #f8fafc;
  font-weight: bold;
}
.stat-item .highlight {
  color: #facc15;
  font-size: 17px;
}

.modal-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.btn {
  width: 100%;
  padding: 11px 14px;
  border-radius: 8px;
  font-weight: bold;
  cursor: pointer;
  border: none;
  font-size: 14px;
  transition: all 0.2s;
}

.btn-primary {
  background: #10b981;
  color: white;
}
.btn-primary:hover {
  background: #059669;
  transform: translateY(-2px);
}

.btn-secondary {
  background: #334155;
  color: #f8fafc;
}
.btn-secondary:hover {
  background: #475569;
}

.btn-tertiary {
  background: transparent;
  color: #94a3b8;
  border: 1px solid #334155;
}
.btn-tertiary:hover {
  color: #f8fafc;
  border-color: #64748b;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>
