import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CAT_REST_Y } from '../CatPlayer'
import { CONTACT_X } from '../constants'
import { GameEngine } from '../GameEngine'
import { EMPTY_LEVEL, FakeSession, place, type } from './helpers'

const HIGH_Y = 327

describe('GameEngine', () => {
  let session: FakeSession
  let engine: GameEngine

  beforeEach(() => {
    session = new FakeSession()
    engine = new GameEngine(session, EMPTY_LEVEL)
    engine.start()
    engine['stepsSinceSpawn'] = 0 // để test tự đặt vật thể, engine không tự sinh
  })

  const steps = (n: number) => {
    for (let i = 0; i < n; i++) engine.step()
  }

  describe('trừ tim', () => {
    it('gõ sai liên tiếp ở chướng ngại vật chỉ mất một tim khi đang bất tử', () => {
      place(engine, { type: 'obstacle', label: 'a' })
      type(engine, 'sss')
      expect(session.lives).toBe(2)
    })

    it('lại mất tim khi hết 60 bước bất tử', () => {
      place(engine, { type: 'obstacle', label: 'a', x: 990 })
      type(engine, 's')
      steps(59)
      type(engine, 's')
      expect(session.lives).toBe(2)
      steps(1)
      type(engine, 's')
      expect(session.lives).toBe(1)
    })

    it('gõ sai ở đồ ăn chỉ mất combo', () => {
      session.combo = 4
      place(engine, { label: 'a' })
      type(engine, 's')
      expect(session.lives).toBe(3)
      expect(session.combo).toBe(0)
    })

    it('chướng ngại vật chưa gõ xong chạm mèo thì mất một tim, không tính là gõ sai', () => {
      place(engine, { type: 'obstacle', label: 'ab', x: CONTACT_X + 1 })
      steps(1)
      expect(session.lives).toBe(2)
      expect(session.wrong).toBe(0)
      expect(engine.items).toHaveLength(0)
    })

    it('hết tim thì kết thúc đúng một lần và không nhận thêm phím', () => {
      const onGameOver = vi.fn<() => void>()
      engine.onGameOver = onGameOver
      session.lives = 1
      place(engine, { type: 'obstacle', label: 'a' })
      type(engine, 'ssa')
      steps(10)
      expect(engine.over).toBe(true)
      expect(onGameOver).toHaveBeenCalledTimes(1)
      expect(session.correct).toBe(0)
    })
  })

  describe('nhập phím', () => {
    it('một phím sai tính đúng một lỗi', () => {
      place(engine, { type: 'obstacle', label: 'aaaaa' })
      type(engine, 'aaaas')
      expect([session.correct, session.wrong]).toEqual([4, 1])
    })

    it('chấp nhận chữ hoa', () => {
      place(engine, { label: 'a' })
      type(engine, 'A')
      expect(session.correct).toBe(1)
    })

    it.each([' ', '1', '.', 'ơ', 'â', 'đ'])('bỏ qua phím không phải chữ cái: "%s"', (key) => {
      place(engine, { type: 'obstacle', label: 'a' })
      engine.handleKey(key)
      expect([session.wrong, session.lives]).toEqual([0, 3])
    })

    it('bỏ qua phím khi vật thể chưa hiện ra', () => {
      place(engine, { type: 'obstacle', label: 'a', x: 1001 })
      type(engine, 's')
      expect([session.wrong, session.lives]).toEqual([0, 3])
    })
  })

  describe('mục tiêu', () => {
    it('chuyển sang vật kế tiếp ngay khi đồ ăn trôi qua mèo', () => {
      session.combo = 3
      place(engine, { label: 'a', x: CONTACT_X + 1 })
      const next = place(engine, { label: 'b' })
      steps(1)
      expect(engine.target).toBe(next)
      expect(session.combo).toBe(0)
      expect(session.lives).toBe(3)
    })

    it('báo ký tự cần gõ mỗi khi thay đổi', () => {
      const chars: string[] = []
      engine.onTargetChange = (c) => chars.push(c)
      place(engine, { label: 'ab', x: 990 })
      steps(2)
      type(engine, 'ab')
      expect(chars).toEqual(['a', 'b', ''])
    })

    it('chỉ tính giờ gõ khi có mục tiêu trên màn hình', () => {
      steps(60)
      expect(session.typingMs).toBe(0)
      place(engine, { label: 'a', x: 900 })
      steps(30)
      expect(session.typingMs).toBeCloseTo(500)
    })
  })

  describe('mèo và vật thể', () => {
    it.each([
      ['gõ sớm', 700],
      ['gõ sát giờ', CONTACT_X + 5],
    ])('nhảy tới và chạm đồ ăn trên cao khi %s', (_name, x) => {
      const food = place(engine, { label: 'a', x, y: HIGH_Y })
      type(engine, 'a')
      let guard = 0
      while (engine.items.includes(food) && guard++ < 500) engine.step()
      expect(food.x).toBe(CONTACT_X)
      expect(Math.abs(engine.cat.y - food.y)).toBeLessThan(12)
      expect(session.score).toBe(5)
    })

    it('ăn đồ ăn dưới đất mà không nhảy', () => {
      place(engine, { label: 'a', x: 300 })
      type(engine, 'a')
      steps(40)
      expect(session.score).toBe(5)
      expect(engine.cat.y).toBe(CAT_REST_Y)
    })

    it('ở trên cao khi chướng ngại vật trôi qua dưới chân', () => {
      const wood = place(engine, { type: 'obstacle', label: 'a', x: 500 })
      type(engine, 'a')
      let lowest = 0
      while (wood.x > 60) {
        engine.step()
        // Mèo rộng khoảng x 148–194, khúc gỗ khoảng x+8 đến x+40.
        if (wood.x + 8 < 194 && wood.x + 40 > 148) lowest = Math.max(lowest, engine.cat.y + 46)
      }
      expect(session.lives).toBe(3)
      expect(lowest).toBeLessThan(wood.y + 6)
    })
  })

  describe('điểm', () => {
    it('báo mốc 100 điểm đúng một lần, kể cả khi vượt nhờ điểm thưởng combo', () => {
      session.score = 95
      session.combo = 4
      place(engine, { label: 'a', x: CONTACT_X + 1 })
      type(engine, 'a')
      steps(1)
      expect(session.score).toBe(105)
      expect(engine.texts.filter((t) => t.text.includes('MỐC 100'))).toHaveLength(1)
    })
  })

  it('bắt đầu lại thì xóa sạch trạng thái cũ', () => {
    place(engine, { type: 'obstacle', label: 'a' })
    type(engine, 's')
    steps(5)
    engine.start()
    expect(engine.items).toHaveLength(0)
    expect(engine.cat.isInvincible).toBe(false)
    expect([engine.distance, session.lives]).toEqual([0, 3])
  })
})
