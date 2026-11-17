import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useGameStore } from '../../stores/gameStore'
import { LEVELS } from '../levels'

describe('Cat Typing Endless Game System', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('contains exactly 3 merged arcade levels with progressive stages', () => {
    expect(LEVELS.length).toBe(3)

    // Level 1: Single Characters (Home row -> Full keyboard)
    const lvl1 = LEVELS[0]
    expect(lvl1?.id).toBe(1)
    expect(lvl1?.mode).toBe('letters')
    expect(lvl1?.stages.length).toBe(3)
    // Stage 1 is home row
    expect(lvl1?.stages[0]?.pool).toContain('a')
    expect(lvl1?.stages[0]?.pool).toContain('f')
    expect(lvl1?.stages[0]?.pool).not.toContain('z')
    // Stage 3 includes z
    expect(lvl1?.stages[2]?.pool).toContain('z')

    // Level 2: Words (Short words -> Medium words)
    const lvl2 = LEVELS[1]
    expect(lvl2?.id).toBe(2)
    expect(lvl2?.mode).toBe('words')
    expect(lvl2?.stages[0]?.pool).toContain('cat')

    // Level 3: Master Challenge
    const lvl3 = LEVELS[2]
    expect(lvl3?.id).toBe(3)
    expect(lvl3?.mode).toBe('words')
    expect(lvl3?.stages[0]?.pool).toContain('lightning')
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
