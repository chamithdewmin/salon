// Sound Service - Provides sound effects for user actions
// Uses Web Audio API to generate sounds programmatically

let audioContext = null

// Initialize audio context (lazy initialization)
const getAudioContext = () => {
  if (!audioContext) {
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)()
    } catch (error) {
      console.warn('Web Audio API not supported:', error)
      return null
    }
  }
  return audioContext
}

// Play a tone
const playTone = (frequency, duration, type = 'sine', volume = 0.3) => {
  const ctx = getAudioContext()
  if (!ctx) return

  const oscillator = ctx.createOscillator()
  const gainNode = ctx.createGain()

  oscillator.connect(gainNode)
  gainNode.connect(ctx.destination)

  oscillator.frequency.value = frequency
  oscillator.type = type

  gainNode.gain.setValueAtTime(0, ctx.currentTime)
  gainNode.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.01)
  gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration)

  oscillator.start(ctx.currentTime)
  oscillator.stop(ctx.currentTime + duration)
}

// Play a chord (multiple frequencies)
const playChord = (frequencies, duration, type = 'sine', volume = 0.2) => {
  const ctx = getAudioContext()
  if (!ctx) return

  frequencies.forEach((freq, index) => {
    setTimeout(() => {
      playTone(freq, duration, type, volume / frequencies.length)
    }, index * 20)
  })
}

/**
 * Play sound effect based on action type
 * @param {string} soundType - Type of sound: 'toggle', 'success', 'error', 'click'
 * @param {boolean} enabled - Whether sounds are enabled (from settings)
 */
export const playSound = (soundType, enabled = true) => {
  if (!enabled) return

  try {
    switch (soundType) {
      case 'toggle':
        // Short click sound for toggle on/off
        playTone(800, 0.1, 'sine', 0.2)
        break

      case 'success':
        // Pleasant success sound - ascending chord
        playChord([523.25, 659.25, 783.99], 0.3, 'sine', 0.25)
        break

      case 'error':
        // Error sound - descending tone
        playTone(400, 0.2, 'sawtooth', 0.3)
        setTimeout(() => {
          playTone(300, 0.2, 'sawtooth', 0.3)
        }, 100)
        break

      case 'click':
        // Simple click sound
        playTone(1000, 0.05, 'sine', 0.15)
        break

      case 'create':
        // Sound for creating something (appointment, customer, transaction)
        playChord([440, 554.37, 659.25], 0.25, 'sine', 0.2)
        break

      case 'delete':
        // Sound for deletion
        playTone(200, 0.15, 'sawtooth', 0.25)
        break

      default:
        // Default click sound
        playTone(800, 0.1, 'sine', 0.2)
    }
  } catch (error) {
    console.warn('Error playing sound:', error)
  }
}

/**
 * Check if sound is enabled from settings
 * @returns {boolean}
 */
export const isSoundEnabled = () => {
  try {
    const settings = localStorage.getItem('appSettings')
    if (settings) {
      const parsed = JSON.parse(settings)
      return parsed.soundEnabled !== false // Default to true if not set
    }
    return true // Default to enabled
  } catch (error) {
    return true
  }
}

/**
 * Play sound if enabled
 * @param {string} soundType - Type of sound to play
 */
export const playSoundIfEnabled = (soundType) => {
  if (isSoundEnabled()) {
    playSound(soundType, true)
  }
}
