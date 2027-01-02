import { unlockScroll } from './scrollLock'

let suppressBladeUntil = 0

export function isWorkflowBladeSuppressed() {
  return Date.now() < suppressBladeUntil
}

/**
 * Smooth-scrolls to a page section.
 * - "workflow" lands cleanly on the opening chapter of the chip workflow story.
 * - "work" lands directly on the Work Showcase ("Four builds, one exhibition.") without triggering the workflow blade lock.
 */
export function scrollToSection(id: string, reduce: boolean) {
  unlockScroll()
  const behavior: ScrollBehavior = reduce ? 'auto' : 'smooth'
  if (id === 'workflow') {
    suppressBladeUntil = 0
    const story = document.getElementById('workflow') ?? document.querySelector<HTMLElement>('.xh-story')
    if (story) {
      const top = story.getBoundingClientRect().top + window.scrollY
      window.scrollTo({ top: top + 1, behavior })
      return
    }
  } else {
    suppressBladeUntil = Date.now() + 1800
  }
  document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' })
}
