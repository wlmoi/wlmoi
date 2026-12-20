import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowLeft, ArrowUpRight, Award, ChevronDown, Download, Printer } from 'lucide-react'
import { DropdownMenu } from '../components/ui/DropdownMenu'
import type { DropdownOption } from '../components/ui/DropdownMenu'
import {
  candidateHeader,
  careerArc,
  GARDA_URL,
  languageList,
  leadershipEntries,
  resumeAwards,
  resumeCertifications,
  resumeExperiences,
  resumeProjects,
  resumeSkills,
  resumeTracks,
} from '../data/resumeVariants'
import type { ResumeExperienceItem, ResumeFormatId, ResumeTrackId } from '../data/resumeVariants'

const trackOrder: ResumeTrackId[] = ['generalist', 'dv', 'swe']
const formatOrder: Array<{ id: ResumeFormatId; label: string; meta: string; badge: string }> = [
  { id: 'full', label: 'Full Resume', meta: 'Complete experience, projects, credentials and leadership', badge: 'Full' },
  { id: 'two-page', label: '2-Page Resume', meta: 'Balanced two-page edition', badge: '2 Pages' },
  { id: 'one-page', label: '1-Page Resume', meta: 'Concise single-page edition', badge: '1 Page' },
  { id: 'cover-letter', label: 'Cover Letter', meta: 'Tailored one-page application letter', badge: 'Letter' },
]

export function ResumePage() {
  const [track, setTrack] = useState<ResumeTrackId>('generalist')
  const [format, setFormat] = useState<ResumeFormatId>('full')
  const [activeSection, setActiveSection] = useState<string>('summary')

  const currentTrack = resumeTracks[track]
  const currentFormat = formatOrder.find((f) => f.id === format)!
  const currentPdf = currentTrack.pdfFiles[format]

  useEffect(() => {
    const previousTitle = document.title
    document.title = `William Anthony - ${currentTrack.label} ${currentFormat.label}`
    if (new URLSearchParams(location.search).has('print')) {
      let cancelled = false
      void document.fonts.ready.then(() => {
        if (!cancelled) window.print()
      })
      return () => {
        cancelled = true
        document.title = previousTitle
      }
    }
    return () => {
      document.title = previousTitle
    }
  }, [currentTrack.label, currentFormat.label])

  const filteredExperiences = useMemo(() => {
    const ordered = [...resumeExperiences].sort((a, b) => {
      const aPrimary = a.tracks[0] === track ? 0 : 1
      const bPrimary = b.tracks[0] === track ? 0 : 1
      return aPrimary - bPrimary
    })
    if (format === 'one-page') {
      return ordered.filter((item) => item.includeInOnePage?.includes(track))
    }
    if (format === 'two-page') {
      return ordered.filter((item) => item.includeInTwoPage?.includes(track))
    }
    return ordered
  }, [track, format])

  const professionalItems = filteredExperiences.filter((item) => item.category === 'professional' || item.category === 'freelance')
  const academicItems = filteredExperiences.filter((item) => item.category === 'research-teaching')

  const filteredProjects = useMemo(() => {
    const ordered = [...resumeProjects].sort((a, b) => {
      const aScore = a.tracks[0] === track ? 0 : a.tracks.includes(track) ? 1 : 2
      const bScore = b.tracks[0] === track ? 0 : b.tracks.includes(track) ? 1 : 2
      return aScore - bScore
    })
    if (format === 'one-page') {
      return ordered.filter((item) => item.includeInOnePage?.includes(track))
    }
    if (format === 'two-page') {
      return ordered.filter((item) => item.includeInTwoPage?.includes(track))
    }
    return ordered.filter((item) => item.tracks.includes(track) || track === 'generalist')
  }, [track, format])

  const orderedSkills = useMemo(() => {
    const sorted = [...resumeSkills].sort((a, b) => a.priorityByTrack[track] - b.priorityByTrack[track])
    return format === 'one-page' ? sorted.slice(0, 4) : sorted
  }, [track, format])

  const visibleCerts = format === 'one-page' ? resumeCertifications.filter((c) => c.featured) : resumeCertifications
  const visibleAwards =
    format === 'one-page'
      ? resumeAwards.filter((a) => a.featured).slice(0, 4)
      : format === 'two-page'
        ? resumeAwards.filter((a) => a.featured)
        : resumeAwards

  const trackOptions: DropdownOption[] = trackOrder.map((id) => ({
    value: id,
    label: resumeTracks[id].label,
    meta: resumeTracks[id].hrTagline,
    badge: resumeTracks[id].shortLabel,
  }))

  const formatOptions: DropdownOption[] = formatOrder.map((item) => ({
    value: item.id,
    label: item.label,
    meta: item.meta,
    badge: item.badge,
  }))

  const navSections = useMemo(
    () =>
      format === 'cover-letter'
        ? ([['cover-letter', 'Cover letter']] as const)
        : ([
            ['summary', 'Summary & impact'],
            ['education', 'Education'],
            ['professional', 'Experience'],
            ...(academicItems.length ? ([['research', 'Research & teaching']] as const) : []),
            ['projects', 'Projects'],
            ['skills', 'Technical skills'],
            ['certifications', 'Certifications'],
            ['awards', 'Awards & honors'],
            ...(format === 'full' ? ([['leadership', 'Leadership & languages']] as const) : []),
          ] as const),
    [format, academicItems.length],
  )

  const currentActiveSection = navSections.some(([id]) => id === activeSection) ? activeSection : navSections[0][0]

  useEffect(() => {
    const ids = navSections.map(([id]) => `resume-${id}`)
    const nodes = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el))
    if (!nodes.length) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible) {
          setActiveSection(visible.target.id.replace(/^resume-/, ''))
        }
      },
      { rootMargin: '-18% 0px -55% 0px', threshold: [0, 0.2, 0.5] },
    )
    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [navSections, track])

  return (
    <main id="main-content" className="resume-page resume-detailed xrs-page">
      <div className="xrs-stars" aria-hidden="true" />
      {/* Compact, single-row HR Control Bar matching the main site palette */}
      <header className="xrs-bar no-print" aria-label="Resume controls">
        <div className="xrs-bar-inner">
          <div className="xrs-bar-left">
            <a href="/#home" className="xrs-back">
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Portfolio</span>
            </a>
            <span className="xrs-active-tag">{currentFormat.label}</span>
          </div>

          <div className="xrs-bar-menus">
            <DropdownMenu
              label="Role"
              value={track}
              options={trackOptions}
              onChange={(next) => setTrack(next as ResumeTrackId)}
            />
            <DropdownMenu
              label="Version"
              value={format}
              options={formatOptions}
              onChange={(next) => setFormat(next as ResumeFormatId)}
            />
          </div>

          <div className="xrs-bar-actions">
            <button type="button" className="xrs-print-btn" onClick={() => window.print()} aria-label="Print current document">
              <Printer size={15} aria-hidden="true" />
              <span>Print</span>
            </button>
            <a href={currentPdf} download className="xrs-download-cta">
              <span className="xrs-download-shine" aria-hidden="true" />
              <Download size={16} className="xrs-download-icon" aria-hidden="true" />
              <span>Download PDF</span>
            </a>
          </div>
        </div>
      </header>

      <div className="resume-layout xrs-layout">
        <aside className="resume-sidebar no-print xrs-sidebar">
          <div className="xrs-sidebar-card">
            <p className="eyebrow">{currentFormat.label}</p>
            <h2>{currentTrack.shortLabel}</h2>
            <p className="xrs-sidebar-lead">{currentTrack.hrTagline}</p>

            <details className="xrs-story-dropdown">
              <summary>
                <span>Candidate story & highlights</span>
                <ChevronDown size={14} aria-hidden="true" />
              </summary>
              <div className="xrs-story-dropdown-body">
                <p>{currentTrack.hrStory}</p>
                <dl className="xrs-mini-proof">
                  {currentTrack.hrProofPoints.map((point) => (
                    <div key={point.label}>
                      <dt>{point.label}</dt>
                      <dd>{point.metric}</dd>
                    </div>
                  ))}
                </dl>
                <ol className="xrs-mini-arc">
                  {careerArc.map((step) => (
                    <li key={step.year}>
                      <strong>{step.year}</strong>
                      <span>{step.phase}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </details>

            <nav aria-label="Resume sections">
              {navSections.map(([id, label], i) => (
                <a
                  key={id}
                  href={`#resume-${id}`}
                  className={currentActiveSection === id ? 'is-active' : ''}
                  aria-current={currentActiveSection === id ? 'location' : undefined}
                >
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {label}
                </a>
              ))}
            </nav>

            <a className="resume-sidebar-link" href="/#certifications">
              <Award size={15} aria-hidden="true" /> Verified Credly badges <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </aside>

        {/* Neutral, Scannable, Objective ATS Resume Paper (What I did, How, Impact in one glance) */}
        <article className="resume-paper xrs-paper" aria-label={`William Anthony ${currentTrack.label} ${currentFormat.label}`}>
          {format === 'cover-letter' ? (
            <div id="resume-cover-letter" className="resume-sheet xrs-cover-sheet">
              <DocumentHeader headline={currentTrack.headline} />
              <div className="xrs-letter-meta">
                <p>{currentTrack.coverLetter.date}</p>
                <p><strong>Subject:</strong> {currentTrack.coverLetter.subject}</p>
              </div>
              <div className="xrs-letter-body">
                <p>{currentTrack.coverLetter.salutation}</p>
                {currentTrack.coverLetter.paragraphs.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
                <div className="xrs-letter-signoff">
                  <p>{currentTrack.coverLetter.closing}</p>
                  <p className="xrs-letter-name"><strong>{candidateHeader.name}</strong></p>
                  <p>{candidateHeader.institution}, {candidateHeader.location}</p>
                  <p>{candidateHeader.email}, {candidateHeader.phone}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="resume-sheet">
              <DocumentHeader headline={currentTrack.headline} />

              <ResumeSection id="summary" title="Professional Summary">
                <p>{currentTrack.summary}</p>
                {format !== 'one-page' ? (
                  <ul className="xrs-impact-list">
                    {currentTrack.keyImpactStrip.map((item) => (
                      <li key={item.lead}>
                        <strong>{item.lead}</strong> {item.detail}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </ResumeSection>

              <ResumeSection id="education" title="Education">
                <div className="resume-entry-heading">
                  <h3>{candidateHeader.institution}</h3>
                  <span>Jul 2023 - Aug 2027 (expected)</span>
                </div>
                <p>Bachelor of Engineering in Electrical and Electronics Engineering, GPA 3.70 out of 4.00, Academic Rank 1 of 118</p>
                <p>
                  <strong>Relevant Coursework:</strong> VLSI System Design, Digital IC Analysis and Design, Computer Architecture, Digital Signal Processing, Analog Mixed-Signal Electronic Design, Electronics, and Programming.
                </p>
              </ResumeSection>

              <ResumeSection id="professional" title={format === 'one-page' ? 'Experience' : 'Professional and Verification Experience'}>
                {professionalItems.map((item) => (
                  <ExperienceEntry key={item.id} item={item} compact={format === 'one-page'} />
                ))}
              </ResumeSection>

              {academicItems.length ? (
                <ResumeSection id="research" title="Research and Teaching Experience">
                  {academicItems.map((item) => (
                    <ExperienceEntry key={item.id} item={item} compact />
                  ))}
                </ResumeSection>
              ) : null}

              <ResumeSection id="projects" title="Selected Engineering Projects">
                {filteredProjects.map((project) => (
                  <div key={project.id} className="resume-entry resume-project">
                    <div className="resume-entry-heading">
                      <h3>
                        {project.href ? (
                          <a href={project.href} target="_blank" rel="noreferrer">{project.title}</a>
                        ) : (
                          project.title
                        )}
                      </h3>
                      {project.dates ? <span>{project.dates}</span> : null}
                    </div>
                    <p>
                      <strong>{project.impactLead}</strong> {project.description}
                      {project.id === 'garda' ? (
                        <>
                          {' '}Interactive overview available at{' '}
                          <a href={GARDA_URL} target="_blank" rel="noreferrer">garda-chip-explorer.vercel.app</a>.
                        </>
                      ) : null}
                    </p>
                    <p className="resume-stack"><strong>Technologies:</strong> {project.technologies}</p>
                  </div>
                ))}
              </ResumeSection>

              <ResumeSection id="skills" title="Technical Skills">
                {orderedSkills.map((row) => (
                  <p key={row.label}>
                    <strong>{row.label}:</strong> {row.items}
                  </p>
                ))}
              </ResumeSection>

              <ResumeSection id="certifications" title="Certifications">
                <ul>
                  {visibleCerts.map((cert) => (
                    <li key={cert.title}>
                      <strong>
                        {cert.href ? (
                          <a href={cert.href} target="_blank" rel="noreferrer">{cert.title}</a>
                        ) : (
                          cert.title
                        )}
                      </strong>{' '}
                      - {cert.meta}.
                    </li>
                  ))}
                </ul>
              </ResumeSection>

              <ResumeSection id="awards" title="Awards and Honors">
                <ul>
                  {visibleAwards.map((award) => (
                    <li key={award.title}>
                      <strong>
                        {award.href ? (
                          <a href={award.href} target="_blank" rel="noreferrer">{award.title}</a>
                        ) : (
                          award.title
                        )}
                      </strong>{' '}
                      - {award.detail}
                    </li>
                  ))}
                </ul>
              </ResumeSection>

              {format === 'full' ? (
                <ResumeSection id="leadership" title="Leadership, Community and Languages">
                  <ul>
                    {leadershipEntries.map((entry) => (
                      <li key={`${entry.organization}-${entry.dates}`}>
                        <strong>{entry.organization}</strong>, {entry.role} ({entry.dates}) - {entry.detail}
                      </li>
                    ))}
                  </ul>
                  <p className="resume-languages">
                    <strong>Languages:</strong> {languageList.join(', ')}.
                  </p>
                </ResumeSection>
              ) : (
                <ResumeSection id="languages" title="Languages">
                  <p>{languageList.join(', ')}.</p>
                </ResumeSection>
              )}
            </div>
          )}
        </article>
      </div>
    </main>
  )
}

function DocumentHeader({ headline }: { headline: string }) {
  return (
    <header className="resume-header xrs-doc-header">
      <h1>{candidateHeader.name}</h1>
      <p className="resume-specialties">{headline}</p>
      <p>
        {candidateHeader.location}, {candidateHeader.institution}, {candidateHeader.graduation}
      </p>
      <div className="resume-contacts">
        <a href={`mailto:${candidateHeader.email}`}>{candidateHeader.email}</a>
        <a href="tel:+6282285687771">Phone: {candidateHeader.phone}</a>
        <a href={candidateHeader.linkedinUrl} target="_blank" rel="noreferrer">LinkedIn: wlmoi</a>
        <a href={candidateHeader.githubUrl} target="_blank" rel="noreferrer">GitHub: wlmoi</a>
        <a href={candidateHeader.portfolioUrl} target="_blank" rel="noreferrer">Portfolio: wlmoi.vercel.app</a>
      </div>
    </header>
  )
}

function ResumeSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={`resume-${id}`} className="resume-section">
      <h2>{title}</h2>
      {children}
    </section>
  )
}

function ExperienceEntry({ item, compact = false }: { item: ResumeExperienceItem; compact?: boolean }) {
  const bullets = compact ? item.bullets.slice(0, 2) : item.bullets
  return (
    <section className={`resume-entry ${compact ? 'resume-entry-compact' : ''}`} aria-label={`${item.title} at ${item.organization}`}>
      <div className="resume-entry-heading">
        <h3>{item.title}</h3>
        <span>{item.dates}</span>
      </div>
      <p className="resume-employer">
        <strong>{item.organization}</strong>, {item.meta}
      </p>
      {bullets.length ? (
        <ul>
          {bullets.map((bullet) => (
            <li key={bullet.lead}>
              <strong>{bullet.lead}</strong> {bullet.detail}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
