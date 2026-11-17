<script setup lang="ts">
import { RouterView, RouterLink } from 'vue-router'
import { watchEffect } from 'vue'
import { useGameStore } from './stores/gameStore'
import FigmaPaw from './components/icons/FigmaPaw.vue'
import SunIcon from './components/icons/SunIcon.vue'
import MoonIcon from './components/icons/MoonIcon.vue'
import FigmaFish from './components/icons/FigmaFish.vue'

const store = useGameStore()

// Đồng bộ class .night lên body để CSS variables áp dụng cho background
watchEffect(() => {
  if (store.isNight) {
    document.body.classList.add('night')
  } else {
    document.body.classList.remove('night')
  }
})
</script>

<template>
  <div class="app" :class="{ night: store.isNight }">
    <div class="shell">
      <header class="topbar">
        <RouterLink to="/" class="brand" aria-label="Trang chủ Miu đi ăn">
          <span class="brand-paw">
            <FigmaPaw :size="18" />
          </span>
          <span>MIU ĐI ĂN</span>
        </RouterLink>

        <div class="status">
          <div
            v-if="store.globalHighScore > 0"
            class="score-pill"
            :title="`Kỷ lục cao nhất: ${store.globalHighScore} điểm`"
          >
            <FigmaFish :dark="store.isNight" />
            <strong>{{ store.globalHighScore }}</strong>
            <span>kỷ lục</span>
          </div>

          <button
            class="theme-toggle"
            @click="store.toggleDayNight()"
            :aria-label="store.isNight ? 'Chuyển sang ban ngày' : 'Chuyển sang ban đêm'"
            :title="store.isNight ? 'Chuyển sang ban ngày' : 'Chuyển sang ban đêm'"
          >
            <span :class="{ active: !store.isNight }">
              <SunIcon />
            </span>
            <span :class="{ active: store.isNight }">
              <MoonIcon />
            </span>
            <i :class="{ 'to-night': store.isNight }" />
          </button>
        </div>
      </header>

      <main class="game-content">
        <RouterView />
      </main>

      <footer class="app-footer">
        <div class="footer-hint">
          <!-- <span class="hint-dot"></span> -->
          <!-- <span>Nhìn vào ký tự nổi trên món ăn và gõ thật nhanh từ bàn phím để Miu nhảy lên đớp mồi</span> -->
        </div>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.game-content {
  flex: 1;
}

.app-footer {
  margin-top: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.footer-hint {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  border-radius: 9999px;
  background: color-mix(in srgb, var(--shell) 85%, white 15%);
  border: 1px solid var(--card-border);
  font-size: 12px;
  color: var(--muted);
  font-weight: 600;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03);
}

.hint-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--btn-primary);
  flex-shrink: 0;
}

@media (max-width: 640px) {
  .footer-hint {
    font-size: 11px;
    padding: 6px 12px;
    text-align: center;
  }
}
</style>
