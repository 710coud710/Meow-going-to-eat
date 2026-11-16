import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useGameStore } from '../../stores/gameStore'
import { LEVELS } from '../levels'

describe('Cat Typing Endless Game System', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('contains 5 selectable difficulty tiers from home row to advanced words', () => {
    expect(LEVELS.length).toBe(5)
    // Tier 1: home row letters
    expect(LEVELS[0]?.mode).toBe('letters')
    expect(LEVELS[0]?.pool).toContain('a')
    expect(LEVELS[0]?.pool).toContain('f')
    expect(LEVELS[0]?.pool).toContain('j')

    // Tier 3: short words
    expect(LEVELS[2]?.mode).toBe('words')
    expect(LEVELS[2]?.pool).toContain('cat')
    expect(LEVELS[2]?.pool).toContain('fish')
  })

  it('manages endless score, combo, lives, and high scores per difficulty', () => {
    const store = useGameStore()
    store.selectDifficulty(2)
    store.startSession(2)

    expect(store.lives).toBe(3)
    expect(store.score).toBe(0)
    expect(store.combo).toBe(0)

    // Add score with combo
    store.addScore(10)
    expect(store.score).toBe(10)
    expect(store.combo).toBe(1)
    expect(store.globalHighScore).toBe(10)
    expect(store.currentLevelHighScore).toBe(10)

    // Register hit on obstacle
    store.registerHit()
    expect(store.lives).toBe(2)
    expect(store.combo).toBe(0) // combo resets on hit
  })

  it('calculates typing accuracy and records keypress stats', () => {
    const store = useGameStore()
    store.startSession(1)

    // 4 correct keys, 1 error
    store.registerTypingKey(true)
    store.registerTypingKey(true)
    store.registerTypingKey(true)
    store.registerTypingKey(true)
    store.registerTypingKey(false)

    expect(store.accuracy).toBe(80)
  })
})
