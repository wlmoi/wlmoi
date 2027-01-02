import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react'
import { ArrowRight, ArrowUpRight, ChevronDown, Maximize2, Play } from 'lucide-react'
import { showcase } from '../../data/exhibition'
import { projects } from '../../data/portfolio'
import { useIntersection } from '../../hooks/useIntersection'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { webglSupported } from '../../lib/webgl'
import { ProjectList } from '../projects/ProjectList'
import { ExhibitionDashboard } from './ExhibitionDashboard'
import { MiniBotExplorer } from './MiniBotExplorer'

const ProjectStage3D = lazy(() => import('../three/ProjectStage3D'))
const detailTabs = ['Technical', 'Resources', 'Summary'] as const
type DetailTab = (typeof detailTabs)[number]

function wrap(index: number) {
  return (index + showcase.length) % showcase.length
}

export function Exhibition() {
  const reducedMotion = useReducedMotion()
  const { ref, visible } = useIntersection<HTMLDivElement>({ threshold: 0.1 })
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState<'next' | 'prev'>('next')
  const [view, setView] = useState<'3d' | 'real' | 'live'>('3d')
  const [tab, setTab] = useState<DetailTab>('Technical')
  const [step, setStep] = useState(0)
  const [photo, setPhoto] = useState(0)
  const [moreOpen, setMoreOpen] = useState(false)
  const [dashPulse, setDashPulse] = useState(0)
  const [jumpRequest, setJumpRequest] = useState<{ idx: number; seq: number } | null>(null)
  const [unlocked, setUnlocked] = useState<boolean[]>(() => [true, false, false, false])
  const [canRender] = useState(webglSupported)
  const [coarse] = useState(() => window.matchMedia('(pointer: coarse)').matches)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const project = showcase[index]
  const next = showcase[wrap(index + 1)]

  const go = useCallback(
    (to: number, dir?: 'next' | 'prev') => {
      const target = wrap(to)
      setDirection(dir ?? (target > index || (index === showcase.length - 1 && target === 0) ? 'next' : 'prev'))
      setIndex(target)
      setStep(0)
      setPhoto(0)
      // Automatically keep view valid when switching away from a project with Live Replay
      setView((curr) => (curr === 'live' && !showcase[target].liveUrl ? '3d' : curr))
    },
    [index],
  )

  // Gallery navigation (Up next, 4-dot rail, touch swipe) triggers Clawd/Codex to sprint & JUMP into that ? box!
  const requestJumpTo = useCallback((to: number) => {
    const target = wrap(to)
    setJumpRequest((prev) => ({ idx: target, seq: (prev?.seq ?? 0) + 1 }))
  }, [])

  useEffect(() => {
    const open = () => setMoreOpen(true)
    window.addEventListener('open-more-projects', open)
    return () => window.removeEventListener('open-more-projects', open)
  }, [])

  const onTabKey = (event: KeyboardEvent<HTMLElement>, count: number, current: number, set: (value: number) => void) => {
    let target = current
    if (event.key === 'ArrowRight') target = (current + 1) % count
    else if (event.key === 'ArrowLeft') target = (current - 1 + count) % count
    else if (event.key === 'Home') target = 0
    else if (event.key === 'End') target = count - 1
    else return
    event.preventDefault()
    set(target)
    const list = event.currentTarget.closest('[role="tablist"]')
    requestAnimationFrame(() => list?.querySelectorAll<HTMLElement>('[role="tab"]')[target]?.focus())
  }

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === 'touch') swipe.current = { x: event.clientX, y: event.clientY }
  }
  const onPointerUp = (event: PointerEvent) => {
    const start = swipe.current
    swipe.current = null
    if (!start) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      requestJumpTo(index + (dx < 0 ? 1 : -1))
    }
  }

  const onStageMove = (event: PointerEvent<HTMLDivElement>) => {
    if (coarse || reducedMotion || !stageRef.current) return
    const rect = stageRef.current.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    stageRef.current.style.setProperty('--mx', `${x.toFixed(1)}%`)
    stageRef.current.style.setProperty('--my', `${y.toFixed(1)}%`)
  }

  const image = project.work.images[Math.min(photo, project.work.images.length - 1)]
  const hiddenCount = projects.length

  return (
    <section id="work" className="xe-section" aria-labelledby="work-title" style={{ '--xe-accent': project.accent } as CSSProperties}>
      <div className="xe-shell" ref={ref}>
        <header className="xe-head">
          <div>
            <p className="xh-eyebrow">Work showcase</p>
            <h2 id="work-title">Four builds, one exhibition.</h2>
          </div>
        </header>

        {/* Interactive Futuristic 16-bit Pixel Explorer fused above the gallery: click any ? box or gallery control -> Clawd/Codex sprints & jumps to bonk it! */}
        <MiniBotExplorer
          activeIndex={index}
          visible={visible}
          reducedMotion={reducedMotion}
          jumpRequest={jumpRequest}
          onSelectIndex={(nextIdx) => go(nextIdx)}
          onBonkBonus={(bonkedIdx) => {
            setDashPulse((k) => k + 1)
            setUnlocked((prev) => (prev[bonkedIdx] ? prev : prev.map((v, i) => (i === bonkedIdx ? true : v))))
          }}
        />

        {/* Neon energy tether connecting the active ? block directly into the gallery below */}
        <div
          key={`conduit-${index}-${dashPulse}`}
          className={`xe-conduit ${dashPulse > 0 ? 'is-pulsing' : ''}`}
          style={{ '--conduit-x': `${[14, 38, 62, 86][index]}%` } as CSSProperties}
          aria-hidden="true"
        >
          <span className="xe-conduit-node" />
        </div>

        {/* Unique Museum-HUD Holographic Showcase Gallery + Engineering Dashboard */}
        <div id="xe-slide" className={`xe-slide xe-slide-motion xe-enter-${direction}`} key={project.id} role="tabpanel" aria-roledescription="slide">
          <div className="xe-stage-wrap" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { swipe.current = null }}>
            <div
              ref={stageRef}
              key={`stage-${project.id}-${dashPulse}`}
              className={`xe-stage ${dashPulse > 0 ? 'is-bonked' : ''}`}
              data-view={view}
              onPointerMove={onStageMove}
            >
              <div className="xe-glow" aria-hidden="true" />
              <div className="xe-spotlight" aria-hidden="true" />
              <div className="xe-hud-corners" aria-hidden="true"><i /><i /><i /><i /></div>
              <span className="xe-stage-wm" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <div className="xe-scan-sweep" aria-hidden="true" />

              <div className="xe-switch" role="group" aria-label="Choose a view">
                <button type="button" aria-pressed={view === '3d'} onClick={() => setView('3d')}>3D Object</button>
                {project.liveUrl ? (
                  <button type="button" aria-pressed={view === 'live'} onClick={() => setView('live')}>
                    <Play size={12} className="inline mr-1" aria-hidden="true" /> Live Replay
                  </button>
                ) : (
                  <button type="button" aria-pressed={view === 'real'} onClick={() => setView('real')}>Real Work</button>
                )}
              </div>

              {view === '3d' ? (
                <div className="xe-3d" role="img" aria-label={`Rotating 3D model for ${project.title}`}>
                  {canRender ? (
                    <Suspense fallback={<div className="xe-loading" aria-hidden="true" />}>
                      <ProjectStage3D active={index} paused={!visible} still={reducedMotion} rotatable={!coarse} />
                    </Suspense>
                  ) : (
                    <div className="xe-fallback-visual" style={{ backgroundImage: `url(${project.preview})` }} />
                  )}
                </div>
              ) : view === 'live' && project.liveUrl ? (
                <div className="xe-live-wrap">
                  <iframe
                    src={project.liveUrl}
                    title={`${project.title} interactive replay`}
                    className="xe-live-frame"
                    sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ) : (
                <figure className="xe-real" key={`${project.id}-${photo}`}>
                  <button type="button" className="xe-real-image" data-zoom-src={image.src} data-zoom-alt={image.alt} aria-label={`Enlarge: ${image.caption}`}>
                    <img src={image.src} alt={image.alt} width="1200" height="900" decoding="async" />
                    <span><Maximize2 size={13} aria-hidden="true" /> Enlarge</span>
                  </button>
                  <figcaption>
                    <strong>{image.caption}</strong>
                    <span>{project.work.note}</span>
                  </figcaption>
                  {project.work.images.length > 1 ? (
                    <div className="xe-thumbs" role="group" aria-label="Choose a photograph">
                      {project.work.images.map((item, i) => (
                        <button key={item.src} type="button" aria-pressed={i === photo} aria-label={`Show photograph ${i + 1}`} onClick={() => setPhoto(i)}>
                          <img src={item.thumb} alt="" width="64" height="48" loading="lazy" />
                        </button>
                      ))}
                    </div>
                  ) : null}
                </figure>
              )}

              <button type="button" className="xe-peek" onClick={() => requestJumpTo(index + 1)} aria-label={`Jump to next project, ${next.short}`}>
                <span className="xe-peek-img" style={{ backgroundImage: `url(${next.preview})` }} aria-hidden="true" />
                <span className="xe-peek-text"><small>Up next</small>{next.short}</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>

              <div className="xe-unlock-rail" role="group" aria-label="Jump to exhibit">
                {showcase.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`xe-unlock-dot ${i === index ? 'is-active' : ''} ${unlocked[i] ? 'is-unlocked' : ''}`}
                    style={{ '--dot-accent': item.accent } as CSSProperties}
                    onClick={() => requestJumpTo(i)}
                    aria-label={`Jump to ${item.short}`}
                    aria-pressed={i === index}
                    title={item.short}
                  />
                ))}
              </div>
            </div>
          </div>

          <article className="xe-copy" aria-live="polite">
            <div className="xe-copy-top">
              <span className="xe-kicker-badge">{String(index + 1).padStart(2, '0')} {project.kicker}</span>
              <h3>{project.title}</h3>
              <p className="xe-blurb">{project.blurb}</p>
            </div>

            <ExhibitionDashboard projectId={project.id} pulseKey={dashPulse} />

            <div className="xe-tabs" role="tablist" aria-label={`${project.short} details`}>
              {detailTabs.map((name, i) => (
                <button
                  key={name}
                  type="button"
                  role="tab"
                  id={`xe-detail-${name}`}
                  aria-selected={tab === name}
                  aria-controls="xe-detail-panel"
                  tabIndex={tab === name ? 0 : -1}
                  onClick={() => setTab(name)}
                  onKeyDown={(event) => onTabKey(event, detailTabs.length, i, (value) => setTab(detailTabs[value]))}
                >
                  {name}
                </button>
              ))}
            </div>

            <div id="xe-detail-panel" className="xe-panel xe-panel--compact" role="tabpanel" aria-labelledby={`xe-detail-${tab}`}>
              {tab === 'Technical' ? (
                <div>
                  <div className="xe-steps" role="group" aria-label="Technical details">
                    {project.steps.map((item, i) => (
                      <button key={item.label} type="button" aria-pressed={i === Math.min(step, project.steps.length - 1)} onClick={() => setStep(i)}>
                        {item.label}
                      </button>
                    ))}
                  </div>
                  <div className="xe-step-body" key={`${project.id}-${step}`}>
                    <h4>{project.steps[Math.min(step, project.steps.length - 1)].title}</h4>
                    <p>{project.steps[Math.min(step, project.steps.length - 1)].body}</p>
                  </div>
                </div>
              ) : null}

              {tab === 'Resources' ? (
                <ul className="xe-links">
                  {project.links.map((link) => (
                    <li key={link.href}>
                      <a href={link.href} {...(link.external ? { target: '_blank', rel: 'noreferrer' } : { download: true })}>
                        <span>{link.title}<small>{link.format}</small></span>
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}

              {tab === 'Summary' ? <p className="xe-summary-note">{project.more}</p> : null}
            </div>
          </article>
        </div>

        <div className="xe-more-projects">
          <a href="/projects/b200/replay.html" className="mb-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[hsl(var(--accent))]">
            Open Computer Vision replay <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <button type="button" aria-expanded={moreOpen} aria-controls="xe-all" onClick={() => setMoreOpen((value) => !value)}>
            {moreOpen ? 'Hide the full project list' : `Browse all ${hiddenCount} projects`} <ChevronDown size={15} aria-hidden="true" />
          </button>
          <div id="xe-all" hidden={!moreOpen}>{moreOpen ? <ProjectList /> : null}</div>
        </div>
      </div>
    </section>
  )
}
