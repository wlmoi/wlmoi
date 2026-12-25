import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'

type Particle = {
  homeX: number
  homeY: number
  x: number
  y: number
  vx: number
  vy: number
  swirl: number
  delay: number
  color: string
  size: number
}

type ParticlePortraitProps = {
  src: string
  alt: string
}

export function ParticlePortrait({ src, alt }: ParticlePortraitProps) {
  const reducedMotion = useReducedMotion()
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const rafRef = useRef<number | null>(null)
  const playedOnEnterRef = useRef(false)
  const [animating, setAnimating] = useState(false)
  const [settling, setSettling] = useState(false)
  const [ready, setReady] = useState(false)

  const width = 256
  const height = 312

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  const runBurst = useCallback(() => {
    if (reducedMotion || particlesRef.current.length === 0) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    stopLoop()
    setAnimating(true)
    setSettling(false)

    const cx = width / 2
    const cy = height / 2
    const particles = particlesRef.current

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i]
      const baseAngle = Math.atan2(p.homeY - cy, p.homeX - cx)
      const angle = baseAngle + (Math.random() - 0.5) * 1.8
      const radius = 85 + Math.random() * 145
      p.x = cx + Math.cos(angle) * radius
      p.y = cy + Math.sin(angle) * radius
      p.vx = -Math.sin(angle) * (1.8 + Math.random() * 1.8)
      p.vy = Math.cos(angle) * (1.8 + Math.random() * 1.8)
      p.swirl = (Math.random() > 0.5 ? 1 : -1) * (0.012 + Math.random() * 0.01)
      p.delay = Math.floor(Math.random() * 34)
    }

    let frame = 0
    const settleStart = 175
    const maxFrames = 235

    const tick = () => {
      frame += 1
      ctx.clearRect(0, 0, width, height)
      let settledCount = 0

      if (frame === settleStart) {
        setSettling(true)
      }

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i]
        if (frame < p.delay) {
          p.x += p.vx * 0.35
          p.y += p.vy * 0.35
        } else {
          const dx = p.homeX - p.x
          const dy = p.homeY - p.y
          const pull = frame > settleStart ? 0.075 : 0.026
          const damp = frame > settleStart ? 0.82 : 0.90
          // Subtle tangential swirl early in the flight so particles spiral gracefully home
          const swirlFactor = frame < 110 ? p.swirl : 0
          p.vx = p.vx * damp + dx * pull - dy * swirlFactor
          p.vy = p.vy * damp + dy * pull + dx * swirlFactor
          p.x += p.vx
          p.y += p.vy

          if (Math.abs(dx) < 0.8 && Math.abs(dy) < 0.8) {
            settledCount += 1
          }
        }

        ctx.fillStyle = p.color
        ctx.fillRect(p.x, p.y, p.size, p.size)
      }

      if ((settledCount >= particles.length * 0.97 && frame >= settleStart + 20) || frame >= maxFrames) {
        ctx.clearRect(0, 0, width, height)
        stopLoop()
        setSettling(false)
        setAnimating(false)
        return
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
  }, [reducedMotion, stopLoop])

  useEffect(() => {
    if (reducedMotion) return
    let cancelled = false
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = src

    img.onload = () => {
      if (cancelled) return
      const offscreen = document.createElement('canvas')
      offscreen.width = width
      offscreen.height = height
      const octx = offscreen.getContext('2d')
      if (!octx) return

      const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight)
      const drawW = img.naturalWidth * scale
      const drawH = img.naturalHeight * scale
      const offsetX = (width - drawW) / 2
      const offsetY = (height - drawH) * 0.28
      octx.drawImage(img, offsetX, offsetY, drawW, drawH)

      const data = octx.getImageData(0, 0, width, height).data
      const sampled: Particle[] = []
      const step = 6

      for (let y = 2; y < height; y += step) {
        for (let x = 2; x < width; x += step) {
          const idx = (y * width + x) * 4
          const r = data[idx]
          const g = data[idx + 1]
          const b = data[idx + 2]
          const a = data[idx + 3]
          if (a < 100) continue
          sampled.push({
            homeX: x,
            homeY: y,
            x,
            y,
            vx: 0,
            vy: 0,
            swirl: 0,
            delay: 0,
            color: `rgb(${r},${g},${b})`,
            size: step - 1,
          })
        }
      }

      particlesRef.current = sampled
      setReady(true)
    }

    return () => {
      cancelled = true
      stopLoop()
    }
  }, [reducedMotion, src, stopLoop])

  useEffect(() => {
    if (reducedMotion || !ready || playedOnEnterRef.current) return
    const node = wrapRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          playedOnEnterRef.current = true
          runBurst()
          observer.disconnect()
        }
      },
      { threshold: 0.2 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [ready, reducedMotion, runBurst])

  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      runBurst()
    }
  }

  return (
    <div
      ref={wrapRef}
      className="xa-portrait-card xa-portrait-card--clean"
      role="button"
      tabIndex={0}
      aria-label={alt}
      data-particle-trigger
      onClick={runBurst}
      onKeyDown={onKey}
    >
      <div className={`xa-portrait-stage ${animating ? 'is-animating' : ''} ${settling ? 'is-settling' : ''}`}>
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading="eager"
          decoding="async"
          className="xa-portrait-img"
        />
        {!reducedMotion ? (
          <canvas
            ref={canvasRef}
            width={width}
            height={height}
            aria-hidden="true"
            className="xa-portrait-canvas"
          />
        ) : null}
        <span className="xa-portrait-sheen" aria-hidden="true" />
        <span className="xa-portrait-stars" aria-hidden="true" />
        <span className="xa-portrait-scan" aria-hidden="true" />
      </div>
      <span className="xa-portrait-strip" aria-hidden="true">
        <b>WA / P4</b>
        <i>Midnight Channel</i>
        <em>Specialist</em>
      </span>
    </div>
  )
}
