import { STEP_MS } from './constants'

/** Sau khi máy bị treo, chỉ bù tối đa 6 bước để game không nhảy cóc. */
const MAX_FRAME_MS = 100

/** Nơi duy nhất đọc đồng hồ thật. Chạy đúng 60 bước/giây trên mọi tần số quét. */
export class GameLoop {
  private rafId = 0
  private last = 0
  private acc = 0
  private readonly step: () => void
  private readonly render: (alpha: number) => void

  constructor(step: () => void, render: (alpha: number) => void) {
    this.step = step
    this.render = render
  }

  start() {
    if (this.rafId) return // không bao giờ có hai vòng lặp
    this.last = performance.now()
    this.acc = 0
    this.rafId = requestAnimationFrame(this.tick)
  }

  stop() {
    cancelAnimationFrame(this.rafId)
    this.rafId = 0
  }

  private tick = (now: number) => {
    // Đặt lịch trước, để stop() gọi bên trong step() hủy được khung hình này.
    this.rafId = requestAnimationFrame(this.tick)
    this.acc += Math.min(Math.max(0, now - this.last), MAX_FRAME_MS)
    this.last = now
    while (this.acc >= STEP_MS && this.rafId) {
      this.step()
      this.acc -= STEP_MS
    }
    this.render(this.rafId ? this.acc / STEP_MS : 0)
  }
}
