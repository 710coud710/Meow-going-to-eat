import { CatPlayer } from './CatPlayer'
import { CONTACT_X, GROUND_Y, SPEED_MULTIPLIER, STEP_MS, VISIBLE_X, WORLD_W } from './constants'
import { sound } from './SoundManager'
import type {
  FloatingText,
  GameItem,
  GameSession,
  LevelConfig,
  LevelStage,
  Particle,
} from './types'

const SPAWN_X = WORLD_W + 40
const DESPAWN_X = -100
const MIN_ITEM_GAP = 380
const FIRST_SPAWN_STEPS = 60
const OBSTACLE_CHANCE = 0.24
const OBSTACLE_POINTS = 5

const LOW_Y = GROUND_Y - 48
const HIGH_Y = GROUND_Y - 125

// Mèo nhảy sớm đúng số bước cần để lên tới nơi khi vật thể vừa trôi tới.
const EAT_JUMP = -9.85
const EAT_JUMP_STEPS = 14 // số bước để miệng mèo ngang tầm đồ ăn trên cao
const CLEAR_JUMP = -12.8
const CLEAR_JUMP_STEPS = 21 // số bước để lên tới đỉnh
const CLEAR_X = 143 // vị trí chướng ngại vật khi nằm ngay dưới mèo

export const TEXT_LIFE = 40

/** Luật chơi. Không đọc đồng hồ, không vẽ, không biết gì về framework giao diện. */
export class GameEngine {
  cat = new CatPlayer()
  items: GameItem[] = []
  particles: Particle[] = []
  texts: FloatingText[] = []
  /** Tổng quãng đường đã chạy; mọi lớp nền tính vị trí từ đây. */
  distance = 0
  over = false

  onGameOver: () => void = () => {}
  /** Báo ký tự cần gõ tiếp theo, chuỗi rỗng khi không có mục tiêu. */
  onTargetChange: (char: string) => void = () => {}

  private level: LevelConfig
  private readonly session: GameSession
  private readonly random: () => number
  private stepsSinceSpawn = 0
  private nextItemId = 1
  private lastChar = ''

  constructor(session: GameSession, level: LevelConfig, random: () => number = Math.random) {
    this.session = session
    this.level = level
    this.random = random
  }

  start(level = this.level) {
    this.level = level
    this.cat = new CatPlayer()
    this.items = []
    this.particles = []
    this.texts = []
    this.distance = 0
    this.over = false
    this.session.startSession(level.id)
    this.stepsSinceSpawn = this.stage.spawnIntervalMs / STEP_MS - FIRST_SPAWN_STEPS
    this.notifyTarget()
  }

  get stage(): LevelStage {
    const { stages } = this.level
    return stages.findLast((s) => this.session.score >= s.scoreThreshold) ?? stages[0]
  }

  /** Đơn vị game mỗi bước. */
  get speed() {
    return this.stage.speed * SPEED_MULTIPLIER
  }

  get target(): GameItem | null {
    const item = this.items.find((i) => i.state === 'active')
    return item && item.x <= VISIBLE_X ? item : null
  }

  handleKey(key: string) {
    const target = this.target
    // Mọi từ trong game chỉ gồm a-z, nên phím cách, số hay chữ có dấu không tính là gõ sai.
    if (this.over || !target || !/^[a-z]$/i.test(key)) return

    if (key.toLowerCase() === target.label[target.typed]) {
      target.typed++
      this.session.registerTypingKey(true)
      sound.keyClick()
      this.burst(target.x + 24, target.y - 10, 4, '#f3a86d')
      if (target.typed === target.label.length) target.state = 'ready'
    } else {
      this.session.registerTypingKey(false)
      sound.hit()
      // Gõ sai ở đồ ăn chỉ mất combo; ở chướng ngại vật thì mất tim.
      if (target.type === 'obstacle') this.damage()
      else this.say(target.x + 24, target.y - 25, 'MISS!', '#f59e0b')
    }
    this.notifyTarget()
  }

  step() {
    if (this.over) return
    const { speed } = this
    this.distance += speed
    this.cat.step()
    this.spawn()
    if (this.target) this.session.addTypingTime(STEP_MS)

    this.items = this.items.filter((item) => this.moveItem(item, speed))
    this.stepEffects()
    this.notifyTarget()
  }

  /** Trả về false khi vật thể biến mất. */
  private moveItem(item: GameItem, speed: number): boolean {
    item.x -= speed

    if (item.state === 'active' && item.x <= CONTACT_X) {
      if (item.type === 'obstacle') {
        sound.hit()
        this.burst(item.x + 24, item.y + 15, 10, '#7c806f')
        this.damage()
        return false
      }
      item.state = 'passing'
      this.session.breakCombo()
    }

    if (item.state === 'ready') {
      return item.type === 'food'
        ? this.approachFood(item, speed)
        : this.approachObstacle(item, speed)
    }
    return item.x > DESPAWN_X
  }

  private approachFood(item: GameItem, speed: number): boolean {
    const { cat } = this
    const isHigh = item.y === HIGH_Y
    if (isHigh && cat.grounded && item.x <= CONTACT_X + speed * EAT_JUMP_STEPS) {
      cat.jump(EAT_JUMP)
      sound.jump()
    }
    // Gõ xong sát giờ: đồ ăn đợi tại chỗ cho tới khi mèo nhảy tới.
    item.x = Math.max(item.x, CONTACT_X)
    if (item.x > CONTACT_X || (isHigh && cat.y > item.y)) return true

    cat.eat()
    sound.eat()
    this.award(item, item.label.length * 5, 'YUM!', '#8f9e55', '#e77e55')
    return false
  }

  private approachObstacle(item: GameItem, speed: number): boolean {
    if (this.cat.grounded && item.x <= CLEAR_X + speed * CLEAR_JUMP_STEPS) {
      this.cat.jump(CLEAR_JUMP)
      sound.jump()
      item.state = 'passing'
      this.award(item, OBSTACLE_POINTS, 'NICE JUMP!', '#536c5c', '#7c806f')
    }
    return true
  }

  private award(item: GameItem, points: number, praise: string, color: string, burst: string) {
    const before = this.session.score
    this.session.addScore(points)
    const { score, combo } = this.session

    this.burst(item.x + 24, item.y + 15, 14, burst)
    this.say(item.x + 24, item.y - 20, `+${score - before} ${praise}`, color)

    if (combo % 5 === 0) {
      sound.combo()
      this.say(this.cat.x + 30, this.cat.y - 45, `COMBO x${combo}!`, '#d47a52')
    }
    const milestone = Math.floor(score / 100)
    if (milestone > Math.floor(before / 100)) {
      sound.milestone()
      this.say(this.cat.x + 30, this.cat.y - 70, `MỐC ${milestone * 100} ĐIỂM!`, '#d47a52')
    }
  }

  /** Nơi duy nhất trừ tim. */
  private damage() {
    if (this.cat.isInvincible) return
    this.cat.hurt()
    this.session.loseLife()
    this.say(this.cat.x + 20, this.cat.y - 25, '-1 TIM!', '#ef4444')
    if (this.session.lives > 0) return
    this.over = true
    sound.gameOver()
    this.onGameOver()
  }

  private spawn() {
    this.stepsSinceSpawn++
    const { stage } = this
    if (this.stepsSinceSpawn * STEP_MS < stage.spawnIntervalMs) return
    const last = this.items.at(-1)
    if (last && last.x > WORLD_W - MIN_ITEM_GAP) return

    const isObstacle = stage.hasObstacles && this.random() < OBSTACLE_CHANCE
    this.items.push({
      id: this.nextItemId++,
      type: isObstacle ? 'obstacle' : 'food',
      icon: isObstacle ? this.pick(['cactus', 'wood']) : this.pick(['fish', 'drumstick']),
      x: SPAWN_X,
      y: !isObstacle && this.random() > 0.5 ? HIGH_Y : LOW_Y,
      label: this.pick(stage.pool),
      typed: 0,
      state: 'active',
    })
    this.stepsSinceSpawn = 0
  }

  private pick<T>(list: T[]): T {
    return list[Math.floor(this.random() * list.length)]!
  }

  private burst(x: number, y: number, count: number, color: string) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2
      const velocity = 1.5 + Math.random() * 3.5
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - 1.5,
        life: 25 + Math.random() * 15,
        color,
        size: 3 + Math.random() * 3,
      })
    }
  }

  private say(x: number, y: number, text: string, color: string) {
    this.texts.push({ x, y, text, color, life: TEXT_LIFE })
  }

  private stepEffects() {
    for (const p of this.particles) {
      p.x += p.vx
      p.y += p.vy
      p.vy += 0.15
      p.life--
    }
    for (const t of this.texts) {
      t.y -= 0.8
      t.life--
    }
    this.particles = this.particles.filter((p) => p.life > 0)
    this.texts = this.texts.filter((t) => t.life > 0)
  }

  private notifyTarget() {
    const target = this.over ? null : this.target
    const char = target?.label[target.typed] ?? ''
    if (char === this.lastChar) return
    this.lastChar = char
    this.onTargetChange(char)
  }
}
