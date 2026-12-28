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

const TRACES = [
  'M0 140 H230 L275 185 H395',
  'M0 300 H395',
  'M0 460 H230 L275 415 H395',
  'M1000 140 H770 L725 185 H605',
  'M1000 300 H605',
  'M1000 460 H770 L725 415 H605',
]

export function LogoIntro() {
  const [isLite] = useState<boolean>(() => detectLiteEnvironment())
  const [phase, setPhase] = useState<'off' | 'play' | 'leave'>(() => (shouldPlay() ? 'play' : 'off'))

  const leaveDurationMs = isLite ? 320 : 480
  const holdDurationMs = isLite ? 900 : 1350

  const beginLeave = useCallback(() => {
    setPhase((current) => (current === 'play' ? 'leave' : current))
  }, [])

  // Hold phase -> start countdown ONLY after the first 2 painted frames so low-FPS / slow devices
  // always display the smooth intro smoothly instead of skipping past it during main-thread hydration.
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

  // Leave phase -> unmount completely after curtain split finishes
  useEffect(() => {
    if (phase !== 'leave') return
    const exitTimer = window.setTimeout(() => setPhase('off'), leaveDurationMs)
    return () => window.clearTimeout(exitTimer)
  }, [phase, leaveDurationMs])

  // Clean up body class when finished or unmounted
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
      <div className="xi-curtain xi-curtain-top" aria-hidden="true" />
      <div className="xi-curtain xi-curtain-bot" aria-hidden="true" />
      {!isLite ? <div className="xi-exit-slash" aria-hidden="true" /> : null}

      <div className="xi-content">
        {!isLite ? (
          <svg className="xi-traces" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            {TRACES.map((d, i) => <path key={i} d={d} className="xi-trace" />)}
          </svg>
        ) : null}

        <div className="xi-center-stage" aria-hidden="true">
          <div className="xi-logo">
            <svg className="xi-crest" viewBox="0 0 200 200" fill="none" aria-hidden="true">
              <rect x="44" y="44" width="112" height="112" rx="22" stroke="#66d9d2" strokeOpacity="0.48" strokeWidth="2.2" className="xi-crest-outer" />
              <polygon points="100,26 168,148 32,148" stroke="#ff6b35" strokeWidth="3.2" fill="rgba(255,107,53,0.12)" className="xi-crest-tri" />
              <circle cx="100" cy="108" r="14" fill="#ff7a3d" className="xi-orb" />
            </svg>
          </div>

          <div className="xi-brand">
            <span className="xi-brand-name">WILLIAM ANTHONY</span>
            <div className="xi-progress-track">
              <span className="xi-progress-fill" />
            </div>
          </div>
        </div>
      </div>

      <button type="button" className="xi-skip" onClick={beginLeave} autoFocus>Skip</button>
    </div>
  )
}
