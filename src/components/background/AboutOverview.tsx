import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { ArrowUpRight, Code, FileText, Play, RotateCw, Square } from 'lucide-react'
import { person } from '../../data/portfolio'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { ParticlePortrait } from './ParticlePortrait'

type StoryChapter = {
  id: string
  num: string
  tag: string
  title: string
  stat: string
  statLabel: string
  image?: { src: string; alt: string }
  story: string
  proofs: [string, string, string]
  link: { label: string; href: string; external?: boolean }
}

const storyChapters: StoryChapter[] = [
  {
    id: 'echoverb',
    num: '01',
    tag: 'AUDIO DSP · ZCU104',
    title: 'EchoVerb',
    stat: '−77%',
    statLabel: 'FPGA DSP blocks',
    image: {
      src: '/proof-of-work/MicroelectronicsFPGAEngineer.jpeg',
      alt: 'Xilinx ZCU104 FPGA board running EchoVerb',
    },
    story: 'Shared echo and reverb arithmetic in SystemVerilog, then brought it up live on a ZCU104 board.',
    proofs: [
      'Sim: bit-identical across 24,000 audio samples',
      'RTL: 77% fewer DSP slices via shared math',
      'Board: ZCU104 + I2S2 audio bring-up',
    ],
    link: { label: 'Résumé', href: person.resumeUrl },
  },
  {
    id: 'int8-gan',
    num: '02',
    tag: 'ASIC · GF180MCU',
    title: 'INT8 GAN',
    stat: '0',
    statLabel: 'DRC / LVS errors',
    image: {
      src: '/GDSLayouting.png',
      alt: 'GF180MCU 180 nm physical GDSII chip layout',
    },
    story: 'Built a 4×4 signed INT8 accelerator from Verilog to routed GF180MCU GDSII (APSIPA ASC 2026).',
    proofs: [
      'Sim: bit-exact RTL & post-route on 784 pixels',
      'Layout: −77% buffer area, 9 STA corners, 0.8 GOPS',
      'Scope: post-route sign-off only (not fabricated)',
    ],
    link: { label: 'Paper PDF', href: person.paperUrl, external: true },
  },
  {
    id: 'igor',
    num: '03',
    tag: 'ROBOTICS · CYCLONE V',
    title: 'IGOR',
    stat: '138 µs',
    statLabel: 'FPGA inference',
    image: {
      src: '/projects/igor/robot-side.jpeg',
      alt: 'IGOR mobile robot prototype with onboard FPGA',
    },
    story: 'Eight-lane fixed-point neural core steering a live robot across Jetson, Cyclone V, and STM32.',
    proofs: [
      'Sim: 256 reference vectors, 0 mismatches',
      'RTL: 50 MHz Cyclone V + IHP 130 nm I/O proof',
      'Robot: 98 / 98 live Jetson–FPGA UART links',
    ],
    link: { label: 'RTL Explorer', href: 'https://igor-rtl-explorer.vercel.app/', external: true },
  },
  {
    id: 'apb-spi',
    num: '04',
    tag: 'VERIFICATION · TINY TAPEOUT',
    title: 'APB-SPI',
    stat: 'SVA',
    statLabel: 'Self-checking bench',
    story: 'Specification-led SystemVerilog testbench hunting corner-case bugs across APB & SPI modes.',
    proofs: [
      'Bench: constrained stimulus, SVA & coverage',
      'Check: reference model + scoreboard + Python',
      'Scope: simulation verification & gap report',
    ],
    link: { label: 'GitHub', href: person.github, external: true },
  },
]

const storyBeats = [
  {
    step: '01',
    code: 'SPEC',
    title: 'Model first',
    line: 'Lock the math in Python or MATLAB before touching RTL.',
  },
  {
    step: '02',
    code: 'RTL',
    title: 'Share & tighten',
    line: 'Write clean SystemVerilog built around DSP, SRAM, and timing budgets.',
  },
  {
    step: '03',
    code: 'SIM',
    title: 'Break it early',
    line: 'Run self-checking scoreboards and SVA until zero mismatches remain.',
  },
  {
    step: '04',
    code: 'BOARD',
    title: 'Prove on silicon',
    line: 'Bring it up on FPGA hardware or close STA/DRC/LVS cleanly.',
  },
]

function WaveformCutIn() {
  return (
    <div className="xp4-wave-art" aria-hidden="true">
      <svg viewBox="0 0 360 220" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M10 56H52V32H94V56H136V32H178V56H220V32H262V56H304V32H350" stroke="#66d9d2" strokeWidth="2.4" />
        <path d="M10 112H80V84H194V112H260V84H350" stroke="#ff6b35" strokeWidth="2.6" />
        <path d="M10 168H64L78 144H162L176 168H248L262 144H350" stroke="#f8fafc" strokeOpacity="0.82" strokeWidth="2" />
        <text x="14" y="24" fill="#66d9d2" fontSize="10" fontFamily="IBM Plex Mono, monospace">CLK // SVA</text>
        <text x="14" y="78" fill="#ff9868" fontSize="10" fontFamily="IBM Plex Mono, monospace">APB_PSEL</text>
        <text x="14" y="136" fill="#cbd5e1" fontSize="10" fontFamily="IBM Plex Mono, monospace">SPI_MOSI</text>
      </svg>
    </div>
  )
}

export function AboutOverview() {
  const reducedMotion = useReducedMotion()
  const [activeId, setActiveId] = useState<string | null>(null)
  const [activeBeat, setActiveBeat] = useState<number>(0)
  const [isPlayingBeats, setIsPlayingBeats] = useState(false)
  const [spiralActive, setSpiralActive] = useState(false)
  const [cutInKey, setCutInKey] = useState(0)

  const accordionRef = useRef<HTMLDivElement>(null)
  const spiralPlayedRef = useRef(false)
  const spiralTimerRef = useRef<number | null>(null)

  const selectChapter = (id: string) => {
    setActiveId((prev) => (prev === id ? null : id))
    setCutInKey((k) => k + 1)
  }

  const triggerSpiral = () => {
    if (reducedMotion) return
    if (spiralTimerRef.current !== null) window.clearTimeout(spiralTimerRef.current)
    setSpiralActive(false)
    requestAnimationFrame(() => {
      setSpiralActive(true)
      spiralTimerRef.current = window.setTimeout(() => setSpiralActive(false), 920)
    })
  }

  useEffect(() => {
    if (reducedMotion || spiralPlayedRef.current) return
    const node = accordionRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          spiralPlayedRef.current = true
          setSpiralActive(true)
          spiralTimerRef.current = window.setTimeout(() => setSpiralActive(false), 920)
          observer.disconnect()
        }
      },
      { threshold: 0.16 },
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
      if (spiralTimerRef.current !== null) window.clearTimeout(spiralTimerRef.current)
    }
  }, [reducedMotion])

  useEffect(() => {
    if (!isPlayingBeats || reducedMotion) return
    const id = window.setInterval(() => {
      setActiveBeat((prev) => (prev + 1) % storyBeats.length)
    }, 1700)
    return () => window.clearInterval(id)
  }, [isPlayingBeats, reducedMotion])

  const onChapterKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let target: number | null = null
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') target = (index + 1) % storyChapters.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') target = (index - 1 + storyChapters.length) % storyChapters.length
    else if (event.key === 'Home') target = 0
    else if (event.key === 'End') target = storyChapters.length - 1
    if (target === null) return
    event.preventDefault()
    selectChapter(storyChapters[target].id)
    const buttons = accordionRef.current?.querySelectorAll<HTMLButtonElement>('[data-accordion-trigger]')
    requestAnimationFrame(() => buttons?.[target]?.focus())
  }

  const currentBeat = storyBeats[activeBeat]

  return (
    <div className="xp4-stage">
      {/* Kinetic diagonal background stripe (Persona-inspired framing in site palette) */}
      <div className="xp4-slash-bg" aria-hidden="true" />

      {/* Minimal High-Impact Hero Strip + Particle Portrait */}
      <div className="xp4-hero">
        <div className="xp4-hero-copy">
          <div className="xp4-kicker-bar">
            <span className="xp4-skew-tag">ITB EE &apos;27</span>
            <span className="xp4-kicker-text">RTL · FPGA · ASIC · VERIFICATION</span>
          </div>

          <h2 id="background-title">The depth behind the builds.</h2>

          <p className="xp4-tagline">
            I design digital hardware and prove it works — from SystemVerilog simulation to live FPGA boards and routed silicon.
          </p>

          <div className="xp4-hero-actions">
            <a href={person.resumeUrl} className="xh-btn xh-btn-primary">
              <FileText size={16} aria-hidden="true" />
              <span>Résumé</span>
            </a>
            <a href={person.github} target="_blank" rel="noreferrer" className="xh-btn xh-btn-ghost">
              <Code size={16} aria-hidden="true" />
              <span>GitHub</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <a href={person.linkedin} target="_blank" rel="noreferrer" className="xh-btn xh-btn-ghost">
              <span>LinkedIn</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>

        <ParticlePortrait
          src="/photos/Foto%20DiBraga.jpeg"
          alt="Portrait of William Anthony"
          caption="WILLIAM // AUG '27"
        />
      </div>

      {/* Visual Story Chapters: Spiral Entrance + Persona Cut-In Image Accordion */}
      <div className="xp4-chapters" aria-labelledby="xp4-chapters-heading">
        <div className="xp4-bar-head">
          <h3 id="xp4-chapters-heading">
            <span className="xp4-skew-num">04</span>
            <span>Builds that tell the story.</span>
          </h3>
          {!reducedMotion ? (
            <button
              type="button"
              className="xp4-mini-btn"
              data-spiral-replay
              onClick={triggerSpiral}
            >
              <RotateCw size={14} aria-hidden="true" />
              <span>Spiral replay</span>
            </button>
          ) : null}
        </div>

        <div
          ref={accordionRef}
          className={`xp4-accordion ${spiralActive ? 'is-spiral-entering' : ''}`}
          role="region"
          aria-label="Four engineering story chapters"
        >
          {storyChapters.map((ch, index) => {
            const isOpen = activeId === ch.id
            return (
              <article
                key={ch.id}
                className={`xp4-panel ${isOpen ? 'is-open' : ''}`}
                style={{ '--p-idx': index } as React.CSSProperties}
                data-accordion-panel={ch.id}
              >
                <div className="xp4-panel-bg" aria-hidden="true">
                  {ch.image ? (
                    <img
                      src={ch.image.src}
                      alt=""
                      loading="eager"
                      decoding="async"
                    />
                  ) : (
                    <WaveformCutIn />
                  )}
                  <div className="xp4-panel-scrim" />
                </div>

                <button
                  type="button"
                  className="xp4-panel-trigger"
                  data-accordion-trigger
                  aria-expanded={isOpen}
                  aria-controls={`xp4-panel-body-${ch.id}`}
                  onClick={() => selectChapter(ch.id)}
                  onKeyDown={(event) => onChapterKey(event, index)}
                >
                  <span className="xp4-ch-num">{ch.num}</span>
                  <div className="xp4-ch-title-wrap">
                    <span className="xp4-ch-tag">{ch.tag}</span>
                    <h4>{ch.title}</h4>
                  </div>
                  <div className="xp4-ch-stat">
                    <strong>{ch.stat}</strong>
                    <span>{ch.statLabel}</span>
                  </div>
                </button>

                <div
                  id={`xp4-panel-body-${ch.id}`}
                  key={isOpen ? `${ch.id}-${cutInKey}` : ch.id}
                  className="xp4-panel-reveal"
                  hidden={!isOpen}
                >
                  <p className="xp4-reveal-story">{ch.story}</p>
                  <ul className="xp4-reveal-list">
                    {ch.proofs.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                  <a
                    href={ch.link.href}
                    className="xp4-reveal-link"
                    {...(ch.link.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                  >
                    <span>{ch.link.label}</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </article>
            )
          })}
        </div>
      </div>

      {/* Kinetic Story Beat Stepper (Zero Pill Clutter — Pure Visual Flow) */}
      <div className="xp4-flow" aria-labelledby="xp4-flow-heading">
        <div className="xp4-bar-head">
          <h3 id="xp4-flow-heading">
            <span className="xp4-skew-num">FLOW</span>
            <span>How a build comes alive.</span>
          </h3>
          {!reducedMotion ? (
            <button
              type="button"
              className="xp4-mini-btn"
              data-flow-play
              aria-pressed={isPlayingBeats}
              onClick={() => setIsPlayingBeats((v) => !v)}
            >
              {isPlayingBeats ? <Square size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{isPlayingBeats ? 'Stop' : 'Play sequence'}</span>
            </button>
          ) : null}
        </div>

        <div className="xp4-rail-wrap">
          <div
            className="xp4-rail-progress"
            style={{ '--beat-pct': `${(activeBeat / (storyBeats.length - 1)) * 100}%` } as React.CSSProperties}
            aria-hidden="true"
          />
          <ol className="xp4-beats" aria-label="Four engineering workflow stages">
            {storyBeats.map((beat, i) => {
              const isSelected = activeBeat === i
              return (
                <li key={beat.step}>
                  <button
                    type="button"
                    className={`xp4-beat-btn ${isSelected ? 'is-active' : ''}`}
                    data-beat-btn={beat.step}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setIsPlayingBeats(false)
                      setActiveBeat(i)
                    }}
                  >
                    <span className="xp4-beat-step">{beat.step}</span>
                    <strong>{beat.code}</strong>
                    <span className="xp4-beat-title">{beat.title}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>

        <div className="xp4-beat-stage" key={currentBeat.step} aria-live="polite">
          <span className="xp4-beat-badge">{currentBeat.step} // {currentBeat.code}</span>
          <p>{currentBeat.line}</p>
        </div>
      </div>
    </div>
  )
}
