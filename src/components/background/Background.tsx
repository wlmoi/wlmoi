import { Suspense, lazy, useEffect, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { ChevronDown, X } from 'lucide-react'
import { capabilities, skillGroups } from '../../data/portfolio'
import { ExperienceCarousel } from '../experience/ExperienceCarousel'
import { OrganizationExperience } from '../experience/OrganizationExperience'
import { CircuitExplorer } from '../three/CircuitExplorer'
import { CredlyBadges } from '../profile/CredlyBadges'
import { EvidenceLibrary } from '../profile/EvidenceLibrary'
import { ProfileSection } from '../profile/ProfileSection'
import { AboutOverview } from './AboutOverview'

const HeroStage = lazy(() => import('../three/HeroStage').then((module) => ({ default: module.HeroStage })))

const tabs = [
  { id: 'certifications', label: 'Certifications', blurb: 'Verified Credly digital badges, earning criteria, and credential archive.' },
  { id: 'expertise', label: 'Expertise', blurb: 'Digital hardware and verification toolchains, plus the interactive skills keyboard.' },
  { id: 'experience', label: 'Experience', blurb: 'Research, internship, and laboratory teaching roles.' },
  { id: 'schematics', label: 'Circuits', blurb: 'An atlas of circuits I have simulated and studied.' },
  { id: 'organizations', label: 'Community', blurb: 'Teaching, leadership, and student organizations.' },
  { id: 'profile', label: 'Education', blurb: 'ITB coursework, roles of interest, languages, and field photos.' },
  { id: 'evidence', label: 'Evidence', blurb: 'Reports, recommendations, and original engineering records.' },
] as const
type TabId = (typeof tabs)[number]['id']

function Expertise() {
  return (
    <div className="xb-expertise">
      <div className="xb-capabilities">
        <div className="xb-accordion">
          {capabilities.map((capability) => (
            <details key={capability.id} id={`capability-${capability.id}`} open={capability.id === 'asic'}>
              <summary><span>{capability.title}</span><small>Inspect</small></summary>
              <p>{capability.summary}</p>
              <div className="xb-chips">{[...capability.tools, ...capability.methods].map((item) => <span key={item} className="info-chip">{item}</span>)}</div>
            </details>
          ))}
        </div>
      </div>
      <div className="xb-keyboard">
        <Suspense fallback={<div className="xe-loading" aria-hidden="true" />}><HeroStage /></Suspense>
      </div>
      <details className="xb-skills">
        <summary>Show every skill and tool <ChevronDown size={14} aria-hidden="true" /></summary>
        <div className="xb-skills-grid">
          {Object.entries(skillGroups).map(([group, skills]) => (
            <div key={group}>
              <p className="eyebrow">{group}</p>
              <p>{skills.join(', ')}</p>
            </div>
          ))}
        </div>
      </details>
    </div>
  )
}

function Clip({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`xb-clip ${open ? 'is-open' : ''}`}>
      <div className="xb-clip-body">{children}</div>
      <button type="button" className="xb-clip-toggle" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {open ? 'Show less' : 'Show everything'} <ChevronDown size={14} aria-hidden="true" />
      </button>
    </div>
  )
}

export function Background() {
  // Compact by default unless visitor clicks a topic tab or arrives via hash
  const [active, setActive] = useState<TabId | null>(null)

  useEffect(() => {
    const fromHash = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1))
      const match = tabs.find(
        (tab) =>
          hash === tab.id ||
          hash.startsWith(`${tab.id}-`) ||
          (tab.id === 'expertise' && hash.startsWith('capability-')),
      )
      if (match) {
        setActive(match.id)
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            const target = document.getElementById(hash) ?? document.getElementById('xb-depth-tabs') ?? document.getElementById('background')
            target?.scrollIntoView({ block: 'start' })
          }),
        )
      }
    }
    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [])

  const onKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let target: number | null = null
    if (event.key === 'ArrowRight') target = (index + 1) % tabs.length
    else if (event.key === 'ArrowLeft') target = (index - 1 + tabs.length) % tabs.length
    else if (event.key === 'Home') target = 0
    else if (event.key === 'End') target = tabs.length - 1
    if (target === null) return
    event.preventDefault()
    setActive(tabs[target].id)
    const list = event.currentTarget.parentElement
    requestAnimationFrame(() => list?.querySelectorAll<HTMLElement>('[role="tab"]')[target]?.focus())
  }

  const current = active ? tabs.find((tab) => tab.id === active) ?? null : null

  return (
    <section id="background" className="xb-section" aria-labelledby="background-title">
      <div className="xb-shell">
        <AboutOverview />

        <div id="xb-depth-tabs" className="xb-archive-block">
          <header className="xb-head">
            <div>
              <p className="xa-kicker">Explore deeper on demand</p>
              <h3>Credentials, experience, and records.</h3>
              {current ? <p className="xb-blurb">{current.blurb}</p> : null}
            </div>
            <div className="xb-tabs-wrap">
              <div className="xb-tabs" role="tablist" aria-label="Background and credential topics">
                {tabs.map((tab, index) => {
                  const selected = active === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      id={`xb-tab-${tab.id}`}
                      aria-selected={selected}
                      aria-controls={selected ? 'xb-panel' : undefined}
                      tabIndex={selected || (active === null && index === 0) ? 0 : -1}
                      onClick={() => setActive((prev) => (prev === tab.id ? null : tab.id))}
                      onKeyDown={(event) => onKey(event, index)}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>
              {active ? (
                <button
                  type="button"
                  className="xb-close-drawer"
                  onClick={() => setActive(null)}
                  aria-label="Collapse open archive tab"
                >
                  <X size={14} aria-hidden="true" />
                  <span>Collapse</span>
                </button>
              ) : null}
            </div>
          </header>

          {active ? (
            <div id="xb-panel" role="tabpanel" aria-labelledby={`xb-tab-${active}`} className="xb-panel" key={active}>
              {active === 'certifications' ? <CredlyBadges embedded /> : null}
              {active === 'expertise' ? <Expertise /> : null}
              {active === 'experience' ? <ExperienceCarousel /> : null}
              {active === 'schematics' ? <Clip key={active}><CircuitExplorer /></Clip> : null}
              {active === 'organizations' ? <Clip key={active}><OrganizationExperience /></Clip> : null}
              {active === 'profile' ? <Clip key={active}><ProfileSection /></Clip> : null}
              {active === 'evidence' ? <Clip key={active}><EvidenceLibrary /></Clip> : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
