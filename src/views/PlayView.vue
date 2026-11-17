<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useGameStore } from '../stores/gameStore'
import GameCanvas from '../components/game/GameCanvas.vue'

const route = useRoute()
const store = useGameStore()

const currentLevelId = computed(() => {
  const paramId = Number(route.params.levelId)
  if (!isNaN(paramId) && paramId > 0) {
    return paramId
  }
  return store.currentLevelId
})
</script>

<template>
  <div class="play-container">
    <GameCanvas :initial-level-id="currentLevelId" />
  </div>
</template>

<style scoped>
.play-container {
  width: 100%;
  height: 100%;
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
}
</style>
