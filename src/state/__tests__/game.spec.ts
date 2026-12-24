import { beforeEach, describe, expect, it } from 'vitest'
import { GameState } from '../game.svelte'

describe('GameState', () => {
  beforeEach(() => localStorage.clear())

  it('đọc được kỷ lục và cài đặt do bản Vue lưu', () => {
    localStorage.setItem('cat_game_globalHighScore', '1230')
    localStorage.setItem('cat_game_levelHighScores', '{"2":1230}')
    localStorage.setItem('cat_game_catSkin', '"black"')
    localStorage.setItem('cat_game_isNight', 'true')
    localStorage.setItem('cat_game_lastLevelId', '2')

    const game = new GameState()
    expect(game.highScore).toBe(1230)
    expect(game.levelHighScore).toBe(1230)
    expect([game.skin, game.isNight, game.levelId]).toEqual(['black', true, 2])
  })

  it('dùng giá trị mặc định khi dữ liệu lưu bị hỏng', () => {
    localStorage.setItem('cat_game_globalHighScore', '{hỏng')
    expect(new GameState().highScore).toBe(0)
  })

  it('cộng điểm thưởng theo combo và lưu kỷ lục từng màn', () => {
    const game = new GameState()
    game.startSession(2)
    for (let i = 0; i < 5; i++) game.addScore(10)
    expect([game.score, game.combo, game.maxCombo]).toEqual([55, 5, 5])

    game.loseLife()
    expect([game.lives, game.combo, game.maxCombo]).toEqual([2, 0, 5])

    const reloaded = new GameState()
    expect([reloaded.highScore, reloaded.levelHighScore]).toEqual([55, 55])
  })

  it('tính độ chính xác', () => {
    const game = new GameState()
    expect(game.accuracy).toBe(100)
    for (const ok of [true, true, true, true, false]) game.registerTypingKey(ok)
    expect(game.accuracy).toBe(80)
  })

  it('chỉ hiện WPM sau 3 giây gõ', () => {
    const game = new GameState()
    for (let i = 0; i < 10; i++) game.registerTypingKey(true)
    game.addTypingTime(2900)
    expect(game.wpm).toBeNull()
    game.addTypingTime(1100)
    expect(game.wpm).toBe(30) // 10 ký tự trong 4 giây
  })

  it('nhớ gợi ý đã chọn, và giữ lựa chọn tắt phím ảo của bản trước', () => {
    expect(new GameState().hint).toBe('keyboard')

    localStorage.setItem('cat_game_showVirtualKeyboard', 'false')
    expect(new GameState().hint).toBe('none')

    new GameState().setHint('hands')
    expect(new GameState().hint).toBe('hands')
  })
})
