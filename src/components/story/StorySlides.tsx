import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { KeyboardEvent, ReactNode } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, ShieldCheck } from 'lucide-react'
import { featuredCaseStudy, person, projects } from '../../data/portfolio'
import { useIntersection } from '../../hooks/useIntersection'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { StaticChip } from '../three/HeroChip'
import { webglSupported } from '../../lib/webgl'

const ProjectStage3D = lazy(() => import('../three/ProjectStage3D'))

const stageVisuals = ['problem', 'architecture', 'optimization', 'verification', 'physical'] as const

type StoryVisualKind = 'cover' | (typeof stageVisuals)[number] | 'epilogue'
type Direction = 'next' | 'previous'
type StorySlide = {
  id: string
  frame: string
  label: string
  title: string
  body: string
  visual: StoryVisualKind
}

const igor = projects.find((project) => project.id === 'igor')

const storySlides: StorySlide[] = [
  {
    id: 'opening',
    frame: '00',
    label: 'CASE FILE 01 / A HARDWARE STORY',
    title: 'From logic to silicon.',
    body: 'A compact GAN accelerator, told one frame at a time. Follow the design from its constraints to the evidence left by implementation.',
    visual: 'cover',
  },
  ...featuredCaseStudy.stages.map((stage, index) => ({
    id: `stage-${index + 1}`,
    frame: String(index + 1).padStart(2, '0'),
    label: stage.label,
    title: stage.kicker,
    body: stage.body,
    visual: stageVisuals[index],
  })),
  {
    id: 'afterword',
    frame: '06',
    label: 'AFTERWORD / ANOTHER BUILD',
    title: 'The story keeps moving.',
    body: 'The GAN accelerator is one project. IGOR is a separate build: FPGA inference integrated into a mobile robotics prototype.',
    visual: 'epilogue',
  },
]

function metricValue(label: string) {
  return featuredCaseStudy.metrics.find(([name]) => name.toLowerCase().includes(label.toLowerCase()))?.[1] ?? '—'
}

class StorySceneBoundary extends Component<{ children: ReactNode, fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

function StoryArtwork({ slide, visible, still, canRender, coarse }: {
  slide: StorySlide
  visible: boolean
  still: boolean
  canRender: boolean
  coarse: boolean
}) {
  const igorImage = igor?.images?.[0]

  if (slide.visual === 'cover' || slide.visual === 'architecture') {
    const fallback = <StaticChip label="Illustrative layered semiconductor package" />
    return (
      <div className={`story-art story-art--model story-art--${slide.visual}`} aria-hidden="true">
        <div className="story-art-coordinate story-art-coordinate--top">GF180MCU / 180 nm</div>
        <div className="story-model-orbit story-model-orbit--one" />
        <div className="story-model-orbit story-model-orbit--two" />
        <div className="story-model-canvas">
          {canRender && visible ? (
            <StorySceneBoundary fallback={fallback}>
              <Suspense fallback={fallback}>
                <ProjectStage3D
                  active={0}
                  paused={!visible || still}
                  still={still}
                  rotatable={!coarse}
                  storyStep={slide.visual === 'cover' ? 0 : 1}
                />
              </Suspense>
            </StorySceneBoundary>
          ) : fallback}
        </div>
        <div className="story-model-sticker"><span>FIG. 01</span><strong>Conceptual model</strong><small>Not a physical floorplan</small></div>
        {slide.visual === 'architecture' ? (
          <div className="story-art-chip-label"><span>4 × 4</span><small>COMPUTE FABRIC</small></div>
        ) : (
          <div className="story-art-wordmark"><span>RTL</span><i>→</i><strong>GDSII</strong></div>
        )}
        <div className="story-art-coordinate story-art-coordinate--bottom">DRAG TO ORBIT / VISUAL STUDY</div>
      </div>
    )
  }

  if (slide.visual === 'problem') {
    return (
      <div className="story-art story-art--problem" aria-hidden="true">
        <div className="story-problem-number"><strong>784</strong><span>PIXELS<br />IN THE FULL IMAGE</span></div>
        <div className="story-pixel-matrix">
          {Array.from({ length: 64 }, (_, index) => <i key={index} className={(index * 7 + index % 5) % 9 < 4 ? 'is-lit' : undefined} />)}
        </div>
        <div className="story-art-stamp">THE<br />CONSTRAINT</div>
        <p className="story-art-footnote">A conceptual output grid · not a generated sample</p>
      </div>
    )
  }

  if (slide.visual === 'optimization') {
    return (
      <div
        className="story-art story-art--optimization"
        role="img"
        aria-label={`Reported results: result-buffer area ${metricValue('result-buffer area')}, SRAM macros ${metricValue('SRAM macros')}, and die area ${metricValue('die area')}.`}
      >
        <div className="story-metric-main">
          <span>RESULT-BUFFER AREA</span>
          <strong>{metricValue('result-buffer area')}</strong>
          <small>REPORTED REDUCTION</small>
        </div>
        <div className="story-metric-side story-metric-side--memory">
          <span>SRAM MACROS</span>
          <strong>{metricValue('SRAM macros')}</strong>
          <small>FEWER MACROS</small>
        </div>
        <div className="story-metric-side story-metric-side--die">
          <span>DIE AREA</span>
          <strong>{metricValue('die area')}</strong>
          <small>REPORTED CHANGE</small>
        </div>
        <div className="story-metric-mark" aria-hidden="true">LESS<br />MARGIN</div>
        <p className="story-art-footnote">Reported implementation results · see project sources</p>
      </div>
    )
  }

  if (slide.visual === 'verification') {
    return (
      <div
        className="story-art story-art--verification"
        role="img"
        aria-label={`Verification: bit-exact comparison across a complete 784-pixel image, ${metricValue('STA corners')} static timing corners, and ${metricValue('DRC, LVS')} DRC, LVS, XOR, and antenna violations.`}
      >
        <div className="story-verification-stamp"><span>BIT</span><strong>EXACT</strong><i>✓</i></div>
        <div className="story-verification-list">
          <div><Check size={17} /><span>Complete 784-pixel image</span><b>01</b></div>
          <div><Check size={17} /><span>RTL ↔ post-route comparison</span><b>02</b></div>
          <div><Check size={17} /><span>Static timing corners</span><b>{metricValue('STA corners')}</b></div>
          <div><Check size={17} /><span>DRC / LVS / XOR / antenna</span><b>{metricValue('DRC, LVS')}</b></div>
        </div>
        <div className="story-art-footnote">Verification and sign-off evidence, not a decorative waveform</div>
      </div>
    )
  }

  if (slide.visual === 'physical') {
    return (
      <figure className="story-art story-art--physical">
        <div className="story-gds-heading"><span>ACTUAL LAYOUT</span><span>GF180MCU / 180 nm</span></div>
        <button
          type="button"
          className="story-gds-image"
          data-zoom-src="/GDSLayouting.png"
          data-zoom-alt="Actual GF180MCU GAN accelerator GDS layout"
          aria-label="Enlarge the actual GAN accelerator GDS layout"
        >
          <img src="/GDSLayouting.png" alt="Actual GF180MCU GAN accelerator GDS layout" width="1200" height="900" loading="lazy" decoding="async" />
          <span><ArrowUpRight size={15} aria-hidden="true" /> OPEN LAYOUT</span>
        </button>
        <figcaption><strong>Evidence, not an illustration.</strong><span>The supplied GDS layout for the featured accelerator.</span></figcaption>
        <div className="story-gds-corner" aria-hidden="true">LAYOUT<br />VIEW</div>
      </figure>
    )
  }

  return (
    <div className="story-art story-art--epilogue">
      <figure className="story-igor-photo">
        <img
          src={igorImage?.src ?? '/projects/igor/robot-side.jpeg'}
          alt={igorImage?.alt ?? 'IGOR mobile robot prototype'}
          width="1200"
          height="900"
          loading="lazy"
          decoding="async"
        />
        <figcaption><span>SEPARATE PROJECT</span><strong>IGOR / MOBILE ROBOTICS</strong></figcaption>
      </figure>
      <div className="story-igor-facts" aria-label="IGOR project metrics">
        {(igor?.metrics ?? []).slice(0, 3).map(([label, value], index) => (
          <div key={label}><span>0{index + 1} / {label}</span><strong>{value}</strong></div>
        ))}
      </div>
      <div className="story-art-footnote">A different project, a different system.</div>
    </div>
  )
}

export function StorySlides() {
  const [active, setActive] = useState(0)
  const [direction, setDirection] = useState<Direction>('next')
  const [canRender] = useState(webglSupported)
  const [coarse] = useState(() => window.matchMedia('(pointer: coarse)').matches)
  const reducedMotion = useReducedMotion()
  const { ref, visible } = useIntersection<HTMLElement>({ threshold: 0.08 })
  const current = storySlides[active]
  const next = storySlides[active + 1]
  const bladeTimer = useRef<number | undefined>(undefined)
  const [bladeActive, setBladeActive] = useState(false)

  useEffect(() => () => {
    if (bladeTimer.current !== undefined) window.clearTimeout(bladeTimer.current)
  }, [])

  const goTo = (target: number, move?: Direction) => {
    const bounded = Math.max(0, Math.min(storySlides.length - 1, target))
    if (bounded === active) return
    const focusHeading = document.activeElement instanceof HTMLElement && Boolean(document.activeElement.closest('.story-slide'))
    setDirection(move ?? (bounded > active ? 'next' : 'previous'))
    setActive(bounded)
    if (!reducedMotion) {
      setBladeActive(true)
      if (bladeTimer.current !== undefined) window.clearTimeout(bladeTimer.current)
      bladeTimer.current = window.setTimeout(() => {
        setBladeActive(false)
        bladeTimer.current = undefined
      }, 1450)
    }
    if (focusHeading) requestAnimationFrame(() => document.getElementById('story-slide-title')?.focus())
  }

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const target = event.target instanceof HTMLElement ? event.target : null
    if (target?.closest('input, textarea, select, [contenteditable="true"]')) return
    const fromTabs = Boolean(target?.closest('[role="tablist"]'))
    const moveTo = (index: number, move: Direction) => {
      const bounded = Math.max(0, Math.min(storySlides.length - 1, index))
      goTo(bounded, move)
      if (fromTabs) requestAnimationFrame(() => document.getElementById(`story-tab-${storySlides[bounded].id}`)?.focus())
    }
    if (event.key === 'ArrowRight' || event.key === 'PageDown') {
      event.preventDefault()
      moveTo(active + 1, 'next')
    } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
      event.preventDefault()
      moveTo(active - 1, 'previous')
    } else if (event.key === 'Home') {
      event.preventDefault()
      moveTo(0, 'previous')
    } else if (event.key === 'End') {
      event.preventDefault()
      moveTo(storySlides.length - 1, 'next')
    }
  }

  return (
    <section ref={ref} id="story" className="xs-story" aria-label="Interactive slide story: Signed INT8 GAN Accelerator" onKeyDown={onKeyDown}>
      <div className="story-shell">
        <header className="story-masthead">
          <a className="story-brand" href="#home" aria-label="William Anthony, back to introduction">
            <span className="story-brand-mark">W</span>
            <span><strong>WILLIAM ANTHONY</strong><small>FIELD NOTES / HARDWARE</small></span>
          </a>
          <p className="story-masthead-center"><span>INTERACTIVE CASE FILE</span><b>NO. 01</b></p>
          <a className="story-skip" href="#work">SKIP TO PROJECTS <ArrowUpRight size={14} aria-hidden="true" /></a>
        </header>

        <div
          key={current.id}
          id="story-current"
          className={`story-slide story-slide--${current.visual} story-slide--enter-${direction}`}
          role="tabpanel"
          aria-roledescription="slide"
          aria-labelledby={`story-tab-${current.id}`}
          aria-describedby="story-slide-copy"
          data-story-frame={current.frame}
        >
          <div className="story-copy">
            <div className="story-chapter-line">
              <span className="story-chapter-number">{current.frame}</span>
              <span className="story-chapter-label">{current.label}</span>
            </div>
            <h2 id="story-slide-title" className="story-title" tabIndex={-1}>{current.title}</h2>
            <p id="story-slide-copy" className="story-body">{current.body}</p>

            {current.visual === 'cover' ? (
              <div className="story-cover-detail">
                <span>FEATURED BUILD</span>
                <strong>{featuredCaseStudy.title}</strong>
                <small>RTL → verification → physical implementation</small>
                <button type="button" onClick={() => goTo(1, 'next')}>START THE STORY <ArrowDown size={15} aria-hidden="true" /></button>
              </div>
            ) : null}

            {current.visual === 'physical' ? (
              <>
                <div className="story-proof-metrics" aria-label="Reported implementation results">
                  {featuredCaseStudy.metrics.filter(([label]) => ['Peak throughput', 'Estimated power', 'DRC, LVS, XOR, and antenna'].includes(label)).map(([label, value]) => (
                    <div key={label}><span>{label}</span><strong>{value}</strong></div>
                  ))}
                </div>
                <div className="story-source-links">
                  <a href="/presentations/APSIPA-2026-GAN-Accelerator.pptx" download>FULL PRESENTATION <ArrowUpRight size={13} aria-hidden="true" /></a>
                  <a href={person.paperUrl} target="_blank" rel="noreferrer">RESEARCH PAPER <ArrowUpRight size={13} aria-hidden="true" /></a>
                </div>
              </>
            ) : null}

            {current.visual === 'epilogue' ? (
              <div className="story-ending-actions">
                <a href="#work" className="story-action story-action--primary">EXPLORE THE PROJECT GALLERY <ArrowRight size={15} aria-hidden="true" /></a>
                <a href="#contact" className="story-action story-action--secondary">LET’S BUILD SOMETHING <ArrowUpRight size={15} aria-hidden="true" /></a>
                {igor?.href ? <a href={igor.href} className="story-external-link" target="_blank" rel="noreferrer">Open the IGOR explorer <ArrowUpRight size={13} aria-hidden="true" /></a> : null}
              </div>
            ) : null}
          </div>

          <StoryArtwork slide={current} visible={visible} still={reducedMotion} canRender={canRender} coarse={coarse} />
        </div>

        <footer className="story-controls">
          <div className="story-control-topline">
            <p className="story-frame-counter" aria-live="polite"><strong>{String(active + 1).padStart(2, '0')}</strong><span> / {String(storySlides.length).padStart(2, '0')} FRAMES</span></p>
            <p className="story-key-hint"><kbd>←</kbd><kbd>→</kbd> TO MOVE THROUGH THE STORY</p>
          </div>
          <div className="story-control-row">
            <div className="story-progress" role="tablist" aria-label="Choose a story slide">
              {storySlides.map((slide, index) => (
                <button
                  key={slide.id}
                  id={`story-tab-${slide.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active === index}
                  aria-controls="story-current"
                  aria-label={`Go to frame ${index + 1}: ${slide.label}`}
                  tabIndex={active === index ? 0 : -1}
                  onClick={() => goTo(index)}
                >
                  <span>{slide.frame}</span><i aria-hidden="true" />
                </button>
              ))}
            </div>
            <div className="story-transport" role="group" aria-label="Previous and next story frame">
              <button type="button" className="story-previous" onClick={() => goTo(active - 1, 'previous')} disabled={active === 0} aria-label="Previous frame">
                <ArrowLeft size={18} aria-hidden="true" /><span>BACK</span>
              </button>
              <button type="button" className="story-next" onClick={() => goTo(active + 1, 'next')} disabled={!next} aria-label={next ? `Next frame: ${next.title}` : 'Story complete'}>
                <span className="story-next-copy"><small>{next ? 'NEXT FRAME' : 'STORY COMPLETE'}</small><strong>{next?.title ?? 'Explore the rest of the portfolio'}</strong></span>
                {next ? <ArrowRight size={20} aria-hidden="true" /> : <ShieldCheck size={20} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </footer>
      </div>
      {bladeActive && !reducedMotion ? createPortal(
        <div className="xh-blade" key={current.id} aria-hidden="true">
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
        </div>,
        document.body,
      ) : null}
    </section>
  )
}
