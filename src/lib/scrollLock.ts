// Briefly lock page scroll so a cutscene always completes, never gets seen halfway.
// Restores automatically after `ms`, even if called again mid-lock.
let unlockTimer: number | null = null

export function unlockScroll() {
  if (unlockTimer !== null) {
    window.clearTimeout(unlockTimer)
    unlockTimer = null
  }
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
}

export function lockScroll(ms: number) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const root = document.documentElement
  const body = document.body
  root.style.overflow = 'hidden'
  body.style.overflow = 'hidden'
  if (unlockTimer !== null) window.clearTimeout(unlockTimer)
  unlockTimer = window.setTimeout(() => {
    unlockScroll()
  }, ms)
}
