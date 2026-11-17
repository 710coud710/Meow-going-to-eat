<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '../stores/gameStore'
import SunIcon from '../components/icons/SunIcon.vue'
import MoonIcon from '../components/icons/MoonIcon.vue'
import FigmaFish from '../components/icons/FigmaFish.vue'
import FigmaCat from '../components/icons/FigmaCat.vue'

const router = useRouter()
const store = useGameStore()

const selectedLevelId = ref<number>(store.currentLevelId || 1)

const CAT_SKINS = [
  { id: 'black' as const, name: 'Mểu Mểu' },
  { id: 'white' as const, name: 'Mi Mi' },
  { id: 'orange' as const, name: 'Shiba' },
]

const difficulties = [
  { id: 1, name: 'DỄ', subtitle: 'Ký Tự Cơ Bản', note: 'Chạy chậm · Ít chướng ngại' },
  { id: 2, name: 'VỪA', subtitle: 'Từ Vựng Nhanh', note: 'Nhanh hơn · Cần phản xạ' },
  { id: 3, name: 'KHÓ', subtitle: 'Thử Thách Siêu Cấp', note: 'Tốc độ cao · Dồn dập' },
]

function selectLevel(id: number) {
  selectedLevelId.value = id
  store.selectDifficulty(id)
}

function startGame(id?: number) {
  const targetId = id || selectedLevelId.value
  store.selectDifficulty(targetId)
  router.push({ name: 'play', params: { levelId: targetId } })
}

function onKeyDown(e: KeyboardEvent) {
  if (['1', '2', '3'].includes(e.key)) {
    e.preventDefault()
    const lvlId = Number(e.key)
    selectLevel(lvlId)
    startGame(lvlId)
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
})
</script>

<template>
  <div class="lobby-container">
    <!-- Hero Section -->
    <section class="lobby-hero">
      <div class="lobby-copy">
        <span class="eyebrow">CUỘC PHIÊU LƯU CỦA MIU & MỂU</span>
        <h1>
          Chạy thật xa.
          <br />
          Ăn thật no.
        </h1>
        <p>Nhảy qua chướng ngại và gom thật nhiều đồ ăn cho M.</p>
      </div>

      <div class="hero-scene" aria-hidden="true">
        <div class="hero-sun">
          <MoonIcon v-if="store.isNight" />
          <SunIcon v-else />
        </div>
        <div class="hero-cloud">
          <i />
          <i />
          <i />
        </div>
        <div class="hero-cat">
          <FigmaCat :skin-id="store.catSkin" :direction="1" :jumping="false" :animated="true" />
        </div>
        <div class="hero-fish">
          <FigmaFish :dark="store.isNight" />
        </div>
        <div class="hero-ground" />
      </div>
    </section>

    <!-- Setup Panel -->
    <section class="setup-panel">
      <!-- Step 1: Chọn Màn -->
      <div class="setup-heading">
        <div>
          <span class="step-number">01</span>
          <h2>CHỌN MÀN</h2>
        </div>
        <small>Nhấn phím số để chơi ngay</small>
      </div>

      <div class="level-grid">
        <button
          v-for="(diff, index) in difficulties"
          :key="diff.id"
          class="level-card"
          :class="{ selected: selectedLevelId === diff.id }"
          @click="selectLevel(diff.id)"
          @dblclick="startGame(diff.id)"
        >
          <span class="level-key">{{ index + 1 }}</span>
          <span class="level-info">
            <strong>{{ diff.name }} · {{ diff.subtitle }}</strong>
            <small>{{ diff.note }}</small>
          </span>
          <span class="speed-bars" aria-hidden="true">
            <i
              v-for="bar in [0, 1, 2]"
              :key="bar"
              :class="{ filled: bar <= index }"
            />
          </span>
        </button>
      </div>

      <!-- Step 2: Chọn Mèo & Bắt đầu -->
      <div class="cat-select-row">
        <div class="setup-heading cat-heading">
          <div>
            <span class="step-number">02</span>
            <h2>CHỌN MÈO</h2>
          </div>
        </div>

        <div class="cat-options">
          <button
            v-for="skin in CAT_SKINS"
            :key="skin.id"
            class="cat-option"
            :class="{ selected: store.catSkin === skin.id }"
            @click="store.setSkin(skin.id)"
            :aria-label="`Chọn mèo ${skin.name}`"
          >
            <FigmaCat :skin-id="skin.id" :direction="1" :jumping="false" />
            <span>{{ skin.name }}</span>
          </button>
        </div>

        <button class="play-button" @click="startGame()">
          <span>CHƠI NGAY</span>
          <span class="play-arrow">→</span>
        </button>
      </div>
    </section>

    <!-- Bottom Tip -->
    <p class="number-tip">
      <span class="key">1</span>
      <span class="key">2</span>
      <span class="key">3</span>
      CHỌN NHANH MÀN CHƠI
    </p>
  </div>
</template>

<style scoped>
.lobby-container {
  width: 100%;
  display: flex;
  flex-direction: column;
}

.lobby-hero {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  align-items: center;
  min-height: 315px;
  gap: 50px;
}

.lobby-copy {
  position: relative;
  z-index: 3;
  padding-left: 20px;
}

.eyebrow {
  color: #b86f4d;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.19em;
}

.lobby-copy h1 {
  margin: 12px 0 14px;
  font-size: clamp(38px, 4.5vw, 68px);
  line-height: 1.02;
  letter-spacing: -0.055em;
  color: var(--ink);
  font-weight: 800;
}

.lobby-copy p {
  max-width: 390px;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.7;
}

.hero-scene {
  position: relative;
  height: 280px;
  overflow: hidden;
  border: 1px solid var(--card-border);
  border-radius: 90px 24px 24px 24px;
  background: linear-gradient(155deg, var(--sky), var(--sky-bottom));
  box-shadow: 0 22px 50px rgba(82, 68, 37, 0.1);
}

.hero-sun {
  position: absolute;
  top: 28px;
  right: 42px;
  width: 52px;
  height: 52px;
  color: #e9b843;
}

:global(.night) .hero-sun,
.night .hero-sun {
  color: #e7ebe2;
}

.hero-sun svg {
  width: 100%;
  height: 100%;
}

.hero-cloud {
  position: absolute;
  top: 70px;
  left: 55px;
  width: 120px;
  height: 45px;
  opacity: 0.7;
}

.hero-cloud i {
  position: absolute;
  bottom: 0;
  width: 70px;
  height: 24px;
  border-radius: 40px;
  background: var(--cloud);
}

.hero-cloud i:nth-child(2) {
  left: 27px;
  bottom: 8px;
  height: 38px;
  width: 52px;
}

.hero-cloud i:nth-child(3) {
  left: 60px;
}

.hero-ground {
  position: absolute;
  inset: auto 0 0;
  height: 72px;
  border-top: 10px solid var(--grass);
  background: var(--soil);
}

.hero-cat {
  position: absolute;
  z-index: 2;
  left: 32%;
  bottom: 58px;
  width: 100px;
  height: 90px;
}

.hero-cat :deep(.cat-svg) {
  width: 100%;
  height: 100%;
  margin: 0;
}

.hero-fish {
  position: absolute;
  z-index: 2;
  right: 18%;
  bottom: 93px;
  width: 66px;
  animation: bob 1.8s ease-in-out infinite;
}

@keyframes bob {
  0%, 100% {
    transform: translateY(0) rotate(-2deg);
  }
  50% {
    transform: translateY(-7px) rotate(2deg);
  }
}

.setup-panel {
  margin-top: 18px;
  padding: 24px 28px 22px;
  border: 1px solid var(--card-border);
  border-radius: 22px;
  background: color-mix(in srgb, var(--shell) 86%, white 6%);
  box-shadow: 0 18px 50px rgba(70, 62, 42, 0.08);
}

.setup-heading,
.setup-heading > div {
  display: flex;
  align-items: center;
}

.setup-heading {
  justify-content: space-between;
  margin-bottom: 14px;
}

.setup-heading > div {
  gap: 9px;
}

.setup-heading h2 {
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.12em;
  margin: 0;
  color: var(--ink);
}

.setup-heading small {
  color: var(--muted);
  font-size: 10px;
  font-weight: 600;
}

.step-number {
  display: grid;
  place-items: center;
  width: 28px;
  height: 20px;
  border-radius: 5px;
  color: #fff9e8;
  background: #b76d4c;
  font-size: 10px;
  font-weight: 800;
}

.level-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.level-card {
  min-width: 0;
  padding: 14px;
  display: grid;
  grid-template-columns: 34px 1fr auto;
  align-items: center;
  gap: 10px;
  text-align: left;
  color: var(--ink);
  border: 1px solid var(--card-border);
  border-radius: 12px;
  background: color-mix(in srgb, var(--shell) 92%, white 5%);
  cursor: pointer;
  font-family: inherit;
  transition:
    transform 0.2s ease,
    border-color 0.2s ease,
    background 0.2s ease;
}

.level-card:hover {
  transform: translateY(-2px);
}

.level-card.selected {
  border-color: #8b9e5e;
  background: color-mix(in srgb, var(--grass) 16%, var(--shell));
  box-shadow: inset 0 0 0 1px #8b9e5e;
}

.level-key {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  color: #fff8e5;
  background: #4e6658;
  box-shadow: 0 3px 0 color-mix(in srgb, #4e6658 70%, black);
  font-size: 13px;
  font-weight: 800;
}

.level-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.level-info strong {
  font-size: 12px;
  letter-spacing: 0.06em;
  color: var(--ink);
}

.level-info small {
  overflow: hidden;
  color: var(--muted);
  font-size: 10px;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.speed-bars {
  height: 20px;
  display: flex;
  align-items: flex-end;
  gap: 2px;
}

.speed-bars i {
  width: 3px;
  height: 6px;
  border-radius: 2px;
  background: var(--card-border);
}

.speed-bars i:nth-child(2) {
  height: 11px;
}

.speed-bars i:nth-child(3) {
  height: 16px;
}

.speed-bars i.filled {
  background: #b76d4c;
}

.cat-select-row {
  display: grid;
  grid-template-columns: 150px 1fr 170px;
  align-items: center;
  gap: 18px;
  margin-top: 20px;
  padding-top: 18px;
  border-top: 1px solid var(--card-border);
}

.cat-heading {
  margin: 0;
}

.cat-options {
  display: flex;
  gap: 10px;
}

.cat-option {
  position: relative;
  width: 74px;
  height: 64px;
  border: 1px solid var(--card-border);
  border-radius: 11px;
  color: var(--muted);
  background: color-mix(in srgb, var(--shell) 86%, white 5%);
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
}

.cat-option:hover {
  transform: translateY(-2px);
}

.cat-option.selected {
  border-color: #b76d4c;
  box-shadow: inset 0 0 0 1px #b76d4c;
}

.cat-option :deep(.cat-svg) {
  position: absolute;
  left: 16px;
  top: 4px;
  width: 42px;
  height: 42px;
  margin: 0;
}

.cat-option span {
  position: absolute;
  inset: auto 0 5px;
  text-align: center;
  font-size: 9px;
  font-weight: 700;
  color: var(--ink);
}

.play-button {
  height: 48px;
  padding: 0 10px 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border: 0;
  border-radius: 12px;
  color: #fff8e8;
  background: #4b6657;
  box-shadow: 0 5px 0 #344a3e;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  font-family: inherit;
  cursor: pointer;
  transition: transform 0.2s;
}

.play-button:hover {
  transform: translateY(-2px);
}

.play-arrow {
  width: 31px;
  height: 31px;
  display: grid;
  place-items: center;
  border-radius: 9px;
  color: #4b6657;
  background: #f5d98d;
  font-size: 18px;
}

.number-tip {
  margin-top: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: var(--muted);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.1em;
}

.key {
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  display: grid;
  place-items: center;
  border: 1px solid var(--card-border);
  border-radius: 5px;
  color: var(--ink);
  background: color-mix(in srgb, var(--shell) 80%, white 10%);
  box-shadow: 0 2px 0 var(--card-border);
  font-size: 10px;
  font-weight: 800;
}

@media (max-width: 760px) {
  .lobby-hero {
    grid-template-columns: 1fr;
    gap: 18px;
    padding: 10px 0 16px;
  }
  .lobby-copy {
    padding-left: 8px;
  }
  .lobby-copy h1 {
    font-size: 42px;
  }
  .hero-scene {
    height: 220px;
    border-radius: 55px 18px 18px 18px;
  }
  .setup-panel {
    padding: 18px 15px;
  }
  .level-grid {
    grid-template-columns: 1fr;
    gap: 8px;
  }
  .cat-select-row {
    grid-template-columns: 1fr;
    gap: 14px;
  }
  .cat-options {
    justify-content: center;
  }
  .play-button {
    width: 100%;
  }
}
</style>
