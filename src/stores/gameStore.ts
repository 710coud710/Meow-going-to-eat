import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useGameStore = defineStore('game', () => {
  // Persistence helpers
  const getStorage = <T>(key: string, defaultVal: T): T => {
    try {
      const saved = localStorage.getItem(`cat_game_${key}`)
      return saved ? JSON.parse(saved) : defaultVal
    } catch {
      return defaultVal
    }
  }

  const setStorage = (key: string, val: unknown) => {
    try {
      localStorage.setItem(`cat_game_${key}`, JSON.stringify(val))
    } catch (e) {
      console.warn('LocalStorage save error:', e)
    }
  }

  // State
  const globalHighScore = ref<number>(getStorage('globalHighScore', 0))
  const levelHighScores = ref<Record<number, number>>(getStorage('levelHighScores', {}))
  const soundEnabled = ref<boolean>(getStorage('soundEnabled', true))
  const showVirtualKeyboard = ref<boolean>(getStorage('showVirtualKeyboard', true))
  const catSkin = ref<'orange' | 'black' | 'white'>(getStorage('catSkin', 'white'))
  const isNight = ref<boolean>(getStorage('isNight', false))

  // Session state
  const currentLevelId = ref<number>(getStorage('lastLevelId', 1))
  const score = ref<number>(0)
  const lives = ref<number>(3)
  const combo = ref<number>(0)
  const maxCombo = ref<number>(0)
  const correctKeys = ref<number>(0)
  const totalErrors = ref<number>(0)
  const startTime = ref<number>(0)

  // Getters
  const currentLevelHighScore = computed(() => {
    return levelHighScores.value[currentLevelId.value] || 0
  })

  const accuracy = computed(() => {
    const total = correctKeys.value + totalErrors.value
    if (total === 0) return 100
    return Math.round((correctKeys.value / total) * 100)
  })

  const wpm = computed(() => {
    if (!startTime.value || correctKeys.value === 0) return 0
    const elapsedMinutes = (Date.now() - startTime.value) / 60000
    if (elapsedMinutes <= 0) return 0
    // Standard typing: 5 characters = 1 word
    return Math.round((correctKeys.value / 5) / elapsedMinutes)
  })

  // Actions
  function selectDifficulty(levelId: number) {
    currentLevelId.value = levelId
    setStorage('lastLevelId', levelId)
  }

  function startSession(levelId: number) {
    currentLevelId.value = levelId
    setStorage('lastLevelId', levelId)
    score.value = 0
    lives.value = 3
    combo.value = 0
    maxCombo.value = 0
    correctKeys.value = 0
    totalErrors.value = 0
    startTime.value = Date.now()
  }

  function addScore(points: number) {
    combo.value++
    if (combo.value > maxCombo.value) {
      maxCombo.value = combo.value
    }

    // Combo bonus points
    const bonus = Math.floor(combo.value / 5) * 5
    score.value += points + bonus

    // Update global high score
    if (score.value > globalHighScore.value) {
      globalHighScore.value = score.value
      setStorage('globalHighScore', globalHighScore.value)
    }

    // Update level high score
    const currentHigh = levelHighScores.value[currentLevelId.value] || 0
    if (score.value > currentHigh) {
      levelHighScores.value = {
        ...levelHighScores.value,
        [currentLevelId.value]: score.value
      }
      setStorage('levelHighScores', levelHighScores.value)
    }
  }

  function registerHit() {
    combo.value = 0
    totalErrors.value++
    if (lives.value > 0) {
      lives.value--
    }
  }

  function registerTypingKey(success: boolean) {
    if (success) {
      correctKeys.value++
    } else {
      totalErrors.value++
      combo.value = 0
    }
  }

  function toggleSound() {
    soundEnabled.value = !soundEnabled.value
    setStorage('soundEnabled', soundEnabled.value)
  }

  function toggleVirtualKeyboard() {
    showVirtualKeyboard.value = !showVirtualKeyboard.value
    setStorage('showVirtualKeyboard', showVirtualKeyboard.value)
  }

  function setSkin(skin: 'orange' | 'black' | 'white') {
    catSkin.value = skin
    setStorage('catSkin', skin)
  }

  function toggleDayNight() {
    isNight.value = !isNight.value
    setStorage('isNight', isNight.value)
  }

  return {
    globalHighScore,
    levelHighScores,
    currentLevelHighScore,
    soundEnabled,
    showVirtualKeyboard,
    catSkin,
    isNight,
    currentLevelId,
    score,
    lives,
    combo,
    maxCombo,
    correctKeys,
    totalErrors,
    accuracy,
    wpm,
    selectDifficulty,
    startSession,
    addScore,
    registerHit,
    registerTypingKey,
    toggleSound,
    toggleVirtualKeyboard,
    setSkin,
    toggleDayNight,
  }
})
