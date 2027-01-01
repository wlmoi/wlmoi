import { useCallback, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { ArrowUpRight, CheckCircle2, ChevronDown, FileText, Gamepad2, Volume2, VolumeX, Zap } from 'lucide-react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { playKeyTick, playReceiveChime, playSendPop } from '../../lib/chatSound'

const PDF_HREF = '/evidence/William-Anthony-FPGA-PULPissimo.pdf'

type StageData = {
  id: 'fpga' | 'riscv' | 'leadership'
  num: string
  cartLabel: string
  title: string
  duration: string
  badge: string
  summary: string
  skills: string[]
}

const STAGES: StageData[] = [
  {
    id: 'fpga',
    num: '01',
    cartLabel: 'FPGA RTL',
    title: 'RTL Design and FPGA Validation',
    duration: '2 Months',
    badge: 'FPGA BRING-UP',
    summary:
      'Architected a pipelined SystemVerilog signal-processing datapath with self-checking simulation and closed timing through live FPGA hardware bring-up.',
    skills: [
      'SystemVerilog',
      'RTL Microarchitecture',
      'Datapath and FSM Design',
      'Fixed-Point Arithmetic',
      'Pipelining and Resource Optimization',
      'Self-Checking Verification',
      'Timing Closure and FPGA Bring-Up',
    ],
  },
  {
    id: 'riscv',
    num: '02',
    cartLabel: 'RISC-V SoC',
    title: 'RISC-V SoC Integration',
    duration: '3 Months',
    badge: 'PULPISSIMO SOC',
    summary:
      'Integrated the hardware accelerator into a PULPissimo RISC-V system with memory-mapped control, DMA data movement, embedded firmware, and system-level checks.',
    skills: [
      'PULPissimo Integration',
      'Hardware-Software Co-Design',
      'Hardware Accelerator Integration',
      'Memory-Mapped Interfaces',
      'DMA-Based Data Movement',
      'Embedded Firmware',
      'System-Level Verification',
    ],
  },
  {
    id: 'leadership',
    num: '03',
    cartLabel: 'LEADERSHIP',
    title: 'Technical Leadership and Knowledge Transfer',
    duration: '4 Engineers Trained',
    badge: '4 ENGINEERS TRAINED',
    summary:
      'Authored structured engineering documentation and trained four engineers across divisions on verification methodology, hardware bring-up, and troubleshooting.',
    skills: [
      'Engineering Documentation',
      'Cross-Division Technical Training',
      'Verification Methodology',
      'Hardware Bring-Up and Troubleshooting',
    ],
  },
]

function StagePixelVisual({
  stageId,
  pulseKey,
  reducedMotion,
}: {
  stageId: StageData['id']
  pulseKey: number
  reducedMotion: boolean
}) {
  const animClass = reducedMotion ? '' : 'is-animated'

  if (stageId === 'fpga') {
    return (
      <svg
        key={`fpga-${pulseKey}`}
        className={`xsh-lcd-svg ${animClass}`}
        viewBox="0 0 420 176"
        fill="none"
        role="img"
        aria-label="Conceptual RTL datapath, FSM, and FPGA validation diagram"
      >
        {/* Subtle pixel grid */}
        <defs>
          <pattern id="xsh-grid-1" width="12" height="12" patternUnits="userSpaceOnUse">
            <path d="M 12 0 L 0 0 0 12" fill="none" stroke="rgba(102,217,210,0.08)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="420" height="176" fill="url(#xsh-grid-1)" />

        {/* Signal bus traces */}
        <path className="xsh-wire" d="M 68 88 H 124 M 204 88 H 256 M 332 88 H 374" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="4 4" />
        <path className="xsh-wire xsh-wire--orange" d="M 164 42 V 62 M 294 114 V 138 H 164 V 114" stroke="#ff6b35" strokeWidth="2" strokeDasharray="4 4" />

        {/* Animated signal pulses */}
        {!reducedMotion ? (
          <>
            <rect className="xsh-packet xsh-packet--1" x="68" y="83" width="10" height="10" rx="2" fill="#ff6b35" />
            <rect className="xsh-packet xsh-packet--2" x="204" y="83" width="10" height="10" rx="2" fill="#38bdf8" />
          </>
        ) : null}

        {/* Block 1: Input / Clock */}
        <rect x="16" y="64" width="52" height="48" rx="4" fill="#101c2d" stroke="#38bdf8" strokeWidth="2" />
        <text x="42" y="85" textAnchor="middle" fill="#e2f3ff" fontSize="9" fontWeight="700">RTL IN</text>
        <text x="42" y="100" textAnchor="middle" fill="#38bdf8" fontSize="7.5">FIX-PT</text>

        {/* Block 2: Pipelined Datapath */}
        <rect x="124" y="62" width="80" height="52" rx="4" fill="#182234" stroke="#ff6b35" strokeWidth="2.4" />
        <text x="164" y="83" textAnchor="middle" fill="#fff4ec" fontSize="9.5" fontWeight="700">DATAPATH</text>
        <text x="164" y="98" textAnchor="middle" fill="#ff9868" fontSize="7.5">PIPELINE + FSM</text>

        {/* Top FSM tag */}
        <rect x="132" y="18" width="64" height="24" rx="3" fill="#101c2d" stroke="#ff6b35" strokeWidth="1.6" />
        <text x="164" y="33" textAnchor="middle" fill="#ffb47e" fontSize="8" fontWeight="700">SV CTRL</text>

        {/* Block 3: Self-Checking Bench */}
        <rect x="256" y="62" width="76" height="52" rx="4" fill="#101c2d" stroke="#38bdf8" strokeWidth="2" />
        <text x="294" y="83" textAnchor="middle" fill="#e2f3ff" fontSize="9" fontWeight="700">SELF-CHK</text>
        <text x="294" y="98" textAnchor="middle" fill="#66d9d2" fontSize="7.5">VERIF PASS</text>

        {/* Block 4: FPGA Board */}
        <rect x="374" y="58" width="34" height="60" rx="4" fill="#192838" stroke="#66d9d2" strokeWidth="2" />
        <rect x="383" y="72" width="16" height="16" rx="2" fill="#ff6b35" />
        <text x="391" y="106" textAnchor="middle" fill="#66d9d2" fontSize="7.5" fontWeight="700">FPGA</text>

        {/* Bottom feedback loop label */}
        <text x="228" y="154" textAnchor="middle" fill="#9fb0c2" fontSize="8">TIMING CLOSURE &amp; HARDWARE BRING-UP LOOP</text>
      </svg>
    )
  }

  if (stageId === 'riscv') {
    return (
      <svg
        key={`riscv-${pulseKey}`}
        className={`xsh-lcd-svg ${animClass}`}
        viewBox="0 0 420 176"
        fill="none"
        role="img"
        aria-label="Conceptual PULPissimo RISC-V SoC, DMA, and hardware accelerator diagram"
      >
        <defs>
          <pattern id="xsh-grid-2" width="12" height="12" patternUnits="userSpaceOnUse">
            <path d="M 12 0 L 0 0 0 12" fill="none" stroke="rgba(56,189,248,0.08)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="420" height="176" fill="url(#xsh-grid-2)" />

        {/* Central SoC Bus Bar */}
        <rect x="36" y="78" width="348" height="20" rx="3" fill="rgba(56, 189, 248, 0.14)" stroke="#38bdf8" strokeWidth="1.8" />
        <text x="210" y="91" textAnchor="middle" fill="#bae6fd" fontSize="8.5" fontWeight="700" letterSpacing="1.2">
          MEMORY-MAPPED INTERCONNECT &amp; DMA FABRIC
        </text>

        {/* Vertical taps */}
        <path className="xsh-wire" d="M 92 58 V 78 M 210 58 V 78 M 328 58 V 78" stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="3 3" />
        <path className="xsh-wire xsh-wire--orange" d="M 148 98 V 120 M 276 98 V 120" stroke="#ff6b35" strokeWidth="2.2" strokeDasharray="3 3" />

        {!reducedMotion ? (
          <>
            <rect className="xsh-packet xsh-packet--bus1" x="48" y="83" width="14" height="10" rx="2" fill="#ff6b35" />
            <rect className="xsh-packet xsh-packet--bus2" x="356" y="83" width="14" height="10" rx="2" fill="#66d9d2" />
          </>
        ) : null}

        {/* Top row: RISC-V Core, DMA Engine, SRAM */}
        <rect x="44" y="16" width="96" height="42" rx="4" fill="#122034" stroke="#38bdf8" strokeWidth="2" />
        <text x="92" y="34" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="700">RISC-V CORE</text>
        <text x="92" y="48" textAnchor="middle" fill="#7dd3fc" fontSize="7.5">PULPISSIMO FW</text>

        <rect x="164" y="16" width="92" height="42" rx="4" fill="#122034" stroke="#66d9d2" strokeWidth="2" />
        <text x="210" y="34" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="700">DMA ENGINE</text>
        <text x="210" y="48" textAnchor="middle" fill="#66d9d2" fontSize="7.5">DATA MOVEMENT</text>

        <rect x="280" y="16" width="96" height="42" rx="4" fill="#122034" stroke="#38bdf8" strokeWidth="2" />
        <text x="328" y="34" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="700">SOC MEMORY</text>
        <text x="328" y="48" textAnchor="middle" fill="#7dd3fc" fontSize="7.5">SHARED BUFFERS</text>

        {/* Bottom row: Accelerator & System Verification */}
        <rect x="76" y="120" width="144" height="42" rx="4" fill="#1d1b28" stroke="#ff6b35" strokeWidth="2.4" />
        <text x="148" y="138" textAnchor="middle" fill="#fff4ec" fontSize="9.5" fontWeight="700">HW ACCELERATOR</text>
        <text x="148" y="152" textAnchor="middle" fill="#ff9868" fontSize="7.5">HW-SW CO-DESIGN IP</text>

        <rect x="236" y="120" width="112" height="42" rx="4" fill="#122034" stroke="#66d9d2" strokeWidth="2" />
        <text x="292" y="138" textAnchor="middle" fill="#e2f3ff" fontSize="9" fontWeight="700">SYS VERIF</text>
        <text x="292" y="152" textAnchor="middle" fill="#66d9d2" fontSize="7.5">END-TO-END CHECK</text>
      </svg>
    )
  }

  return (
    <svg
      key={`lead-${pulseKey}`}
      className={`xsh-lcd-svg ${animClass}`}
      viewBox="0 0 420 176"
      fill="none"
      role="img"
      aria-label="Conceptual technical documentation and cross-division training of four engineers"
    >
      <defs>
        <pattern id="xsh-grid-3" width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M 12 0 L 0 0 0 12" fill="none" stroke="rgba(255,107,53,0.08)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="420" height="176" fill="url(#xsh-grid-3)" />

      {/* Fan-out traces from playbook hub to 4 engineer nodes */}
      <path
        className="xsh-wire xsh-wire--orange"
        d="M 210 68 V 92 M 66 92 H 354 M 66 92 V 114 M 162 92 V 114 M 258 92 V 114 M 354 92 V 114"
        stroke="#ff6b35"
        strokeWidth="2.2"
        strokeDasharray="4 4"
      />

      {!reducedMotion ? (
        <>
          <circle className="xsh-fan-dot xsh-fan-dot--l" cx="210" cy="92" r="4.5" fill="#38bdf8" />
          <circle className="xsh-fan-dot xsh-fan-dot--r" cx="210" cy="92" r="4.5" fill="#ff9868" />
        </>
      ) : null}

      {/* Top Hub: Playbook & Methodology */}
      <rect x="98" y="16" width="224" height="52" rx="5" fill="#182234" stroke="#ff6b35" strokeWidth="2.4" />
      <text x="210" y="37" textAnchor="middle" fill="#fff4ec" fontSize="10" fontWeight="700">DOCS &amp; VERIF METHODOLOGY</text>
      <text x="210" y="53" textAnchor="middle" fill="#66d9d2" fontSize="8">BRING-UP &amp; TROUBLESHOOTING PLAYBOOK</text>

      {/* 4 Engineer Nodes */}
      {[
        { x: 26, label: 'ENG 01', sub: 'RTL FLOW' },
        { x: 122, label: 'ENG 02', sub: 'VERIF' },
        { x: 218, label: 'ENG 03', sub: 'SOC BUS' },
        { x: 314, label: 'ENG 04', sub: 'BRING-UP' },
      ].map((eng) => (
        <g key={eng.label}>
          <rect x={eng.x} y="114" width="80" height="46" rx="4" fill="#101c2d" stroke="#38bdf8" strokeWidth="1.9" />
          <circle cx={eng.x + 68} cy="124" r="4" fill="#66d9d2" />
          <text x={eng.x + 38} y="135" textAnchor="middle" fill="#e2f3ff" fontSize="9" fontWeight="700">{eng.label}</text>
          <text x={eng.x + 38} y="149" textAnchor="middle" fill="#ff9868" fontSize="7.5">{eng.sub}</text>
        </g>
      ))}
    </svg>
  )
}

export function SiliconHandheld() {
  const reducedMotion = useReducedMotion()
  const [isOpen, setIsOpen] = useState(false)
  const [stageIdx, setStageIdx] = useState(0)
  const [visited, setVisited] = useState<number[]>([0])
  const [activeSkillIdx, setActiveSkillIdx] = useState(0)
  const [pulseKey, setPulseKey] = useState(0)
  const [soundOn, setSoundOn] = useState(false)

  const stage = STAGES[stageIdx]
  const allCleared = visited.length === STAGES.length

  const selectStage = useCallback(
    (nextIndex: number) => {
      const wrapped = (nextIndex + STAGES.length) % STAGES.length
      setStageIdx(wrapped)
      setActiveSkillIdx(0)
      setPulseKey((k) => k + 1)
      setVisited((prev) => (prev.includes(wrapped) ? prev : [...prev, wrapped]))
      playSendPop(soundOn)
    },
    [soundOn],
  )

  const triggerPulse = useCallback(() => {
    setPulseKey((k) => k + 1)
    playReceiveChime(soundOn)
  }, [soundOn])

  const stepSkill = useCallback(
    (delta: number) => {
      setActiveSkillIdx((prev) => (prev + delta + stage.skills.length) % stage.skills.length)
      playKeyTick(soundOn)
    },
    [soundOn, stage.skills.length],
  )

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      selectStage(index + 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      selectStage(index - 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      selectStage(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      selectStage(STAGES.length - 1)
    }
  }

  return (
    <section className={`xsh-wrap ${isOpen ? 'is-open' : 'is-compact'}`} aria-labelledby="xsh-heading">
      <div className="xsh-compact-bar">
        <div className="xsh-compact-info">
          <span className="xsh-compact-icon" aria-hidden="true"><Gamepad2 size={18} /></span>
          <div>
            <p className="xh-eyebrow">WA-01 Silicon Deck • 3 Stages</p>
            <h3 id="xsh-heading" className="xsh-heading">
              FPGA to RISC-V <span>Interactive Console</span>
            </h3>
            <p className="xsh-compact-meta">2 Mo FPGA RTL • 3 Mo PULPissimo RISC-V • 4 Engineers Trained</p>
          </div>
        </div>

        <div className="xsh-compact-actions">
          {/* Always directly accessible PDF CTA — zero interaction required */}
          <a
            href={PDF_HREF}
            target="_blank"
            rel="noreferrer"
            className="xsh-pdf-direct"
          >
            <FileText size={15} aria-hidden="true" />
            <span>Read PDF</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>

          <button
            type="button"
            className="xsh-launch-btn"
            aria-expanded={isOpen}
            aria-controls="xsh-console-body"
            onClick={() => {
              const next = !isOpen
              setIsOpen(next)
              if (next) playSendPop(soundOn)
            }}
          >
            <span>{isOpen ? 'Close Console' : 'Open Console'}</span>
            <ChevronDown size={15} className="xsh-launch-chev" aria-hidden="true" />
          </button>
        </div>
      </div>

      {isOpen ? (
      <div id="xsh-console-body" className="xsh-console" role="region" aria-label="WA-01 Handheld FPGA to RISC-V Showcase Console">
        {/* Top Cartridge Slot Selector */}
        <div className="xsh-cart-rail" role="tablist" aria-label="Select engineering stage cartridge">
          {STAGES.map((item, idx) => {
            const isSelected = idx === stageIdx
            const isDone = visited.includes(idx)
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`xsh-tab-${item.id}`}
                aria-selected={isSelected}
                aria-controls={`xsh-panel-${item.id}`}
                tabIndex={isSelected ? 0 : -1}
                className={`xsh-cart ${isSelected ? 'is-active' : ''}`}
                onClick={() => selectStage(idx)}
                onKeyDown={(e) => onTabKeyDown(e, idx)}
              >
                <span className="xsh-cart-grip" aria-hidden="true" />
                <span className="xsh-cart-num">STAGE {item.num}</span>
                <strong>{item.cartLabel}</strong>
                <small>{item.duration}</small>
                {isDone ? <CheckCircle2 size={13} className="xsh-cart-check" aria-hidden="true" /> : null}
              </button>
            )
          })}
        </div>

        {/* Main Handheld Body: Left D-Pad | Center LCD Screen | Right A/B Action Deck */}
        <div className="xsh-body">
          {/* Left Tactile Controller: Power LED + D-Pad */}
          <div className="xsh-side xsh-side--left">
            <div className="xsh-led-row">
              <span className="xsh-led" aria-hidden="true" />
              <span>PWR • NDA-SAFE</span>
            </div>

            <div className="xsh-dpad" role="group" aria-label="Console directional controls">
              <button
                type="button"
                className="xsh-dpad-btn xsh-dpad-up"
                onClick={() => stepSkill(-1)}
                aria-label="Highlight previous capability"
                title="Previous skill"
              >
                ▲
              </button>
              <button
                type="button"
                className="xsh-dpad-btn xsh-dpad-left"
                onClick={() => selectStage(stageIdx - 1)}
                aria-label="Previous engineering stage"
                title="Previous stage"
              >
                ◀
              </button>
              <span className="xsh-dpad-center" aria-hidden="true" />
              <button
                type="button"
                className="xsh-dpad-btn xsh-dpad-right"
                onClick={() => selectStage(stageIdx + 1)}
                aria-label="Next engineering stage"
                title="Next stage"
              >
                ▶
              </button>
              <button
                type="button"
                className="xsh-dpad-btn xsh-dpad-down"
                onClick={() => stepSkill(1)}
                aria-label="Highlight next capability"
                title="Next skill"
              >
                ▼
              </button>
            </div>

            <p className="xsh-side-hint">◀ ▶ Stage • ▲ ▼ Skill</p>
          </div>

          {/* Center LCD Bezel & Screen */}
          <div
            id={`xsh-panel-${stage.id}`}
            role="tabpanel"
            aria-labelledby={`xsh-tab-${stage.id}`}
            className="xsh-bezel"
          >
            <div className="xsh-bezel-head">
              <span className="xsh-model-tag">WA-01 SILICON DECK</span>
              <span className={`xsh-achieve-pill ${allCleared ? 'is-complete' : ''}`}>
                {allCleared ? 'ALL 3 STAGES EXPLORED' : `STAGE ${stage.num} OF 03 • ${stage.badge}`}
              </span>
              <button
                type="button"
                className="xsh-sound-toggle"
                onClick={() => {
                  const next = !soundOn
                  setSoundOn(next)
                  if (next) playReceiveChime(true)
                }}
                aria-label={soundOn ? 'Mute retro console audio' : 'Enable retro console audio'}
                title={soundOn ? 'Audio: ON' : 'Audio: OFF'}
              >
                {soundOn ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
              </button>
            </div>

            <div className="xsh-screen" key={stage.id}>
              <div className="xsh-screen-meta">
                <div>
                  <span className="xsh-stage-code">STAGE {stage.num}</span>
                  <h4>{stage.title}</h4>
                </div>
                <span className="xsh-duration-badge">{stage.duration}</span>
              </div>

              <div className="xsh-diagram-frame">
                <StagePixelVisual stageId={stage.id} pulseKey={pulseKey} reducedMotion={reducedMotion} />
              </div>

              <p className="xsh-screen-summary">{stage.summary}</p>

              <ul className="xsh-skills" aria-label={`${stage.title} engineering capabilities`}>
                {stage.skills.map((skill, idx) => (
                  <li key={skill}>
                    <button
                      type="button"
                      className={idx === activeSkillIdx ? 'is-focused' : ''}
                      onClick={() => {
                        setActiveSkillIdx(idx)
                        playKeyTick(soundOn)
                      }}
                    >
                      {skill}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Tactile Controller: A (Pulse) & B (Next Stage) + Speaker Grille */}
          <div className="xsh-side xsh-side--right">
            <div className="xsh-ab-group">
              <button
                type="button"
                className="xsh-ab-btn xsh-ab-btn--a"
                onClick={triggerPulse}
                aria-label="Trigger signal propagation pulse"
              >
                <Zap size={16} aria-hidden="true" />
                <span>A</span>
              </button>
              <button
                type="button"
                className="xsh-ab-btn xsh-ab-btn--b"
                onClick={() => selectStage(stageIdx + 1)}
                aria-label="Advance to next stage"
              >
                <span>B</span>
              </button>
            </div>

            <div className="xsh-ab-labels" aria-hidden="true">
              <span>A: Signal Pulse</span>
              <span>B: Next Stage</span>
            </div>

            <div className="xsh-grille" aria-hidden="true">
              <i /><i /><i /><i /><i />
            </div>
          </div>
        </div>

        {/* Bottom Console Status Strip */}
        <div className="xsh-footer">
          <div className="xsh-progress-dots" aria-label={`Explored ${visited.length} of ${STAGES.length} stages`}>
            {STAGES.map((item, idx) => (
              <span
                key={item.id}
                className={`xsh-dot ${idx === stageIdx ? 'is-current' : ''} ${visited.includes(idx) ? 'is-seen' : ''}`}
              >
                {item.num}
              </span>
            ))}
          </div>

          <span className="xsh-nda-note">Conceptual architecture only • Internal RTL &amp; register maps kept private</span>

          <a href={PDF_HREF} target="_blank" rel="noreferrer" className="xsh-footer-pdf">
            Open full PDF <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>
      </div>
      ) : null}
    </section>
  )
}
