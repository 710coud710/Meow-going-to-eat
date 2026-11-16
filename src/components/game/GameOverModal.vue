<script setup lang="ts">
import { useGameStore } from '../../stores/gameStore'

defineProps<{
  show: boolean
}>()

const emit = defineEmits<{
  (e: 'restart'): void
  (e: 'selectLevel'): void
}>()

const store = useGameStore()
</script>

<template>
  <div v-if="show" class="modal-backdrop">
    <div class="modal-card">
      <div class="modal-icon">😿</div>
      <h2 class="modal-title">MÈO ĐÃ HẾT TIM!</h2>
      <p class="modal-desc">Đừng nản lòng! Chú mèo vẫn đang đói bụng và chờ bạn.</p>

      <div class="stats-summary">
        <div class="stat-item">
          <span class="label">Điểm số:</span>
          <span class="val highlight">{{ store.score }}</span>
        </div>
        <div class="stat-item">
          <span class="label">Combo cao nhất:</span>
          <span class="val">🔥 x{{ store.maxCombo }}</span>
        </div>
        <div class="stat-item">
          <span class="label">Tốc độ gõ:</span>
          <span class="val">⚡ {{ store.wpm }} WPM</span>
        </div>
        <div class="stat-item">
          <span class="label">Độ chính xác:</span>
          <span class="val">🎯 {{ store.accuracy }}%</span>
        </div>
      </div>

      <div class="modal-actions">
        <button class="btn btn-primary" @click="emit('restart')">
          🔄 Chơi Lại Màn Này
        </button>
        <button class="btn btn-secondary" @click="emit('selectLevel')">
          🎛️ Đổi Độ Khó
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
  border: 2px solid #ef4444;
  border-radius: 16px;
  padding: 28px;
  width: 90%;
  max-width: 420px;
  text-align: center;
  box-shadow: 0 16px 36px rgba(239, 68, 68, 0.3);
}

.modal-icon {
  font-size: 54px;
  margin-bottom: 8px;
}

.modal-title {
  color: #ef4444;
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
  font-size: 16px;
}

.modal-actions {
  display: flex;
  gap: 10px;
}

.btn {
  flex: 1;
  padding: 10px 14px;
  border-radius: 8px;
  font-weight: bold;
  cursor: pointer;
  border: none;
  font-size: 14px;
  transition: all 0.2s;
}

.btn-primary {
  background: #ef4444;
  color: white;
}
.btn-primary:hover {
  background: #dc2626;
  transform: translateY(-2px);
}

.btn-secondary {
  background: #334155;
  color: #f8fafc;
}
.btn-secondary:hover {
  background: #475569;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>
