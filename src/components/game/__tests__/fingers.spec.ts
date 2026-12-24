import { describe, expect, it } from 'vitest'
import { FINGERS, fingerIndex, reach } from '../fingers'

const LETTERS = [...'abcdefghijklmnopqrstuvwxyz']
const fingerOf = (key: string) => {
  const { name, hand } = FINGERS[fingerIndex(key)]!
  return `${name} ${hand}`
}

describe('Ngón tay', () => {
  it('mỗi chữ cái thuộc đúng một ngón', () => {
    const keys = FINGERS.map((f) => f.keys).join('')
    expect([...keys].sort()).toEqual(LETTERS)
  })

  it('đúng ngón theo cách gõ 10 ngón', () => {
    expect(fingerOf('a')).toBe('Ngón út tay trái')
    expect(fingerOf('b')).toBe('Ngón trỏ tay trái')
    expect(fingerOf('y')).toBe('Ngón trỏ tay phải')
    expect(fingerOf('o')).toBe('Ngón áp út tay phải')
    expect(fingerIndex('')).toBe(-1)
    expect(fingerIndex(';')).toBe(-1)
  })

  it('phím ở hàng giữa không phải di chuyển, trừ G và H', () => {
    for (const key of 'asdfjkl') expect(reach(key)).toEqual({ dx: 0, dy: 0 })
    expect(reach('g')).toEqual({ dx: 1, dy: 0 })
    expect(reach('h')).toEqual({ dx: -1, dy: 0 })
  })

  it('vươn lên hàng trên, thu về hàng dưới', () => {
    expect(reach('t')).toEqual({ dx: 0.75, dy: -1 })
    expect(reach('n')).toEqual({ dx: -0.5, dy: 1 })
  })
})
