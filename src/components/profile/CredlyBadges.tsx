import { useState } from 'react'
import { ArrowUpRight, Award, BadgeCheck, ChevronDown, ExternalLink, Maximize2 } from 'lucide-react'
import { credentials, credlyBadges, person } from '../../data/portfolio'
import { DropdownMenu } from '../ui/DropdownMenu'
import type { DropdownOption } from '../ui/DropdownMenu'
import { CredentialsList } from './CredentialsList'

const issuerFilters = ['All', 'AMD', 'Microsoft & GitHub', 'MongoDB', 'IBM'] as const
type IssuerFilter = (typeof issuerFilters)[number]

type CredlyBadgesProps = {
  embedded?: boolean
}

export function CredlyBadges({ embedded = false }: CredlyBadgesProps) {
  const [issuer, setIssuer] = useState<IssuerFilter>('All')
  const [expandedId, setExpandedId] = useState<string | null>('amd-rocm-certified-associate')
  const [archiveOpen, setArchiveOpen] = useState(false)

  const visibleBadges = credlyBadges.filter((badge) => issuer === 'All' || badge.issuerGroup === issuer)

  const issuerOptions: DropdownOption[] = issuerFilters.map((group) => {
    const count = group === 'All' ? credlyBadges.length : credlyBadges.filter((item) => item.issuerGroup === group).length
    return {
      value: group,
      label: group === 'All' ? 'All verified badges' : group,
      meta: group === 'All' ? 'AMD, Microsoft & GitHub, MongoDB, IBM' : `${count} Credly digital ${count === 1 ? 'badge' : 'badges'}`,
      badge: String(count),
    }
  })

  const content = (
    <>
      <header className="xcred-head">
        <div className="xcred-heading-copy">
          <p className="xh-eyebrow">Verified digital credentials via Credly</p>
          {embedded ? (
            <h3 id="certifications-title">Certifications &amp; digital badges.</h3>
          ) : (
            <h2 id="certifications-title">Certifications &amp; digital badges.</h2>
          )}
          <p className="xcred-sub">
            Official badges earned across GPU compute, AI-assisted engineering, vector databases, and cybersecurity, modeled on the Credly earner dashboard with full earning criteria.
          </p>
        </div>
        <div className="xcred-controls">
          <DropdownMenu
            label="Filter issuer"
            value={issuer}
            options={issuerOptions}
            onChange={(next) => setIssuer(next as IssuerFilter)}
            align="right"
          />
          <a
            href="https://www.credly.com/"
            target="_blank"
            rel="noreferrer"
            className="xcred-platform-link"
          >
            <BadgeCheck size={16} aria-hidden="true" />
            <span>Credly Platform</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
      </header>

      <div className="xcred-summary-bar" role="status">
        <span>
          <Award size={15} aria-hidden="true" />
          Showing {visibleBadges.length} of {credlyBadges.length} verified Credly badges
        </span>
        <span className="xcred-summary-hint">Open any badge dropdown to inspect how it was earned and covered skills.</span>
      </div>

      <div className="xcred-grid">
        {visibleBadges.map((badge) => {
          const isOpen = expandedId === badge.id
          return (
            <article key={badge.id} className={`xcred-card ${isOpen ? 'is-open' : ''}`}>
              <div className="xcred-card-top">
                <div className="xcred-emblem-stage">
                  <button
                    type="button"
                    className="xcred-emblem-btn"
                    data-zoom-src={badge.certificatePreview ?? badge.badgeImage}
                    data-zoom-alt={badge.certificatePreview ? `${badge.title} official certificate` : badge.badgeAlt}
                    aria-label={badge.certificatePreview ? `Enlarge ${badge.title} certificate` : `Enlarge ${badge.title} badge`}
                  >
                    <img
                      src={badge.badgeImage}
                      alt={badge.badgeAlt}
                      width="128"
                      height="128"
                      loading="lazy"
                      decoding="async"
                    />
                  </button>
                </div>
                <div className="xcred-meta">
                  <div className="xcred-badges-row">
                    <span className="xcred-verified-pill">
                      <BadgeCheck size={13} aria-hidden="true" />
                      {badge.platform}
                    </span>
                    <span className="xcred-category-pill">{badge.category}</span>
                  </div>
                  {embedded ? <h4>{badge.title}</h4> : <h3>{badge.title}</h3>}
                  <p className="xcred-issuer">Issued by <strong>{badge.issuer}</strong></p>
                  <div className="xcred-dates">
                    {badge.date ? <span>Issued {badge.date}</span> : null}
                    {badge.expiry ? <span>{badge.expiry}</span> : null}
                  </div>
                  {badge.credentialId ? (
                    <p className="xcred-id">Credential ID: {badge.credentialId}</p>
                  ) : null}
                </div>
              </div>

              <p className="xcred-desc">{badge.summary}</p>

              <div className="xcred-card-footer">
                <button
                  type="button"
                  className="xcred-dropdown-btn"
                  aria-expanded={isOpen}
                  aria-controls={`badge-details-${badge.id}`}
                  onClick={() => setExpandedId(isOpen ? null : badge.id)}
                >
                  <span>{isOpen ? 'Hide earning details' : 'How I earned this badge & skills'}</span>
                  <ChevronDown size={15} aria-hidden="true" />
                </button>

                {badge.certificateHref ? (
                  <a
                    href={badge.certificateHref}
                    target="_blank"
                    rel="noreferrer"
                    className="xcred-cert-link"
                  >
                    <span>Certificate PDF</span>
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>
                ) : null}
              </div>

              <div id={`badge-details-${badge.id}`} className="xcred-drawer" hidden={!isOpen}>
                <div className="xcred-drawer-inner">
                  <div>
                    <p className="xcred-drawer-label">How this badge was earned</p>
                    <p className="xcred-drawer-text">{badge.howEarned}</p>
                  </div>
                  <div>
                    <p className="xcred-drawer-label">Verified skills &amp; topics</p>
                    <ul className="xcred-skills" aria-label={`${badge.title} skills`}>
                      {badge.skills.map((skill) => (
                        <li key={skill}>{skill}</li>
                      ))}
                    </ul>
                  </div>
                  {badge.certificatePreview ? (
                    <div className="xcred-cert-preview">
                      <button
                        type="button"
                        data-zoom-src={badge.certificatePreview}
                        data-zoom-alt={`${badge.title} official certificate issued to William Anthony`}
                        aria-label={`Inspect ${badge.title} certificate full screen`}
                      >
                        <img
                          src={badge.certificatePreview}
                          alt={`${badge.title} official certificate`}
                          width="640"
                          height="480"
                          loading="lazy"
                        />
                        <span><Maximize2 size={12} aria-hidden="true" /> Enlarge certificate</span>
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            </article>
          )
        })}
      </div>

      <div className="xcred-archive-wrap">
        <div className="xcred-archive-bar">
          <button
            type="button"
            className="xcred-archive-toggle"
            aria-expanded={archiveOpen}
            aria-controls="xcred-full-archive"
            onClick={() => setArchiveOpen((state) => !state)}
          >
            <span>{archiveOpen ? 'Hide full credential archive' : `Browse all ${credentials.length} credentials & certificates`}</span>
            <ChevronDown size={15} aria-hidden="true" />
          </button>
          <a href={`${person.linkedin}details/certifications/`} target="_blank" rel="noreferrer" className="xcred-linkedin-link">
            View all on LinkedIn <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
        <div id="xcred-full-archive" hidden={!archiveOpen} className="xcred-archive-panel">
          {archiveOpen ? <CredentialsList /> : null}
        </div>
      </div>
    </>
  )

  if (embedded) {
    return (
      <div id="certifications" className="xcred-embedded" aria-labelledby="certifications-title">
        {content}
      </div>
    )
  }

  return (
    <section id="certifications" className="xcred-section" aria-labelledby="certifications-title">
      <div className="xe-shell">
        {content}
      </div>
    </section>
  )
}
