import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { ArrowUpRight, Code, FileText, Layers, RotateCw } from 'lucide-react'
import { person } from '../../data/portfolio'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { ParticlePortrait } from './ParticlePortrait'

type EvidenceRow = {
  stage: 'Simulation' | 'Implementation' | 'Hardware Test' | 'Hardware Status'
  detail: string
  tone: 'sim' | 'impl' | 'hw' | 'note'
}

type ProofProject = {
  id: string
  indexLabel: string
  domain: string
  title: string
  headlineMetric: string
  image?: { src: string; alt: string; caption: string }
  problem: string
  built: string
  evidence: EvidenceRow[]
  stack: string[]
  link?: { label: string; href: string; external?: boolean }
}

const proofProjects: ProofProject[] = [
  {
    id: 'echoverb',
    indexLabel: '01',
    domain: 'RTL & Audio DSP · ZCU104 FPGA',
    title: 'EchoVerb — Shared-Arithmetic Audio DSP',
    headlineMetric: '−77% DSP · 24,000 sim samples · ZCU104 bring-up',
    image: {
      src: '/proof-of-work/MicroelectronicsFPGAEngineer.jpeg',
      alt: 'Xilinx ZCU104 Zynq UltraScale+ FPGA board used for EchoVerb hardware validation',
      caption: 'Xilinx ZCU104 FPGA validation board',
    },
    problem:
      'Running echo and reverberation as separate fixed-point pipelines duplicates multipliers and DSP slices on resource-limited FPGAs.',
    built:
      'Designed the synchronous SystemVerilog datapath and FSM controller at the Microelectronics Center of ITB to share arithmetic hardware across echo and reverb stages.',
    evidence: [
      {
        stage: 'Simulation',
        tone: 'sim',
        detail: 'Verified bit-identical outputs across 24,000 test samples with a self-checking testbench.',
      },
      {
        stage: 'Implementation',
        tone: 'impl',
        detail: 'Reduced FPGA DSP block usage by 77% through shared echo and reverberation arithmetic.',
      },
      {
        stage: 'Hardware Test',
        tone: 'hw',
        detail: 'Completed end-to-end bring-up on a Xilinx ZCU104 FPGA board with an I2S2 audio converter in two months.',
      },
    ],
    stack: ['SystemVerilog', 'Xilinx ZCU104', 'I2S2 Audio', 'Fixed-Point DSP'],
    link: { label: 'View role in résumé', href: person.resumeUrl },
  },
  {
    id: 'int8-gan',
    indexLabel: '02',
    domain: 'Digital ASIC · GF180MCU 180 nm',
    title: 'Signed INT8 GAN Accelerator (RTL-to-GDSII)',
    headlineMetric: '−77% buffer · 0 DRC/LVS · 9 STA corners',
    image: {
      src: '/GDSLayouting.png',
      alt: 'GF180MCU 180 nm physical GDSII layout of the Signed INT8 GAN Accelerator',
      caption: 'GF180MCU 180 nm routed physical layout',
    },
    problem:
      'Needed a compact signed INT8 compute fabric capable of generating a full 784-pixel image within open-source physical-design area and memory limits.',
    built:
      'Implemented a structural 4 × 4 processing-element array, SRAM buffers, controller, and serial host interface through LibreLane and OpenROAD sign-off (accepted at APSIPA ASC 2026).',
    evidence: [
      {
        stage: 'Simulation',
        tone: 'sim',
        detail: 'Bit-exact RTL and post-route verification across a complete 784-pixel image.',
      },
      {
        stage: 'Implementation',
        tone: 'impl',
        detail: '−77% result-buffer area, −24% die area, −18% estimated power, SRAM macros 11 → 9, 0.8 GOPS at 25 MHz (40 ns), 9 STA corners, 0 DRC/LVS/XOR/antenna violations.',
      },
      {
        stage: 'Hardware Status',
        tone: 'note',
        detail: 'Post-route simulation and physical sign-off only; not fabricated on physical silicon.',
      },
    ],
    stack: ['Verilog', 'GF180MCU', 'LibreLane', 'OpenROAD', 'STA / DRC / LVS'],
    link: { label: 'Read APSIPA / IEEE paper PDF', href: person.paperUrl, external: true },
  },
  {
    id: 'igor',
    indexLabel: '03',
    domain: 'FPGA + ASIC Proof · PERURI 2nd Place',
    title: 'IGOR — 8-Lane Robotics Neural Accelerator',
    headlineMetric: '138.32 µs @ 50 MHz · 98/98 UART bench tests',
    image: {
      src: '/projects/igor/robot-side.jpeg',
      alt: 'IGOR mobile robot prototype with onboard Cyclone V FPGA, Jetson, and four-wheel drive',
      caption: 'IGOR physical prototype (team iSeeDesignITB)',
    },
    problem:
      'Process 74 sensor and command inputs with deterministic latency on a mobile robot while keeping steering corrections bounded across Jetson, FPGA, and STM32.',
    built:
      'Developed and verified an eight-lane Verilog fixed-point neural accelerator on Cyclone V FPGA and contributed to an IHP 130 nm ASIC I/O-engine proof of concept.',
    evidence: [
      {
        stage: 'Simulation',
        tone: 'sim',
        detail: 'Verified 256 reference vectors with 0 output mismatches against the golden model.',
      },
      {
        stage: 'Implementation',
        tone: 'impl',
        detail: 'Deterministic 138.32 µs inference at 50 MHz on Cyclone V; IHP 130 nm ASIC covers I/O engine only (neural core stays on FPGA).',
      },
      {
        stage: 'Hardware Test',
        tone: 'hw',
        detail: 'Recorded 98 of 98 successful physical Jetson–FPGA UART requests on the prototype robot.',
      },
    ],
    stack: ['Verilog', 'Cyclone V FPGA', 'UART', 'IHP 130 nm', 'Fixed-Point'],
    link: { label: 'Open IGOR RTL Explorer', href: 'https://igor-rtl-explorer.vercel.app/', external: true },
  },
  {
    id: 'apb-spi',
    indexLabel: '04',
    domain: 'Design Verification · Tiny Tapeout',
    title: 'APB-Controlled SPI Master Verification',
    headlineMetric: 'SVA · Coverage · Reference Scoreboard · Python',
    problem:
      'An APB-controlled SPI master needed traceable requirement-to-test coverage across register access, CPOL/CPHA modes, bit ordering, resets, and back-to-back transfers.',
    built:
      'Built a specification-led SystemVerilog testbench with constrained stimulus, protocol monitors, SystemVerilog Assertions (SVA), functional coverage, an independent reference model, a self-checking scoreboard, and Python regressions.',
    evidence: [
      {
        stage: 'Simulation',
        tone: 'sim',
        detail: 'Automated Python regressions diagnosing assertion failures and scoreboard mismatches across corner cases.',
      },
      {
        stage: 'Implementation',
        tone: 'impl',
        detail: 'Delivered a consolidated verification report logging pass/fail results, coverage observations, identified bugs, and remaining gaps.',
      },
      {
        stage: 'Hardware Status',
        tone: 'note',
        detail: 'Simulation-based design verification engagement; no physical board bring-up in scope.',
      },
    ],
    stack: ['SystemVerilog', 'SVA', 'Functional Coverage', 'Scoreboard', 'Python'],
    link: { label: 'Explore projects on GitHub', href: person.github, external: true },
  },
]

const echoVerbStages = [
  {
    step: '01',
    name: 'I2S2 Audio Ingress',
    kind: 'Hardware Interface',
    tone: 'hw' as const,
    short: 'Serial PCM framing',
    detail:
      'Receives serial audio frames from the I2S2 converter and aligns them into the synchronous FPGA clock domain before processing.',
  },
  {
    step: '02',
    name: 'Shared Echo & Reverb ALU',
    kind: 'Implementation · −77% DSP',
    tone: 'impl' as const,
    short: 'Time-shared arithmetic',
    detail:
      'Reuses multiply-accumulate hardware across echo and reverberation taps in synthesizable SystemVerilog instead of instantiating duplicate DSP blocks.',
  },
  {
    step: '03',
    name: 'Synchronous FSM Controller',
    kind: 'Implementation',
    tone: 'impl' as const,
    short: 'Tap schedule & handshakes',
    detail:
      'Schedules sample-valid pulses, delay-line memory indexing, and feedback routing so both effects stay deterministic per audio frame.',
  },
  {
    step: '04',
    name: 'Self-Checking Testbench',
    kind: 'Simulation · 24,000 samples',
    tone: 'sim' as const,
    short: 'Bit-identical reference check',
    detail:
      'Compares RTL outputs sample-by-sample against the golden reference across 24,000 test samples before running synthesis.',
  },
  {
    step: '05',
    name: 'ZCU104 Board Validation',
    kind: 'Hardware Test · 2 months',
    tone: 'hw' as const,
    short: 'End-to-end FPGA bring-up',
    detail:
      'Synthesized and tested end-to-end on a Xilinx ZCU104 FPGA with an I2S2 converter to verify live hardware operation beyond simulation.',
  },
]

const workflowSteps = [
  {
    num: '01',
    title: 'Start from the specification and a golden reference',
    body: 'Before writing RTL, I define interfaces, fixed-point precision, and a software reference model in Python or MATLAB so every check has a deterministic target.',
  },
  {
    num: '02',
    title: 'Design for resource and timing constraints early',
    body: 'I look for arithmetic sharing, clean FSM handshakes, and compact memory layouts early—measuring DSP blocks, SRAM macros, area, and STA corners rather than guessing.',
  },
  {
    num: '03',
    title: 'Keep simulation, sign-off, and bench tests distinct',
    body: 'Self-checking scoreboards and SVA catch logic bugs in simulation; synthesis/STA checks physical feasibility; FPGA bring-up confirms real I/O behavior on hardware.',
  },
]

function VerificationDiagram() {
  return (
    <div className="xa-svg-diagram" role="img" aria-label="APB-Controlled SPI Master self-checking verification bench flow">
      <svg viewBox="0 0 420 180" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="12" y="16" width="116" height="44" rx="8" fill="#131c2b" stroke="#66d9d2" strokeOpacity="0.65" />
        <text x="70" y="34" textAnchor="middle" fill="#7ce8e1" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">CONSTRAINED</text>
        <text x="70" y="49" textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="Inter, sans-serif" fontWeight="600">APB Stimulus</text>

        <rect x="152" y="16" width="116" height="44" rx="8" fill="#192333" stroke="#ff6b35" strokeOpacity="0.75" />
        <text x="210" y="34" textAnchor="middle" fill="#ffb48a" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">DUT (RTL)</text>
        <text x="210" y="49" textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="Inter, sans-serif" fontWeight="600">SPI Master</text>

        <rect x="292" y="16" width="116" height="44" rx="8" fill="#131c2b" stroke="#66d9d2" strokeOpacity="0.65" />
        <text x="350" y="34" textAnchor="middle" fill="#7ce8e1" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">MONITORS + SVA</text>
        <text x="350" y="49" textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="Inter, sans-serif" fontWeight="600">CPOL / CPHA</text>

        <rect x="82" y="102" width="124" height="48" rx="8" fill="#101827" stroke="#94a3b8" strokeOpacity="0.45" />
        <text x="144" y="121" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">INDEPENDENT</text>
        <text x="144" y="137" textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="Inter, sans-serif" fontWeight="600">Reference Model</text>

        <rect x="234" y="102" width="144" height="48" rx="8" fill="#101827" stroke="#6ee7b7" strokeOpacity="0.6" />
        <text x="306" y="121" textAnchor="middle" fill="#6ee7b7" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">SELF-CHECKING</text>
        <text x="306" y="137" textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="Inter, sans-serif" fontWeight="600">Scoreboard &amp; Report</text>

        <path d="M128 38H152M268 38H292M70 60V126H82M350 60V82H306V102M206 126H234" stroke="#66d9d2" strokeOpacity="0.65" strokeWidth="1.6" />
      </svg>
    </div>
  )
}

export function AboutOverview() {
  const reducedMotion = useReducedMotion()
  const [activeProject, setActiveProject] = useState<string>(proofProjects[0].id)
  const [exploded, setExploded] = useState(false)
  const [spiralActive, setSpiralActive] = useState(false)
  const accordionRef = useRef<HTMLDivElement>(null)
  const spiralPlayedRef = useRef(false)
  const spiralTimerRef = useRef<number | null>(null)

  const triggerSpiralEntrance = () => {
    if (reducedMotion) return
    if (spiralTimerRef.current !== null) window.clearTimeout(spiralTimerRef.current)
    setSpiralActive(false)
    requestAnimationFrame(() => {
      setSpiralActive(true)
      spiralTimerRef.current = window.setTimeout(() => {
        setSpiralActive(false)
      }, 950)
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
          spiralTimerRef.current = window.setTimeout(() => setSpiralActive(false), 950)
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

  const onAccordionKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let target: number | null = null
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') target = (index + 1) % proofProjects.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') target = (index - 1 + proofProjects.length) % proofProjects.length
    else if (event.key === 'Home') target = 0
    else if (event.key === 'End') target = proofProjects.length - 1
    if (target === null) return
    event.preventDefault()
    setActiveProject(proofProjects[target].id)
    const buttons = accordionRef.current?.querySelectorAll<HTMLButtonElement>('[data-accordion-trigger]')
    requestAnimationFrame(() => buttons?.[target]?.focus())
  }

  return (
    <div className="xa-overview">
      <div className="xa-intro-grid">
        <div className="xa-intro-main">
          <div className="xa-intro-copy">
            <p className="xh-eyebrow">About · RTL, FPGA, ASIC &amp; Design Verification</p>
            <h2 id="background-title">The depth behind the builds.</h2>
            <p className="xa-lead">
              I am an Electrical and Electronics Engineering undergraduate at Institut Teknologi Bandung
              (expected graduation August 2027, available full-time September 2027). I write synthesizable
              RTL, build self-checking SystemVerilog verification environments, and take digital hardware
              through FPGA bring-up and open-source ASIC flows.
            </p>
            <ul className="xa-meta-list" aria-label="Key academic and engineering facts">
              <li>B.Eng. Electrical Engineering, ITB · GPA 3.70/4.00 (Rank 1 of 118)</li>
              <li>Focus: RTL Design, FPGA/ASIC Implementation, Design Verification</li>
              <li>Available full-time: September 2027</li>
            </ul>
          </div>

          <div className="xa-actions" aria-label="Verified profile and document links">
            <a href={person.resumeUrl} className="xh-btn xh-btn-primary">
              <FileText size={16} aria-hidden="true" />
              <span>View résumé</span>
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
            <a href={person.paperUrl} target="_blank" rel="noreferrer" className="xh-btn xh-btn-ghost">
              <span>APSIPA Paper PDF</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>

        <ParticlePortrait
          src="/photos/Foto%20DiBraga.jpeg"
          alt="Portrait of William Anthony in Bandung"
          caption="William Anthony · ITB EE '27"
        />
      </div>

      <div className="xa-block" aria-labelledby="xa-proof-heading">
        <div className="xa-block-head">
          <div>
            <p className="xa-kicker">Selected Proof of Work · Interactive Image Accordion</p>
            <h3 id="xa-proof-heading">Evidence separated by simulation, implementation, and hardware test.</h3>
          </div>
          <div className="xa-block-controls">
            <p className="xa-block-note">
              Click or use arrow keys to expand any project panel.
            </p>
            {!reducedMotion ? (
              <button
                type="button"
                className="xa-spiral-btn"
                data-spiral-replay
                onClick={triggerSpiralEntrance}
              >
                <RotateCw size={14} aria-hidden="true" />
                <span>Replay spiral entrance</span>
              </button>
            ) : null}
          </div>
        </div>

        <div
          ref={accordionRef}
          className={`xa-accordion ${spiralActive ? 'is-spiral-entering' : ''}`}
          role="region"
          aria-label="Selected hardware and verification projects"
        >
          {proofProjects.map((project, index) => {
            const isActive = activeProject === project.id
            return (
              <article
                key={project.id}
                className={`xa-acc-panel ${isActive ? 'is-active' : ''}`}
                style={{ '--acc-index': index } as React.CSSProperties}
                data-accordion-panel={project.id}
              >
                <button
                  type="button"
                  className="xa-acc-trigger"
                  data-accordion-trigger
                  aria-expanded={isActive}
                  aria-controls={`xa-acc-body-${project.id}`}
                  onClick={() => setActiveProject(project.id)}
                  onKeyDown={(event) => onAccordionKey(event, index)}
                >
                  <div className="xa-acc-visual" aria-hidden="true">
                    {project.image ? (
                      <img src={project.image.src} alt="" loading="lazy" decoding="async" />
                    ) : (
                      <VerificationDiagram />
                    )}
                    <div className="xa-acc-scrim" />
                  </div>

                  <div className="xa-acc-head-copy">
                    <span className="xa-acc-index">{project.indexLabel}</span>
                    <span className="xa-acc-domain">{project.domain}</span>
                    <h4>{project.title}</h4>
                    <span className="xa-acc-metric">{project.headlineMetric}</span>
                  </div>
                </button>

                <div
                  id={`xa-acc-body-${project.id}`}
                  className="xa-acc-body"
                  hidden={!isActive}
                >
                  <div className="xa-acc-body-inner">
                    {project.image ? (
                      <figure className="xa-acc-figure">
                        <img src={project.image.src} alt={project.image.alt} loading="eager" decoding="async" />
                        <figcaption>{project.image.caption}</figcaption>
                      </figure>
                    ) : (
                      <div className="xa-acc-figure xa-acc-figure--svg">
                        <VerificationDiagram />
                      </div>
                    )}

                    <div className="xa-acc-details">
                      <p className="xa-card-problem">
                        <strong>Problem:</strong> {project.problem}
                      </p>
                      <p className="xa-card-built">
                        <strong>What I built:</strong> {project.built}
                      </p>

                      <dl className="xa-evidence-list">
                        {project.evidence.map((row) => (
                          <div key={row.stage} className="xa-evidence-row">
                            <dt>
                              <span className={`xa-stage-pill is-${row.tone}`}>{row.stage}</span>
                            </dt>
                            <dd>{row.detail}</dd>
                          </div>
                        ))}
                      </dl>

                      <div className="xa-card-footer">
                        <ul className="xa-card-stack" aria-label={`${project.title} tools`}>
                          {project.stack.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                        {project.link ? (
                          <a
                            href={project.link.href}
                            className="xa-card-link"
                            {...(project.link.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                          >
                            <span>{project.link.label}</span>
                            <ArrowUpRight size={14} aria-hidden="true" />
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>

      <div className="xa-exploded-wrap" aria-labelledby="xa-exploded-heading">
        <div className="xa-exploded-head">
          <div>
            <p className="xa-kicker">Interactive Architecture Inspection · Exploded View</p>
            <h3 id="xa-exploded-heading">EchoVerb RTL-to-ZCU104 signal and verification path</h3>
            <p className="xa-exploded-sub">
              Inspect how the shared-arithmetic datapath connects I2S2 audio ingress, FSM scheduling,
              24,000-sample self-checking simulation, and ZCU104 hardware validation.
            </p>
          </div>
          <button
            type="button"
            className="xa-exploded-toggle"
            data-exploded-toggle
            aria-expanded={exploded}
            aria-controls="xa-echoverb-stages"
            onClick={() => setExploded((prev) => !prev)}
          >
            <Layers size={16} aria-hidden="true" />
            <span>{exploded ? 'Collapse pipeline view' : 'Explode pipeline stages'}</span>
          </button>
        </div>

        <ol
          id="xa-echoverb-stages"
          className={`xa-pipeline ${exploded ? 'is-exploded' : ''}`}
          aria-label="EchoVerb five-stage hardware and verification pipeline"
        >
          {echoVerbStages.map((stage) => (
            <li key={stage.step} className="xa-stage">
              <div className="xa-stage-top">
                <span className="xa-stage-step">{stage.step}</span>
                <span className={`xa-stage-pill is-${stage.tone}`}>{stage.kind}</span>
              </div>
              <h4>{stage.name}</h4>
              <p className="xa-stage-short">{stage.short}</p>
              <p className="xa-stage-detail">{stage.detail}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="xa-workflow" aria-labelledby="xa-workflow-heading">
        <div className="xa-block-head">
          <div>
            <p className="xa-kicker">How I work</p>
            <h3 id="xa-workflow-heading">From specification to measurable hardware behavior.</h3>
          </div>
        </div>
        <ol className="xa-workflow-grid">
          {workflowSteps.map((step) => (
            <li key={step.num} className="xa-workflow-card">
              <span className="xa-workflow-num">{step.num}</span>
              <h4>{step.title}</h4>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
