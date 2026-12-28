// Zero-download Web Audio API sound effects for the interactive WhatsApp chat.
// Runs 100% locally with zero network requests (instant even on slow Wi-Fi).

let sharedCtx: AudioContext | null = null
let lastKeyAt = 0

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  if (!sharedCtx) {
    try {
      sharedCtx = new Ctor()
    } catch {
      return null
    }
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume().catch(() => {})
  }
  return sharedCtx
}

/** Subtle tactile key-tap click when typing inside the WhatsApp composer */
export function playKeyTick(enabled: boolean) {
  if (!enabled) return
  const nowMs = performance.now()
  if (nowMs - lastKeyAt < 38) return
  lastKeyAt = nowMs

  const ctx = getAudioContext()
  if (!ctx) return

  const t = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  // Slight pitch variance makes rapid typing feel natural rather than robotic
  const jitter = 0.94 + Math.random() * 0.12
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(1150 * jitter, t)
  osc.frequency.exponentialRampToValueAtTime(340 * jitter, t + 0.022)

  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.linearRampToValueAtTime(0.032, t + 0.003)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.024)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(t)
  osc.stop(t + 0.026)
}

/** Crisp WhatsApp-style outgoing message "pop" */
export function playSendPop(enabled: boolean) {
  if (!enabled) return
  const ctx = getAudioContext()
  if (!ctx) return

  const t = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = 'sine'
  osc.frequency.setValueAtTime(410, t)
  osc.frequency.exponentialRampToValueAtTime(720, t + 0.055)

  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.linearRampToValueAtTime(0.055, t + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.075)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(t)
  osc.stop(t + 0.08)
}

/** Warm two-tone incoming reply chime when William responds */
export function playReceiveChime(enabled: boolean) {
  if (!enabled) return
  const ctx = getAudioContext()
  if (!ctx) return

  const t = ctx.currentTime
  const notes = [
    { freq: 587.33, start: 0, dur: 0.085 }, // D5
    { freq: 880.0, start: 0.065, dur: 0.12 }, // A5
  ]

  notes.forEach(({ freq, start, dur }) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, t + start)

    gain.gain.setValueAtTime(0.0001, t + start)
    gain.gain.linearRampToValueAtTime(0.048, t + start + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + start + dur)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(t + start)
    osc.stop(t + start + dur + 0.01)
  })
}
