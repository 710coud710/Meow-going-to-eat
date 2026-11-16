/**
 * Web Audio API based 8-bit sound synthesizer
 * Zero external audio files required, instant playback!
 */
export class SoundManager {
  private ctx: AudioContext | null = null
  private enabled: boolean = true

  constructor() {
    // AudioContext will be initialized on first user interaction
  }

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (AudioCtx) {
        this.ctx = new AudioCtx()
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume()
    }
  }

  public setEnabled(val: boolean) {
    this.enabled = val
  }

  public isEnabled(): boolean {
    return this.enabled
  }

  /**
   * Sound when user types a correct key
   */
  public playKeyClick() {
    if (!this.enabled) return
    this.initCtx()
    if (!this.ctx) return

    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(440, this.ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.05)

    gain.gain.setValueAtTime(0.08, this.ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05)

    osc.connect(gain)
    gain.connect(this.ctx.destination)

    osc.start()
    osc.stop(this.ctx.currentTime + 0.05)
  }

  /**
   * Mario-style Boing Jump sound
   */
  public playJump() {
    if (!this.enabled) return
    this.initCtx()
    if (!this.ctx) return

    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()

    osc.type = 'square'
    osc.frequency.setValueAtTime(150, this.ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(600, this.ctx.currentTime + 0.18)

    gain.gain.setValueAtTime(0.12, this.ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.18)

    osc.connect(gain)
    gain.connect(this.ctx.destination)

    osc.start()
    osc.stop(this.ctx.currentTime + 0.18)
  }

  /**
   * Coin / Eat food chime sound
   */
  public playEat() {
    if (!this.enabled) return
    this.initCtx()
    if (!this.ctx) return

    const now = this.ctx.currentTime
    const osc1 = this.ctx.createOscillator()
    const osc2 = this.ctx.createOscillator()
    const gain = this.ctx.createGain()

    osc1.type = 'sine'
    osc2.type = 'sine'

    // B5 to E6 chime (Mario coin sound frequency)
    osc1.frequency.setValueAtTime(987.77, now)
    osc2.frequency.setValueAtTime(1318.51, now + 0.08)

    gain.gain.setValueAtTime(0.15, now)
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3)

    osc1.connect(gain)
    osc2.connect(gain)
    gain.connect(this.ctx.destination)

    osc1.start(now)
    osc1.stop(now + 0.08)

    osc2.start(now + 0.08)
    osc2.stop(now + 0.3)
  }

  /**
   * Hit / Hurt thud sound
   */
  public playHit() {
    if (!this.enabled) return
    this.initCtx()
    if (!this.ctx) return

    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()

    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(220, now)
    osc.frequency.linearRampToValueAtTime(70, now + 0.25)

    gain.gain.setValueAtTime(0.2, now)
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25)

    osc.connect(gain)
    gain.connect(this.ctx.destination)

    osc.start(now)
    osc.stop(now + 0.25)
  }

  /**
   * Combo cheer sound (high pitch arpeggio)
   */
  public playCombo() {
    if (!this.enabled) return
    this.initCtx()
    if (!this.ctx) return

    const notes = [523.25, 659.25, 783.99, 1046.5] // C E G C
    const now = this.ctx.currentTime

    notes.forEach((freq, idx) => {
      if (!this.ctx) return
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()

      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, now + idx * 0.06)

      gain.gain.setValueAtTime(0.12, now + idx * 0.06)
      gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.06 + 0.12)

      osc.connect(gain)
      gain.connect(this.ctx.destination)

      osc.start(now + idx * 0.06)
      osc.stop(now + idx * 0.06 + 0.12)
    })
  }

  /**
   * Level Complete victory fanfare
   */
  public playLevelUp() {
    if (!this.enabled) return
    this.initCtx()
    if (!this.ctx) return

    const melody = [
      { f: 440, d: 0.1 },
      { f: 554, d: 0.1 },
      { f: 659, d: 0.1 },
      { f: 880, d: 0.3 },
    ]
    let curTime = this.ctx.currentTime

    melody.forEach((note) => {
      if (!this.ctx) return
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()

      osc.type = 'square'
      osc.frequency.setValueAtTime(note.f, curTime)

      gain.gain.setValueAtTime(0.12, curTime)
      gain.gain.exponentialRampToValueAtTime(0.01, curTime + note.d)

      osc.connect(gain)
      gain.connect(this.ctx.destination)

      osc.start(curTime)
      osc.stop(curTime + note.d)

      curTime += note.d
    })
  }

  /**
   * Game Over sad descending sound
   */
  public playGameOver() {
    if (!this.enabled) return
    this.initCtx()
    if (!this.ctx) return

    const notes = [440, 415, 392, 349]
    let curTime = this.ctx.currentTime

    notes.forEach((freq) => {
      if (!this.ctx) return
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()

      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(freq, curTime)

      gain.gain.setValueAtTime(0.15, curTime)
      gain.gain.exponentialRampToValueAtTime(0.01, curTime + 0.25)

      osc.connect(gain)
      gain.connect(this.ctx.destination)

      osc.start(curTime)
      osc.stop(curTime + 0.25)

      curTime += 0.22
    })
  }
}

export const soundManager = new SoundManager()
