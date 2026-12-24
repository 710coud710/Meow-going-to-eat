interface Tone {
  type: OscillatorType
  from: number
  to?: number
  volume: number
  /** Giây, tính từ lúc phát. */
  at?: number
  duration: number
}

/** Âm thanh 8-bit tổng hợp bằng Web Audio, không cần tải file. */
class SoundManager {
  enabled = true
  private ctx: AudioContext | null = null

  keyClick() {
    this.play({ type: 'triangle', from: 440, to: 880, volume: 0.08, duration: 0.05 })
  }

  jump() {
    this.play({ type: 'square', from: 150, to: 600, volume: 0.12, duration: 0.18 })
  }

  eat() {
    this.play(
      { type: 'sine', from: 988, volume: 0.15, duration: 0.08 },
      { type: 'sine', from: 1319, volume: 0.12, at: 0.08, duration: 0.22 },
    )
  }

  hit() {
    this.play({ type: 'sawtooth', from: 220, to: 70, volume: 0.2, duration: 0.25 })
  }

  combo() {
    this.melody('triangle', [523, 659, 784, 1047], 0.06, 0.12)
  }

  milestone() {
    this.melody('square', [440, 554, 659, 880], 0.1, 0.15)
  }

  gameOver() {
    this.melody('sawtooth', [440, 415, 392, 349], 0.22, 0.25)
  }

  private melody(type: OscillatorType, notes: number[], gap: number, duration: number) {
    this.play(...notes.map((from, i) => ({ type, from, volume: 0.12, at: i * gap, duration })))
  }

  private play(...tones: Tone[]) {
    if (!this.enabled || typeof AudioContext === 'undefined') return
    // Trình duyệt chỉ cho phát âm thanh sau khi người dùng bấm phím hoặc chạm.
    this.ctx ??= new AudioContext()
    if (this.ctx.state === 'suspended') void this.ctx.resume()

    for (const { type, from, to = from, volume, at = 0, duration } of tones) {
      const start = this.ctx.currentTime + at
      const end = start + duration
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.type = type
      osc.frequency.setValueAtTime(from, start)
      osc.frequency.exponentialRampToValueAtTime(to, end)
      gain.gain.setValueAtTime(volume, start)
      gain.gain.exponentialRampToValueAtTime(0.001, end)
      osc.connect(gain).connect(this.ctx.destination)
      osc.start(start)
      osc.stop(end)
    }
  }
}

export const sound = new SoundManager()
