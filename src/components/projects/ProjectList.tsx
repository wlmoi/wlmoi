import { useState } from 'react'
import { ArrowUpRight, ChevronDown, MoveUpRight } from 'lucide-react'
import { projects } from '../../data/portfolio'
import { DropdownMenu } from '../ui/DropdownMenu'
import type { DropdownOption } from '../ui/DropdownMenu'

const filters = ['All work', 'Hardware & AI', 'Design verification', 'Computer Vision', 'DSP', 'IoT & embedded', 'Software & automation', 'Data analytics'] as const
const highlights = [
  { id: 'igor', title: 'IGOR', image: '/projects/igor/robot-side.jpeg', alt: 'The IGOR robot prototype at the PERURI Chip Hackathon', tags: ['FPGA', 'Neural inference', 'Verification'] },
  { id: 'fpga-gan', title: 'Programmable GAN', image: '/photos/PYNQ-FPGATESTING-FPGAENGINEER.jpeg', alt: 'William testing an FPGA system on the PYNQ platform', tags: ['PYNQ-Z1', 'SystemVerilog', 'Python'] },
  { id: 'alcon', title: 'Production intelligence', image: '/photos/AlconFinalInternshipPresentation.jpeg', alt: 'William presenting his Alcon internship work', tags: ['Power Apps', 'Automation', 'Data'] },
]

export function ProjectList() {
  const [open, setOpen] = useState<string | null>('garda')
  const [preview, setPreview] = useState<string | null>(null)
  const [filter, setFilter] = useState<(typeof filters)[number]>('All work')
  const visible = projects.filter((project) => filter === 'All work' || (project.discipline ?? 'Hardware & AI') === filter)

  const filterOptions: DropdownOption[] = filters.map((item) => {
    const count = item === 'All work' ? projects.length : projects.filter((project) => (project.discipline ?? 'Hardware & AI') === item).length
    return {
      value: item,
      label: item,
      badge: String(count),
    }
  })

  const exploreProject = (id: string) => {
    setFilter('All work')
    setOpen(id)
    requestAnimationFrame(() => {
      const target = document.getElementById(`project-toggle-${id}`)
      target?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
      target?.focus({ preventScroll: true })
    })
  }

  return (
    <div>
      <div className="project-highlights">{highlights.map((item) => <article key={item.id} className="project-highlight">
        <button type="button" className="highlight-image" data-zoom-src={item.image} data-zoom-alt={item.alt} aria-label={`Enlarge ${item.title} photo`}><img src={item.image} alt={item.alt} loading="lazy" width="640" height="420" /></button>
        <div className="highlight-copy"><h3>{item.title}</h3><div className="highlight-tags">{item.tags.map(tag => <span key={tag}>#{tag}</span>)}</div><button type="button" onClick={() => exploreProject(item.id)}>Explore project <MoveUpRight size={16} aria-hidden="true" /></button></div>
      </article>)}</div>
      <div className="project-filter-bar">
        <DropdownMenu
          label="Filter by discipline"
          value={filter}
          options={filterOptions}
          onChange={(next) => setFilter(next as (typeof filters)[number])}
        />
        <p className="project-filter-status" role="status">
          Showing {visible.length} of {projects.length} projects
        </p>
      </div>
      <div className="project-results" key={filter}>
        {visible.map((project) => {
          const isOpen = open === project.id
          return (
            <article key={project.id} className={`project-card project-card-interactive ${project.id === 'garda' || project.id === 'igor' ? 'project-card-featured' : ''}`}>
              <button id={`project-toggle-${project.id}`} type="button" className="grid w-full gap-5 text-left md:grid-cols-[1fr_auto] md:items-start" aria-expanded={isOpen} aria-controls={`project-${project.id}`} onClick={() => setOpen(isOpen ? null : project.id)}>
                <span>
                  <span className="block text-2xl font-semibold tracking-tight md:text-3xl">{project.title}</span>
                  {project.status === 'ongoing' ? <span className="project-status">In progress</span> : null}
                  <span className="mt-3 block max-w-2xl text-sm leading-6 text-white/65">{project.context}</span>
                </span>
                <span className="project-toggle"><ChevronDown size={18} aria-hidden="true" /></span>
              </button>
              <div id={`project-${project.id}`} className="project-disclosure" hidden={!isOpen} role="region" aria-labelledby={`project-toggle-${project.id}`}>
                <div className="project-disclosure-inner">
                  {project.images ? <div className="project-gallery">{project.images.map((item) => <figure key={item.src}><button type="button" data-zoom-src={item.src} data-zoom-alt={item.alt} aria-label={`Enlarge: ${item.caption}`}><img src={item.src} alt={item.alt} loading="lazy" width="720" height="1280" /></button><figcaption>{item.caption}</figcaption></figure>)}</div> : null}
                  {project.metrics ? <dl className="project-metrics">{project.metrics.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl> : null}
                  <div className="grid gap-7 md:grid-cols-2">
                    <div><p className="eyebrow">My contribution</p><p className="mt-2 text-sm leading-7 text-white/70">{project.role}</p></div>
                    <div><p className="eyebrow">Engineering challenge</p><p className="mt-2 text-sm leading-7 text-white/70">{project.challenge}</p></div>
                    <div><p className="eyebrow">Built with</p><div className="mt-3 flex flex-wrap gap-2">{project.stack.map((tool) => <span key={tool} className="info-chip">{tool}</span>)}</div></div>
                    <div><p className="eyebrow">Result</p><p className="mt-2 text-sm leading-7 text-white/70">{project.outcome}</p>{project.status === 'ongoing' ? <span className="project-status">In progress</span> : null}</div>
                  </div>
                  {project.href ? <a href={project.href} target="_blank" rel="noreferrer" className="mt-7 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[hsl(var(--accent))]">Explore project <ArrowUpRight size={16} aria-hidden="true" /></a> : null}
                  {project.previewUrl && isOpen ? <div className="mt-7">
                    <div className="flex flex-wrap items-center gap-4">
                      <button type="button" className="info-chip min-h-11" aria-expanded={preview === project.id} aria-controls={`preview-${project.id}`} onClick={() => setPreview(preview === project.id ? null : project.id)}>{preview === project.id ? 'Hide dashboard' : 'Show dashboard here'}</button>
                      <a href={project.previewUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[hsl(var(--accent))]">Open detection replay <ArrowUpRight size={16} aria-hidden="true" /></a>
                    </div>
                    <div id={`preview-${project.id}`} hidden={preview !== project.id}>
                      {preview === project.id ? (
                        <iframe
                          src={project.previewUrl}
                          title={`${project.title} detection replay`}
                          className="mt-4 h-[min(78vh,850px)] min-h-[440px] w-full rounded-xl border border-white/15 bg-slate-950"
                          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
                          referrerPolicy="no-referrer"
                        />
                      ) : null}
                    </div>
                  </div> : null}
                  {project.resources ? <div className="project-resources">{project.resources.map((resource) => <a key={resource.href} href={resource.href} target="_blank" rel="noreferrer"><span>{resource.title}<small>{resource.format}</small></span><ArrowUpRight size={18} aria-hidden="true" /></a>)}</div> : null}
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
