/**
 * Smooth-scrolls to a page section. The "work" entry intentionally lands on the
 * chip story's opening chapter (pin fully settled, chapter 01 in full view),
 * never mid-scroll: the exhibition itself sits right after the story.
 */
export function scrollToSection(id: string, reduce: boolean) {
  const behavior: ScrollBehavior = reduce ? 'auto' : 'smooth'
  if (id === 'work') {
    const story = document.querySelector<HTMLElement>('.xh-story')
    if (story) {
      const top = story.getBoundingClientRect().top + window.scrollY
      window.scrollTo({ top: top + 1, behavior })
      return
    }
  }
  document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' })
}
