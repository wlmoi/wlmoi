import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, FileText, Mic, MoreVertical, Phone as PhoneIcon, Smile, Trophy, Video } from 'lucide-react'
import { person, recognitions } from '../../data/portfolio'
import { ContactForm } from '../contact/ContactForm'

const featured = [
  { rank: 'Third Place', title: 'KSTI 2026 Hackathon Award', note: 'GARDA ultra-low-power AI chip for inspection drones', href: 'https://kemdiktisaintek.go.id/news/article/networking-gala-dinner-ksti-2026-perluas-jejaring-inovasi-teknologi' },
  { rank: 'Winner', title: 'IEEE Chipathon 2025', note: 'Agentic AI and chip design', href: 'https://www.linkedin.com/feed/update/urn:li:activity:7412029754188414976/' },
  { rank: 'Second Place', title: 'PERURI Chip Hackathon 2026', note: 'IGOR, with team iSeeDesignITB', href: 'https://stei.itb.ac.id/tim-iseedesignitb-stei-itb-raih-juara-2-kategori-ic-design-pada-peruri-chip-hackathon-2026/' },
  { rank: 'Most Outstanding Student 2026', title: 'Electrical and Electronics Engineering', note: 'Institut Teknologi Bandung', href: 'https://www.instagram.com/p/DV-lAM1k6qZ/?img_index=6' },
]
const featuredTitles = ['3rd Place, KSTI 2026 Hackathon Award', 'Winner, IEEE Chipathon 2025', '2nd Place, PERURI Chip Hackathon 2026', 'Most Outstanding Electrical and Electronics Engineering Student 2026']

export function Closing() {
  const track = useRef<HTMLUListElement>(null)
  const [moreAwards, setMoreAwards] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [slide, setSlide] = useState(0)
  const [photoDropped, setPhotoDropped] = useState(false)
  const photoRef = useRef<HTMLDivElement>(null)
  const contactRef = useRef<HTMLDivElement>(null)
  const phoneRef = useRef<HTMLDivElement>(null)
  const contactBgRef = useRef<HTMLDivElement>(null)
  const rest = recognitions.filter((item) => !featuredTitles.includes(item.title))

  const scrollToSlide = (to: number) => {
    const node = track.current
    if (!node) return
    const target = Math.max(0, Math.min(featured.length - 1, to))
    const child = node.children[target] as HTMLElement | undefined
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (child) node.scrollTo({ left: child.offsetLeft - node.offsetLeft, behavior: reduce ? 'auto' : 'smooth' })
    setSlide(target)
  }
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      const id = window.setTimeout(() => setPhotoDropped(true), 0)
      return () => window.clearTimeout(id)
    }
    const node = photoRef.current
    if (!node) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setPhotoDropped(true)
          observer.disconnect()
        }
      },
      { threshold: 0.35 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const section = contactRef.current
    const phone = phoneRef.current
    const bg = contactBgRef.current
    if (!section || !phone) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      phone.style.transform = 'none'
      phone.style.opacity = '1'
      return
    }
    let raf = 0
    let blurred = false
    const update = () => {
      raf = 0
      const rect = section.getBoundingClientRect()
      const vh = window.innerHeight || 1
      const start = vh * 0.94
      const end = vh * 0.28
      const p = Math.min(1, Math.max(0, (start - rect.top) / (start - end)))
      const eased = 1 - Math.pow(1 - p, 3)
      const lift = (1 - eased) * 42
      phone.style.transform = `translate3d(0, ${lift.toFixed(2)}vh, 0)`
      phone.style.opacity = Math.min(1, eased * 1.2).toFixed(3)
      const shouldBlur = p > 0.4
      if (bg && shouldBlur !== blurred) {
        blurred = shouldBlur
        bg.classList.toggle('is-blurred', shouldBlur)
      }
    }
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [])

  const openComposer = () => {
    setShowForm(true)
    window.requestAnimationFrame(() => document.getElementById('name')?.focus())
  }

  const onScroll = () => {
    const node = track.current
    if (!node) return
    const width = (node.children[0] as HTMLElement | undefined)?.offsetWidth ?? 1
    setSlide(Math.round(node.scrollLeft / (width + 16)))
  }

  return (
    <section id="about" className="xc-section" aria-labelledby="about-title">
      <div className="xc-shell">
        <div className="xc-about">
          <div ref={photoRef} className={`xc-photo-stage ${photoDropped ? 'is-dropped' : ''}`}>
            <figure className="xc-photo">
              <img src="/photos/WilliamAnthonyCasual.jpg" alt="William Anthony standing on a balcony above a hillside farm" width="600" height="800" loading="lazy" />
              <img className="xc-photo-inset" src="/OUTSTANDING.jpg" alt="William receiving an outstanding student recognition" width="120" height="120" loading="lazy" />
            </figure>
            <span className="xc-photo-shadow" aria-hidden="true" />
          </div>
          <div className="xc-about-copy">
            <p className="xh-eyebrow">Availability</p>
            <h2 id="about-title">Graduating August 2027. Ready September 2027.</h2>
            <p>
              Open to full time RTL, FPGA, ASIC, and Design Verification roles.
            </p>
            <div className="xc-links">
              <a href={person.resumeUrl} className="xh-btn xh-btn-primary"><FileText size={15} aria-hidden="true" /> View résumé</a>
              <a href={person.paperUrl} target="_blank" rel="noreferrer" className="xh-btn xh-btn-ghost">Read APSIPA paper <ArrowUpRight size={15} aria-hidden="true" /></a>
            </div>
          </div>
        </div>

        <div className="xc-recognition" role="region" aria-roledescription="carousel" aria-label="Recognition">
          <div className="xc-recognition-head">
            <h3>Recognition</h3>
            <div className="xc-recognition-nav">
              <button type="button" onClick={() => scrollToSlide(slide - 1)} aria-label="Previous recognition" disabled={slide === 0}><ArrowLeft size={15} aria-hidden="true" /></button>
              <span aria-live="polite">{slide + 1} of {featured.length}</span>
              <button type="button" onClick={() => scrollToSlide(slide + 1)} aria-label="Next recognition" disabled={slide >= featured.length - 1}><ArrowRight size={15} aria-hidden="true" /></button>
            </div>
          </div>
          <ul className="xc-track" ref={track} onScroll={onScroll}>
            {featured.map((item, i) => (
              <li key={item.title} aria-roledescription="slide" aria-label={`${i + 1} of ${featured.length}`}>
                <Trophy size={18} aria-hidden="true" />
                <p className="xc-rank">{item.rank}</p>
                <p className="xc-title">{item.title}</p>
                <p className="xc-note">{item.note}</p>
                {item.href ? <a href={item.href} {...(item.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>See the details <ArrowUpRight size={13} aria-hidden="true" /></a> : null}
              </li>
            ))}
          </ul>
          <button type="button" className="xc-expand" aria-expanded={moreAwards} aria-controls="xc-more-awards" onClick={() => setMoreAwards((value) => !value)}>
            {moreAwards ? 'Show fewer awards' : `More awards and honors (${rest.length})`} <ChevronDown size={14} aria-hidden="true" />
          </button>
          <ul id="xc-more-awards" className="xc-more" hidden={!moreAwards}>
            {rest.map((item) => <li key={`${item.title}-${item.year}`}><span>{item.title}</span><small>{item.issuer ? `${item.issuer}, ` : ''}{item.year}</small></li>)}
          </ul>
        </div>

        <div id="contact" className="xc-contact" tabIndex={-1} ref={contactRef}>
          <div className="xc-contact-bg" ref={contactBgRef} aria-hidden="true" />
          <div className="xc-contact-copy">
            <p className="xh-eyebrow">Contact</p>
            <h2>Let’s build something meaningful.</h2>
            <p>I’m always interested in learning from others, exchanging ideas, and working on challenging engineering problems. Feel free to reach out.</p>
          </div>

          <div className="xc-phone-stage" ref={phoneRef}>
          <div className="xc-phone" role="group" aria-label="Chat with William">
            <div className="xc-phone-status" aria-hidden="true">
              <span>09:41</span>
              <span className="xc-phone-status-icons"><i className="xc-sig" /><i className="xc-wifi" /><i className="xc-batt" /></span>
            </div>

            <div className="xc-wa-header">
              <img className="xc-wa-avatar" src="/photos/WilliamAnthonyCasual.jpg" alt="" width="76" height="76" loading="lazy" />
              <div className="xc-wa-peer">
                <strong>William Anthony</strong>
                <span className="xc-wa-online"><i aria-hidden="true" />online</span>
              </div>
              <div className="xc-wa-header-icons" aria-hidden="true">
                <Video size={18} />
                <PhoneIcon size={17} />
                <MoreVertical size={17} />
              </div>
            </div>

            <div className="xc-wa-chat">
              <span className="xc-wa-crypt">Messages go straight to William’s inbox.</span>
              <div className="xc-wa-bubble xc-wa-in">
                <strong>Let’s build something meaningful.</strong>
                <span>I’m always interested in learning from others, exchanging ideas, and working on challenging engineering problems. Feel free to reach out.</span>
                <span className="xc-wa-time">09:41</span>
              </div>

              <div className="xc-wa-chips">
                <a className="xc-wa-chip" href={person.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
                <a className="xc-wa-chip" href={person.github} target="_blank" rel="noreferrer">GitHub</a>
                <a className="xc-wa-chip" href={`mailto:${person.email}`}>Email</a>
                <button type="button" className="xc-wa-chip xc-wa-chip--solid" aria-expanded={showForm} aria-controls="xc-form" onClick={() => setShowForm((value) => !value)}>
                  {showForm ? 'Hide the form' : 'Send a message'}
                </button>
              </div>

              <div id="xc-form" className="xc-form xc-wa-form" hidden={!showForm}>{showForm ? <ContactForm /> : null}</div>
            </div>

            <div className="xc-wa-composer">
              <Smile size={20} aria-hidden="true" />
              <button type="button" className="xc-wa-input" onClick={openComposer}>Message</button>
              <span className="xc-wa-mic"><Mic size={17} aria-hidden="true" /></span>
            </div>
          </div>
          <img className="xc-phone-hand" src="/photos/reaching-hand.png" alt="" width="640" height="640" loading="lazy" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  )
}
