import { useCallback, useEffect, useState } from 'react'

const KEY = 'founding-intro-seen'

type NetworkInfo = {
  saveData?: boolean
  effectiveType?: string
}

function detectLiteEnvironment(): boolean {
  try {
    const nav = navigator as Navigator & {
      connection?: NetworkInfo
      deviceMemory?: number
    }
    const conn = nav.connection
    if (conn?.saveData) return true
    if (conn?.effectiveType && ['slow-2g', '2g', '3g'].includes(conn.effectiveType)) return true
    if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4) return true
    if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4) return true
  } catch { /* default to standard lightweight intro */ }
  return false
}

function shouldPlay() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    if (new URLSearchParams(window.location.search).get('intro') === 'off') return false
    if (sessionStorage.getItem(KEY)) return false
  } catch { /* storage unavailable, play once */ }
  return true
}

export function LogoIntro() {
  const [isLite] = useState<boolean>(() => detectLiteEnvironment())
  const [phase, setPhase] = useState<'off' | 'play' | 'leave'>(() => (shouldPlay() ? 'play' : 'off'))

  const leaveDurationMs = isLite ? 260 : 380
  const holdDurationMs = isLite ? 780 : 1150

  const beginLeave = useCallback(() => {
    setPhase((current) => (current === 'play' ? 'leave' : current))
  }, [])

  // Start countdown only after first 2 painted frames so low-FPS / slow devices
  // always show the sleek spinning emblem smoothly before exiting.
  useEffect(() => {
    if (phase !== 'play') return
    try { sessionStorage.setItem(KEY, '1') } catch { /* ignore */ }
    document.body.classList.add('intro-active')

    let holdTimer: number | null = null
    let raf2 = 0
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        holdTimer = window.setTimeout(beginLeave, holdDurationMs)
      })
    })

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') beginLeave()
    }
    window.addEventListener('keydown', onKey)

    return () => {
      window.cancelAnimationFrame(raf1)
      window.cancelAnimationFrame(raf2)
      if (holdTimer !== null) window.clearTimeout(holdTimer)
      window.removeEventListener('keydown', onKey)
    }
  }, [phase, holdDurationMs, beginLeave])

  useEffect(() => {
    if (phase !== 'leave') return
    const exitTimer = window.setTimeout(() => setPhase('off'), leaveDurationMs)
    return () => window.clearTimeout(exitTimer)
  }, [phase, leaveDurationMs])

  useEffect(() => {
    if (phase === 'off') {
      document.body.classList.remove('intro-active')
    }
    return () => {
      document.body.classList.remove('intro-active')
    }
  }, [phase])

  if (phase === 'off') return null

  return (
    <div
      className={`xi-intro ${isLite ? 'is-lite' : ''} ${phase === 'leave' ? 'is-leaving' : ''}`}
      role="presentation"
    >
      <div className="xi-spinner-wrap" aria-hidden="true">
        <svg className="xi-crest" viewBox="0 0 200 200" fill="none">
          {/* Outer counter-spinning Neon Orange precision ring */}
          <g className="xi-ring-outer">
            <rect x="34" y="34" width="132" height="132" rx="30" stroke="#ff6b35" strokeOpacity="0.34" strokeWidth="2.4" />
            <circle cx="100" cy="34" r="4.5" fill="#ff9868" />
            <circle cx="100" cy="166" r="4.5" fill="#ff6b35" />
          </g>
          {/* Center spinning emblem */}
          <g className="xi-emblem-spin">
            <polygon
              points="100,40 156,140 44,140"
              stroke="#ff6b35"
              strokeWidth="4.2"
              strokeLinejoin="round"
              fill="rgba(255, 107, 53, 0.14)"
            />
            <circle cx="100" cy="108" r="13" fill="#ff7a3d" />
            <circle cx="100" cy="108" r="5" fill="#fff3eb" />
          </g>
        </svg>
      </div>

      <button type="button" className="xi-skip" onClick={beginLeave} autoFocus>Skip</button>
    </div>
  )
}
