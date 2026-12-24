import { beforeAll, describe, expect, it } from 'vitest'
import { CONTACT_X, SPEED_MULTIPLIER, STEP_MS, VISIBLE_X } from '../constants'
import { GameEngine } from '../GameEngine'
import { LEVELS } from '../levels'
import { sound } from '../SoundManager'
import type { GameItem, LevelConfig } from '../types'
import { FakeSession, seededRandom } from './helpers'

const REACTION_S = 0.35
/** Giây cho mỗi ký tự ở 1 WPM (1 từ = 5 ký tự), cộng 25% dự phòng. */
const CHAR_S = (60 / 5) * 1.25

const stages = LEVELS.flatMap((level) =>
  level.stages.map((stage, i) => ({ name: `màn ${level.id}, giai đoạn ${i + 1}`, stage })),
)

describe('dữ liệu màn chơi', () => {
  it.each(stages)('$name: đủ thời gian để gõ từ dài nhất', ({ stage }) => {
    const n = Math.max(...stage.pool.map((w) => w.length))
    const travelS = (VISIBLE_X - CONTACT_X) / (stage.speed * SPEED_MULTIPLIER) / (1000 / STEP_MS)
    const perChar = CHAR_S / stage.targetWpm

    expect(travelS).toBeGreaterThanOrEqual(REACTION_S + perChar * (n - 1))
    expect(stage.spawnIntervalMs / 1000 + 1e-9).toBeGreaterThanOrEqual(REACTION_S + perChar * n)
  })

  it.each(stages)('$name: chỉ dùng chữ thường a-z', ({ stage }) => {
    expect(stage.pool.filter((w) => !/^[a-z]+$/.test(w))).toEqual([])
  })

  it('ngưỡng điểm tăng dần, bắt đầu từ 0', () => {
    for (const { stages } of LEVELS) {
      const thresholds = stages.map((s) => s.scoreThreshold)
      expect(thresholds[0]).toBe(0)
      expect(thresholds).toEqual([...new Set(thresholds)].sort((a, b) => a - b))
    }
  })
})

describe('mô phỏng người gõ', () => {
  const GAMES = 60
  const CAP_S = 120
  const ERROR_RATE = 0.03

  beforeAll(() => {
    sound.enabled = false
  })

  /** Chơi một ván và trả về số giây trụ được, tối đa CAP_S. */
  function play(level: LevelConfig, wpm: number, seed: number) {
    const random = seededRandom(seed)
    const session = new FakeSession()
    const engine = new GameEngine(session, level, random)
    engine.start()

    const keyMs = 60000 / (wpm * 5)
    let current: GameItem | null = null
    let nextKeyAt = 0
    let t = 0
    for (; t < CAP_S * 1000 && !engine.over; t += STEP_MS) {
      engine.step()
      const { target } = engine
      if (!target) continue
      if (target !== current) {
        current = target
        nextKeyAt = Math.max(nextKeyAt, t + REACTION_S * 1000)
      }
      if (t < nextKeyAt) continue
      const right = target.label[target.typed]!
      engine.handleKey(random() < ERROR_RATE ? (right === 'x' ? 'z' : 'x') : right)
      nextKeyAt = t + keyMs
    }
    return Math.round(t / 1000)
  }

  it.each([
    { levelId: 1, wpm: 15 },
    { levelId: 2, wpm: 40 },
    { levelId: 3, wpm: 60 },
  ])('màn $levelId vừa sức người gõ $wpm WPM', ({ levelId, wpm }) => {
    const level = LEVELS.find((l) => l.id === levelId)!
    const survived = Array.from({ length: GAMES }, (_, i) => play(level, wpm, i + 1)).sort(
      (a, b) => a - b,
    )
    const median = survived[GAMES / 2]!
    const full = survived.filter((s) => s >= CAP_S).length / GAMES
    console.info(
      `Màn ${levelId}, ${wpm} WPM: trung vị ${median}s, trụ đủ ${Math.round(full * 100)}%`,
    )
    expect(median).toBeGreaterThanOrEqual(90)
  })
})
