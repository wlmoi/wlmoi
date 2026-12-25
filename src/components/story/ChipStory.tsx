import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowDown, ArrowDownRight } from 'lucide-react'
import { useIntersection } from '../../hooks/useIntersection'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { StaticChip } from '../three/HeroChip'
import { webglSupported } from '../../lib/webgl'
import type { LayerId } from '../three/parts'

const ChipStoryScene = lazy(() => import('./ChipStoryScene'))

type Chapter = {
  kicker: string
  title: string
  body: string
  layer: LayerId | null
  explode: number
  stat: number
  statUnit: string
  cta?: { href: string; label: string }
}

const chapters: Chapter[] = [
  {
    kicker: 'Chapter 01: Identifying Needs',
    title: 'Every build starts as a promise: it has to work.',
    body: 'A promise starts with listening. Before writing RTL or code, I work to understand what users actually need. I translate those needs into clear objectives, measurable specifications, and agreed acceptance criteria. These define what the finished system must achieve.',
    layer: null,
    explode: 0,
    stat: 100,
    statUnit: '% scoped from user needs',
  },
  {
    kicker: 'Chapter 02: Exploring Solutions',
    title: 'The first solution is rarely the best one.',
    body: 'I research existing approaches, develop alternative concepts, then compare their trade-offs in cost, performance, reliability, and complexity. Every design decision needs a reason that can be explained.',
    layer: 'lid',
    explode: 0.45,
    stat: 4,
    statUnit: 'trade-off axes compared',
  },
  {
    kicker: 'Chapter 03: Designing the System',
    title: 'Complexity becomes manageable when every part has a purpose.',
    body: 'I break the system into functional blocks, define their interfaces, and model how data moves between them. From hardware architecture to software behavior, each component must contribute to the original specifications.',
    layer: 'interposer',
    explode: 1,
    stat: 4,
    statUnit: 'layers, each with a purpose',
  },
  {
    kicker: 'Chapter 04: Building the Solution',
    title: 'Turn the design into something real.',
    body: 'I develop working prototypes through RTL, software, embedded systems, or circuit design, depending on the problem. I implement and test individual components before integrating them into a complete system. Each iteration brings the design closer to its intended behavior.',
    layer: 'die',
    explode: 1,
    stat: 77,
    statUnit: '% buffer area saved on GAN',
  },
  {
    kicker: 'Chapter 05: Verifying the Results',
    title: 'Trust is earned through evidence.',
    body: 'I compare actual results against the original acceptance criteria using simulations, reference models, testbenches, and hardware measurements. I investigate failures, test boundary conditions, then repeat the process until the evidence supports the design.',
    layer: 'substrate',
    explode: 1,
    stat: 256,
    statUnit: 'vectors, zero mismatches',
  },
  {
    kicker: 'Chapter 06: Delivering Meaningful Impact',
    title: 'A working system should remain useful beyond its first demonstration.',
    body: 'I document design decisions, communicate limitations, and make the results reproducible. Feedback from real users helps guide further improvements. To me, successful engineering means delivering something reliable that people can actually use.',
    layer: null,
    explode: 0,
    stat: 138,
    statUnit: 'µs measured FPGA inference',
    cta: { href: '#work', label: 'See the builds' },
  },
]

const orbitIcons = [
  { name: 'Antigravity', src: '/icons/lobe-antigravity-color.svg' },
  { name: 'Codex', src: '/icons/lobe-codex-color.svg' },
  { name: 'Claude', src: '/icons/lobe-claude-color.svg' },
] as const

class Boundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

/** Scroll-driven storytelling sequence: the chip disassembles as chapters unfold. */
export function ChipStory() {
  const reducedMotion = useReducedMotion()
  const [canRender] = useState(webglSupported)
  const sectionRef = useRef<HTMLElement>(null)
  const { ref: pinRef, visible } = useIntersection<HTMLDivElement>({ threshold: 0.02 })
  const [progress, setProgress] = useState(0)
  const [compact, setCompact] = useState(() => window.innerWidth < 900)

  useEffect(() => {
    const onResize = () => setCompact(window.innerWidth < 900)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Persona-style blade cutscene: replays every time the story re-enters view,
  // and when scrolling back up to the opening promise. Cooldown keeps it classy.
  const [bladeActive, setBladeActive] = useState(false)
  const [bladeKey, setBladeKey] = useState(0)
  const bladeTimerRef = useRef<number | null>(null)
  const lastBladeRef = useRef(0)
  const prevIndexRef = useRef(0)

  const playBlade = useCallback(() => {
    const now = Date.now()
    if (now - lastBladeRef.current < 6000) return
    lastBladeRef.current = now
    setBladeKey((key) => key + 1)
    setBladeActive(true)
    if (bladeTimerRef.current !== null) window.clearTimeout(bladeTimerRef.current)
    bladeTimerRef.current = window.setTimeout(() => setBladeActive(false), 1500)
  }, [])

  useEffect(() => {
    if (reducedMotion) return
    const node = pinRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) playBlade()
      },
      { threshold: 0.25 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [reducedMotion, pinRef, playBlade])

  useEffect(() => () => {
    if (bladeTimerRef.current !== null) window.clearTimeout(bladeTimerRef.current)
  }, [])

  useEffect(() => {
    if (reducedMotion || !canRender) return
    let raf = 0
    const measure = () => {
      const node = sectionRef.current
      if (!node) return
      const rect = node.getBoundingClientRect()
      const total = rect.height - window.innerHeight
      const next = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0
      // Scrolling back up to the opening promise line re-strikes the blade.
      const idx = Math.min(chapters.length - 1, Math.floor(next * chapters.length))
      if (idx === 0 && prevIndexRef.current >= 2) playBlade()
      prevIndexRef.current = idx
      setProgress((prev) => (Math.abs(prev - next) > 0.002 ? next : prev))
    }
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [reducedMotion, canRender, playBlade])

  // Flat, calm reading mode: no pin, no WebGL, the story still reads end to end.
  if (reducedMotion || !canRender) {
    return (
      <section className="xh-story xh-story--flat" aria-label="The story of a chip, layer by layer">
        <div className="xh-story-flat-shell">
          <div className="xh-story-flat-visual">
            <StaticChip label="Illustration of a layered semiconductor package" />
          </div>
          <ol className="xh-story-flat-list">
            {chapters.map((chapter, chapterIndex) => (
              <li key={chapter.kicker}>
                <p className="xh-story-kicker">{chapter.kicker}</p>
                <h3>{chapter.title}</h3>
                <p>{chapter.body}</p>
                <p className="xh-story-stat-inline"><strong>{chapter.stat}</strong> {chapter.statUnit}</p>
                {chapterIndex === 3 ? (
                  <p className="xh-story-ai-row">
                    {orbitIcons.map((icon) => (
                      <span key={icon.name}><img src={icon.src} alt="" width={20} height={20} loading="lazy" decoding="async" /> {icon.name}</span>
                    ))}
                  </p>
                ) : null}
                {chapter.cta ? (
                  <a className="xh-btn xh-btn-primary" href={chapter.cta.href}>{chapter.cta.label} <ArrowDownRight size={15} aria-hidden="true" /></a>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </section>
    )
  }

  const scaled = progress * chapters.length
  const index = Math.min(chapters.length - 1, Math.floor(scaled))
  const chapter = chapters[index]
  const pct = Math.round(progress * 100)

  return (
    <section ref={sectionRef} className={`xh-story${bladeActive ? ' xh-story--struck' : ''}`} aria-label="The story of a chip, layer by layer" style={{ height: `${(chapters.length + 0.5) * 100}vh` }}>
      <div ref={pinRef} className="xh-story-pin">
        <div className="xh-story-stars" aria-hidden="true" />
        <div className="xh-story-grid">
          <div className="xh-story-copy" key={chapter.kicker}>
            <p className="xh-story-kicker">{chapter.kicker}</p>
            <h2>{chapter.title}</h2>
            <p className="xh-story-body">{chapter.body}</p>
            <p className="xh-story-stat" aria-hidden="true">
              <strong>{chapter.stat}</strong>
              <span>{chapter.statUnit}</span>
            </p>
            <p className="sr-only" aria-live="polite">{chapter.kicker}. {chapter.title}</p>
            {chapter.cta ? (
              <a className="xh-btn xh-btn-primary" href={chapter.cta.href}>{chapter.cta.label} <ArrowDown size={15} aria-hidden="true" /></a>
            ) : null}
          </div>
          <div className="xh-story-canvas" role="img" aria-label="A layered semiconductor package that disassembles as you scroll">
            <Boundary fallback={<StaticChip />}>
              <Suspense fallback={<StaticChip />}>
                <ChipStoryScene progress={progress} explode={chapter.explode} highlight={chapter.layer} paused={!visible || bladeActive} compact={compact} showOrbit={index >= 3 && index <= 4} />
              </Suspense>
            </Boundary>
          </div>
        </div>
        <div className="xh-story-rail" aria-hidden="true">
          <span className="xh-story-rail-count">{String(index + 1).padStart(2, '0')} / {String(chapters.length).padStart(2, '0')}</span>
          <div className="xh-story-rail-track">
            <span style={{ height: `${pct}%` }} />
          </div>
          <ol>
            {chapters.map((item, i) => (
              <li key={item.kicker} className={i === index ? 'is-active' : ''} data-layer={item.layer ?? 'all'} />
            ))}
          </ol>
        </div>
        <span className="xh-story-hint" aria-hidden="true"><ArrowDown size={13} /> Keep scrolling, the story assembles itself</span>
      </div>
      {bladeActive ? (
        <div className="xh-blade" key={bladeKey} aria-hidden="true">
          <div className="xh-blade__half xh-blade__half--top"><span className="xh-blade__edge" /></div>
          <div className="xh-blade__half xh-blade__half--bottom"><span className="xh-blade__edge" /></div>
          <div className="xh-blade__lines" />
          <div className="xh-blade__flash" />
          <div className="xh-blade__slash" />
          <div className="xh-blade__slash xh-blade__slash--cyan" />
          <div className="xh-blade__slash xh-blade__slash--pink" />
          <span className="xh-blade__shard xh-blade__shard--1" />
          <span className="xh-blade__shard xh-blade__shard--2" />
          <span className="xh-blade__shard xh-blade__shard--3" />
          <span className="xh-blade__shard xh-blade__shard--4" />
          <span className="xh-blade__shard xh-blade__shard--5" />
        </div>
      ) : null}
    </section>
  )
}
