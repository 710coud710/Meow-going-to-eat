import { EAT_POSE_STEPS, type CatPlayer } from '../CatPlayer'
import type { Skin } from '../types'

type Ctx = CanvasRenderingContext2D

// Màu khớp với components/icons/Cat.svelte ở trang chủ.
const PALETTES = {
  white: {
    body: '#f5eedf',
    stripe: '#ded4be',
    belly: '#ffffff',
    ear: '#f4a696',
    blush: 'rgba(244, 166, 150, 0.45)',
    nose: '#df7264',
    outline: '#29352f',
    eye: '#27332e',
    whisker: 'rgba(41, 53, 47, 0.45)',
  },
  orange: {
    body: '#e59a52',
    stripe: '#be6e2e',
    belly: '#fdf1dc',
    ear: '#f59e8b',
    blush: 'rgba(245, 120, 100, 0.35)',
    nose: '#dd6752',
    outline: '#29352f',
    eye: '#27332e',
    whisker: 'rgba(41, 53, 47, 0.45)',
  },
  black: {
    body: '#3a4843',
    stripe: '#28332f',
    belly: '#52635d',
    ear: '#dc8c80',
    blush: 'rgba(220, 140, 128, 0.35)',
    nose: '#dc7668',
    outline: '#1b2320',
    eye: '#ffffff',
    whisker: 'rgba(255, 255, 255, 0.45)',
  },
}

export function drawCat(ctx: Ctx, cat: CatPlayer, y: number, skin: Skin) {
  // Nhấp nháy khi đang bất tử
  if (cat.isInvincible && Math.floor(cat.invincibleSteps / 4) % 2 === 0) return

  const c = { ...PALETTES[skin] }
  if (cat.pose === 'hurt') {
    c.body = '#ef4444'
    c.stripe = '#b91c1c'
  }

  ctx.save()
  ctx.translate(cat.x, y)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // Đuôi
  const wag = Math.sin(cat.ticks * 0.16) * 7
  ctx.strokeStyle = c.stripe
  ctx.lineWidth = 5.5
  ctx.beginPath()
  ctx.moveTo(9, 31)
  ctx.quadraticCurveTo(-4, 22 + wag, -2, 8 + wag)
  ctx.stroke()

  // Chân
  ctx.strokeStyle = c.outline
  ctx.fillStyle = c.body
  ctx.lineWidth = 1.8
  ctx.beginPath()
  if (cat.grounded) {
    const stride = Math.sin(cat.ticks * 0.32) * 5.5
    ctx.roundRect(14 - stride, 34, 6.5, 12, 3)
    ctx.roundRect(33 + stride, 34, 6.5, 12, 3)
  } else {
    ctx.roundRect(16, 33, 7, 7, 3.5)
    ctx.roundRect(31, 33, 7, 7, 3.5)
  }
  ctx.fill()
  ctx.stroke()

  // Thân
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(8, 17, 38, 25, 12.5)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = c.stripe
  ctx.beginPath()
  ctx.roundRect(18, 17, 3.5, 8.5, 1.7)
  ctx.roundRect(26, 17, 3.5, 8.5, 1.7)
  ctx.fill()

  ctx.fillStyle = c.belly
  ctx.beginPath()
  ctx.ellipse(24, 31, 10.5, 7.5, 0, 0, Math.PI * 2)
  ctx.fill()

  // Tai
  ctx.fillStyle = c.body
  ctx.beginPath()
  ctx.moveTo(27, 13)
  ctx.quadraticCurveTo(28, 5, 31, 2.5)
  ctx.quadraticCurveTo(34, 3, 37, 10)
  ctx.closePath()
  ctx.moveTo(39, 10)
  ctx.quadraticCurveTo(42, 4, 46, 3)
  ctx.quadraticCurveTo(48, 6, 49, 13)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = c.ear
  ctx.beginPath()
  ctx.moveTo(29, 11)
  ctx.lineTo(31, 5.5)
  ctx.lineTo(35, 10)
  ctx.moveTo(41, 10)
  ctx.lineTo(45, 6)
  ctx.lineTo(47, 11)
  ctx.fill()

  // Đầu
  ctx.fillStyle = c.body
  ctx.beginPath()
  ctx.ellipse(38, 20, 16, 13.5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = c.blush
  fillEllipses(ctx, [27, 23.5], [47, 23.5], 3.2, 2)

  drawEyes(ctx, cat.pose, c.eye, c.outline)

  // Mũi, miệng, ria
  ctx.fillStyle = c.nose
  ctx.beginPath()
  ctx.moveTo(35.5, 21)
  ctx.lineTo(37.5, 23)
  ctx.lineTo(39.5, 21)
  ctx.fill()

  ctx.strokeStyle = c.outline
  ctx.lineWidth = 1.3
  ctx.beginPath()
  ctx.arc(36, 23.8, 1.6, Math.PI, 0, true)
  ctx.moveTo(37.5, 23.8)
  ctx.arc(39.1, 23.8, 1.6, Math.PI, 0, true)
  ctx.stroke()

  ctx.strokeStyle = c.whisker
  ctx.lineWidth = 1.1
  strokeLines(ctx, [25, 21, 17, 19.5], [25, 23, 17, 24.5], [48, 21, 56, 19.5], [48, 23, 56, 24.5])

  if (cat.pose === 'eat') drawHeart(ctx, 1 - cat.poseSteps / EAT_POSE_STEPS)
  ctx.restore()
}

function drawEyes(ctx: Ctx, pose: CatPlayer['pose'], eye: string, outline: string) {
  ctx.lineWidth = 2
  if (pose === 'eat') {
    ctx.strokeStyle = outline
    ctx.beginPath()
    ctx.arc(31, 19, 3, Math.PI, 0)
    ctx.moveTo(40, 19)
    ctx.arc(43, 19, 3, Math.PI, 0)
    ctx.stroke()
  } else if (pose === 'hurt') {
    ctx.strokeStyle = '#ffffff'
    strokeLines(ctx, [28, 16, 33, 21], [33, 16, 28, 21], [40, 16, 45, 21], [45, 16, 40, 21])
  } else {
    ctx.fillStyle = eye
    fillEllipses(ctx, [31, 18], [43, 18], 2.6, 2.6)
    // Mắt mèo đen màu trắng nên đốm sáng phải tối hơn mới thấy được.
    ctx.fillStyle = eye === '#ffffff' ? '#cbd5e1' : '#ffffff'
    fillEllipses(ctx, [31.8, 17.2], [43.8, 17.2], 1, 1)
  }
}

function drawHeart(ctx: Ctx, progress: number) {
  const x = 38
  const y = 2 - progress * 18
  ctx.globalAlpha = 1 - progress * 0.7
  ctx.fillStyle = '#f43f5e'
  ctx.beginPath()
  ctx.moveTo(x, y + 3)
  ctx.bezierCurveTo(x, y - 2, x - 5, y - 2, x - 5, y + 3)
  ctx.bezierCurveTo(x - 5, y + 6, x, y + 9, x, y + 11)
  ctx.bezierCurveTo(x, y + 9, x + 5, y + 6, x + 5, y + 3)
  ctx.bezierCurveTo(x + 5, y - 2, x, y - 2, x, y + 3)
  ctx.fill()
}

type Point = [x: number, y: number]
type Line = [x1: number, y1: number, x2: number, y2: number]

function fillEllipses(ctx: Ctx, a: Point, b: Point, rx: number, ry: number) {
  ctx.beginPath()
  ctx.ellipse(...a, rx, ry, 0, 0, Math.PI * 2)
  ctx.ellipse(...b, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()
}

function strokeLines(ctx: Ctx, ...lines: Line[]) {
  ctx.beginPath()
  for (const [x1, y1, x2, y2] of lines) {
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
  }
  ctx.stroke()
}
