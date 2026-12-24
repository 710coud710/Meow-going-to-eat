import type { GameItem } from '../types'

type Ctx = CanvasRenderingContext2D

const LABEL_FONT = 'bold 15px "Be Vietnam Pro", -apple-system, sans-serif'
const DONE = '#10b981'
const ACTIVE = '#d47a52'

export function drawItem(
  ctx: Ctx,
  item: GameItem,
  x: number,
  isTarget: boolean,
  isNight: boolean,
  scale: number,
  textZoom: number,
) {
  ctx.save()
  // Đồ ăn đã lỡ mờ đi để người chơi biết không cần gõ nữa.
  if (item.state === 'passing' && item.type === 'food') ctx.globalAlpha = 0.45
  ctx.save()
  ctx.translate(x + 24, item.y + 18)
  if (item.icon === 'fish') drawFish(ctx, isNight)
  else if (item.icon === 'drumstick') drawDrumstick(ctx, isNight)
  else if (item.icon === 'cactus') drawCactus(ctx)
  else drawWood(ctx)
  ctx.restore()
  if (item.state !== 'passing') drawLabel(ctx, item, x, isTarget, isNight, scale, textZoom)
  ctx.restore()
}

function drawLabel(
  ctx: Ctx,
  item: GameItem,
  x: number,
  isTarget: boolean,
  isNight: boolean,
  scale: number,
  textZoom: number,
) {
  const label = item.label.toUpperCase()
  ctx.font = LABEL_FONT
  const width = Math.max(ctx.measureText(label).width + 18, 36)

  // Gốc tọa độ ở giữa cạnh dưới của nhãn, nên nhãn chỉ phóng to lên trên.
  ctx.save()
  ctx.translate(x + 24, item.y + 8)
  ctx.scale(textZoom, textZoom)

  ctx.fillStyle = isNight ? 'rgba(24, 37, 33, 0.94)' : 'rgba(245, 238, 220, 0.94)'
  ctx.beginPath()
  ctx.roundRect(-width / 2, -26, width, 26, 13)
  ctx.fill()

  ctx.save()
  if (item.state === 'ready' || isTarget) {
    ctx.strokeStyle = ctx.shadowColor = item.state === 'ready' ? DONE : ACTIVE
    ctx.shadowBlur = 8 * scale * textZoom
    ctx.lineWidth = 2.5
  } else {
    ctx.strokeStyle = isNight ? '#49615a' : '#d7c99e'
    ctx.lineWidth = 1.5
  }
  ctx.stroke()
  ctx.restore()

  let charX = -ctx.measureText(label).width / 2
  for (let i = 0; i < label.length; i++) {
    const char = label[i]!
    if (i < item.typed) ctx.fillStyle = DONE
    else if (i === item.typed && isTarget) ctx.fillStyle = ACTIVE
    else ctx.fillStyle = isNight ? '#cbd5e1' : '#29352f'
    ctx.fillText(char, charX, -8)
    charX += ctx.measureText(char).width
  }
  ctx.restore()
}

function drawFish(ctx: Ctx, isNight: boolean) {
  ctx.scale(0.8, 0.8)
  ctx.translate(-26, -20)
  ctx.lineWidth = 2.5
  ctx.strokeStyle = '#263732'

  ctx.fillStyle = isNight ? '#80b6c4' : '#82c5d3'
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

  ctx.fillStyle = isNight ? '#e09d66' : '#f3a86d'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(40, 20)
  ctx.lineTo(53, 9)
  ctx.quadraticCurveTo(55, 14, 53, 31)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = '#263732'
  ctx.beginPath()
  ctx.arc(14, 16, 2.2, 0, Math.PI * 2)
  ctx.fill()
}

function drawDrumstick(ctx: Ctx, isNight: boolean) {
  ctx.scale(0.75, 0.75)
  ctx.translate(-26, -22)

  ctx.strokeStyle = '#f8ecd8'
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

  ctx.fillStyle = isNight ? '#ca704d' : '#e77e55'
  ctx.strokeStyle = '#382d29'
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

  ctx.strokeStyle = 'rgba(255, 210, 170, 0.55)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(22, 13)
  ctx.quadraticCurveTo(28, 10, 36, 13)
  ctx.stroke()
}

function drawCactus(ctx: Ctx) {
  ctx.scale(0.75, 0.75)
  ctx.translate(-20, -20)
  ctx.fillStyle = '#6b8c42'
  ctx.strokeStyle = '#29352f'
  ctx.lineWidth = 2.5

  ctx.beginPath()
  ctx.roundRect(14, 4, 12, 34, 6)
  ctx.fill()
  ctx.stroke()

  const arms = [
    [14, 24, 6, 24, 6, 14, 10, 14, 10, 20, 14, 20],
    [26, 20, 34, 20, 34, 10, 30, 10, 30, 16, 26, 16],
  ]
  for (const arm of arms) {
    ctx.beginPath()
    for (let i = 0; i < arm.length; i += 2) ctx.lineTo(arm[i]!, arm[i + 1]!)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
}

function drawWood(ctx: Ctx) {
  ctx.scale(0.8, 0.8)
  ctx.translate(-24, -18)
  ctx.fillStyle = '#80654b'
  ctx.strokeStyle = '#382d29'
  ctx.lineWidth = 2.5

  ctx.beginPath()
  ctx.roundRect(4, 8, 40, 22, 8)
  ctx.fill()
  ctx.stroke()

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
