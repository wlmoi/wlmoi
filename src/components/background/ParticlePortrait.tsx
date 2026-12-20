import { useCallback, useEffect, useRef, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { useReducedMotion } from '../../hooks/useReducedMotion'

type Particle = {
  homeX: number
  homeY: number
  x: number
  y: number
  vx: number
  vy: number
  color: string
  size: number
}

type ParticlePortraitProps = {
  src: string
  alt: string
  caption: string
}

export function ParticlePortrait({ src, alt, caption }: ParticlePortraitProps) {
  const reducedMotion = useReducedMotion()
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const rafRef = useRef<number | null>(null)
  const playedOnEnterRef = useRef(false)
  const [animating, setAnimating] = useState(false)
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

    const cx = width / 2
    const cy = height / 2
    const particles = particlesRef.current

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i]
      const angle = Math.atan2(p.homeY - cy, p.homeX - cx) + (Math.random() - 0.5) * 1.15
      const radius = 58 + Math.random() * 115
      p.x = p.homeX + Math.cos(angle) * radius
      p.y = p.homeY + Math.sin(angle) * radius
      p.vx = 0
      p.vy = 0
    }

    let frame = 0
    const maxFrames = 78

    const tick = () => {
      frame += 1
      ctx.clearRect(0, 0, width, height)
      let settled = 0

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i]
        const dx = p.homeX - p.x
        const dy = p.homeY - p.y
        p.vx = p.vx * 0.78 + dx * 0.14
        p.vy = p.vy * 0.78 + dy * 0.14
        p.x += p.vx
        p.y += p.vy

        if (Math.abs(dx) < 0.7 && Math.abs(dy) < 0.7) {
          settled += 1
        }

        ctx.fillStyle = p.color
        ctx.fillRect(p.x, p.y, p.size, p.size)
      }

      if (settled >= particles.length * 0.96 || frame >= maxFrames) {
        ctx.clearRect(0, 0, width, height)
        stopLoop()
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
      { threshold: 0.25 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [ready, reducedMotion, runBurst])

  return (
    <figure ref={wrapRef} className="xa-portrait-card">
      <div className={`xa-portrait-stage ${animating ? 'is-animating' : ''}`}>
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
      </div>
      <figcaption className="xa-portrait-foot">
        <span>{caption}</span>
        {!reducedMotion ? (
          <button
            type="button"
            className="xa-portrait-trigger"
            data-particle-trigger
            onClick={runBurst}
          >
            <Sparkles size={13} aria-hidden="true" />
            <span>{animating ? 'Assembling…' : 'Particle effect'}</span>
          </button>
        ) : null}
      </figcaption>
    </figure>
  )
}
