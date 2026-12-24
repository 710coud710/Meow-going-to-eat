import { GROUND_Y, WORLD_H, WORLD_W } from '../constants'

type Ctx = CanvasRenderingContext2D

const HILL_BACK_FACTOR = 0.18
const HILL_FRONT_FACTOR = 0.36

const CLOUDS = [
  { x: 150, y: 123, w: 130, h: 44, factor: 0.22 },
  { x: 680, y: 179, w: 100, h: 34, factor: 0.176 },
]
/** Mây ra hẳn khỏi mép trái rồi mới quay lại từ mép phải. */
const CLOUD_PERIOD = WORLD_W + 160

const STARS = [
  { x: 120, y: 70, r: 1.8, alpha: 0.8 },
  { x: 260, y: 110, r: 2.2, alpha: 0.9 },
  { x: 390, y: 65, r: 1.5, alpha: 0.7 },
  { x: 520, y: 95, r: 2.5, alpha: 0.95 },
  { x: 670, y: 60, r: 1.7, alpha: 0.75 },
  { x: 800, y: 120, r: 2, alpha: 0.85 },
]

const GRASS_STEP = 22

/** `scale` cần cho shadowBlur, vì đổ bóng không chịu ảnh hưởng của setTransform. */
export function drawBackground(
  ctx: Ctx,
  distance: number,
  ticks: number,
  isNight: boolean,
  scale: number,
) {
  drawSky(ctx, isNight)
  if (isNight) {
    drawMoon(ctx, scale)
    drawStars(ctx, ticks)
  } else {
    drawSun(ctx, scale)
  }
  drawClouds(ctx, distance, isNight)

  const back = isNight ? '#536c5c' : '#d3c784'
  const front = isNight ? '#3e604f' : '#b8bd75'
  drawHill(ctx, back, distance * HILL_BACK_FACTOR, [0.3, 160, 0.6, 80, 0.85, 140])
  drawHill(ctx, front, distance * HILL_FRONT_FACTOR, [0.25, 110, 0.55, 40, 0.8, 90])
  drawGround(ctx, distance, isNight)
}

function drawSky(ctx: Ctx, isNight: boolean) {
  const sky = ctx.createLinearGradient(0, 0, 0, WORLD_H)
  sky.addColorStop(0, isNight ? '#263d3c' : '#f5dda0')
  sky.addColorStop(1, isNight ? '#31504a' : '#f7e8ba')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, WORLD_W, WORLD_H)
}

const SKY_X = WORLD_W * 0.86
const SKY_Y = WORLD_H * 0.2

function drawSun(ctx: Ctx, scale: number) {
  ctx.save()
  ctx.shadowColor = 'rgba(237, 191, 75, 0.45)'
  ctx.shadowBlur = 24 * scale
  ctx.strokeStyle = '#e8b742'
  ctx.fillStyle = '#e8b742'
  ctx.lineWidth = 2.4
  ctx.lineCap = 'round'
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4
    ctx.moveTo(SKY_X + Math.cos(angle) * 28, SKY_Y + Math.sin(angle) * 28)
    ctx.lineTo(SKY_X + Math.cos(angle) * 36, SKY_Y + Math.sin(angle) * 36)
  }
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(SKY_X, SKY_Y, 22, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawMoon(ctx: Ctx, scale: number) {
  // Trăng lưỡi liềm: hình tròn bán kính R bị khoét bởi hình tròn bán kính r lệch tâm (dx, dy).
  const R = 20
  const r = 17
  const dx = 10
  const dy = -6
  const d = Math.hypot(dx, dy)
  const phi = Math.atan2(dy, dx)
  const outer = Math.acos((d * d + R * R - r * r) / (2 * d * R))
  const inner = Math.acos((d * d + r * r - R * R) / (2 * d * r))

  ctx.save()
  ctx.shadowColor = 'rgba(221, 235, 225, 0.35)'
  ctx.shadowBlur = 20 * scale
  ctx.fillStyle = '#e4e7d8'
  ctx.beginPath()
  ctx.arc(SKY_X, SKY_Y, R, phi + outer, phi - outer + Math.PI * 2)
  ctx.arc(SKY_X + dx, SKY_Y + dy, r, phi + Math.PI + inner, phi + Math.PI - inner, true)
  ctx.fill()
  ctx.restore()
}

function drawStars(ctx: Ctx, ticks: number) {
  ctx.save()
  ctx.fillStyle = '#dce6df'
  for (const s of STARS) {
    ctx.globalAlpha = s.alpha * (0.7 + Math.sin(ticks * 0.05 + s.x) * 0.3)
    ctx.beginPath()
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function drawClouds(ctx: Ctx, distance: number, isNight: boolean) {
  ctx.save()
  ctx.fillStyle = isNight ? '#79908a' : '#fff8df'
  ctx.globalAlpha = isNight ? 0.65 : 0.85
  for (const { x: startX, y, w, h, factor } of CLOUDS) {
    const x = WORLD_W - ((distance * factor + WORLD_W - startX) % CLOUD_PERIOD)
    ctx.beginPath()
    ctx.roundRect(x, y + h * 0.4, w * 0.6, h * 0.6, 20)
    ctx.roundRect(x + w * 0.22, y, w * 0.45, h * 0.9, 22)
    ctx.roundRect(x + w * 0.45, y + h * 0.35, w * 0.55, h * 0.65, 20)
    ctx.fill()
  }
  ctx.restore()
}

type HillShape = [x1: number, h1: number, x2: number, h2: number, x3: number, h3: number]

/** Mỗi dãy đồi lặp lại sau đúng WORLD_W, nên hai bản nối nhau luôn phủ kín màn hình. */
function drawHill(ctx: Ctx, color: string, scrolled: number, shape: HillShape) {
  const [x1, h1, x2, h2, x3, h3] = shape
  const shift = -(scrolled % WORLD_W)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(shift, GROUND_Y)
  for (const x of [shift, shift + WORLD_W]) {
    ctx.quadraticCurveTo(x + WORLD_W * x1, GROUND_Y - h1, x + WORLD_W * x2, GROUND_Y - h2)
    ctx.quadraticCurveTo(x + WORLD_W * x3, GROUND_Y - h3, x + WORLD_W, GROUND_Y)
  }
  ctx.closePath()
  ctx.fill()
}

function drawGround(ctx: Ctx, distance: number, isNight: boolean) {
  ctx.fillStyle = isNight ? '#705744' : '#c4955c'
  ctx.fillRect(0, GROUND_Y, WORLD_W, WORLD_H - GROUND_Y)
  ctx.fillStyle = isNight ? '#789064' : '#8f9e55'
  ctx.fillRect(0, GROUND_Y, WORLD_W, 18)

  ctx.strokeStyle = isNight ? '#637951' : '#7b8a47'
  ctx.lineWidth = 2
  ctx.beginPath()
  for (let x = -(distance % GRASS_STEP); x < WORLD_W + GRASS_STEP; x += GRASS_STEP) {
    ctx.moveTo(x, GROUND_Y + 18)
    ctx.lineTo(x + 4, GROUND_Y + 12)
  }
  ctx.stroke()
}
