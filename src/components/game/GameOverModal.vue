<script setup lang="ts">
import { useGameStore } from '../../stores/gameStore'
import {
  Trophy,
  Flame,
  Zap,
  Target,
  RotateCcw,
  SlidersHorizontal,
} from '@lucide/vue'
import FigmaPaw from '../icons/FigmaPaw.vue'
import { Button } from '../ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../ui/card'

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
    <Card class="modal-card">
      <CardHeader class="modal-header">
        <div class="modal-icon-wrap">
          <FigmaPaw :size="28" color="#ef4444" />
        </div>
        <CardTitle class="modal-title">MÈO ĐÃ HẾT TIM!</CardTitle>
        <CardDescription class="modal-desc">
          Đừng nản lòng! Miu vẫn đang đói bụng và chờ bạn cùng tiếp tục luyện phím.
        </CardDescription>
      </CardHeader>

      <CardContent class="modal-content">
        <div class="stats-summary">
          <div class="stat-item">
            <span class="label">
              <Trophy :size="15" class="icon-trophy" />
              <span>Điểm số:</span>
            </span>
            <span class="val highlight">{{ store.score }}</span>
          </div>

          <div class="stat-item">
            <span class="label">
              <Flame :size="15" class="icon-flame" />
              <span>Combo cao nhất:</span>
            </span>
            <span class="val">x{{ store.maxCombo }}</span>
          </div>

          <div class="stat-item">
            <span class="label">
              <Zap :size="15" class="icon-zap" />
              <span>Tốc độ gõ:</span>
            </span>
            <span class="val">{{ store.wpm }} WPM</span>
          </div>

          <div class="stat-item">
            <span class="label">
              <Target :size="15" class="icon-target" />
              <span>Độ chính xác:</span>
            </span>
            <span class="val">{{ store.accuracy }}%</span>
          </div>
        </div>
      </CardContent>

      <CardFooter class="modal-footer">
        <Button variant="default" class="btn-action btn-restart" @click="emit('restart')">
          <RotateCcw :size="15" />
          <span>Chơi Lại</span>
        </Button>
        <Button variant="outline" class="btn-action btn-change" @click="emit('selectLevel')">
          <SlidersHorizontal :size="15" />
          <span>Đổi Độ Khó</span>
        </Button>
      </CardFooter>
    </Card>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.65);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 16px;
  animation: fadeIn 0.3s ease;
}

.modal-card {
  width: 100%;
  max-width: 400px;
  border: 1px solid var(--card-border);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
  background: var(--shell);
  border-radius: 24px;
  color: var(--ink);
}

.modal-header {
  text-align: center;
  align-items: center;
  padding-bottom: 4px;
}

.modal-icon-wrap {
  width: 56px;
  height: 56px;
  border-radius: 20px;
  background: rgba(239, 68, 68, 0.12);
  border: 1px solid rgba(239, 68, 68, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10px;
}

.modal-title {
  color: #ef4444;
  font-size: 20px;
  font-weight: 800;
  letter-spacing: 0.5px;
}

.modal-desc {
  color: var(--muted);
  font-size: 13px;
  margin-top: 4px;
}

.modal-content {
  padding-top: 8px;
  padding-bottom: 12px;
}

.stats-summary {
  background: color-mix(in srgb, var(--shell) 88%, white 12%);
  border-radius: 16px;
  padding: 14px 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border: 1px solid var(--card-border);
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
}
.stat-item .label {
  color: var(--muted);
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}
.stat-item .val {
  color: var(--ink);
  font-weight: 800;
}
.stat-item .highlight {
  color: var(--btn-primary);
  font-size: 17px;
}

.icon-trophy { color: #f59e0b; }
.icon-flame { color: #f43f5e; }
.icon-zap { color: #0ea5e9; }
.icon-target { color: #10b981; }

.modal-footer {
  display: flex;
  gap: 10px;
  border-top: 1px solid var(--card-border);
  padding: 16px 20px;
}

.btn-action {
  flex: 1;
  font-weight: 700;
  border-radius: 12px;
  height: 38px;
}

.btn-restart {
  background: var(--btn-primary);
  color: white;
  border: none;
}

.btn-restart:hover {
  filter: brightness(1.05);
}

.btn-change {
  background: color-mix(in srgb, var(--shell) 80%, white 10%);
  border-color: var(--card-border);
  color: var(--ink);
}

.btn-change:hover {
  border-color: var(--ink);
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>
