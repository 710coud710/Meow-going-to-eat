import { CAT_REST_Y } from '../CatPlayer'
import { CONTACT_X, WORLD_H, WORLD_W } from '../constants'
import { TEXT_LIFE, type GameEngine } from '../GameEngine'
import type { GameItem, Skin } from '../types'
import { drawBackground } from './background'
import { drawCat } from './cat'
import { drawItem } from './items'

/** Canvas lớn nhất là 2000×1120, đủ nét mà không quá nặng cho máy không có GPU. */
const MAX_SCALE = 2
const PARTICLE_LIFE = 40
/** Trên màn hình hẹp, chữ được phóng to để không nhỏ hơn cỡ này, nhưng tối đa gấp đôi. */
const FONT_PX = 15
const MIN_FONT_CSS_PX = 11

/** Vẽ trạng thái của engine lên canvas. Không bao giờ thay đổi trạng thái đó. */
export class Renderer {
  private readonly canvas: HTMLCanvasElement
  private readonly ctx: CanvasRenderingContext2D
  private scale = 1
  private textZoom = 1

  constructor(canvas: HTMLCanvasElement) {
    // Nền luôn phủ kín canvas. Tắt kênh trong suốt giảm CPU đồ họa từ 42% xuống 25% khi không có GPU.
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) throw new Error('Trình duyệt không hỗ trợ canvas 2D')
    this.canvas = canvas
    this.ctx = ctx
  }

  resize(cssWidth: number, dpr: number) {
    if (cssWidth <= 0) return
    this.scale = Math.min((cssWidth * dpr) / WORLD_W, MAX_SCALE)
    const fontCssPx = (FONT_PX * cssWidth) / WORLD_W
    this.textZoom = Math.min(Math.max(MIN_FONT_CSS_PX / fontCssPx, 1), 2)
    this.canvas.width = Math.round(WORLD_W * this.scale)
    this.canvas.height = Math.round(WORLD_H * this.scale)
  }

  /** `alpha` (0–1) là phần bước còn dư, dùng để hình mượt trên màn hình trên 60 Hz. */
  draw(engine: GameEngine, alpha: number, isNight: boolean, skin: Skin) {
    const { ctx, scale } = this
    const { cat, target } = engine
    const ahead = engine.speed * alpha

    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    drawBackground(ctx, engine.distance + ahead, cat.ticks, isNight, scale)
    for (const item of engine.items) {
      drawItem(ctx, item, itemX(item, ahead), item === target, isNight, scale, this.textZoom)
    }
    this.drawParticles(engine)
    const catY = cat.grounded ? cat.y : Math.min(cat.y + cat.vy * alpha, CAT_REST_Y)
    drawCat(ctx, cat, catY, skin)
    this.drawTexts(engine)
  }

  private drawParticles({ particles }: GameEngine) {
    const { ctx } = this
    ctx.save()
    for (const p of particles) {
      ctx.fillStyle = p.color
      ctx.globalAlpha = Math.min(1, p.life / PARTICLE_LIFE)
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  private drawTexts({ texts }: GameEngine) {
    const { ctx } = this
    ctx.save()
    ctx.font = `bold ${FONT_PX * this.textZoom}px "Be Vietnam Pro", sans-serif`
    ctx.textAlign = 'center'
    for (const t of texts) {
      ctx.fillStyle = t.color
      ctx.globalAlpha = t.life / TEXT_LIFE
      ctx.fillText(t.text, t.x, t.y)
    }
    ctx.restore()
  }
}

function itemX(item: GameItem, ahead: number) {
  const x = item.x - ahead
  // Đồ ăn đã gõ xong đứng đợi ở điểm chạm.
  return item.state === 'ready' && item.type === 'food' ? Math.max(x, CONTACT_X) : x
}
