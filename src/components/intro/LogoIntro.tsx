import { useCallback, useEffect, useRef, useState } from 'react'

const KEY = 'founding-intro-seen'
const TURN = 2.0

function shouldPlay() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    if (new URLSearchParams(window.location.search).get('intro') === 'off') return false
    if (sessionStorage.getItem(KEY)) return false
  } catch { /* storage unavailable, play once */ }
  return true
}

const TRACES = [
  'M0 120 H220 L270 170 H395',
  'M0 300 H300 L340 260 H395',
  'M0 470 H200 L260 410 H395',
  'M1000 130 H780 L730 180 H605',
  'M1000 300 H700 L660 340 H605',
  'M1000 460 H800 L740 400 H605',
  'M500 0 V120 L520 140 V195',
  'M500 600 V480 L480 460 V405',
]

export function LogoIntro() {
  const [phase, setPhase] = useState<'off' | 'play' | 'leave'>(() => (shouldPlay() ? 'play' : 'off'))
  const exitTimerRef = useRef<number | null>(null)

  const beginLeave = useCallback(() => {
    setPhase((current) => {
      if (current !== 'play') return current
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current)
      exitTimerRef.current = window.setTimeout(() => setPhase('off'), 620)
      return 'leave'
    })
  }, [])

  useEffect(() => {
    if (phase === 'off') return
    try { sessionStorage.setItem(KEY, '1') } catch { /* ignore */ }
    document.body.classList.add('intro-active')

    const leaveTimer = window.setTimeout(beginLeave, TURN * 1000)
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') beginLeave()
    }
    window.addEventListener('keydown', onKey)

    return () => {
      window.clearTimeout(leaveTimer)
      window.removeEventListener('keydown', onKey)
    }
  }, [beginLeave, phase === 'off']) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (phase === 'off') document.body.classList.remove('intro-active')
    return () => {
      document.body.classList.remove('intro-active')
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current)
    }
  }, [phase])

  if (phase === 'off') return null

  return (
    <div className={`xi-intro ${phase === 'leave' ? 'is-leaving' : ''}`} role="presentation">
      <div className="xi-curtain xi-curtain-top" aria-hidden="true" />
      <div className="xi-curtain xi-curtain-bot" aria-hidden="true" />
      <div className="xi-exit-slash" aria-hidden="true" />

      <div className="xi-content">
        <svg className="xi-traces" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {TRACES.map((d, i) => <path key={`b${i}`} d={d} className="xi-trace" />)}
          {TRACES.slice(0, 5).map((d, i) => <path key={`p${i}`} d={d} className="xi-pulse" style={{ animationDelay: `${0.08 + i * 0.08}s` }} pathLength={1000} />)}
        </svg>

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
