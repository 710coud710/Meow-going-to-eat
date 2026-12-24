import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GameLoop } from '../GameLoop'

describe('GameLoop', () => {
  let now = 0
  let queue = new Map<number, FrameRequestCallback>()
  let nextId = 1

  beforeEach(() => {
    now = 0
    queue = new Map()
    nextId = 1
    vi.spyOn(performance, 'now').mockImplementation(() => now)
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      queue.set(nextId, cb)
      return nextId++
    })
    vi.stubGlobal('cancelAnimationFrame', (id: number) => queue.delete(id))
  })
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  /** Giả lập màn hình có tần số quét `hz` trong `ms` mili giây. */
  function run(hz: number, ms: number) {
    for (const end = now + ms; now < end - 1e-6;) {
      now += 1000 / hz
      const frame = [...queue.values()]
      queue.clear()
      for (const cb of frame) cb(now)
    }
  }

  it.each([30, 60, 75, 120, 144, 240])('chạy 60 bước mỗi giây ở %i Hz', (hz) => {
    const step = vi.fn<() => void>()
    new GameLoop(step, () => {}).start()
    run(hz, 2000)
    expect(step.mock.calls.length).toBeGreaterThanOrEqual(119)
    expect(step.mock.calls.length).toBeLessThanOrEqual(121)
  })

  it('không nhanh lên sau nhiều lần tạm dừng và gọi start() thừa', () => {
    const step = vi.fn<() => void>()
    const loop = new GameLoop(step, () => {})
    for (let i = 0; i < 10; i++) {
      loop.start()
      loop.start()
      loop.stop()
    }
    loop.start()
    run(60, 1000)
    expect(queue.size).toBe(1)
    expect(step.mock.calls.length).toBeGreaterThanOrEqual(59)
    expect(step.mock.calls.length).toBeLessThanOrEqual(61)
  })

  it('dừng ngay khi stop() được gọi bên trong step()', () => {
    const step = vi.fn<() => void>(() => loop.stop())
    const loop = new GameLoop(step, () => {})
    loop.start()
    run(20, 1000)
    expect(step).toHaveBeenCalledTimes(1)
    expect(queue.size).toBe(0)
  })

  it('chỉ bù tối đa 6 bước sau khi máy bị treo', () => {
    const step = vi.fn<() => void>()
    new GameLoop(step, () => {}).start()
    run(0.2, 5000)
    expect(step.mock.calls.length).toBeLessThanOrEqual(6)
  })
})
