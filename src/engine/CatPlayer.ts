import type { CatAction } from './types'
import { soundManager } from './SoundManager'

export class CatPlayer {
  public x: number = 140
  public y: number = 0
  public baseY: number = 0
  public width: number = 54
  public height: number = 46
  public vy: number = 0
  public gravity: number = 0.62
  public isGrounded: boolean = true

  public action: CatAction = 'run'
  public actionTimer: number = 0
  public animFrame: number = 0
  public runTicks: number = 0

  public skin: 'orange' | 'black' | 'white' = 'white'
  public isInvincible: boolean = false
  public invincibleTimer: number = 0
  public isNight: boolean = false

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
   * Render cute Cat matching FigmaCat styling with gentle aesthetic
   */
  public draw(ctx: CanvasRenderingContext2D) {
    // Flickering when hurt/invincible
    if (this.isInvincible && Math.floor(this.invincibleTimer / 4) % 2 === 0) {
      return
    }

    ctx.save()
    ctx.translate(this.x, this.y)

    // Palette definitions based on skin (matching FigmaCat.vue exactly)
    let bodyColor = '#f5eedf'
    let stripeColor = '#ded4be'
    let bellyColor = '#ffffff'
    let earInnerColor = '#f4a696'
    let blushColor = 'rgba(244, 166, 150, 0.45)'
    let noseColor = '#df7264'
    let outlineColor = '#29352f'
    let eyeColor = '#27332e'
    let isDarkSkin = false

    if (this.skin === 'orange') {
      bodyColor = '#e59a52'
      stripeColor = '#be6e2e'
      bellyColor = '#fdf1dc'
      earInnerColor = '#f59e8b'
      blushColor = 'rgba(245, 120, 100, 0.35)'
      noseColor = '#dd6752'
    } else if (this.skin === 'black') {
      bodyColor = '#3a4843'
      stripeColor = '#28332f'
      bellyColor = '#52635d'
      earInnerColor = '#dc8c80'
      blushColor = 'rgba(220, 140, 128, 0.35)'
      noseColor = '#dc7668'
      outlineColor = '#1b2320'
      eyeColor = '#ffffff'
      isDarkSkin = true
    }

    if (this.action === 'hurt') {
      bodyColor = '#ef4444'
      stripeColor = '#b91c1c'
    }

    ctx.lineWidth = 2
    ctx.strokeStyle = outlineColor
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    // --- 1. Tail (Animated wagging) ---
    ctx.save()
    const tailWag = Math.sin(this.runTicks * 0.16) * 7
    ctx.strokeStyle = stripeColor
    ctx.lineWidth = 5.5
    ctx.beginPath()
    ctx.moveTo(9, 31)
    ctx.quadraticCurveTo(-4, 22 + tailWag, -2, 8 + tailWag)
    ctx.stroke()
    ctx.restore()

    // --- 2. Legs / Paws (Animated running cycle) ---
    const legOffset = this.isGrounded ? Math.sin(this.runTicks * 0.32) * 5.5 : 0
    ctx.fillStyle = bodyColor
    ctx.lineWidth = 1.8

    if (this.isGrounded) {
      // Back paw
      ctx.beginPath()
      ctx.roundRect(14 - legOffset, 34, 6.5, 12, 3)
      ctx.fill()
      ctx.stroke()

      // Front paw
      ctx.beginPath()
      ctx.roundRect(33 + legOffset, 34, 6.5, 12, 3)
      ctx.fill()
      ctx.stroke()
    } else {
      // Jump pose: tucked paws
      ctx.beginPath()
      ctx.roundRect(16, 33, 7, 7, 3.5)
      ctx.roundRect(31, 33, 7, 7, 3.5)
      ctx.fill()
      ctx.stroke()
    }

    // --- 3. Body ---
    ctx.fillStyle = bodyColor
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(8, 17, 38, 25, 12.5)
    ctx.fill()
    ctx.stroke()

    // Stripes on Back
    ctx.fillStyle = stripeColor
    ctx.beginPath()
    ctx.roundRect(18, 17, 3.5, 8.5, 1.7)
    ctx.roundRect(26, 17, 3.5, 8.5, 1.7)
    ctx.fill()

    // Belly
    ctx.fillStyle = bellyColor
    ctx.beginPath()
    ctx.ellipse(24, 31, 10.5, 7.5, 0, 0, Math.PI * 2)
    ctx.fill()

    // --- 4. Ears ---
    // Left ear
    ctx.fillStyle = bodyColor
    ctx.beginPath()
    ctx.moveTo(27, 13)
    ctx.quadraticCurveTo(28, 5, 31, 2.5)
    ctx.quadraticCurveTo(34, 3, 37, 10)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // Right ear
    ctx.beginPath()
    ctx.moveTo(39, 10)
    ctx.quadraticCurveTo(42, 4, 46, 3)
    ctx.quadraticCurveTo(48, 6, 49, 13)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // Inner Ears (Pink)
    ctx.fillStyle = earInnerColor
    ctx.beginPath()
    ctx.moveTo(29, 11)
    ctx.lineTo(31, 5.5)
    ctx.lineTo(35, 10)
    ctx.closePath()
    ctx.fill()

    ctx.beginPath()
    ctx.moveTo(41, 10)
    ctx.lineTo(45, 6)
    ctx.lineTo(47, 11)
    ctx.closePath()
    ctx.fill()

    // --- 5. Head ---
    ctx.fillStyle = bodyColor
    ctx.beginPath()
    ctx.ellipse(38, 20, 16, 13.5, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    // Cheek Blush (Rosy soft cheeks)
    ctx.fillStyle = blushColor
    ctx.beginPath()
    ctx.ellipse(27, 23.5, 3.2, 2, 0, 0, Math.PI * 2)
    ctx.ellipse(47, 23.5, 3.2, 2, 0, 0, Math.PI * 2)
    ctx.fill()

    // --- 6. Eyes ---
    if (this.action === 'eat') {
      // Happy eating curved eyes ^ ^
      ctx.strokeStyle = outlineColor
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(31, 19, 3, Math.PI, 0)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(43, 19, 3, Math.PI, 0)
      ctx.stroke()
    } else if (this.action === 'hurt') {
      // X X dizzy eyes
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(28, 16); ctx.lineTo(33, 21)
      ctx.moveTo(33, 16); ctx.lineTo(28, 21)
      ctx.moveTo(40, 16); ctx.lineTo(45, 21)
      ctx.moveTo(45, 16); ctx.lineTo(40, 21)
      ctx.stroke()
    } else {
      // Normal shiny, cute eyes with sparkle glint
      ctx.fillStyle = eyeColor
      ctx.beginPath()
      ctx.arc(31, 18, 2.6, 0, Math.PI * 2)
      ctx.arc(43, 18, 2.6, 0, Math.PI * 2)
      ctx.fill()

      // White sparkle twinkle
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.arc(31.8, 17.2, 1, 0, Math.PI * 2)
      ctx.arc(43.8, 17.2, 1, 0, Math.PI * 2)
      ctx.fill()
    }

    // --- 7. Nose & Mouth ---
    ctx.fillStyle = noseColor
    ctx.beginPath()
    ctx.moveTo(35.5, 21)
    ctx.lineTo(37.5, 23)
    ctx.lineTo(39.5, 21)
    ctx.closePath()
    ctx.fill()

    // Small cute cat mouth :3
    ctx.strokeStyle = outlineColor
    ctx.lineWidth = 1.3
    ctx.beginPath()
    ctx.arc(36, 23.8, 1.6, 0, Math.PI)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(39.1, 23.8, 1.6, 0, Math.PI)
    ctx.stroke()

    // Whiskers
    ctx.strokeStyle = isDarkSkin ? 'rgba(255,255,255,0.45)' : 'rgba(41,53,47,0.45)'
    ctx.lineWidth = 1.1
    ctx.beginPath()
    // Left whiskers
    ctx.moveTo(25, 21); ctx.lineTo(17, 19.5)
    ctx.moveTo(25, 23); ctx.lineTo(17, 24.5)
    // Right whiskers
    ctx.moveTo(48, 21); ctx.lineTo(56, 19.5)
    ctx.moveTo(48, 23); ctx.lineTo(56, 24.5)
    ctx.stroke()

    // --- 8. Floating Heart when eating ---
    if (this.action === 'eat') {
      const heartProgress = (20 - this.actionTimer) / 20
      const hy = 2 - heartProgress * 18
      const hAlpha = Math.max(0, 1 - heartProgress * 0.7)
      ctx.save()
      ctx.globalAlpha = hAlpha
      ctx.fillStyle = '#f43f5e'
      ctx.beginPath()
      const hx = 38
      ctx.moveTo(hx, hy + 3)
      ctx.bezierCurveTo(hx, hy - 2, hx - 5, hy - 2, hx - 5, hy + 3)
      ctx.bezierCurveTo(hx - 5, hy + 6, hx, hy + 9, hx, hy + 11)
      ctx.bezierCurveTo(hx, hy + 9, hx + 5, hy + 6, hx + 5, hy + 3)
      ctx.bezierCurveTo(hx + 5, hy - 2, hx, hy - 2, hx, hy + 3)
      ctx.fill()
      ctx.restore()
    }

    ctx.restore()
  }
}
