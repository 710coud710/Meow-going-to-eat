export type Skin = 'orange' | 'black' | 'white'

export interface LevelStage {
  /** Điểm cần đạt để vào giai đoạn này. */
  scoreThreshold: number
  /** Tốc độ gõ của người chơi mà giai đoạn này nhắm tới. Xem "Màn chơi" trong specs/spec.md. */
  targetWpm: number
  pool: string[]
  speed: number
  spawnIntervalMs: number
  hasObstacles: boolean
}

export interface LevelConfig {
  id: number
  name: string
  difficultyBadge: string
  subtitle: string
  stages: [LevelStage, ...LevelStage[]]
}

export interface GameItem {
  id: number
  type: 'food' | 'obstacle'
  icon: 'fish' | 'drumstick' | 'cactus' | 'wood'
  x: number
  y: number
  label: string
  /** Số ký tự đã gõ đúng. */
  typed: number
  /** active: đang chờ gõ; ready: gõ xong, chờ mèo chạm tới; passing: chỉ còn trôi khỏi màn hình. */
  state: 'active' | 'ready' | 'passing'
}

export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  color: string
  size: number
}

export interface FloatingText {
  x: number
  y: number
  text: string
  color: string
  life: number
}

/** Những gì engine cần từ nơi lưu điểm. GameState thỏa interface này; test dùng object thường. */
export interface GameSession {
  readonly score: number
  readonly lives: number
  readonly combo: number
  startSession(levelId: number): void
  addScore(points: number): void
  registerTypingKey(correct: boolean): void
  loseLife(): void
  breakCombo(): void
  addTypingTime(ms: number): void
}
