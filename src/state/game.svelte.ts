import type { GameSession, Skin } from '../engine/types'

const PREFIX = 'cat_game_'
/** Dưới mức này thì chưa đủ dữ liệu để WPM có nghĩa. */
const MIN_WPM_MS = 3000
const WPM_REFRESH_MS = 500

/** Gợi ý cách gõ hiện dưới khung game. */
export type Hint = 'keyboard' | 'hands' | 'none'

function load<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(PREFIX + key)
    return saved === null ? fallback : (JSON.parse(saved) as T)
  } catch {
    return fallback
  }
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch (e) {
    console.warn('Không lưu được dữ liệu:', e)
  }
}

/** Điểm số, cài đặt và kỷ lục. Tên khóa lưu trữ giữ nguyên từ bản Vue. */
export class GameState implements GameSession {
  highScore = $state(load('globalHighScore', 0))
  levelHighScores = $state(load<Record<number, number>>('levelHighScores', {}))
  soundEnabled = $state(load('soundEnabled', true))
  // Bản trước chỉ lưu bật hoặc tắt phím ảo.
  hint = $state(load<Hint>('hint', load('showVirtualKeyboard', true) ? 'keyboard' : 'none'))
  skin = $state(load<Skin>('catSkin', 'white'))
  isNight = $state(load('isNight', false))
  levelId = $state(load('lastLevelId', 1))

  score = $state(0)
  lives = $state(3)
  combo = $state(0)
  maxCombo = $state(0)
  /** null khi chưa gõ đủ lâu để tính. */
  wpm = $state<number | null>(null)
  private correct = $state(0)
  private wrong = $state(0)
  private typingMs = 0

  accuracy = $derived.by(() => {
    const total = this.correct + this.wrong
    return total === 0 ? 100 : Math.round((this.correct / total) * 100)
  })
  levelHighScore = $derived(this.levelHighScores[this.levelId] ?? 0)

  startSession(levelId: number) {
    this.selectLevel(levelId)
    this.score = 0
    this.lives = 3
    this.combo = 0
    this.maxCombo = 0
    this.wpm = null
    this.correct = 0
    this.wrong = 0
    this.typingMs = 0
  }

  addScore(points: number) {
    this.combo++
    this.maxCombo = Math.max(this.maxCombo, this.combo)
    this.score += points + Math.floor(this.combo / 5) * 5

    if (this.score > this.highScore) {
      this.highScore = this.score
      save('globalHighScore', this.highScore)
    }
    if (this.score > this.levelHighScore) {
      this.levelHighScores[this.levelId] = this.score
      save('levelHighScores', this.levelHighScores)
    }
  }

  registerTypingKey(correct: boolean) {
    if (correct) {
      this.correct++
    } else {
      this.wrong++
      this.combo = 0
    }
  }

  loseLife() {
    this.combo = 0
    this.lives = Math.max(0, this.lives - 1)
  }

  breakCombo() {
    this.combo = 0
  }

  /** Chỉ được gọi khi có mục tiêu đang chờ gõ, nên lúc tạm dừng hay chờ đồ ăn không bị tính. */
  addTypingTime(ms: number) {
    const refreshed = Math.floor(this.typingMs / WPM_REFRESH_MS)
    this.typingMs += ms
    if (Math.floor(this.typingMs / WPM_REFRESH_MS) === refreshed) return
    if (this.typingMs < MIN_WPM_MS) return
    this.wpm = Math.round(this.correct / 5 / (this.typingMs / 60000))
  }

  selectLevel(levelId: number) {
    this.levelId = levelId
    save('lastLevelId', levelId)
  }

  setSkin(skin: Skin) {
    this.skin = skin
    save('catSkin', skin)
  }

  toggleSound() {
    this.soundEnabled = !this.soundEnabled
    save('soundEnabled', this.soundEnabled)
  }

  setHint(hint: Hint) {
    this.hint = hint
    save('hint', hint)
  }

  toggleNight() {
    this.isNight = !this.isNight
    save('isNight', this.isNight)
  }
}

export const game = new GameState()
