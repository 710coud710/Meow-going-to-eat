import type { GameEngine } from '../GameEngine'
import type { GameItem, GameSession, LevelConfig } from '../types'

/** Bản tối giản của GameState, ghi lại những gì engine gọi. */
export class FakeSession implements GameSession {
  score = 0
  lives = 3
  combo = 0
  correct = 0
  wrong = 0
  typingMs = 0

  startSession() {
    this.score = this.combo = this.correct = this.wrong = this.typingMs = 0
    this.lives = 3
  }
  addScore(points: number) {
    this.combo++
    this.score += points + Math.floor(this.combo / 5) * 5
  }
  registerTypingKey(correct: boolean) {
    if (correct) this.correct++
    else {
      this.wrong++
      this.combo = 0
    }
  }
  loseLife() {
    this.combo = 0
    this.lives--
  }
  breakCombo() {
    this.combo = 0
  }
  addTypingTime(ms: number) {
    this.typingMs += ms
  }
}

/** Màn chơi không tự sinh vật thể, để test tự đặt. */
export const EMPTY_LEVEL: LevelConfig = {
  id: 1,
  name: '',
  difficultyBadge: '',
  subtitle: '',
  stages: [
    {
      scoreThreshold: 0,
      targetWpm: 40,
      pool: ['a'],
      speed: 2.5,
      spawnIntervalMs: 1e9,
      hasObstacles: false,
    },
  ],
}

export function place(engine: GameEngine, item: Partial<GameItem>): GameItem {
  const full: GameItem = {
    id: engine.items.length + 1000,
    type: 'food',
    icon: 'fish',
    x: 600,
    y: 404,
    label: 'a',
    typed: 0,
    state: 'active',
    ...item,
  }
  engine.items.push(full)
  return full
}

export function type(engine: GameEngine, keys: string) {
  for (const key of keys) engine.handleKey(key)
}

/** Bộ sinh số ngẫu nhiên có hạt giống (mulberry32), để mô phỏng cho kết quả lặp lại được. */
export function seededRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
