import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowLeft, ArrowUpRight, Award, CheckCircle2, ChevronDown, Download, FileText, Layers, Printer, Sparkles } from 'lucide-react'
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
  { id: 'full', label: 'Full Complete Resume', meta: 'All 11 roles, projects, credentials and leadership', badge: 'Complete' },
  { id: 'two-page', label: '2-Page Focused Resume', meta: 'Balanced recruiter-ready two-page edition', badge: '2 Pages' },
  { id: 'one-page', label: '1-Page Snapshot Resume', meta: 'High-impact single-page ATS edition', badge: '1 Page' },
  { id: 'cover-letter', label: 'Tailored Cover Letter', meta: 'Clear, objective one-page application letter', badge: 'Letter' },
]

export function ResumePage() {
  const [track, setTrack] = useState<ResumeTrackId>('generalist')
  const [format, setFormat] = useState<ResumeFormatId>('full')
  const [arcOpen, setArcOpen] = useState(true)

  const currentTrack = resumeTracks[track]
  const currentPdf = currentTrack.pdfFiles[format]

  useEffect(() => {
    const previousTitle = document.title
    document.title = `William Anthony - ${currentTrack.label} Resume`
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
  }, [currentTrack.label])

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
  const visibleAwards = format === 'one-page' ? resumeAwards.filter((a) => a.featured).slice(0, 4) : format === 'two-page' ? resumeAwards.filter((a) => a.featured) : resumeAwards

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

  const navSections =
    format === 'cover-letter'
      ? ([['cover-letter', 'Cover letter']] as const)
      : ([
          ['summary', 'Professional summary'],
          ['education', 'Education'],
          ['professional', 'Experience'],
          ...(academicItems.length ? ([['research', 'Research and teaching']] as const) : []),
          ['projects', 'Engineering projects'],
          ['skills', 'Technical skills'],
          ['certifications', 'Certifications'],
          ['awards', 'Awards and honors'],
          ...(format === 'full' ? ([['leadership', 'Leadership and languages']] as const) : []),
        ] as const)

  return (
    <main id="main-content" className="resume-page resume-detailed xrs-page">
      <div className="resume-toolbar no-print xrs-toolbar">
        <a href="/#home"><ArrowLeft size={16} aria-hidden="true" /> Portfolio</a>
        <span className="resume-toolbar-label">WILLIAM ANTHONY - ENGINEERING RESUME STUDIO</span>
        <div className="resume-export-actions">
          <button type="button" onClick={() => window.print()}><Printer size={15} aria-hidden="true" /> Print</button>
          <a href={currentPdf} download className="resume-download">
            <Download size={15} aria-hidden="true" /> Download {formatOrder.find((f) => f.id === format)?.badge} PDF
          </a>
        </div>
      </div>

      {/* HR Storytelling & Interactive Switcher Shell (hidden when printing) */}
      <section className="xrs-story-shell no-print" aria-label="Recruiter overview and resume selector">
        <div className="xrs-story-top">
          <div className="xrs-story-copy">
            <p className="xh-eyebrow">Recruiter & hiring team guide</p>
            <h2>Built from silicon logic to <em>real-world intelligence.</em></h2>
            <p className="xrs-story-lead">{currentTrack.hrStory}</p>
            <div className="xrs-ats-pill-row">
              <span><CheckCircle2 size={14} aria-hidden="true" /> Single-column ATS layout</span>
              <span><CheckCircle2 size={14} aria-hidden="true" /> Zero pipes, slashes, or semicolons</span>
              <span><CheckCircle2 size={14} aria-hidden="true" /> Objective, quantified bullets</span>
            </div>
          </div>

          <div className="xrs-proof-grid" aria-label="Candidate impact highlights">
            {currentTrack.hrProofPoints.map((point) => (
              <div key={point.label} className="xrs-proof-card">
                <strong>{point.metric}</strong>
                <span>{point.label}</span>
                <small>{point.context}</small>
              </div>
            ))}
          </div>
        </div>

        <div className="xrs-controls-panel">
          <div className="xrs-switchers">
            <DropdownMenu
              label="Role focus track"
              value={track}
              options={trackOptions}
              onChange={(next) => setTrack(next as ResumeTrackId)}
            />
            <DropdownMenu
              label="Document edition"
              value={format}
              options={formatOptions}
              onChange={(next) => setFormat(next as ResumeFormatId)}
            />
          </div>

          <div className="xrs-quick-tabs" role="group" aria-label="Quick edition switch">
            {formatOrder.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={format === item.id}
                onClick={() => setFormat(item.id)}
              >
                {item.id === 'cover-letter' ? <FileText size={14} aria-hidden="true" /> : <Layers size={14} aria-hidden="true" />}
                <span>{item.badge}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="xrs-arc-wrap">
          <button
            type="button"
            className="xrs-arc-toggle"
            aria-expanded={arcOpen}
            aria-controls="xrs-career-arc"
            onClick={() => setArcOpen((state) => !state)}
          >
            <Sparkles size={14} aria-hidden="true" />
            <span>{arcOpen ? 'Hide candidate career arc (2023 - 2027)' : 'Show candidate career arc (2023 - 2027)'}</span>
            <ChevronDown size={14} aria-hidden="true" />
          </button>

          <div id="xrs-career-arc" className="xrs-arc-grid" hidden={!arcOpen}>
            {careerArc.map((milestone, idx) => (
              <article key={milestone.year} className="xrs-arc-step">
                <p className="xrs-arc-year">{String(idx + 1).padStart(2, '0')} · {milestone.year}</p>
                <h3>{milestone.phase}</h3>
                <p>{milestone.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div className="resume-layout">
        <aside className="resume-sidebar no-print">
          <p className="eyebrow">ACTIVE DOCUMENT</p>
          <h2>{currentTrack.shortLabel}<br /><em>{formatOrder.find((f) => f.id === format)?.badge}</em></h2>
          <p>{format === 'full' ? 'Showing William’s most complete experience record across industry, research, teaching, projects, certifications, and leadership.' : format === 'two-page' ? 'Curated two-page ATS resume balancing depth and recruiter scan speed.' : format === 'one-page' ? 'Compact single-page ATS resume highlighting highest-signal proof for rapid screening.' : 'Clear, objective one-page cover letter tailored to this engineering track.'}</p>

          <div className="xrs-download-box">
            <p className="eyebrow">DOWNLOAD THIS TRACK</p>
            {formatOrder.map((item) => (
              <a
                key={item.id}
                href={currentTrack.pdfFiles[item.id]}
                download
                className={item.id === format ? 'is-active' : ''}
              >
                <span>{item.label}</span>
                <Download size={13} aria-hidden="true" />
              </a>
            ))}
          </div>

          <nav aria-label="Resume sections">
            {navSections.map(([id, label], i) => (
              <a key={id} href={`#resume-${id}`}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                {label}
              </a>
            ))}
          </nav>

          <a className="resume-sidebar-link" href="/#certifications">
            <Award size={15} aria-hidden="true" /> Verified Credly badges <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <p className="resume-print-hint">
            ATS-friendly single-column A4<br />
            Selectable text, clickable links<br />
            Updated December 2026
          </p>
        </aside>

        {/* Clean, Objective, ATS-Friendly Document Surface */}
        <article className="resume-paper xrs-paper" aria-label={`William Anthony ${currentTrack.label} ${format}`}>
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
              </ResumeSection>

              <ResumeSection id="education" title="Education">
                <div className="resume-entry-heading">
                  <h3>{candidateHeader.institution}</h3>
                  <span>Jul 2023 - Jul 2027 (expected)</span>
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
                      {project.description}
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
      {!compact && item.summary ? <p>{item.summary}</p> : null}
      {bullets.length ? (
        <ul>
          {bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
