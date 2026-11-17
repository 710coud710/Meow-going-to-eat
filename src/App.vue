<script setup lang="ts">
import { RouterView, RouterLink, useRoute } from 'vue-router'
import { computed, watchEffect } from 'vue'
import { useGameStore } from './stores/gameStore'
import FigmaPaw from './components/icons/FigmaPaw.vue'
import SunIcon from './components/icons/SunIcon.vue'
import MoonIcon from './components/icons/MoonIcon.vue'
import FigmaFish from './components/icons/FigmaFish.vue'

const store = useGameStore()
const route = useRoute()

// Phân biệt chế độ Home và Trong Game
const isPlayRoute = computed(() => route.name === 'play')

// Đồng bộ class lên body
watchEffect(() => {
  if (store.isNight) {
    document.body.classList.add('night')
  } else {
    document.body.classList.remove('night')
  }

  if (isPlayRoute.value) {
    document.body.classList.add('in-game-active')
  } else {
    document.body.classList.remove('in-game-active')
  }
})
</script>

<template>
  <div
    class="app"
    :class="[
      { night: store.isNight },
      isPlayRoute ? 'game-mode' : 'home-mode'
    ]"
  >
    <div class="shell" :class="isPlayRoute ? 'game-shell' : 'home-shell'">
      <!-- Topbar Header -->
      <header class="topbar" :class="{ 'compact-topbar': isPlayRoute }">
        <RouterLink to="/" class="brand" aria-label="Trang chủ Miu đi ăn">
          <span class="brand-paw">
            <FigmaPaw :size="16" />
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

      <!-- Main Content Area -->
      <main class="game-content" :class="{ 'game-content-full': isPlayRoute }">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* Home Mode: Cuộn tự nhiên, độ rộng chuẩn */
.app.home-mode {
  min-height: 100vh;
  overflow-y: auto;
}

.home-shell {
  width: min(1180px, calc(100% - 40px));
  margin: 0 auto;
  padding: 16px 0 32px;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

/* Game Mode: Toàn màn hình 100vh, bỏ footer và khoảng trống thừa bên dưới */
.app.game-mode {
  height: 100vh;
  max-height: 100vh;
  overflow: hidden;
}

.game-shell {
  width: calc(100% - 24px);
  max-width: 1750px;
  height: 100vh;
  max-height: 100vh;
  margin: 0 auto;
  padding: 6px 0 8px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-sizing: border-box;
}

.compact-topbar {
  height: 40px;
  margin-bottom: 4px;
  flex-shrink: 0;
}

.game-content {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.game-content-full {
  height: calc(100% - 44px);
  overflow: hidden;
  justify-content: center;
  align-items: center;
}
</style>
