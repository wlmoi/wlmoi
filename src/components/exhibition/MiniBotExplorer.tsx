import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUp, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { playKeyTick, playReceiveChime, playSendPop } from '../../lib/chatSound'

type BotSkin = 'claude' | 'codex'

type ZoneSpec = {
  id: string
  num: string
  label: string
  sub: string
  xFrac: number
  accent: string
  popText: string
}

const ZONES: ZoneSpec[] = [
  { id: 'gan', num: '01', label: 'GAN ASIC', sub: 'GF180MCU', xFrac: 0.18, accent: '#f2c14e', popText: '-77% AREA!' },
  { id: 'igor', num: '02', label: 'IGOR FPGA', sub: 'CYCLONE V', xFrac: 0.5, accent: '#4fd6a0', popText: '138us LOCK!' },
  { id: 'iris', num: '03', label: 'IRIS RF', sub: 'GDSII CMOS', xFrac: 0.82, accent: '#ff7a33', popText: '82K POLYS!' },
]

type Particle = { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number }
type FloatText = { x: number; y: number; text: string; life: number; color: string }

const WORLD_W = 640
const WORLD_H = 148
const GROUND_Y = 118
const BLOCK_Y = 48

export function MiniBotExplorer({
  activeIndex,
  visible,
  reducedMotion,
  onSelectIndex,
  onBonkBonus,
}: {
  activeIndex: number
  visible: boolean
  reducedMotion: boolean
  onSelectIndex: (index: number) => void
  onBonkBonus: () => void
}) {
  const [skin, setSkin] = useState<BotSkin>('claude')
  const [soundOn, setSoundOn] = useState(false)
  const [bonkedZones, setBonkedZones] = useState<number[]>([])
  const [zoneHint, setZoneHint] = useState<string>('Walk with WASD or Arrow keys, jump under ? blocks to inspect builds')

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const skinRef = useRef<BotSkin>(skin)
  const soundRef = useRef<boolean>(soundOn)
  const activeIdxRef = useRef<number>(activeIndex)
  const onSelectRef = useRef(onSelectIndex)
  const onBonkRef = useRef(onBonkBonus)

  useEffect(() => { skinRef.current = skin }, [skin])
  useEffect(() => { soundRef.current = soundOn }, [soundOn])
  useEffect(() => { onSelectRef.current = onSelectIndex }, [onSelectIndex])
  useEffect(() => { onBonkRef.current = onBonkBonus }, [onBonkBonus])

  // Mutable simulation state inside ref for 60 FPS canvas without React re-render churn
  const simRef = useRef({
    x: WORLD_W * ZONES[activeIndex].xFrac,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    facing: 1 as 1 | -1,
    onGround: true,
    walkPhase: 0,
    targetX: null as number | null,
    keys: { left: false, right: false },
    blockBump: [0, 0, 0],
    bonked: [false, false, false],
    particles: [] as Particle[],
    floats: [] as FloatText[],
    stars: Array.from({ length: 22 }, (_, i) => ({
      x: (i * 97 + 23) % WORLD_W,
      y: 10 + ((i * 37) % 48),
      s: i % 3 === 0 ? 2 : 1,
      phase: i * 0.7,
    })),
    time: 0,
  })

  // When external navigation (dropdown or arrows) changes activeIndex, walk the mini bot smoothly to that zone
  useEffect(() => {
    const prev = activeIdxRef.current
    activeIdxRef.current = activeIndex
    if (prev !== activeIndex) {
      const target = WORLD_W * ZONES[activeIndex].xFrac
      if (reducedMotion) {
        simRef.current.x = target
        simRef.current.targetX = null
      } else {
        simRef.current.targetX = target
      }
    }
  }, [activeIndex, reducedMotion])

  const triggerJump = useCallback(() => {
    const sim = simRef.current
    if (!sim.onGround) return
    sim.vy = -275
    sim.onGround = false
    playKeyTick(soundRef.current)
    for (let i = 0; i < 5; i++) {
      sim.particles.push({
        x: sim.x + (Math.random() - 0.5) * 14,
        y: GROUND_Y - 2,
        vx: (Math.random() - 0.5) * 55,
        vy: -15 - Math.random() * 35,
        life: 0.35,
        color: skinRef.current === 'claude' ? '#ff9868' : '#7dd3fc',
        size: 3,
      })
    }
  }, [])

  const walkToZone = useCallback((idx: number) => {
    const target = WORLD_W * ZONES[idx].xFrac
    if (reducedMotion) {
      simRef.current.x = target
      simRef.current.targetX = null
    } else {
      simRef.current.targetX = target
    }
    activeIdxRef.current = idx
    onSelectRef.current(idx)
    playSendPop(soundRef.current)
  }, [reducedMotion])

  // Keyboard controls (WASD + ArrowLeft/Right/Up) active only while showcase is on screen & not typing in an input
  useEffect(() => {
    if (!visible) return
    const sim = simRef.current
    const isTypingTarget = (el: EventTarget | null) => {
      if (!(el instanceof HTMLElement)) return false
      const tag = el.tagName
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return
      const k = e.key.toLowerCase()
      if (k === 'a' || e.key === 'ArrowLeft') {
        sim.keys.left = true
        sim.targetX = null
      } else if (k === 'd' || e.key === 'ArrowRight') {
        sim.keys.right = true
        sim.targetX = null
      } else if (k === 'w' || e.key === 'ArrowUp') {
        if (k === 'w') {
          triggerJump()
        } else if (document.activeElement === canvasRef.current || document.activeElement?.closest('.xm-explorer')) {
          e.preventDefault()
          triggerJump()
        }
      }
    }

    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (k === 'a' || e.key === 'ArrowLeft') sim.keys.left = false
      if (k === 'd' || e.key === 'ArrowRight') sim.keys.right = false
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      sim.keys.left = false
      sim.keys.right = false
    }
  }, [visible, triggerJump])

  // Main lightweight 2D pixel-art canvas loop (runs only while visible in viewport)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    let lastTs = performance.now()

    const drawPixelRect = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
    }

    const drawMiniBot = (x: number, y: number, facing: 1 | -1, walkPhase: number, onGround: boolean, bot: BotSkin, t: number) => {
      const bob = onGround ? Math.abs(Math.sin(walkPhase * 9)) * 2.5 : 0
      const footOffset = onGround ? Math.sin(walkPhase * 9) * 3 : 2
      const bx = Math.round(x - 10)
      const by = Math.round(y - 22 - bob)
      const blink = Math.sin(t * 2.4) > 0.96

      // Ground shadow
      const shadowScale = Math.max(0.45, 1 - (GROUND_Y - y) / 95)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)'
      ctx.fillRect(Math.round(x - 9 * shadowScale), GROUND_Y - 2, Math.round(18 * shadowScale), 3)

      if (bot === 'claude') {
        // Cute Mini Claude: warm Neon Orange starburst pixel companion
        // Tiny antenna / starburst crest on top
        drawPixelRect(bx + 8, by - 4, 4, 4, '#ffb47e')
        drawPixelRect(bx + 4, by - 2, 3, 2, '#ff6b35')
        drawPixelRect(bx + 13, by - 2, 3, 2, '#ff6b35')
        // Chunky rounded pixel body
        drawPixelRect(bx + 2, by, 16, 16, '#ff6b35')
        drawPixelRect(bx, by + 3, 20, 10, '#ff6b35')
        drawPixelRect(bx + 3, by + 2, 14, 4, '#ff9868') // top highlight
        // Cute cheeks
        drawPixelRect(bx + 2, by + 10, 2, 2, '#ffd4bd')
        drawPixelRect(bx + 16, by + 10, 2, 2, '#ffd4bd')
        // Expressive pixel eyes facing direction
        const eyeShift = facing > 0 ? 1 : -1
        if (blink) {
          drawPixelRect(bx + 5 + eyeShift, by + 8, 3, 1, '#090e17')
          drawPixelRect(bx + 11 + eyeShift, by + 8, 3, 1, '#090e17')
        } else {
          drawPixelRect(bx + 5 + eyeShift, by + 6, 3, 4, '#fff8f2')
          drawPixelRect(bx + 11 + eyeShift, by + 6, 3, 4, '#fff8f2')
          drawPixelRect(bx + (facing > 0 ? 6 : 5) + eyeShift, by + 7, 2, 2, '#090e17')
          drawPixelRect(bx + (facing > 0 ? 12 : 11) + eyeShift, by + 7, 2, 2, '#090e17')
        }
        // Little arms (raise when jumping!)
        const armY = onGround ? by + 8 : by + 4
        drawPixelRect(bx - 2, armY, 2, 4, '#ff7a3d')
        drawPixelRect(bx + 20, armY, 2, 4, '#ff7a3d')
        // Bouncy pixel legs
        drawPixelRect(bx + 4 + footOffset, by + 16, 4, 5, '#d94e1f')
        drawPixelRect(bx + 12 - footOffset, by + 16, 4, 5, '#d94e1f')
      } else {
        // Cute Mini Codex: Electric Neon Blue pixel terminal-bot
        // Glowing pixel antenna
        drawPixelRect(bx + 9, by - 5, 2, 5, '#7dd3fc')
        drawPixelRect(bx + 8, by - 7, 4, 3, Math.sin(t * 7) > 0 ? '#66d9d2' : '#38bdf8')
        // Metallic cyan-blue head & chassis
        drawPixelRect(bx + 2, by, 16, 16, '#0284c7')
        drawPixelRect(bx, by + 2, 20, 12, '#38bdf8')
        drawPixelRect(bx + 3, by + 1, 14, 3, '#bae6fd')
        // Dark pixel visor screen
        drawPixelRect(bx + 3, by + 5, 14, 7, '#091322')
        // Glowing pixel eyes inside visor
        const eyeShift = facing > 0 ? 1 : -1
        if (blink) {
          drawPixelRect(bx + 5 + eyeShift, by + 8, 3, 1, '#66d9d2')
          drawPixelRect(bx + 11 + eyeShift, by + 8, 3, 1, '#66d9d2')
        } else {
          drawPixelRect(bx + 5 + eyeShift, by + 7, 3, 3, '#66d9d2')
          drawPixelRect(bx + 11 + eyeShift, by + 7, 3, 3, '#66d9d2')
        }
        // Little arms
        const armY = onGround ? by + 8 : by + 4
        drawPixelRect(bx - 2, armY, 2, 4, '#7dd3fc')
        drawPixelRect(bx + 20, armY, 2, 4, '#7dd3fc')
        // Legs + tiny blue jump spark
        drawPixelRect(bx + 4 + footOffset, by + 16, 4, 5, '#0369a1')
        drawPixelRect(bx + 12 - footOffset, by + 16, 4, 5, '#0369a1')
        if (!onGround) {
          drawPixelRect(bx + 8, by + 21, 4, 4, '#66d9d2')
        }
      }
    }

    const renderFrame = (now: number) => {
      const dt = Math.min(0.045, Math.max(0.001, (now - lastTs) / 1000))
      lastTs = now
      const sim = simRef.current
      sim.time += dt

      // Physics update
      const speed = 185
      if (sim.keys.left && !sim.keys.right) {
        sim.vx = -speed
        sim.facing = -1
      } else if (sim.keys.right && !sim.keys.left) {
        sim.vx = speed
        sim.facing = 1
      } else if (sim.targetX !== null) {
        const diff = sim.targetX - sim.x
        if (Math.abs(diff) <= 3.5) {
          sim.x = sim.targetX
          sim.vx = 0
          sim.targetX = null
        } else {
          sim.facing = diff > 0 ? 1 : -1
          sim.vx = sim.facing * 205
        }
      } else {
        sim.vx *= 0.72
        if (Math.abs(sim.vx) < 4) sim.vx = 0
      }

      sim.x = Math.max(24, Math.min(WORLD_W - 24, sim.x + sim.vx * dt))
      if (Math.abs(sim.vx) > 10 && sim.onGround) {
        sim.walkPhase += dt * 1.4
      }

      // Gravity & jump
      if (!sim.onGround) {
        sim.vy += 860 * dt
        sim.y += sim.vy * dt

        // Check bonking floating ? blocks right above each zone
        if (sim.vy < 0 && sim.y - 22 <= BLOCK_Y + 20 && sim.y - 22 >= BLOCK_Y - 4) {
          ZONES.forEach((zone, idx) => {
            const bx = WORLD_W * zone.xFrac
            if (Math.abs(sim.x - bx) < 22) {
              sim.vy = 45
              sim.blockBump[idx] = 1
              sim.bonked[idx] = true
              playReceiveChime(soundRef.current)
              onBonkRef.current()
              setBonkedZones((prev) => (prev.includes(idx) ? prev : [...prev, idx]))
              setZoneHint(`Unlocked ${zone.num} ${zone.label} telemetry highlight!`)
              sim.floats.push({ x: bx, y: BLOCK_Y - 6, text: zone.popText, life: 1.0, color: zone.accent })
              for (let p = 0; p < 8; p++) {
                sim.particles.push({
                  x: bx,
                  y: BLOCK_Y + 6,
                  vx: (Math.random() - 0.5) * 120,
                  vy: -60 - Math.random() * 80,
                  life: 0.55,
                  color: p % 2 === 0 ? zone.accent : '#ffffff',
                  size: 3,
                })
              }
            }
          })
        }

        if (sim.y >= GROUND_Y) {
          sim.y = GROUND_Y
          sim.vy = 0
          sim.onGround = true
        }
      }

      // Detect active showcase zone from horizontal position (only while manually walking)
      if (sim.targetX === null) {
        const frac = sim.x / WORLD_W
        const nextZone = frac < 0.34 ? 0 : frac < 0.67 ? 1 : 2
        if (nextZone !== activeIdxRef.current) {
          activeIdxRef.current = nextZone
          onSelectRef.current(nextZone)
          playSendPop(soundRef.current)
          setZoneHint(`Now viewing ${ZONES[nextZone].num} ${ZONES[nextZone].label} in 3D below`)
        }
      }

      // Decay block bumps, particles, floating labels
      for (let i = 0; i < 3; i++) {
        sim.blockBump[i] = Math.max(0, sim.blockBump[i] - dt * 5.2)
      }
      sim.particles = sim.particles.filter((p) => {
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.vy += 260 * dt
        p.life -= dt
        return p.life > 0
      })
      sim.floats = sim.floats.filter((f) => {
        f.y -= 26 * dt
        f.life -= dt
        return f.life > 0
      })

      // === DRAW PIXEL-ART WORLD ===
      ctx.imageSmoothingEnabled = false
      // Night silicon sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, WORLD_H)
      skyGrad.addColorStop(0, '#070d19')
      skyGrad.addColorStop(1, '#0e1a2d')
      ctx.fillStyle = skyGrad
      ctx.fillRect(0, 0, WORLD_W, WORLD_H)

      // Twinkling pixel stars
      sim.stars.forEach((st) => {
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(sim.time * 2 + st.phase))
        ctx.fillStyle = `rgba(186, 230, 253, ${alpha.toFixed(2)})`
        ctx.fillRect(st.x, st.y, st.s, st.s)
      })

      // Distant pixel chip skyline silhouette (subtle parallax)
      const px = -Math.round((sim.x - WORLD_W / 2) * 0.05)
      ctx.fillStyle = 'rgba(20, 34, 54, 0.72)'
      ;[24, 96, 178, 280, 390, 488, 566].forEach((bx, idx) => {
        const h = 24 + (idx % 3) * 14
        ctx.fillRect(bx + px, GROUND_Y - h, 42, h)
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)'
        ctx.fillRect(bx + px + 8, GROUND_Y - h + 6, 4, 4)
        ctx.fillRect(bx + px + 20, GROUND_Y - h + 6, 4, 4)
        ctx.fillStyle = 'rgba(20, 34, 54, 0.72)'
      })

      // PCB Brick Ground
      drawPixelRect(0, GROUND_Y, WORLD_W, WORLD_H - GROUND_Y, '#142134')
      drawPixelRect(0, GROUND_Y, WORLD_W, 3, '#38bdf8')
      for (let gx = 0; gx < WORLD_W; gx += 20) {
        drawPixelRect(gx, GROUND_Y + 3, 18, 11, '#18283e')
        drawPixelRect(gx + 10, GROUND_Y + 16, 18, 11, '#111d2e')
        if (gx % 40 === 0) {
          drawPixelRect(gx + 6, GROUND_Y + 7, 6, 2, 'rgba(255, 107, 53, 0.45)')
        }
      }

      // Draw 3 Interactive Showcase Zones (Pedestal + Floating Mario ? Block)
      ZONES.forEach((zone, idx) => {
        const zx = Math.round(WORLD_W * zone.xFrac)
        const isCurrent = idx === activeIdxRef.current
        const bumpOffset = Math.sin(sim.blockBump[idx] * Math.PI) * 8

        // Active zone glowing beam down to the 3D showcase
        if (isCurrent) {
          const beamGrad = ctx.createLinearGradient(0, BLOCK_Y + 20, 0, GROUND_Y)
          beamGrad.addColorStop(0, 'rgba(255, 107, 53, 0.02)')
          beamGrad.addColorStop(1, 'rgba(255, 107, 53, 0.18)')
          ctx.fillStyle = beamGrad
          ctx.fillRect(zx - 34, BLOCK_Y + 20, 68, GROUND_Y - BLOCK_Y - 20)
        }

        // Pixel Warp Pedestal / Checkpoint Pipe on ground
        drawPixelRect(zx - 22, GROUND_Y - 12, 44, 12, isCurrent ? zone.accent : '#24344d')
        drawPixelRect(zx - 26, GROUND_Y - 16, 52, 5, isCurrent ? '#fff3eb' : '#334866')
        drawPixelRect(zx - 16, GROUND_Y - 10, 32, 8, '#0b1422')

        // Zone label printed cleanly on pedestal
        ctx.font = 'bold 9px monospace'
        ctx.textAlign = 'center'
        ctx.fillStyle = isCurrent ? zone.accent : '#94a3b8'
        ctx.fillText(`${zone.num} ${zone.label}`, zx, GROUND_Y + 24)

        // Floating Mario-style ? Block overhead
        const by = Math.round(BLOCK_Y - bumpOffset)
        const done = sim.bonked[idx]
        drawPixelRect(zx - 11, by, 22, 22, done ? '#1e2c42' : zone.accent)
        drawPixelRect(zx - 9, by + 2, 18, 18, done ? '#131d2d' : '#131d2d')
        // Corner rivets
        drawPixelRect(zx - 9, by + 2, 2, 2, zone.accent)
        drawPixelRect(zx + 7, by + 2, 2, 2, zone.accent)
        drawPixelRect(zx - 9, by + 18, 2, 2, zone.accent)
        drawPixelRect(zx + 7, by + 18, 2, 2, zone.accent)

        ctx.font = 'bold 12px monospace'
        ctx.fillStyle = done ? '#66d9d2' : zone.accent
        ctx.fillText(done ? '★' : '?', zx, by + 15)
      })

      // Draw Playable Mini Claude / Mini Codex
      drawMiniBot(sim.x, sim.y, sim.facing, sim.walkPhase, sim.onGround, skinRef.current, sim.time)

      // Draw particles
      sim.particles.forEach((p) => {
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2))
        drawPixelRect(p.x, p.y, p.size, p.size, p.color)
      })
      ctx.globalAlpha = 1

      // Draw floating pixel score popups
      sim.floats.forEach((f) => {
        ctx.globalAlpha = Math.max(0, Math.min(1, f.life * 1.4))
        ctx.font = 'bold 10px monospace'
        ctx.textAlign = 'center'
        ctx.fillStyle = f.color
        ctx.fillText(f.text, f.x, f.y)
      })
      ctx.globalAlpha = 1

      if (!reducedMotion && visible) {
        rafId = window.requestAnimationFrame(renderFrame)
      }
    }

    if (visible) {
      rafId = window.requestAnimationFrame(renderFrame)
    } else {
      // Draw one clean static frame when offscreen
      renderFrame(performance.now())
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [visible, reducedMotion, skin])

  const onCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const frac = (e.clientX - rect.left) / rect.width
    const idx = frac < 0.34 ? 0 : frac < 0.67 ? 1 : 2
    walkToZone(idx)
  }

  return (
    <div className="xm-explorer" role="region" aria-label="Interactive 2D pixel showcase explorer">
      <div className="xm-bar">
        <div className="xm-avatar-switch" role="group" aria-label="Choose mini explorer character">
          <button
            type="button"
            className={skin === 'claude' ? 'is-active is-claude' : ''}
            onClick={() => { setSkin('claude'); playKeyTick(soundOn) }}
          >
            <span className="xm-dot xm-dot--claude" aria-hidden="true" />
            Mini Claude
          </button>
          <button
            type="button"
            className={skin === 'codex' ? 'is-active is-codex' : ''}
            onClick={() => { setSkin('codex'); playKeyTick(soundOn) }}
          >
            <span className="xm-dot xm-dot--codex" aria-hidden="true" />
            Mini Codex
          </button>
        </div>

        <p className="xm-hint" aria-live="polite">
          <Sparkles size={13} aria-hidden="true" />
          <span>{zoneHint}</span>
        </p>

        <div className="xm-bar-right">
          <span className="xm-stars-count">{bonkedZones.length} of 3 ? blocks</span>
          <button
            type="button"
            className="xm-sound-btn"
            onClick={() => {
              const next = !soundOn
              setSoundOn(next)
              if (next) playReceiveChime(true)
            }}
            aria-label={soundOn ? 'Mute pixel explorer audio' : 'Unmute pixel explorer audio'}
            title={soundOn ? 'Sound ON' : 'Sound OFF'}
          >
            {soundOn ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={WORLD_W}
        height={WORLD_H}
        className="xm-canvas"
        tabIndex={0}
        onClick={onCanvasClick}
        aria-label="2D pixel side-scroller canvas. Use A and D or Left and Right arrows to walk between GAN, IGOR, and IRIS builds, and W or Up arrow to jump."
      />

      <div className="xm-controls">
        <div className="xm-zone-jumps" role="tablist" aria-label="Jump to build zone">
          {ZONES.map((z, idx) => (
            <button
              key={z.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              className={`xm-zone-pill ${idx === activeIndex ? 'is-active' : ''}`}
              onClick={() => walkToZone(idx)}
            >
              <span>{z.num}</span> {z.label}
            </button>
          ))}
        </div>

        <div className="xm-touch-pad" role="group" aria-label="Touch movement controls">
          <button
            type="button"
            aria-label="Move left"
            onPointerDown={() => { simRef.current.keys.left = true; simRef.current.targetX = null }}
            onPointerUp={() => { simRef.current.keys.left = false }}
            onPointerLeave={() => { simRef.current.keys.left = false }}
            onPointerCancel={() => { simRef.current.keys.left = false }}
          >
            <ArrowLeft size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="xm-jump-btn"
            aria-label="Jump"
            onClick={triggerJump}
          >
            <ArrowUp size={15} aria-hidden="true" /> Jump
          </button>
          <button
            type="button"
            aria-label="Move right"
            onPointerDown={() => { simRef.current.keys.right = true; simRef.current.targetX = null }}
            onPointerUp={() => { simRef.current.keys.right = false }}
            onPointerLeave={() => { simRef.current.keys.right = false }}
            onPointerCancel={() => { simRef.current.keys.right = false }}
          >
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
