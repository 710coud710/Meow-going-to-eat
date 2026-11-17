<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    skinId?: 'orange' | 'black' | 'white'
    skin?: { id?: 'orange' | 'black' | 'white'; body?: string; light?: string; accent?: string }
    direction?: number
    jumping?: boolean
    animated?: boolean
  }>(),
  {
    skinId: 'white',
    direction: 1,
    jumping: false,
    animated: false,
  }
)

const resolvedSkinId = computed(() => {
  if (props.skin?.id) return props.skin.id
  if (props.skinId) return props.skinId
  return 'white'
})

const skinColors = computed(() => {
  switch (resolvedSkinId.value) {
    case 'orange':
      return {
        body: '#e59a52',
        outline: '#29352f',
        stripe: '#be6e2e',
        belly: '#fdf1dc',
        earInner: '#f59e8b',
        blush: 'rgba(245, 120, 100, 0.4)',
        nose: '#dd6752',
        eye: '#27332e',
        eyeGlint: '#ffffff',
        whisker: 'rgba(41, 53, 47, 0.45)',
      }
    case 'black':
      return {
        body: '#3a4843',
        outline: '#1b2320',
        stripe: '#28332f',
        belly: '#52635d',
        earInner: '#dc8c80',
        blush: 'rgba(220, 140, 128, 0.35)',
        nose: '#dc7668',
        eye: '#ffffff',
        eyeGlint: '#cbd5e1',
        whisker: 'rgba(255, 255, 255, 0.45)',
      }
    case 'white':
    default:
      return {
        body: '#f5eedf',
        outline: '#29352f',
        stripe: '#ded4be',
        belly: '#ffffff',
        earInner: '#f4a696',
        blush: 'rgba(244, 166, 150, 0.45)',
        nose: '#df7264',
        eye: '#27332e',
        eyeGlint: '#ffffff',
        whisker: 'rgba(41, 53, 47, 0.45)',
      }
  }
})
</script>

<template>
  <svg
    class="cat-svg"
    :class="{ 'is-jumping': jumping, 'is-animated': animated }"
    viewBox="0 0 64 54"
    :style="{ transform: `scaleX(${direction})` }"
    aria-label="Mèo Miu"
  >
    <!-- 1. Tail -->
    <path
      class="cat-tail"
      d="M9 31 C-4 22, -6 12, -2 8"
      fill="none"
      :stroke="skinColors.stripe"
      stroke-linecap="round"
      stroke-width="5.5"
    />

    <!-- 2. Paws / Legs -->
    <rect
      x="14"
      y="34"
      width="6.5"
      height="12"
      rx="3"
      :fill="skinColors.body"
      :stroke="skinColors.outline"
      stroke-width="1.8"
    />
    <rect
      x="33"
      y="34"
      width="6.5"
      height="12"
      rx="3"
      :fill="skinColors.body"
      :stroke="skinColors.outline"
      stroke-width="1.8"
    />

    <!-- 3. Body -->
    <rect
      x="8"
      y="17"
      width="38"
      height="25"
      rx="12.5"
      :fill="skinColors.body"
      :stroke="skinColors.outline"
      stroke-width="2"
      stroke-linejoin="round"
    />

    <!-- Stripes -->
    <rect
      x="18"
      y="17"
      width="3.5"
      height="8.5"
      rx="1.7"
      :fill="skinColors.stripe"
    />
    <rect
      x="26"
      y="17"
      width="3.5"
      height="8.5"
      rx="1.7"
      :fill="skinColors.stripe"
    />

    <!-- Belly -->
    <ellipse
      cx="24"
      cy="31"
      rx="10.5"
      ry="7.5"
      :fill="skinColors.belly"
    />

    <!-- 4. Ears -->
    <!-- Left ear -->
    <path
      d="M27 13 Q28 5 31 2.5 Q34 3 37 10 Z"
      :fill="skinColors.body"
      :stroke="skinColors.outline"
      stroke-width="2"
      stroke-linejoin="round"
    />
    <!-- Right ear -->
    <path
      d="M39 10 Q42 4 46 3 Q48 6 49 13 Z"
      :fill="skinColors.body"
      :stroke="skinColors.outline"
      stroke-width="2"
      stroke-linejoin="round"
    />

    <!-- Inner ears pink -->
    <polygon
      points="29,11 31,5.5 35,10"
      :fill="skinColors.earInner"
    />
    <polygon
      points="41,10 45,6 47,11"
      :fill="skinColors.earInner"
    />

    <!-- 5. Head -->
    <ellipse
      cx="38"
      cy="20"
      rx="16"
      ry="13.5"
      :fill="skinColors.body"
      :stroke="skinColors.outline"
      stroke-width="2"
      stroke-linejoin="round"
    />

    <!-- Cheek Blush -->
    <ellipse
      cx="27"
      cy="23.5"
      rx="3.2"
      ry="2"
      :fill="skinColors.blush"
    />
    <ellipse
      cx="47"
      cy="23.5"
      rx="3.2"
      ry="2"
      :fill="skinColors.blush"
    />

    <!-- 6. Eyes with Sparkle -->
    <circle
      cx="31"
      cy="18"
      r="2.6"
      :fill="skinColors.eye"
    />
    <circle
      cx="43"
      cy="18"
      r="2.6"
      :fill="skinColors.eye"
    />
    <!-- White sparkle twinkle -->
    <circle
      cx="31.8"
      cy="17.2"
      r="1"
      :fill="skinColors.eyeGlint"
    />
    <circle
      cx="43.8"
      cy="17.2"
      r="1"
      :fill="skinColors.eyeGlint"
    />

    <!-- 7. Nose & Mouth -->
    <polygon
      points="35.5,21 37.5,23 39.5,21"
      :fill="skinColors.nose"
    />
    <path
      d="M34.4 23.8 A1.6 1.6 0 0 0 37.5 23.8 A1.6 1.6 0 0 0 40.6 23.8"
      fill="none"
      :stroke="skinColors.outline"
      stroke-width="1.3"
      stroke-linecap="round"
    />

    <!-- 8. Whiskers -->
    <line
      x1="25"
      y1="21"
      x2="17"
      y2="19.5"
      :stroke="skinColors.whisker"
      stroke-width="1.1"
      stroke-linecap="round"
    />
    <line
      x1="25"
      y1="23"
      x2="17"
      y2="24.5"
      :stroke="skinColors.whisker"
      stroke-width="1.1"
      stroke-linecap="round"
    />
    <line
      x1="48"
      y1="21"
      x2="56"
      y2="19.5"
      :stroke="skinColors.whisker"
      stroke-width="1.1"
      stroke-linecap="round"
    />
    <line
      x1="48"
      y1="23"
      x2="56"
      y2="24.5"
      :stroke="skinColors.whisker"
      stroke-width="1.1"
      stroke-linecap="round"
    />
  </svg>
</template>

<style scoped>
.cat-svg {
  display: block;
}
.cat-svg.is-jumping {
  transform: rotate(-6deg);
}
.cat-svg.is-animated .cat-tail {
  transform-origin: 9px 31px;
  animation: tailSwing 2.2s infinite ease-in-out;
}
@keyframes tailSwing {
  0%, 100% {
    transform: rotate(0deg);
  }
  50% {
    transform: rotate(-10deg);
  }
}
</style>
