import type { LevelConfig, GameItem, Particle, FloatingText } from './types'
import { CatPlayer } from './CatPlayer'
import { soundManager } from './SoundManager'
import type { useGameStore } from '../stores/gameStore'

export class GameEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private store: ReturnType<typeof useGameStore>

  private animFrameId: number | null = null
  private lastTime: number = 0
  private isRunning: boolean = false
  public isPaused: boolean = false

  public level: LevelConfig
  public cat: CatPlayer

  // World & Entities
  public groundY: number = 0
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
  }

  public resize() {
    const rect = this.canvas.parentElement?.getBoundingClientRect()
    const width = rect ? Math.min(rect.width, 960) : 800
    const height = 480

    this.canvas.width = width
    this.canvas.height = height

    this.groundY = height - 90
    if (this.cat) {
      this.cat.setGround(this.groundY)
    }
  }

  public setLevel(newLevel: LevelConfig) {
    this.level = newLevel
    this.items = []
    this.particles = []
    this.floatingTexts = []
    this.lastSpawnTime = Date.now()
  }

  public start() {
    this.isRunning = true
    this.isPaused = false
    this.items = []
    this.particles = []
    this.floatingTexts = []
    this.lastTime = performance.now()
    this.lastSpawnTime = Date.now()
    this.store.startSession(this.level.id)
    soundManager.setEnabled(this.store.soundEnabled)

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

    // Find the current active target item (closest active item in front of cat)
    const target = this.getCurrentTarget()
    if (!target) return false

    const neededChar = (target.label[target.typedLength] || '').toLowerCase()

    if (lowerKey === neededChar) {
      // Success typing character
      target.typedLength++
      this.store.registerTypingKey(true)
      soundManager.playKeyClick()

      // Spawn small hit spark
      this.spawnParticles(target.x + 20, target.y - 10, 3, '#fbbf24')

      // Check if word / character fully completed
      if (target.typedLength >= target.label.length) {
        this.resolveItemSuccess(target)
      }
      return true
    } else {
      // Wrong key typed
      this.store.registerTypingKey(false)
      soundManager.playHit()
      this.addFloatingText(target.x + 20, target.y - 25, '❌', '#ef4444')
      return false
    }
  }

  public getCurrentTarget(): GameItem | null {
    // Return first undefeated item that has not passed the cat
    for (const item of this.items) {
      if (!item.defeated && item.x + item.width > this.cat.x) {
        return item
      }
    }
    return null
  }

  private resolveItemSuccess(item: GameItem) {
    item.defeated = true

    if (item.type === 'food') {
      // Cat jumps towards food & eats
      this.cat.jump(-11)
      this.cat.eat()
      this.store.addScore(item.points)
      this.spawnParticles(item.x + 20, item.y, 16, '#f59e0b')
      this.addFloatingText(item.x + 20, item.y - 20, `+${item.points} YUM!`, '#10b981')

      // Extra cheer on combo streaks
      if (this.store.combo > 0 && this.store.combo % 5 === 0) {
        soundManager.playCombo()
        this.addFloatingText(this.cat.x + 30, this.cat.y - 45, `COMBO x${this.store.combo}! 🔥`, '#f97316')
      }
    } else {
      // Obstacle defeated (Cat leaps over / slashes)
      this.cat.jump(-13)
      this.store.addScore(5)
      this.spawnParticles(item.x + 20, item.y, 12, '#64748b')
      this.addFloatingText(item.x + 20, item.y - 20, 'NICE JUMP! +5', '#3b82f6')
    }

    // In endless mode, celebrate high score milestones!
    if (this.store.score > 0 && this.store.score % 100 < item.points) {
      soundManager.playLevelUp()
      this.addFloatingText(this.cat.x + 30, this.cat.y - 50, `MILESTONE ${this.store.score} PTS! 🌟`, '#facc15')
    }
  }

  // --- Entity Spawner ---
  private checkSpawn() {
    const now = Date.now()
    if (now - this.lastSpawnTime < this.level.spawnIntervalMs) return

    // Pick random item from pool
    const pool = this.level.pool
    const text = pool[Math.floor(Math.random() * pool.length)] || 'cat'

    // Determine type: food or obstacle (if allowed)
    const isObstacle = this.level.hasObstacles && Math.random() < 0.28
    const type = isObstacle ? 'obstacle' : 'food'

    const icons = isObstacle
      ? ['🐶', '🦔', '🌵', '🪵']
      : ['🐟', '🍗', '🥛', '🥫', '🍤']

    const randomIcon = icons[Math.floor(Math.random() * icons.length)] || '🐟'

    // Food can spawn at jumping height or running height
    let y = this.groundY - 50
    if (type === 'food' && Math.random() > 0.45) {
      y = this.groundY - 110 // Elevated floating food!
    }

    const newItem: GameItem = {
      id: this.nextItemId++,
      type,
      x: this.canvas.width + 40,
      y,
      width: 44,
      height: 44,
      label: text,
      typedLength: 0,
      points: type === 'food' ? (text.length * 5) : 5,
      icon: randomIcon,
      color: type === 'food' ? '#f59e0b' : '#ef4444',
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
    this.cat.update()
    this.checkSpawn()

    // Scroll background layers
    this.cloudOffset = (this.cloudOffset + this.level.speed * 0.25) % this.canvas.width
    this.hillOffset = (this.hillOffset + this.level.speed * 0.5) % this.canvas.width
    this.groundOffset = (this.groundOffset + this.level.speed) % 40

    // Update Items
    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i]
      if (!item) continue
      item.x -= this.level.speed

      // Check collision if not defeated and reaches cat position
      if (!item.defeated && item.x < this.cat.x + 25 && item.x + item.width > this.cat.x) {
        if (item.type === 'obstacle') {
          // Obstacle hit cat!
          this.cat.hurt()
          this.store.registerHit()
          item.defeated = true
          this.addFloatingText(this.cat.x, this.cat.y - 20, '-1 ❤️ OUCH!', '#ef4444')

          if (this.store.lives <= 0) {
            soundManager.playGameOver()
            this.stop()
            this.onGameOver()
            return
          }
        }
      }

      // Remove items off-screen to the left
      if (item.x < -80) {
        if (!item.defeated && item.type === 'food') {
          // Missed food resets combo streak
          this.store.combo = 0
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
      p.vy += 0.15 // Gravity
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

  // --- Canvas Rendering ---
  private render() {
    const { ctx, canvas } = this
    const width = canvas.width
    const height = canvas.height

    // 1. Sky Background
    ctx.fillStyle = this.level.bgColor
    ctx.fillRect(0, 0, width, height)

    // 2. Parallax Clouds
    this.drawClouds()

    // 3. Parallax Hills / Mario Bushes
    this.drawHills()

    // 4. Ground (Mario Grass & Brick texture)
    this.drawGround()

    // 5. Items (Food & Obstacles with Typing Labels)
    this.drawItems()

    // 6. Cat Player
    this.cat.draw(ctx)

    // 7. Particles & Floating Texts
    this.drawEffects()
  }

  private drawClouds() {
    const { ctx, canvas } = this
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)'

    const clouds = [
      { x: 120, y: 50, s: 0.9 },
      { x: 380, y: 75, s: 0.7 },
      { x: 680, y: 40, s: 1.1 },
      { x: 920, y: 65, s: 0.85 },
    ]

    for (const c of clouds) {
      let cx = (c.x - this.cloudOffset) % (canvas.width + 150)
      if (cx < -100) cx += canvas.width + 250

      ctx.beginPath()
      ctx.arc(cx, c.y, 20 * c.s, 0, Math.PI * 2)
      ctx.arc(cx + 18 * c.s, c.y - 10 * c.s, 24 * c.s, 0, Math.PI * 2)
      ctx.arc(cx + 40 * c.s, c.y, 20 * c.s, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  private drawHills() {
    const { ctx, canvas, groundY } = this
    ctx.fillStyle = 'rgba(34, 197, 94, 0.35)' // Translucent green hills

    const hills = [
      { x: 60, r: 90 },
      { x: 280, r: 70 },
      { x: 520, r: 110 },
      { x: 780, r: 85 },
    ]

    for (const h of hills) {
      let hx = (h.x - this.hillOffset) % (canvas.width + 200)
      if (hx < -150) hx += canvas.width + 300

      ctx.beginPath()
      ctx.arc(hx, groundY + 20, h.r, Math.PI, 0)
      ctx.fill()
    }
  }

  private drawGround() {
    const { ctx, canvas, groundY } = this
    const groundH = canvas.height - groundY

    // Grass Top Border
    ctx.fillStyle = this.level.groundColor
    ctx.fillRect(0, groundY, canvas.width, groundH)

    // Darker Soil Underneath
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)'
    ctx.fillRect(0, groundY + 16, canvas.width, groundH - 16)

    // Mario-style repeating brick/grass pattern
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'
    for (let x = -this.groundOffset; x < canvas.width; x += 40) {
      ctx.fillRect(x + 5, groundY + 4, 30, 4)
      ctx.fillRect(x + 2, groundY + 24, 16, 12)
      ctx.fillRect(x + 22, groundY + 24, 16, 12)
      ctx.fillRect(x + 12, groundY + 42, 16, 12)
    }
  }

  private drawItems() {
    const { ctx } = this
    const currentTarget = this.getCurrentTarget()

    for (const item of this.items) {
      if (item.defeated) continue

      ctx.save()
      const isTarget = currentTarget && currentTarget.id === item.id

      // 1. Target Indicator Ring
      if (isTarget) {
        ctx.strokeStyle = '#facc15'
        ctx.lineWidth = 3
        ctx.setLineDash([4, 4])
        ctx.beginPath()
        ctx.arc(item.x + 22, item.y + 22, 28, 0, Math.PI * 2)
        ctx.stroke()
        ctx.setLineDash([])
      }

      // 2. Icon (Food or Obstacle)
      ctx.font = '32px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(item.icon, item.x + 22, item.y + 22)

      // 3. Typing Badge Box (Above item)
      const label = item.label.toUpperCase()
      ctx.font = 'bold 16px "Courier New", monospace'
      const textWidth = ctx.measureText(label).width
      const badgeW = Math.max(textWidth + 16, 32)
      const badgeH = 26
      const badgeX = item.x + 22 - badgeW / 2
      const badgeY = item.y - 18

      // Badge Background
      ctx.fillStyle = isTarget ? '#1e293b' : '#334155'
      ctx.beginPath()
      ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 6)
      ctx.fill()

      // Badge Border
      ctx.strokeStyle = isTarget ? '#facc15' : '#94a3b8'
      ctx.lineWidth = isTarget ? 2 : 1
      ctx.stroke()

      // Render Typed vs Untyped characters
      let drawX = badgeX + 8
      const drawY = badgeY + 18

      for (let cIdx = 0; cIdx < label.length; cIdx++) {
        const char = label[cIdx] || ''
        const charW = ctx.measureText(char).width

        if (cIdx < item.typedLength) {
          // Already typed correctly (Green / Gold)
          ctx.fillStyle = '#22c55e'
        } else if (cIdx === item.typedLength && isTarget) {
          // Current active character to type (Bright Yellow with glow)
          ctx.fillStyle = '#facc15'
        } else {
          // Remaining characters (White / Light gray)
          ctx.fillStyle = '#f8fafc'
        }

        ctx.fillText(char, drawX + charW / 2, drawY)
        drawX += charW
      }

      ctx.restore()
    }
  }

  private drawEffects() {
    const { ctx } = this

    // Particles
    for (const p of this.particles) {
      if (!p) continue
      const alpha = p.life / p.maxLife
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    // Floating Texts
    for (const ft of this.floatingTexts) {
      if (!ft) continue
      const alpha = ft.life / ft.maxLife
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.font = 'bold 16px "Arial", sans-serif'
      ctx.fillStyle = ft.color
      ctx.shadowColor = 'rgba(0,0,0,0.6)'
      ctx.shadowBlur = 4
      ctx.fillText(ft.text, ft.x, ft.y)
      ctx.restore()
    }
  }
}
