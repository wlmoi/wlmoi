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
  const holdDurationMs = isLite ? 820 : 1220

  const beginLeave = useCallback(() => {
    setPhase((current) => (current === 'play' ? 'leave' : current))
  }, [])

  // Start countdown only after first 2 painted frames so low-FPS / slow devices
  // always display the spinning EE emblem cleanly before exiting.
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
        <svg className="xi-crest" viewBox="0 0 220 220" fill="none">
          <defs>
            <linearGradient id="xi-ee-grad" x1="20" y1="20" x2="200" y2="200" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ff6b35" />
              <stop offset="50%" stopColor="#ff9868" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
            <linearGradient id="xi-bolt-grad" x1="88" y1="64" x2="132" y2="156" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fff3eb" />
              <stop offset="38%" stopColor="#ff7a3d" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
          </defs>

          {/* Outer counter-spinning QFN IC chip package with Neon Blue & Neon Orange pins */}
          <g className="xi-ring-outer">
            {/* Chamfered IC package outline */}
            <polygon
              points="64,34 156,34 186,64 186,156 156,186 64,186 34,156 34,64"
              stroke="url(#xi-ee-grad)"
              strokeWidth="2.6"
              fill="rgba(14, 24, 40, 0.72)"
            />

            {/* Top IC pins (Electric Neon Blue) */}
            <g stroke="#38bdf8" strokeWidth="3.2" strokeLinecap="round">
              <line x1="82" y1="16" x2="82" y2="31" />
              <line x1="100" y1="12" x2="100" y2="31" />
              <line x1="120" y1="12" x2="120" y2="31" />
              <line x1="138" y1="16" x2="138" y2="31" />
            </g>

            {/* Bottom IC pins (Electric Neon Blue) */}
            <g stroke="#38bdf8" strokeWidth="3.2" strokeLinecap="round">
              <line x1="82" y1="189" x2="82" y2="204" />
              <line x1="100" y1="189" x2="100" y2="208" />
              <line x1="120" y1="189" x2="120" y2="208" />
              <line x1="138" y1="189" x2="138" y2="204" />
            </g>

            {/* Left IC pins (Neon Orange) */}
            <g stroke="#ff6b35" strokeWidth="3.2" strokeLinecap="round">
              <line x1="16" y1="82" x2="31" y2="82" />
              <line x1="12" y1="100" x2="31" y2="100" />
              <line x1="12" y1="120" x2="31" y2="120" />
              <line x1="16" y1="138" x2="31" y2="138" />
            </g>

            {/* Right IC pins (Neon Orange) */}
            <g stroke="#ff6b35" strokeWidth="3.2" strokeLinecap="round">
              <line x1="189" y1="82" x2="204" y2="82" />
              <line x1="189" y1="100" x2="208" y2="100" />
              <line x1="189" y1="120" x2="208" y2="120" />
              <line x1="189" y1="138" x2="204" y2="138" />
            </g>

            {/* PCB via nodes at the 4 chamfer corners */}
            <circle cx="56" cy="56" r="4" fill="#ff6b35" />
            <circle cx="164" cy="56" r="3.4" stroke="#38bdf8" strokeWidth="2" fill="#070b12" />
            <circle cx="56" cy="164" r="3.4" stroke="#38bdf8" strokeWidth="2" fill="#070b12" />
            <circle cx="164" cy="164" r="4" fill="#ff9868" />
          </g>

          {/* Center spinning Electrical & Electronics Engineering core */}
          <g className="xi-emblem-spin">
            {/* Dual-rail power & signal split ring (Neon Orange arc + Electric Blue arc) */}
            <path
              d="M 110 52 A 58 58 0 0 1 168 110"
              stroke="#ff6b35"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <path
              d="M 168 110 A 58 58 0 0 1 110 168"
              stroke="#38bdf8"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <path
              d="M 110 168 A 58 58 0 0 1 52 110"
              stroke="#ff6b35"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <path
              d="M 52 110 A 58 58 0 0 1 110 52"
              stroke="#38bdf8"
              strokeWidth="3.4"
              strokeLinecap="round"
            />

            {/* Inner silicon die hexagon + PCB bus taps */}
            <polygon
              points="110,64 150,87 150,133 110,156 70,133 70,87"
              stroke="#38bdf8"
              strokeOpacity="0.58"
              strokeWidth="1.9"
              fill="rgba(56, 189, 248, 0.08)"
            />

            {/* Precision analog/digital sine-pulse accent inside the die */}
            <path
              d="M 76 110 H 88 L 94 97 L 103 123 L 110 110"
              stroke="#38bdf8"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.78"
            />
            <path
              d="M 110 110 L 117 97 L 126 123 L 132 110 H 144"
              stroke="#ff7a3d"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.78"
            />

            {/* Hero Electrical Engineering high-voltage bolt at center */}
            <polygon
              points="117,74 91,113 108,113 102,146 129,106 112,106"
              fill="url(#xi-bolt-grad)"
              stroke="#fff4ec"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      </div>

      <button type="button" className="xi-skip" onClick={beginLeave} autoFocus>Skip</button>
    </div>
  )
}
