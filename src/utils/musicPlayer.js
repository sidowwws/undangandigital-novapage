import { BUILT_IN_MUSIC } from '../data/templates'

class InvitationMusicEngine {
  constructor() {
    this.audioEl = null
    this.audioCtx = null
    this.timerId = null
    this.stepIndex = 0
    this.isPlaying = false
    this.listeners = new Set()
    this.activeConfig = null
  }

  subscribe(listener) {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  notify() {
    this.listeners.forEach((fn) => fn(this.isPlaying))
  }

  start(musicConfig) {
    if (!musicConfig || !musicConfig.enabled) return
    this.stop(false)
    this.activeConfig = musicConfig

    if (musicConfig.mode === 'custom' && musicConfig.customUrl) {
      try {
        const audio = new Audio(musicConfig.customUrl)
        audio.loop = true
        audio.volume = 0.7
        this.audioEl = audio
        const playPromise = audio.play()
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => {
              this.isPlaying = true
              this.notify()
            })
            .catch(() => {
              this.startSynthPreset(musicConfig.presetId)
            })
        } else {
          this.isPlaying = true
          this.notify()
        }
        return
      } catch {
        this.startSynthPreset(musicConfig.presetId)
        return
      }
    }

    this.startSynthPreset(musicConfig.presetId)
  }

  startSynthPreset(presetId) {
    const preset = BUILT_IN_MUSIC.find((m) => m.id === presetId) || BUILT_IN_MUSIC[0]
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return

    try {
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtx()
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume()
      }
    } catch {
      return
    }

    this.isPlaying = true
    this.notify()

    const intervalMs = Math.round((60 / preset.tempoBpm) * 1000 * 0.75)

    const playStep = () => {
      if (!this.isPlaying || !this.audioCtx) return
      const now = this.audioCtx.currentTime
      const noteFreq = preset.notes[this.stepIndex % preset.notes.length]
      this.triggerBellNote(noteFreq, now, 1.35, 0.06)

      if (this.stepIndex % 3 === 0) {
        const bassIdx = Math.floor(this.stepIndex / 3) % preset.bass.length
        this.triggerPadNote(preset.bass[bassIdx], now, 2.6, 0.045)
      }

      this.stepIndex += 1
    }

    playStep()
    this.timerId = window.setInterval(playStep, intervalMs)
  }

  triggerBellNote(freq, startTime, duration, volume) {
    if (!this.audioCtx) return
    const osc = this.audioCtx.createOscillator()
    const gain = this.audioCtx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, startTime)

    gain.gain.setValueAtTime(0.0001, startTime)
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.04)
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

    osc.connect(gain)
    gain.connect(this.audioCtx.destination)
    osc.start(startTime)
    osc.stop(startTime + duration + 0.05)
  }

  triggerPadNote(freq, startTime, duration, volume) {
    if (!this.audioCtx) return
    const osc = this.audioCtx.createOscillator()
    const gain = this.audioCtx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(freq, startTime)

    gain.gain.setValueAtTime(0.0001, startTime)
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.35)
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

    osc.connect(gain)
    gain.connect(this.audioCtx.destination)
    osc.start(startTime)
    osc.stop(startTime + duration + 0.05)
  }

  pause() {
    if (this.audioEl) {
      this.audioEl.pause()
    }
    if (this.timerId) {
      window.clearInterval(this.timerId)
      this.timerId = null
    }
    this.isPlaying = false
    this.notify()
  }

  resume() {
    if (!this.activeConfig) return
    if (this.audioEl) {
      this.audioEl
        .play()
        .then(() => {
          this.isPlaying = true
          this.notify()
        })
        .catch(() => {})
      return
    }
    this.startSynthPreset(this.activeConfig.presetId)
  }

  stop(resetPosition = true) {
    if (this.audioEl) {
      this.audioEl.pause()
      if (resetPosition) {
        this.audioEl.currentTime = 0
      }
      this.audioEl = null
    }
    if (this.timerId) {
      window.clearInterval(this.timerId)
      this.timerId = null
    }
    if (resetPosition) {
      this.stepIndex = 0
    }
    this.isPlaying = false
    this.notify()
  }
}

export const musicEngine = new InvitationMusicEngine()
