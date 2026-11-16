<script setup lang="ts">
import GameCanvas from '../components/game/GameCanvas.vue'
</script>

<template>
  <main class="home-container">
    <GameCanvas />
  </main>
</template>

<style scoped>
.home-container {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 10px 0;
}
</style>
