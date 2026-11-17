<script setup lang="ts">
import { useGameStore } from '../../stores/gameStore'
import {
  Trophy,
  Zap,
  Check,
  X,
} from '@lucide/vue'
import FigmaPaw from '../icons/FigmaPaw.vue'
import FigmaCat from '../icons/FigmaCat.vue'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../ui/card'

defineProps<{
  show: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const store = useGameStore()

const SKINS = [
  {
    id: 'orange',
    name: 'Mướp Vàng',
    title: 'Chú Mèo Ham Ăn',
    desc: 'Lông cam sọc nâu ấm áp, cực kỳ thích cá hồi và đùi gà rán.',
    colorDot: '#f59e0b',
    bodyColor: '#f59e0b',
    badgeVariant: 'warning' as const,
  },
  {
    id: 'black',
    name: 'Đen Mun',
    title: 'Bóng Đêm Thần Tốc',
    desc: 'Toàn thân mun huyền bí, bước chân không tiếng động, lướt phím như gió.',
    colorDot: '#1e293b',
    bodyColor: '#1f2937',
    badgeVariant: 'purple' as const,
  },
  {
    id: 'white',
    name: 'Trắng Tuyết',
    title: 'Tiểu Thư Kiêu Kỳ',
    desc: 'Bộ lông tuyết trắng muốt, thích uống sữa tươi và ăn tôm viên ngọt lịm.',
    colorDot: '#f8fafc',
    bodyColor: '#f8fafc',
    badgeVariant: 'cute' as const,
  },
] as const

function selectSkin(skinId: 'orange' | 'black' | 'white') {
  store.setSkin(skinId)
}
</script>

<template>
  <div v-if="show" class="modal-backdrop">
    <Card class="wardrobe-card">
      <CardHeader class="wardrobe-header">
        <div class="header-title-row">
          <div class="title-with-icon">
            <div class="paw-badge">
              <FigmaPaw :size="20" color="var(--btn-primary)" />
            </div>
            <div>
              <CardTitle class="wardrobe-title">PHÒNG THAY ĐỒ CỦA MÈO</CardTitle>
              <p class="wardrobe-subtitle">Chọn người bạn đồng hành chạy đua cùng bạn</p>
            </div>
          </div>
          <button class="close-x-btn" @click="emit('close')">
            <X :size="18" />
          </button>
        </div>
      </CardHeader>

      <CardContent class="wardrobe-content">
        <!-- Interactive Cat Showcase Stage -->
        <div class="cat-stage">
          <div class="cat-spotlight">
            <FigmaCat
              :skin-id="store.catSkin"
              :animated="true"
              class="modal-cat-preview"
            />
          </div>

          <div class="active-skin-details">
            <Badge variant="outline" class="badge-active">ĐANG CHỌN</Badge>
            <h4 class="skin-active-name">
              {{ SKINS.find(s => s.id === store.catSkin)?.name }}
            </h4>
            <p class="skin-active-desc">
              {{ SKINS.find(s => s.id === store.catSkin)?.desc }}
            </p>
          </div>
        </div>

        <!-- Skin Selection List -->
        <div class="skins-list">
          <div
            v-for="skin in SKINS"
            :key="skin.id"
            class="skin-option-card"
            :class="{ active: store.catSkin === skin.id }"
            @click="selectSkin(skin.id)"
          >
            <div class="skin-avatar">
              <FigmaCat :skin-id="skin.id" class="avatar-cat-preview" />
            </div>

            <div class="skin-info">
              <div class="skin-title-row">
                <span class="skin-name">{{ skin.name }}</span>
                <Badge :variant="skin.badgeVariant" class="skin-role-badge">
                  {{ skin.title }}
                </Badge>
              </div>
              <p class="skin-card-desc">{{ skin.desc }}</p>
            </div>

            <div class="check-box" :class="{ checked: store.catSkin === skin.id }">
              <Check v-if="store.catSkin === skin.id" :size="14" />
            </div>
          </div>
        </div>

        <!-- Career Stats Preview -->
        <div class="cat-stats-row">
          <div class="cat-stat">
            <Trophy :size="14" class="stat-icon-gold" />
            <span class="stat-lbl">Kỷ Lục Điểm:</span>
            <span class="stat-num">{{ store.globalHighScore }}</span>
          </div>
          <div class="cat-stat">
            <Zap :size="14" class="stat-icon-blue" />
            <span class="stat-lbl">Tốc Độ Tốt Nhất:</span>
            <span class="stat-num">{{ store.wpm }} WPM</span>
          </div>
        </div>
      </CardContent>

      <CardFooter class="wardrobe-footer">
        <Button variant="default" size="md" class="save-btn" @click="emit('close')">
          <Check :size="16" />
          <span>Xác Nhận & Đóng</span>
        </Button>
      </CardFooter>
    </Card>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.65);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  padding: 16px;
  animation: fadeIn 0.25s ease;
}

.wardrobe-card {
  width: 100%;
  max-width: 520px;
  background: var(--shell);
  border: 1px solid var(--card-border);
  border-radius: 24px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
  color: var(--ink);
}

.wardrobe-header {
  padding: 16px 20px 8px 20px;
}

.header-title-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.title-with-icon {
  display: flex;
  align-items: center;
  gap: 12px;
}

.paw-badge {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--btn-primary) 15%, transparent);
  border: 1px solid var(--card-border);
  display: flex;
  align-items: center;
  justify-content: center;
}

.wardrobe-title {
  font-size: 17px;
  font-weight: 800;
  color: var(--ink);
  letter-spacing: 0.5px;
}

.wardrobe-subtitle {
  font-size: 12px;
  color: var(--muted);
  margin: 2px 0 0 0;
}

.close-x-btn {
  background: transparent;
  border: none;
  color: var(--muted);
  cursor: pointer;
  padding: 4px;
  border-radius: 8px;
  transition: all 0.2s;
}
.close-x-btn:hover {
  color: var(--ink);
}

.wardrobe-content {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 8px 20px 16px 20px;
}

/* Cat Showcase Stage */
.cat-stage {
  background: color-mix(in srgb, var(--sky) 40%, var(--shell));
  border: 1px solid var(--card-border);
  border-radius: 18px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.cat-spotlight {
  height: 90px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Unified Figma Cat Preview */
.modal-cat-preview {
  width: 96px;
  height: 82px;
  filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.12));
}

.avatar-cat-preview {
  width: 30px;
  height: 26px;
}

.active-skin-details {
  margin-top: 8px;
}

.badge-active {
  font-size: 10px;
  padding: 1px 6px;
  border-color: var(--btn-primary);
  color: var(--btn-primary);
}

.skin-active-name {
  font-size: 16px;
  font-weight: 800;
  color: var(--ink);
  margin: 4px 0 2px 0;
}

.skin-active-desc {
  font-size: 12px;
  color: var(--muted);
  max-width: 380px;
  margin: 0 auto;
  line-height: 1.4;
}

/* Skins List */
.skins-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.skin-option-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: 14px;
  background: color-mix(in srgb, var(--shell) 80%, white 10%);
  border: 1px solid var(--card-border);
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.skin-option-card:hover {
  background: var(--shell);
  border-color: var(--btn-primary);
  transform: translateX(3px);
}

.skin-option-card.active {
  background: color-mix(in srgb, var(--btn-primary) 10%, var(--shell));
  border-color: var(--btn-primary);
}

.skin-avatar {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--card-border);
  background: color-mix(in srgb, var(--sky) 30%, var(--shell));
  overflow: hidden;
}

.skin-info {
  flex: 1;
}

.skin-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.skin-name {
  font-weight: 800;
  font-size: 14px;
  color: var(--ink);
}

.skin-role-badge {
  font-size: 10px;
}

.skin-card-desc {
  font-size: 11px;
  color: var(--muted);
  margin: 2px 0 0 0;
  line-height: 1.3;
}

.check-box {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1px solid var(--card-border);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  transition: all 0.2s;
}

.check-box.checked {
  background: var(--btn-primary);
  border-color: var(--btn-primary);
}

/* Stats */
.cat-stats-row {
  display: flex;
  justify-content: space-between;
  background: color-mix(in srgb, var(--shell) 90%, black 2%);
  border: 1px solid var(--card-border);
  padding: 8px 14px;
  border-radius: 12px;
  font-size: 12px;
}

.cat-stat {
  display: flex;
  align-items: center;
  gap: 6px;
}

.stat-lbl {
  color: var(--muted);
}

.stat-num {
  font-weight: bold;
  color: var(--ink);
  font-family: inherit;
}

.stat-icon-gold { color: #f59e0b; }
.stat-icon-blue { color: #0ea5e9; }

.wardrobe-footer {
  padding: 12px 20px 16px 20px;
}

.save-btn {
  width: 100%;
  background: var(--btn-primary);
}

.save-btn:hover {
  filter: brightness(1.05);
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>
