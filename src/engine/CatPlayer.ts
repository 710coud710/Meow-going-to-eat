import type { CatAction } from './types'
import { soundManager } from './SoundManager'

export class CatPlayer {
  public x: number = 140
  public y: number = 0
  public baseY: number = 0
  public width: number = 52
  public height: number = 44
  public vy: number = 0
  public gravity: number = 0.62
  public isGrounded: boolean = true

  public action: CatAction = 'run'
  public actionTimer: number = 0
  public animFrame: number = 0
  public runTicks: number = 0

  public skin: 'orange' | 'black' | 'white' = 'orange'
  public isInvincible: boolean = false
  public invincibleTimer: number = 0

  constructor(groundY: number) {
    this.baseY = groundY - this.height
    this.y = this.baseY
  }

  public setGround(groundY: number) {
    this.baseY = groundY - this.height
    if (this.isGrounded) {
      this.y = this.baseY
    }
  }

  public jump(power: number = -12.5) {
    this.vy = power
    this.isGrounded = false
    this.action = 'jump'
    this.actionTimer = 25
    soundManager.playJump()
  }

  public eat() {
    this.action = 'eat'
    this.actionTimer = 20
    soundManager.playEat()
  }

  public hurt() {
    if (this.isInvincible) return
    this.action = 'hurt'
    this.actionTimer = 30
    this.isInvincible = true
    this.invincibleTimer = 60
    soundManager.playHit()
  }

  public update() {
    // Animation tick
    this.runTicks++
    if (this.runTicks % 6 === 0) {
      this.animFrame = (this.animFrame + 1) % 4
    }

    // Invincibility countdown
    if (this.invincibleTimer > 0) {
      this.invincibleTimer--
      if (this.invincibleTimer === 0) {
        this.isInvincible = false
      }
    }

    // Action timer countdown
    if (this.actionTimer > 0) {
      this.actionTimer--
      if (this.actionTimer === 0) {
        this.action = this.isGrounded ? 'run' : 'jump'
      }
    }

    // Gravity & Vertical physics
    if (!this.isGrounded) {
      this.y += this.vy
      this.vy += this.gravity

      // Land on ground
      if (this.y >= this.baseY) {
        this.y = this.baseY
        this.vy = 0
        this.isGrounded = true
        if (this.action === 'jump') {
          this.action = 'run'
        }
      }
    }
  }

  /**
   * Render cute pixel-art style Cat
   */
  public draw(ctx: CanvasRenderingContext2D) {
    // Flickering when hurt/invincible
    if (this.isInvincible && Math.floor(this.invincibleTimer / 4) % 2 === 0) {
      return
    }

    ctx.save()
    ctx.translate(this.x, this.y)

    // Primary Colors based on skin
    let bodyColor = '#f59e0b' // Ginger / Orange Tabby
    let stripeColor = '#b45309'
    let bellyColor = '#fef3c7'

    if (this.skin === 'black') {
      bodyColor = '#1f2937'
      stripeColor = '#111827'
      bellyColor = '#4b5563'
    } else if (this.skin === 'white') {
      bodyColor = '#f8fafc'
      stripeColor = '#cbd5e1'
      bellyColor = '#ffffff'
    }

    if (this.action === 'hurt') {
      bodyColor = '#ef4444' // Red flash
    }

    // --- 1. Tail (Animated wagging) ---
    ctx.save()
    const tailWag = Math.sin(this.runTicks * 0.15) * 8
    ctx.strokeStyle = stripeColor
    ctx.lineWidth = 5
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(6, 26)
    ctx.quadraticCurveTo(-10, 16 + tailWag, -14, 8 + tailWag)
    ctx.stroke()
    ctx.restore()

    // --- 2. Body ---
    ctx.fillStyle = bodyColor
    ctx.beginPath()
    ctx.roundRect(8, 14, 34, 22, 10)
    ctx.fill()

    // Body Stripes
    ctx.fillStyle = stripeColor
    ctx.fillRect(18, 14, 3, 7)
    ctx.fillRect(26, 14, 3, 7)

    // Belly
    ctx.fillStyle = bellyColor
    ctx.beginPath()
    ctx.ellipse(24, 28, 10, 6, 0, 0, Math.PI * 2)
    ctx.fill()

    // --- 3. Head ---
    ctx.fillStyle = bodyColor
    ctx.beginPath()
    ctx.arc(36, 15, 14, 0, Math.PI * 2)
    ctx.fill()

    // Ears
    ctx.fillStyle = bodyColor
    ctx.beginPath()
    ctx.moveTo(28, 6)
    ctx.lineTo(33, -4)
    ctx.lineTo(38, 5)
    ctx.fill()

    ctx.beginPath()
    ctx.moveTo(38, 5)
    ctx.lineTo(44, -4)
    ctx.lineTo(47, 7)
    ctx.fill()

    // Inner Ears (Pink)
    ctx.fillStyle = '#f472b6'
    ctx.beginPath()
    ctx.moveTo(30, 5)
    ctx.lineTo(33, -1)
    ctx.lineTo(36, 5)
    ctx.fill()

    ctx.beginPath()
    ctx.moveTo(40, 5)
    ctx.lineTo(43, -1)
    ctx.lineTo(46, 6)
    ctx.fill()

    // Eyes
    if (this.action === 'eat') {
      // Happy eyes ^ ^
      ctx.strokeStyle = '#1e293b'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(36, 14, 3, Math.PI, 0)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(44, 14, 3, Math.PI, 0)
      ctx.stroke()
    } else if (this.action === 'hurt') {
      // X X eyes
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 2
      // Left eye X
      ctx.beginPath()
      ctx.moveTo(33, 11); ctx.lineTo(37, 15)
      ctx.moveTo(37, 11); ctx.lineTo(33, 15)
      // Right eye X
      ctx.moveTo(41, 11); ctx.lineTo(45, 15)
      ctx.moveTo(45, 11); ctx.lineTo(41, 15)
      ctx.stroke()
    } else {
      // Normal cute round eyes with sparkle
      ctx.fillStyle = '#0f172a'
      ctx.beginPath()
      ctx.arc(36, 13, 3, 0, Math.PI * 2)
      ctx.arc(44, 13, 3, 0, Math.PI * 2)
      ctx.fill()

      // Eye glint
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.arc(37, 12, 1, 0, Math.PI * 2)
      ctx.arc(45, 12, 1, 0, Math.PI * 2)
      ctx.fill()
    }

    // Nose & Whiskers
    ctx.fillStyle = '#ec4899'
    ctx.beginPath()
    ctx.ellipse(41, 18, 2, 1.5, 0, 0, Math.PI * 2)
    ctx.fill()

    // Whiskers
    ctx.strokeStyle = '#94a3b8'
    ctx.lineWidth = 1
    ctx.beginPath()
    // Right whiskers
    ctx.moveTo(45, 18); ctx.lineTo(54, 16)
    ctx.moveTo(45, 20); ctx.lineTo(54, 21)
    // Left whiskers
    ctx.moveTo(37, 18); ctx.lineTo(28, 16)
    ctx.moveTo(37, 20); ctx.lineTo(28, 21)
    ctx.stroke()

    // --- 4. Legs / Paws (Running cycle) ---
    ctx.fillStyle = bodyColor
    const legOffset = Math.sin(this.runTicks * 0.3) * 6

    if (this.isGrounded) {
      // Front paws
      ctx.beginPath()
      ctx.roundRect(32 + legOffset, 32, 6, 12, 3)
      ctx.fill()

      // Back paws
      ctx.beginPath()
      ctx.roundRect(14 - legOffset, 32, 6, 12, 3)
      ctx.fill()
    } else {
      // Tucked paws in air (jump pose)
      ctx.beginPath()
      ctx.roundRect(30, 31, 7, 7, 3)
      ctx.roundRect(16, 31, 7, 7, 3)
      ctx.fill()
    }

    // --- 5. Happy Heart when eating ---
    if (this.action === 'eat') {
      ctx.fillStyle = '#f43f5e'
      ctx.font = '14px Arial'
      ctx.fillText('💖', 26, -6 - (20 - this.actionTimer))
    }

    ctx.restore()
  }
}
