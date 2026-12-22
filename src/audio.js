const melody = [
  659.25, null, 783.99, 880, null, 783.99, 659.25, null,
  587.33, null, 659.25, 783.99, null, 659.25, 587.33, null,
  523.25, null, 587.33, 659.25, null, 783.99, 880, null,
  783.99, 659.25, null, 587.33, 523.25, null, 523.25, null,
]

const bassline = [130.81, 196, 220, 174.61]
const harmony = [523.25, 587.33, 523.25, 440]

const soundEffects = {
  click: [[880, 0, 0.1, 0.11], [1174.66, 0.045, 0.12, 0.07]],
  hover: [[1046.5, 0, 0.09, 0.045], [1318.51, 0.045, 0.12, 0.035]],
  flip: [[659.25, 0, 0.16, 0.14], [987.77, 0.055, 0.19, 0.08]],
  match: [[783.99, 0, 0.18, 0.17], [987.77, 0.09, 0.2, 0.15], [1174.66, 0.19, 0.28, 0.13]],
  miss: [[392, 0, 0.18, 0.1], [329.63, 0.07, 0.23, 0.08]],
  level: [[523.25, 0, 0.19, 0.15], [659.25, 0.11, 0.2, 0.15], [783.99, 0.22, 0.2, 0.17], [1046.5, 0.35, 0.42, 0.16]],
  start: [[523.25, 0, 0.18, 0.12], [659.25, 0.11, 0.18, 0.13], [783.99, 0.22, 0.32, 0.14]],
}

function clampVolume(volume) {
  return Math.max(0, Math.min(1, volume))
}

export function createAudioEngine() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext
  if (!AudioContextConstructor) {
    throw new Error('Este navegador não oferece suporte à reprodução de áudio.')
  }

  const context = new AudioContextConstructor()
  const musicGain = context.createGain()
  const effectsGain = context.createGain()
  let musicEnabled = true
  let effectsEnabled = true
  let musicVolume = 0.3
  let effectsVolume = 0.65
  let musicLoopStarted = false
  let musicTimeout = null
  let musicIntensity = 0
  let step = 0

  musicGain.gain.value = musicVolume
  effectsGain.gain.value = effectsVolume
  musicGain.connect(context.destination)
  effectsGain.connect(context.destination)

  function playNote(frequency, startAt, duration, amplitude, destination, waveform = 'sine') {
    const oscillator = context.createOscillator()
    const envelope = context.createGain()

    oscillator.type = waveform
    oscillator.frequency.setValueAtTime(frequency, startAt)
    envelope.gain.setValueAtTime(0.0001, startAt)
    envelope.gain.linearRampToValueAtTime(amplitude, startAt + 0.025)
    envelope.gain.exponentialRampToValueAtTime(0.0001, startAt + duration)
    oscillator.connect(envelope)
    envelope.connect(destination)
    oscillator.start(startAt)
    oscillator.stop(startAt + duration + 0.03)
  }

  function playMusicStep() {
    if (musicEnabled) {
      const startAt = context.currentTime + 0.02
      const note = melody[step]
      // Keep raising the pitch after the tempo reaches its fastest point.
      const pitch = 2 ** (musicIntensity * 0.1)
      const audibleNote = note ?? (musicIntensity >= 1 ? melody[(step + melody.length - 1) % melody.length] : null)

      if (audibleNote) {
        const isPickup = !note
        playNote(audibleNote * pitch * (isPickup ? 1.25 : 1), startAt, isPickup ? 0.16 : 0.36, isPickup ? 0.065 : 0.095, musicGain)
        if (!isPickup) playNote(audibleNote * 2 * pitch, startAt + 0.01, 0.22, 0.012, musicGain, 'triangle')
      }
      if (step % 8 === 0) {
        const chordIndex = Math.floor(step / 8) % bassline.length
        const bass = bassline[chordIndex]
        playNote(bass * pitch, startAt, 1.8, 0.035, musicGain, 'triangle')
        playNote(harmony[chordIndex] * pitch, startAt + 0.03, 0.72, 0.018, musicGain)
      } else if (step % 4 === 2) {
        const chordIndex = Math.floor(step / 8) % harmony.length
        playNote(harmony[chordIndex] * 1.5 * pitch, startAt, 0.48, 0.012, musicGain, 'sine')
      }
    }

    step = (step + 1) % melody.length
    const interval = Math.max(85, 375 - Math.min(musicIntensity, 4) * 72)
    musicTimeout = window.setTimeout(playMusicStep, interval)
  }

  function setGain(gain, enabled, volume) {
    gain.gain.setTargetAtTime(enabled ? volume : 0, context.currentTime, 0.08)
  }

  function currentMusicVolume() {
    return Math.min(1, musicVolume * (1 + Math.min(musicIntensity, 5) * 0.65))
  }

  return {
    async start() {
      await context.resume()
      if (!musicLoopStarted) {
        musicLoopStarted = true
        playMusicStep()
      }
    },
    playSfx(name) {
      if (!effectsEnabled || context.state !== 'running') return
      const startAt = context.currentTime + 0.01
      for (const [frequency, delay, duration, amplitude] of soundEffects[name] ?? []) {
        playNote(frequency, startAt + delay, duration, amplitude, effectsGain)
      }
    },
    setMusicEnabled(enabled) {
      musicEnabled = enabled
      setGain(musicGain, musicEnabled, currentMusicVolume())
    },
    setEffectsEnabled(enabled) {
      effectsEnabled = enabled
      setGain(effectsGain, effectsEnabled, effectsVolume)
    },
    setMusicVolume(volume) {
      musicVolume = clampVolume(volume)
      setGain(musicGain, musicEnabled, currentMusicVolume())
    },
    setMusicIntensity(intensity) {
      musicIntensity = Math.max(0, Math.min(12, intensity))
      setGain(musicGain, musicEnabled, currentMusicVolume())
    },
    setEffectsVolume(volume) {
      effectsVolume = clampVolume(volume)
      setGain(effectsGain, effectsEnabled, effectsVolume)
    },
    dispose() {
      window.clearTimeout(musicTimeout)
      void context.close()
    },
  }
}
