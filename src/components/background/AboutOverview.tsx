import { useState } from 'react'
import { ArrowUpRight, Code, FileText, Layers } from 'lucide-react'
import { person } from '../../data/portfolio'

type EvidenceRow = {
  stage: 'Simulation' | 'Implementation' | 'Hardware Test' | 'Hardware Status'
  detail: string
  tone: 'sim' | 'impl' | 'hw' | 'note'
}

type ProofProject = {
  id: string
  domain: string
  title: string
  problem: string
  built: string
  evidence: EvidenceRow[]
  stack: string[]
  link?: { label: string; href: string; external?: boolean }
}

const proofProjects: ProofProject[] = [
  {
    id: 'echoverb',
    domain: 'RTL & Audio DSP · ZCU104 FPGA',
    title: 'EchoVerb — Shared-Arithmetic Audio DSP',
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
    domain: 'Digital ASIC · GF180MCU 180 nm',
    title: 'Signed INT8 GAN Accelerator (RTL-to-GDSII)',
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
    id: 'apb-spi',
    domain: 'Design Verification · Tiny Tapeout',
    title: 'APB-Controlled SPI Master Verification',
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

export function AboutOverview() {
  const [exploded, setExploded] = useState(false)

  return (
    <div className="xa-overview">
      <div className="xa-intro">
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

      <div className="xa-block" aria-labelledby="xa-proof-heading">
        <div className="xa-block-head">
          <div>
            <p className="xa-kicker">Selected proof of work</p>
            <h3 id="xa-proof-heading">Evidence separated by simulation, implementation, and hardware test.</h3>
          </div>
          <p className="xa-block-note">
            Every metric below comes from recorded simulation runs, physical sign-off reports, or FPGA bench validation.
          </p>
        </div>

        <div className="xa-proof-grid">
          {proofProjects.map((project) => (
            <article key={project.id} className="xa-proof-card">
              <p className="xa-card-domain">{project.domain}</p>
              <h4>{project.title}</h4>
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
            </article>
          ))}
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
