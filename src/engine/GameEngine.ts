import type { LevelConfig, LevelStage, GameItem, Particle, FloatingText } from './types'
import { CatPlayer } from './CatPlayer'
import { soundManager } from './SoundManager'
import type { useGameStore } from '../stores/gameStore'

export class GameEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  public store: ReturnType<typeof useGameStore>

  private animFrameId: number | null = null
  private lastTime: number = 0
  private isRunning: boolean = false
  public isPaused: boolean = false

  public level: LevelConfig
  public cat: CatPlayer
  public currentStageIndex: number = 0

  // World & Entities
  public groundY: number = 452
  public items: GameItem[] = []
  public particles: Particle[] = []
  public floatingTexts: FloatingText[] = []

  // Background parallax offsets
  private cloudOffset: number = 0
  private hillOffset: number = 0
  private groundOffset: number = 0

  // Spawn timers
  private lastSpawnTime: number = 0
  private nextItemId: number = 1

  // Callbacks
  public onGameOver: () => void = () => {}

  // Speed multiplier to make speed 2.2 fast & super smooth
  public static readonly SPEED_MULTIPLIER: number = 2.4

  constructor(canvas: HTMLCanvasElement, store: ReturnType<typeof useGameStore>, level: LevelConfig) {
    this.canvas = canvas
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Cannot get 2D canvas context')
    this.ctx = context
    this.store = store
    this.level = level

    this.resize()
    this.cat = new CatPlayer(this.groundY)
    this.cat.skin = this.store.catSkin
    this.cat.isNight = this.store.isNight
  }

  public resize() {
    const rect = this.canvas.parentElement?.getBoundingClientRect()
    const width = rect ? Math.min(rect.width, 1000) : 1000
    const height = 560

    this.canvas.width = width
    this.canvas.height = height

    this.groundY = Math.round(height * (452 / 560))
    if (this.cat) {
      this.cat.setGround(this.groundY)
    }
  }

  public getCurrentStage(): LevelStage {
    const stages = this.level.stages
    let activeStage: LevelStage = stages[0] || {
      scoreThreshold: 0,
      stageName: 'Giai đoạn 1',
      pool: ['a', 's', 'd'],
      speed: 2.2,
      spawnIntervalMs: 2500,
      hasObstacles: false,
    }
    let activeIdx = 0

    for (let i = 0; i < stages.length; i++) {
      const s = stages[i]
      if (s && this.store.score >= s.scoreThreshold) {
        activeStage = s
        activeIdx = i
      }
    }

    if (activeIdx !== this.currentStageIndex) {
      this.currentStageIndex = activeIdx
    }

    return activeStage
  }

  public setLevel(lvl: LevelConfig) {
    this.level = lvl
    this.currentStageIndex = 0
    this.items = []
    this.particles = []
    this.floatingTexts = []
    this.store.startSession(lvl.id)
  }

  public start() {
    this.isRunning = true
    this.isPaused = false
    this.currentStageIndex = 0
    this.items = []
    this.particles = []
    this.floatingTexts = []
    this.lastTime = performance.now()
    this.lastSpawnTime = Date.now()
    this.store.startSession(this.level.id)
    soundManager.setEnabled(this.store.soundEnabled)
    this.cat.isNight = this.store.isNight

    this.loop(performance.now())
  }

  public stop() {
    this.isRunning = false
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId)
      this.animFrameId = null
    }
  }

  public togglePause(): boolean {
    this.isPaused = !this.isPaused
    if (!this.isPaused && this.isRunning) {
      this.lastTime = performance.now()
      this.loop(performance.now())
    }
    return this.isPaused
  }

  // --- Keyboard Input Processing ---
  public handleKeyPress(key: string): boolean {
    if (!this.isRunning || this.isPaused) return false
    const lowerKey = key.toLowerCase()

    const target = this.getCurrentTarget()
    if (!target) return false

    const neededChar = (target.label[target.typedLength] || '').toLowerCase()

    if (lowerKey === neededChar) {
      target.typedLength++
      this.store.registerTypingKey(true)
      soundManager.playKeyClick()

      this.spawnParticles(target.x + 24, target.y - 10, 4, '#f3a86d')

      if (target.typedLength >= target.label.length) {
        target.isReady = true

        // Kiểm tra vị trí: chỉ ăn ngay nếu đồ ăn đã đến cạnh người mèo
        // Mèo ko nhảy luôn, đợi đồ ăn đến gần mới nhảy!
        const isNearCat = target.x <= this.cat.x + 85
        if (isNearCat) {
          this.consumeItem(target)
        }
      }
      return true
    } else {
      this.store.registerTypingKey(false)
      soundManager.playHit()

      // QUY TẮC: Nếu là khúc gỗ thì ấn sai MẤT MÁU, còn nếu là đồ ăn thì KHÔNG mất máu!
      if (target.type === 'obstacle') {
        this.cat.hurt()
        this.store.registerHit()
        this.addFloatingText(this.cat.x + 20, this.cat.y - 25, '-1 HP OUCH!', '#ef4444')

        if (this.store.lives <= 0) {
          soundManager.playGameOver()
          this.stop()
          this.onGameOver()
          return false
        }
      } else {
        // Là đồ ăn: ấn sai KHÔNG mất máu!
        this.addFloatingText(target.x + 24, target.y - 25, 'MISS!', '#f59e0b')
      }
      return false
    }
  }

  public getCurrentTarget(): GameItem | null {
    for (const item of this.items) {
      if (!item.defeated && !item.isReady) {
        return item
      }
    }
    return null
  }

  /**
   * Xử lý khi mèo ăn đồ ăn hoặc nhảy qua khúc gỗ
   */
  private consumeItem(item: GameItem) {
    if (item.defeated) return
    item.defeated = true

    // Kiểm tra đồ ăn ở dưới đất hay trên cao
    // groundY - 48 là dưới đất, groundY - 125 là trên cao
    const isGroundFood = item.y >= this.groundY - 70

    if (item.type === 'food') {
      if (!isGroundFood) {
        // Đồ ăn ở trên cao -> Mèo NHẢY lên đớp mồi
        this.cat.jump(-11.8)
      }
      // Dù ở trên cao hay dưới đất thì Mèo đều có động tác ăn (há mồm hạnh phúc)
      this.cat.eat()

      this.store.addScore(item.points)
      this.spawnParticles(item.x + 24, item.y + 15, 14, '#e77e55')
      this.addFloatingText(item.x + 24, item.y - 20, `+${item.points} YUM!`, '#8f9e55')

      if (this.store.combo > 0 && this.store.combo % 5 === 0) {
        soundManager.playCombo()
        this.addFloatingText(this.cat.x + 30, this.cat.y - 45, `COMBO x${this.store.combo}!`, '#d47a52')
      }
    } else {
      // Khúc gỗ: mèo nhảy qua
      this.cat.jump(-12.8)
      this.store.addScore(5)
      this.spawnParticles(item.x + 24, item.y + 15, 10, '#7c806f')
      this.addFloatingText(item.x + 24, item.y - 20, 'NICE JUMP! +5', '#536c5c')
    }

    if (this.store.score > 0 && this.store.score % 100 < item.points) {
      soundManager.playLevelUp()
      this.addFloatingText(this.cat.x + 30, this.cat.y - 50, `MILESTONE ${this.store.score} PTS!`, '#f3a86d')
    }
  }

  // --- Entity Spawner ---
  private checkSpawn() {
    const now = Date.now()
    const stage = this.getCurrentStage()
    if (now - this.lastSpawnTime < stage.spawnIntervalMs) return

    // ĐẢM BẢO KHOẢNG CÁCH XA NHAU KHÔNG SÁT:
    // Kiểm tra item cuối cùng trong danh sách (tối thiểu 380px)
    const lastItem = this.items[this.items.length - 1]
    if (lastItem && lastItem.x > this.canvas.width - 380) {
      return
    }

    const pool = stage.pool
    const text = pool[Math.floor(Math.random() * pool.length)] || (this.level.mode === 'letters' ? 'a' : 'cat')

    const isObstacle = stage.hasObstacles && Math.random() < 0.24
    const type = isObstacle ? 'obstacle' : 'food'

    // Figma Foods: fish or drumstick
    const foodIcons = ['fish', 'drumstick']
    const obstacleIcons = ['cactus', 'wood']

    const randomIcon = isObstacle
      ? obstacleIcons[Math.floor(Math.random() * obstacleIcons.length)] || 'cactus'
      : foodIcons[Math.floor(Math.random() * foodIcons.length)] || 'fish'

    // Height calculation: đồ ăn dưới đất hoặc trên cao bay lơ lửng (đã bỏ platforms)
    let y = this.groundY - 48
    if (type === 'food' && Math.random() > 0.5) {
      // Đồ ăn bay lơ lửng trên cao để mèo nhảy lên đớp
      y = this.groundY - 125
    }

    const newItem: GameItem = {
      id: this.nextItemId++,
      type,
      x: this.canvas.width + 40,
      y,
      width: 54,
      height: 44,
      label: text,
      typedLength: 0,
      points: type === 'food' ? (text.length * 5) : 5,
      icon: randomIcon,
      color: type === 'food' ? '#82c5d3' : '#e77e55',
      isReady: false,
    }

    this.items.push(newItem)
    this.lastSpawnTime = now
  }

  // --- Particles & Floating Texts ---
  private spawnParticles(x: number, y: number, count: number, color: string) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2
      const speed = 1.5 + Math.random() * 3.5
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        life: 25 + Math.random() * 15,
        maxLife: 40,
        color,
        size: 3 + Math.random() * 3,
      })
    }
  }

  private addFloatingText(x: number, y: number, text: string, color: string) {
    this.floatingTexts.push({
      id: Math.random(),
      x,
      y,
      text,
      color,
      life: 40,
      maxLife: 40,
    })
  }

  // --- Main Game Loop ---
  private loop = (_currentTime: number) => {
    if (!this.isRunning) return

    if (!this.isPaused) {
      this.update()
      this.render()
    }

    this.animFrameId = requestAnimationFrame(this.loop)
  }

  private update() {
    this.cat.isNight = this.store.isNight
    this.cat.update()
    this.checkSpawn()

    const stage = this.getCurrentStage()
    // Áp dụng hệ số nhân để tốc độ cấu hình vẫn là 2.2 nhưng thực tế chạy nhanh và mượt mà
    const currentSpeed = stage.speed * GameEngine.SPEED_MULTIPLIER

    // Cảnh nền cuộn và tất cả đồ ăn di chuyển liên tục
    this.cloudOffset = (this.cloudOffset + currentSpeed * 0.22) % this.canvas.width
    this.hillOffset = (this.hillOffset + currentSpeed * 0.45) % this.canvas.width
    this.groundOffset = (this.groundOffset + currentSpeed) % 44

    for (const item of this.items) {
      if (!item.defeated) {
        item.x -= currentSpeed
      }
    }

    // Update Items Logic
    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i]
      if (!item) continue

      // Khi item đã gõ xong (isReady) mà trôi đến gần người mèo -> Nhảy lên đớp/ăn ngay!
      if (!item.defeated && item.isReady && item.x <= this.cat.x + 85) {
        this.consumeItem(item)
      }

      // Obstacle (gỗ/cactus) va chạm mèo mà chưa gõ kịp → mất máu
      if (!item.defeated && !item.isReady && item.type === 'obstacle' && item.x <= this.cat.x + 35 && item.x + item.width >= this.cat.x) {
        this.cat.hurt()
        this.store.registerHit()
        item.defeated = true
        this.addFloatingText(this.cat.x, this.cat.y - 20, '-1 HP OUCH!', '#ef4444')

        if (this.store.lives <= 0) {
          soundManager.playGameOver()
          this.stop()
          this.onGameOver()
          return
        }
      }

      // Xóa items trôi khỏi màn hình
      if (item.x < -100) {
        if (!item.defeated) {
          if (item.type === 'food') {
            this.store.combo = 0
          } else if (item.type === 'obstacle' && !item.isReady) {
            // Obstacle trôi qua mà chưa bị xử lý → mất máu
            this.cat.hurt()
            this.store.registerHit()
            this.addFloatingText(this.cat.x, this.cat.y - 20, '-1 HP', '#ef4444')

            if (this.store.lives <= 0) {
              soundManager.playGameOver()
              this.stop()
              this.onGameOver()
              return
            }
          }
        }
        this.items.splice(i, 1)
      }
    }

    // Update Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]
      if (!p) continue
      p.x += p.vx
      p.y += p.vy
      p.vy += 0.15
      p.life--
      if (p.life <= 0) {
        this.particles.splice(i, 1)
      }
    }

    // Update Floating Texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i]
      if (!ft) continue
      ft.y -= 0.8
      ft.life--
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1)
      }
    }
  }

  // --- Canvas Rendering with Figma Theme ---
  private render() {
    const { ctx, canvas } = this
    const width = canvas.width
    const height = canvas.height
    const isNight = this.store.isNight

    // 1. Sky Background (Gradient from Figma)
    const skyGradient = ctx.createLinearGradient(0, 0, 0, height)
    if (isNight) {
      skyGradient.addColorStop(0, '#263d3c')
      skyGradient.addColorStop(1, '#31504a')
    } else {
      skyGradient.addColorStop(0, '#f5dda0')
      skyGradient.addColorStop(1, '#f7e8ba')
    }
    ctx.fillStyle = skyGradient
    ctx.fillRect(0, 0, width, height)

    // 2. Celestial Body (Sun with rays or Crescent Moon)
    this.drawCelestialBody(isNight)

    // 3. Night Stars (Twinkling)
    if (isNight) {
      this.drawStars()
    }

    // 4. Clouds (3 rounded capsule layers)
    this.drawClouds(isNight)

    // 5. Rolling Hills (Back and Front hills)
    this.drawHills(isNight)

    // 6. Ground (Soil + Grass top banner) - ĐÃ BỎ PLATFORMS THEO YÊU CẦU
    this.drawGround(isNight)

    // 7. Items (Fish, Drumstick, Obstacles) with Typing Badges
    this.drawItems(isNight)

    // 8. Particles
    this.drawParticles()

    // 9. Cat Player (Miu)
    this.cat.draw(ctx)

    // 10. Floating Score & Feedback Texts
    this.drawFloatingTexts()
  }

  // --- Background Elements ---

  private drawCelestialBody(isNight: boolean) {
    const { ctx, canvas } = this
    const cx = canvas.width * 0.86
    const cy = canvas.height * 0.18

    ctx.save()
    if (!isNight) {
      // Sun (Yellow #e8b742 with subtle halo)
      ctx.shadowColor = 'rgba(237, 191, 75, 0.45)'
      ctx.shadowBlur = 24

      // Sun rays (8 rays)
      ctx.strokeStyle = '#e8b742'
      ctx.lineWidth = 2.4
      ctx.lineCap = 'round'
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4
        const r1 = 28
        const r2 = 36
        ctx.beginPath()
        ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1)
        ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2)
        ctx.stroke()
      }

      // Sun core
      ctx.fillStyle = '#e8b742'
      ctx.beginPath()
      ctx.arc(cx, cy, 22, 0, Math.PI * 2)
      ctx.fill()
    } else {
      // Moon (Crescent #e4e7d8 with silver glow)
      ctx.shadowColor = 'rgba(221, 235, 225, 0.35)'
      ctx.shadowBlur = 20
      ctx.fillStyle = '#e4e7d8'
      ctx.beginPath()
      ctx.arc(cx, cy, 20, 0.4 * Math.PI, 1.8 * Math.PI, false)
      ctx.bezierCurveTo(cx - 5, cy + 10, cx + 5, cy - 10, cx + 12, cy - 12)
      ctx.fill()
    }
    ctx.restore()
  }

  private drawStars() {
    const { ctx } = this
    const stars = [
      { x: 120, y: 70, r: 1.8, alpha: 0.8 },
      { x: 260, y: 110, r: 2.2, alpha: 0.9 },
      { x: 390, y: 65, r: 1.5, alpha: 0.7 },
      { x: 520, y: 95, r: 2.5, alpha: 0.95 },
      { x: 670, y: 60, r: 1.7, alpha: 0.75 },
      { x: 800, y: 120, r: 2.0, alpha: 0.85 },
    ]

    ctx.save()
    ctx.fillStyle = '#dce6df'
    for (const s of stars) {
      const pulse = 0.7 + Math.sin(Date.now() * 0.003 + s.x) * 0.3
      ctx.globalAlpha = s.alpha * pulse
      ctx.beginPath()
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  private drawClouds(isNight: boolean) {
    const { ctx, canvas } = this
    const cloudColor = isNight ? '#79908a' : '#fff8df'
    const y1 = canvas.height * 0.22
    const y2 = canvas.height * 0.32

    ctx.save()
    ctx.fillStyle = cloudColor
    ctx.globalAlpha = isNight ? 0.65 : 0.85

    // Cloud 1
    const x1 = (canvas.width * 0.15 - this.cloudOffset + canvas.width * 2) % canvas.width
    this.drawCapsuleCloud(ctx, x1, y1, 130, 44)

    // Cloud 2
    const x2 = (canvas.width * 0.68 - this.cloudOffset * 0.8 + canvas.width * 2) % canvas.width
    this.drawCapsuleCloud(ctx, x2, y2, 100, 34)

    ctx.restore()
  }

  private drawCapsuleCloud(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
    ctx.beginPath()
    ctx.roundRect(x, y + h * 0.4, w * 0.6, h * 0.6, 20)
    ctx.roundRect(x + w * 0.22, y, w * 0.45, h * 0.9, 22)
    ctx.roundRect(x + w * 0.45, y + h * 0.35, w * 0.55, h * 0.65, 20)
    ctx.fill()
  }

  private drawHills(isNight: boolean) {
    const { ctx, canvas } = this
    const width = canvas.width
    const baseGround = this.groundY

    const backHillColor = isNight ? '#536c5c' : '#d3c784'
    const frontHillColor = isNight ? '#3e604f' : '#b8bd75'

    // Back Hill
    ctx.save()
    ctx.fillStyle = backHillColor
    ctx.beginPath()
    const shiftBack = (this.hillOffset * 0.4) % width
    ctx.moveTo(-width + shiftBack, baseGround)
    for (let i = -1; i <= 2; i++) {
      const startX = i * width + shiftBack
      ctx.quadraticCurveTo(startX + width * 0.3, baseGround - 160, startX + width * 0.6, baseGround - 80)
      ctx.quadraticCurveTo(startX + width * 0.85, baseGround - 140, startX + width, baseGround)
    }
    ctx.lineTo(width * 2, canvas.height)
    ctx.lineTo(-width, canvas.height)
    ctx.closePath()
    ctx.fill()
    ctx.restore()

    // Front Hill
    ctx.save()
    ctx.fillStyle = frontHillColor
    ctx.beginPath()
    const shiftFront = (this.hillOffset * 0.8) % width
    ctx.moveTo(-width + shiftFront, baseGround)
    for (let i = -1; i <= 2; i++) {
      const startX = i * width + shiftFront
      ctx.quadraticCurveTo(startX + width * 0.25, baseGround - 110, startX + width * 0.55, baseGround - 40)
      ctx.quadraticCurveTo(startX + width * 0.8, baseGround - 90, startX + width, baseGround)
    }
    ctx.lineTo(width * 2, canvas.height)
    ctx.lineTo(-width, canvas.height)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  private drawGround(isNight: boolean) {
    const { ctx, canvas } = this
    const width = canvas.width
    const height = canvas.height
    const gy = this.groundY

    const soilColor = isNight ? '#705744' : '#c4955c'
    const grassColor = isNight ? '#789064' : '#8f9e55'

    // Soil
    ctx.fillStyle = soilColor
    ctx.fillRect(0, gy, width, height - gy)

    // Grass Top Strip
    ctx.fillStyle = grassColor
    ctx.fillRect(0, gy, width, 18)

    // Decorative grass blades
    ctx.strokeStyle = isNight ? '#637951' : '#7b8a47'
    ctx.lineWidth = 2
    const step = 22
    for (let x = -this.groundOffset; x < width + step; x += step) {
      ctx.beginPath()
      ctx.moveTo(x, gy + 18)
      ctx.lineTo(x + 4, gy + 12)
      ctx.stroke()
    }
  }

  // --- Items & Attached Typing Badges ("Đồ ăn cho chữ") ---
  private drawItems(isNight: boolean) {
    const { ctx } = this
    const currentTarget = this.getCurrentTarget()

    for (const item of this.items) {
      if (item.defeated) continue

      ctx.save()
      const isTarget = currentTarget && currentTarget.id === item.id

      // 1. Food or Obstacle Vector Graphic
      this.drawItemGraphic(ctx, item.icon, item.x + 24, item.y + 18, isNight)

      // 2. Food Attached Typing Badge ("Đồ ăn cho chữ")
      const label = item.label.toUpperCase()
      ctx.font = 'bold 15px "Be Vietnam Pro", -apple-system, sans-serif'
      const textWidth = ctx.measureText(label).width
      const badgeW = Math.max(textWidth + 18, 36)
      const badgeH = 26
      const badgeX = item.x + 24 - badgeW / 2
      const badgeY = item.y - 18

      // Badge Background (Figma palette)
      ctx.fillStyle = isNight ? 'rgba(24, 37, 33, 0.94)' : 'rgba(245, 238, 220, 0.94)'
      ctx.beginPath()
      ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 13) // pill style
      ctx.fill()

      // Badge Border: nếu đã gõ xong (isReady) thì viền xanh lá, nếu là target thì viền cam san hô
      if (item.isReady) {
        ctx.strokeStyle = '#10b981'
        ctx.lineWidth = 2.5
        ctx.shadowColor = '#10b981'
        ctx.shadowBlur = 8
      } else if (isTarget) {
        ctx.strokeStyle = '#d47a52'
        ctx.lineWidth = 2.5
        ctx.shadowColor = '#d47a52'
        ctx.shadowBlur = 8
      } else {
        ctx.strokeStyle = isNight ? '#49615a' : '#d7c99e'
        ctx.lineWidth = 1.5
        ctx.shadowBlur = 0
      }
      ctx.stroke()
      ctx.shadowBlur = 0

      // Render Typed vs Untyped Characters
      let drawX = badgeX + 9
      const drawY = badgeY + 18

      for (let cIdx = 0; cIdx < label.length; cIdx++) {
        const char = label[cIdx] || ''
        const charW = ctx.measureText(char).width

        if (cIdx < item.typedLength || item.isReady) {
          // Correctly typed (Emerald Green)
          ctx.fillStyle = '#10b981'
        } else if (cIdx === item.typedLength && isTarget) {
          // Active character to type (Figma Coral with highlight)
          ctx.fillStyle = '#d47a52'
        } else {
          // Remaining characters
          ctx.fillStyle = isNight ? '#cbd5e1' : '#29352f'
        }

        ctx.fillText(char, drawX, drawY)
        drawX += charW
      }

      ctx.restore()
    }
  }

  // --- Cute Vector Graphics for Items (Figma SVGs) ---
  private drawItemGraphic(ctx: CanvasRenderingContext2D, icon: string, cx: number, cy: number, isNight: boolean) {
    ctx.save()
    ctx.translate(cx, cy)

    switch (icon) {
      case 'fish':
        this.drawFigmaFish(ctx, isNight)
        break
      case 'drumstick':
        this.drawFigmaDrumstick(ctx, isNight)
        break
      case 'cactus':
        this.drawVectorCactus(ctx)
        break
      case 'wood':
        this.drawVectorWood(ctx)
        break
      default:
        this.drawFigmaFish(ctx, isNight)
    }

    ctx.restore()
  }

  // Exact Figma Fish SVG Path
  private drawFigmaFish(ctx: CanvasRenderingContext2D, isNight: boolean) {
    const bodyColor = isNight ? '#80b6c4' : '#82c5d3'
    const tailColor = isNight ? '#e09d66' : '#f3a86d'
    const strokeColor = '#263732'

    // Centered scale (original 58x40)
    ctx.scale(0.8, 0.8)
    ctx.translate(-26, -20)

    ctx.lineWidth = 2.5
    ctx.strokeStyle = strokeColor

    // Body
    ctx.fillStyle = bodyColor
    ctx.beginPath()
    ctx.moveTo(42, 20)
    ctx.bezierCurveTo(42, 28, 32, 34, 20, 34)
    ctx.bezierCurveTo(13, 34, 7, 29, 4, 25)
    ctx.bezierCurveTo(2, 22, 2, 18, 4, 15)
    ctx.bezierCurveTo(7, 11, 13, 6, 20, 6)
    ctx.bezierCurveTo(32, 6, 42, 12, 42, 20)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // Tail
    ctx.fillStyle = tailColor
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(40, 20)
    ctx.lineTo(53, 9)
    ctx.quadraticCurveTo(55, 14, 53, 31)
    ctx.lineTo(40, 20)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // Eye
    ctx.fillStyle = strokeColor
    ctx.beginPath()
    ctx.arc(14, 16, 2.2, 0, Math.PI * 2)
    ctx.fill()
  }

  // Exact Figma Drumstick SVG Path
  private drawFigmaDrumstick(ctx: CanvasRenderingContext2D, isNight: boolean) {
    const meatColor = isNight ? '#ca704d' : '#e77e55'
    const boneColor = '#f8ecd8'
    const strokeColor = '#382d29'

    // Centered scale (original 58x46)
    ctx.scale(0.75, 0.75)
    ctx.translate(-26, -22)

    // Bone
    ctx.strokeStyle = boneColor
    ctx.lineWidth = 5
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(17, 31)
    ctx.lineTo(8, 39)
    ctx.moveTo(10, 34)
    ctx.lineTo(5, 32)
    ctx.moveTo(13, 38)
    ctx.lineTo(12, 43)
    ctx.stroke()

    // Meat
    ctx.fillStyle = meatColor
    ctx.strokeStyle = strokeColor
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(20, 33)
    ctx.bezierCurveTo(13, 28, 11, 21, 15, 14)
    ctx.bezierCurveTo(19, 6, 30, 4, 39, 8)
    ctx.bezierCurveTo(47, 12, 48, 21, 43, 28)
    ctx.bezierCurveTo(37, 36, 27, 38, 20, 33)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // Meat highlight line
    ctx.strokeStyle = '#ffd2aa'
    ctx.lineWidth = 3
    ctx.globalAlpha = 0.55
    ctx.beginPath()
    ctx.moveTo(22, 13)
    ctx.quadraticCurveTo(28, 10, 36, 13)
    ctx.stroke()
    ctx.globalAlpha = 1.0
  }

  // Vector Cactus Obstacle
  private drawVectorCactus(ctx: CanvasRenderingContext2D) {
    ctx.scale(0.75, 0.75)
    ctx.translate(-20, -20)

    ctx.fillStyle = '#6b8c42'
    ctx.strokeStyle = '#29352f'
    ctx.lineWidth = 2.5

    // Main stem
    ctx.beginPath()
    ctx.roundRect(14, 4, 12, 34, 6)
    ctx.fill()
    ctx.stroke()

    // Left arm
    ctx.beginPath()
    ctx.moveTo(14, 24)
    ctx.lineTo(6, 24)
    ctx.lineTo(6, 14)
    ctx.lineTo(10, 14)
    ctx.lineTo(10, 20)
    ctx.lineTo(14, 20)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // Right arm
    ctx.beginPath()
    ctx.moveTo(26, 20)
    ctx.lineTo(34, 20)
    ctx.lineTo(34, 10)
    ctx.lineTo(30, 10)
    ctx.lineTo(30, 16)
    ctx.lineTo(26, 16)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }

  // Vector Wood Log Obstacle
  private drawVectorWood(ctx: CanvasRenderingContext2D) {
    ctx.scale(0.8, 0.8)
    ctx.translate(-24, -18)

    ctx.fillStyle = '#80654b'
    ctx.strokeStyle = '#382d29'
    ctx.lineWidth = 2.5

    // Log Body
    ctx.beginPath()
    ctx.roundRect(4, 8, 40, 22, 8)
    ctx.fill()
    ctx.stroke()

    // Wood rings on end
    ctx.fillStyle = '#d1a369'
    ctx.beginPath()
    ctx.ellipse(38, 19, 5, 8, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = '#80654b'
    ctx.beginPath()
    ctx.ellipse(38, 19, 2.5, 4, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  private drawParticles() {
    const { ctx } = this
    ctx.save()
    for (const p of this.particles) {
      ctx.fillStyle = p.color
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife)
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  private drawFloatingTexts() {
    const { ctx } = this
    ctx.save()
    ctx.font = 'bold 15px "Be Vietnam Pro", sans-serif'
    ctx.textAlign = 'center'
    for (const ft of this.floatingTexts) {
      ctx.fillStyle = ft.color
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife)
      ctx.fillText(ft.text, ft.x, ft.y)
    }
    ctx.restore()
  }
}
