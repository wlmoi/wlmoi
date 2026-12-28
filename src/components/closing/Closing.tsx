import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCheck,
  ChevronDown,
  Copy,
  FileText,
  Mic,
  Phone as PhoneIcon,
  Send,
  Smile,
  Trophy,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { person, recognitions } from '../../data/portfolio'
import { playKeyTick, playReceiveChime, playSendPop } from '../../lib/chatSound'
import { ContactForm } from '../contact/ContactForm'

const featured = [
  { rank: 'Third Place', title: 'KSTI 2026 Hackathon Award', note: 'GARDA ultra-low-power AI chip for inspection drones', href: 'https://kemdiktisaintek.go.id/news/article/networking-gala-dinner-ksti-2026-perluas-jejaring-inovasi-teknologi' },
  { rank: 'Winner', title: 'IEEE Chipathon 2025', note: 'Agentic AI and chip design', href: 'https://www.linkedin.com/feed/update/urn:li:activity:7412029754188414976/' },
  { rank: 'Second Place', title: 'PERURI Chip Hackathon 2026', note: 'IGOR, with team iSeeDesignITB', href: 'https://stei.itb.ac.id/tim-iseedesignitb-stei-itb-raih-juara-2-kategori-ic-design-pada-peruri-chip-hackathon-2026/' },
  { rank: 'Most Outstanding Student 2026', title: 'Electrical and Electronics Engineering', note: 'Institut Teknologi Bandung', href: 'https://www.instagram.com/p/DV-lAM1k6qZ/?img_index=6' },
]
const featuredTitles = ['3rd Place, KSTI 2026 Hackathon Award', 'Winner, IEEE Chipathon 2025', '2nd Place, PERURI Chip Hackathon 2026', 'Most Outstanding Electrical and Electronics Engineering Student 2026']

type ChatAction = {
  label: string
  href?: string
  external?: boolean
  kind: 'link' | 'copy-email' | 'open-form'
  prefill?: string
}

type ChatMessage = {
  id: string
  sender: 'william' | 'visitor'
  heading?: string
  text: string
  time: string
  card?: {
    eyebrow: string
    title: string
    subtitle: string
    href: string
    external?: boolean
  }
  actions?: ChatAction[]
}

function nowTime() {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'welcome-1',
    sender: 'william',
    heading: "Let's build something meaningful.",
    text: "I'm always interested in learning from others, exchanging ideas, and working on challenging engineering problems. Feel free to reach out.",
    time: '09:41',
  },
]

export function Closing() {
  const track = useRef<HTMLUListElement>(null)
  const [moreAwards, setMoreAwards] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [formPrefill, setFormPrefill] = useState('')
  const [slide, setSlide] = useState(0)
  const [photoDropped, setPhotoDropped] = useState(false)

  // Interactive WhatsApp texting state
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES)
  const [draft, setDraft] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [soundOn, setSoundOn] = useState(true)
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [clockLabel, setClockLabel] = useState(() => nowTime())

  const photoRef = useRef<HTMLDivElement>(null)
  const phoneRef = useRef<HTMLDivElement>(null)
  const contactBgRef = useRef<HTMLDivElement>(null)
  const chatScrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const introSentRef = useRef(false)
  const timersRef = useRef<number[]>([])
  const rest = recognitions.filter((item) => !featuredTitles.includes(item.title))

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms)
    timersRef.current.push(id)
    return id
  }, [])

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  // Keep status bar clock fresh
  useEffect(() => {
    const id = window.setInterval(() => setClockLabel(nowTime()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  // Smoothly scroll chat feed to the latest message or typing bubble
  useEffect(() => {
    const el = chatScrollRef.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? 'auto' : 'smooth' })
  }, [messages, isTyping, showForm])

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
      { threshold: 0.25 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  // Reveal phone earlier so visitors never stare at an empty dark section,
  // and trigger William's warm live follow-up text when the phone enters view.
  useEffect(() => {
    const stage = phoneRef.current
    const bg = contactBgRef.current
    if (!stage) return

    const triggerLiveGreeting = () => {
      if (introSentRef.current) return
      introSentRef.current = true
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const greeting: ChatMessage = {
        id: 'welcome-2',
        sender: 'william',
        text: "Tap LinkedIn, GitHub, Email, or Send a message below, or just type right here like real chat and I'll reply right away.",
        time: nowTime(),
      }
      if (reduce) {
        setMessages((prev) => (prev.some((m) => m.id === 'welcome-2') ? prev : [...prev, greeting]))
        return
      }
      scheduleTimer(() => setIsTyping(true), 320)
      scheduleTimer(() => {
        setIsTyping(false)
        setMessages((prev) => (prev.some((m) => m.id === 'welcome-2') ? prev : [...prev, greeting]))
      }, 980)
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      stage.classList.add('is-in')
      bg?.classList.add('is-blurred')
      triggerLiveGreeting()
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          stage.classList.add('is-in')
          bg?.classList.add('is-blurred')
          triggerLiveGreeting()
          observer.disconnect()
        }
      },
      { threshold: 0.14 },
    )
    observer.observe(stage)
    return () => observer.disconnect()
  }, [scheduleTimer])

  const sendReplyFlow = useCallback(
    (visitorText: string, buildReply: () => ChatMessage, onAfterReply?: () => void) => {
      const uid = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
      playSendPop(soundOn)
      setMessages((prev) => [
        ...prev,
        { id: `v-${uid}`, sender: 'visitor', text: visitorText, time: nowTime() },
      ])

      setIsTyping(true)
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const delay = reduce ? 40 : 480

      scheduleTimer(() => {
        setIsTyping(false)
        playReceiveChime(soundOn)
        setMessages((prev) => [...prev, { ...buildReply(), id: `w-${uid}`, time: nowTime() }])
        onAfterReply?.()
      }, delay)
    },
    [scheduleTimer, soundOn],
  )

  const handleQuickTopic = (topic: 'linkedin' | 'github' | 'email' | 'message') => {
    if (topic === 'linkedin') {
      sendReplyFlow('Hey William, can you drop your LinkedIn?', () => ({
        id: '',
        sender: 'william',
        text: "Here's my LinkedIn! You'll find my ITB Microelectronics, Alcon, SYNK, and Tiny Tapeout roles plus all verified certifications:",
        time: '',
        card: {
          eyebrow: 'LinkedIn Profile',
          title: 'William Anthony (wlmoi)',
          subtitle: 'Rank #1 of 118 ITB, RTL, FPGA, Edge AI and SWE',
          href: person.linkedin,
          external: true,
        },
      }))
      return
    }

    if (topic === 'github') {
      sendReplyFlow('Can I check out your GitHub repos?', () => ({
        id: '',
        sender: 'william',
        text: 'Sure thing! Here is my GitHub with SystemVerilog RTL, FPGA and ASIC flows, Edge AI Python code, and this portfolio:',
        time: '',
        card: {
          eyebrow: 'GitHub',
          title: 'github.com/wlmoi',
          subtitle: 'RTL, GF180MCU ASIC, ZCU104 DSP and Python AI',
          href: person.github,
          external: true,
        },
      }))
      return
    }

    if (topic === 'email') {
      sendReplyFlow("What's the best email to reach you?", () => ({
        id: '',
        sender: 'william',
        text: 'Best way to reach me directly is my inbox below. I reply fast for RTL, DV, FPGA, ASIC, and Software roles (ready full-time Sep 2027):',
        time: '',
        card: {
          eyebrow: 'Direct Inbox',
          title: person.email,
          subtitle: 'Click to open your mail app or copy below',
          href: `mailto:${person.email}`,
        },
        actions: [
          { label: 'Copy email', kind: 'copy-email' },
          { label: 'Write here instead', kind: 'open-form' },
        ],
      }))
      return
    }

    if (showForm) {
      setShowForm(false)
      return
    }
    sendReplyFlow(
      "I'd like to send you a message right now!",
      () => ({
        id: '',
        sender: 'william',
        text: 'Awesome! Fill out the quick inbox card below, or type directly in the Message bar at the bottom and hit send:',
        time: '',
      }),
      () => {
        setShowForm(true)
        window.requestAnimationFrame(() => document.getElementById('name')?.focus())
      },
    )
  }

  const handleCopyEmail = () => {
    playSendPop(soundOn)
    void navigator.clipboard?.writeText(person.email).catch(() => {})
    setCopiedEmail(true)
    scheduleTimer(() => setCopiedEmail(false), 2200)
  }

  const openPrefilledForm = (prefillText = '') => {
    playSendPop(soundOn)
    if (prefillText) setFormPrefill(prefillText)
    setShowForm(true)
    window.requestAnimationFrame(() => document.getElementById('name')?.focus())
  }

  const handleSubmitText = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = draft.trim()
    if (!trimmed) {
      inputRef.current?.focus()
      return
    }
    setDraft('')
    const lower = trimmed.toLowerCase()

    if (lower.includes('linkedin')) {
      sendReplyFlow(trimmed, () => ({
        id: '',
        sender: 'william',
        text: "Here's my LinkedIn right away:",
        time: '',
        card: {
          eyebrow: 'LinkedIn Profile',
          title: 'William Anthony (wlmoi)',
          subtitle: 'Full timeline, SYNK, Alcon, ITB & certifications',
          href: person.linkedin,
          external: true,
        },
      }))
      return
    }

    if (lower.includes('github') || lower.includes('repo') || lower.includes('code')) {
      sendReplyFlow(trimmed, () => ({
        id: '',
        sender: 'william',
        text: 'Here is my GitHub with all open code and hardware repos:',
        time: '',
        card: {
          eyebrow: 'GitHub',
          title: 'github.com/wlmoi',
          subtitle: 'SystemVerilog, FPGA, GF180MCU & Edge AI',
          href: person.github,
          external: true,
        },
      }))
      return
    }

    if (lower.includes('resume') || lower.includes('cv')) {
      sendReplyFlow(trimmed, () => ({
        id: '',
        sender: 'william',
        text: 'All 12 ATS-verified PDFs (Generalist, DV, SWE in Full, 2-Page, 1-Page & Cover Letter) are ready here:',
        time: '',
        card: {
          eyebrow: 'ATS Resume Suite',
          title: 'Open Interactive Resume Page',
          subtitle: '12 ATS-friendly PDFs, Ready Full-Time Sep 2027',
          href: person.resumeUrl,
        },
      }))
      return
    }

    if (lower.includes('email') || lower.includes('mail')) {
      sendReplyFlow(trimmed, () => ({
        id: '',
        sender: 'william',
        text: `You can reach me anytime at ${person.email}:`,
        time: '',
        actions: [
          { label: 'Copy email', kind: 'copy-email' },
          { label: 'Open mail app', href: `mailto:${person.email}`, kind: 'link' },
        ],
      }))
      return
    }

    const mailtoHref = `mailto:${person.email}?subject=${encodeURIComponent('Message from wlmoi.vercel.app')}&body=${encodeURIComponent(trimmed)}`
    sendReplyFlow(trimmed, () => ({
      id: '',
      sender: 'william',
      text: 'Got your message! Drop your name and email in the inbox form below so I can reply directly, or launch your mail app pre-filled:',
      time: '',
      actions: [
        { label: 'Send to inbox (pre-filled)', kind: 'open-form', prefill: trimmed },
        { label: 'Open mail app', href: mailtoHref, kind: 'link' },
      ],
    }))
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

        <div id="contact" className="xc-contact" tabIndex={-1}>
          <div className="xc-contact-bg" ref={contactBgRef} aria-hidden="true" />
          <div className="xc-phone-stage" ref={phoneRef}>
            <div className="xc-phone" role="group" aria-label="Interactive chat with William Anthony">
              <div className="xc-phone-status" aria-hidden="true">
                <span>{clockLabel}</span>
                <span className="xc-phone-status-icons"><i className="xc-sig" /><i className="xc-wifi" /><i className="xc-batt" /></span>
              </div>

              <div className="xc-wa-header">
                <img className="xc-wa-avatar" src="/photos/WilliamAnthonyCasual.jpg" alt="" width="76" height="76" loading="lazy" />
                <div className="xc-wa-peer">
                  <strong>William Anthony</strong>
                  <span className={`xc-wa-online ${isTyping ? 'is-typing' : ''}`}>
                    <i aria-hidden="true" />
                    {isTyping ? 'typing...' : 'online'}
                  </span>
                </div>
                <div className="xc-wa-header-icons">
                  <button
                    type="button"
                    className="xc-wa-sound-btn"
                    onClick={() => {
                      const next = !soundOn
                      setSoundOn(next)
                      if (next) playReceiveChime(true)
                    }}
                    aria-label={soundOn ? 'Mute texting sounds' : 'Unmute texting sounds'}
                    title={soundOn ? 'Texting sound: ON' : 'Texting sound: OFF'}
                  >
                    {soundOn ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
                  </button>
                  <Video size={17} aria-hidden="true" />
                  <PhoneIcon size={16} aria-hidden="true" />
                </div>
              </div>

              <div className="xc-wa-chat" ref={chatScrollRef} aria-live="polite">
                <span className="xc-wa-crypt">Messages go straight to William’s inbox.</span>

                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`xc-wa-bubble ${msg.sender === 'william' ? 'xc-wa-in' : 'xc-wa-out'}`}
                  >
                    {msg.heading ? <strong>{msg.heading}</strong> : null}
                    <span>{msg.text}</span>

                    {msg.card ? (
                      <a
                        className="xc-wa-link-card"
                        href={msg.card.href}
                        {...(msg.card.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                        onClick={() => playSendPop(soundOn)}
                      >
                        <small>{msg.card.eyebrow}</small>
                        <strong>
                          {msg.card.title} <ArrowUpRight size={13} aria-hidden="true" />
                        </strong>
                        <span>{msg.card.subtitle}</span>
                      </a>
                    ) : null}

                    {msg.actions?.length ? (
                      <div className="xc-wa-inline-actions">
                        {msg.actions.map((act) => {
                          if (act.kind === 'copy-email') {
                            return (
                              <button key={act.label} type="button" className="xc-wa-mini-btn" onClick={handleCopyEmail}>
                                {copiedEmail ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                                <span>{copiedEmail ? 'Copied!' : act.label}</span>
                              </button>
                            )
                          }
                          if (act.kind === 'open-form') {
                            return (
                              <button
                                key={act.label}
                                type="button"
                                className="xc-wa-mini-btn xc-wa-mini-btn--solid"
                                onClick={() => openPrefilledForm(act.prefill ?? '')}
                              >
                                {act.label}
                              </button>
                            )
                          }
                          return (
                            <a
                              key={act.label}
                              href={act.href}
                              className="xc-wa-mini-btn"
                              {...(act.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                            >
                              {act.label} <ArrowUpRight size={12} aria-hidden="true" />
                            </a>
                          )
                        })}
                      </div>
                    ) : null}

                    <span className="xc-wa-time">
                      {msg.time}
                      {msg.sender === 'visitor' ? <CheckCheck size={13} className="xc-wa-ticks" aria-hidden="true" /> : null}
                    </span>
                  </div>
                ))}

                {isTyping ? (
                  <div className="xc-wa-bubble xc-wa-in xc-wa-typing" aria-label="William is typing">
                    <span className="xc-wa-dots" aria-hidden="true">
                      <i /><i /><i />
                    </span>
                  </div>
                ) : null}

                <div className="xc-wa-chips" role="group" aria-label="Quick chat shortcuts">
                  <button type="button" className="xc-wa-chip" onClick={() => handleQuickTopic('linkedin')}>LinkedIn</button>
                  <button type="button" className="xc-wa-chip" onClick={() => handleQuickTopic('github')}>GitHub</button>
                  <button type="button" className="xc-wa-chip" onClick={() => handleQuickTopic('email')}>Email</button>
                  <button
                    type="button"
                    className="xc-wa-chip xc-wa-chip--solid"
                    aria-expanded={showForm}
                    aria-controls="xc-form"
                    onClick={() => handleQuickTopic('message')}
                  >
                    {showForm ? 'Hide form' : 'Send a message'}
                  </button>
                </div>

                <div id="xc-form" className="xc-form xc-wa-form" hidden={!showForm}>
                  {showForm ? (
                    <ContactForm
                      key={formPrefill || 'default'}
                      initialMessage={formPrefill}
                      onKeyStroke={() => playKeyTick(soundOn)}
                      onSent={() => playReceiveChime(soundOn)}
                    />
                  ) : null}
                </div>
              </div>

              <form className="xc-wa-composer" onSubmit={handleSubmitText}>
                <Smile size={19} aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="text"
                  className="xc-wa-input"
                  value={draft}
                  placeholder="Type a message..."
                  aria-label="Message William Anthony"
                  onChange={(e) => {
                    setDraft(e.target.value)
                    playKeyTick(soundOn)
                  }}
                />
                <button
                  type="submit"
                  className="xc-wa-mic"
                  aria-label={draft.trim() ? 'Send message' : 'Focus message input'}
                >
                  {draft.trim() ? <Send size={16} aria-hidden="true" /> : <Mic size={17} aria-hidden="true" />}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
