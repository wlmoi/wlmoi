import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUp, Volume2, VolumeX } from 'lucide-react'
import { playKeyTick, playReceiveChime, playSendPop } from '../../lib/chatSound'

type BotSkin = 'claude' | 'codex'

type ZoneSpec = {
  id: string
  xFrac: number
  accent: string
}

const ZONES: ZoneSpec[] = [
  { id: 'gan', xFrac: 0.18, accent: '#f2c14e' },
  { id: 'igor', xFrac: 0.5, accent: '#4fd6a0' },
  { id: 'iris', xFrac: 0.82, accent: '#ff7a33' },
]

type Particle = { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number }
type CoinPop = { x: number; y: number; vy: number; life: number; color: string }

const WORLD_W = 640
const WORLD_H = 156
const GROUND_Y = 128
const BLOCK_Y = 38

function drawPixelSprite(
  ctx: CanvasRenderingContext2D,
  rows: string[],
  palette: Record<string, string>,
  originX: number,
  originY: number,
  pxSize: number,
  flipX = false,
) {
  const width = rows[0]?.length ?? 0
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r]
    for (let c = 0; c < row.length; c++) {
      const ch = row[c]
      if (ch === '.' || ch === ' ') continue
      const color = palette[ch]
      if (!color) continue
      const drawCol = flipX ? width - 1 - c : c
      ctx.fillStyle = color
      ctx.fillRect(Math.round(originX + drawCol * pxSize), Math.round(originY + r * pxSize), pxSize, pxSize)
    }
  }
}

// === PIXEL CLAWD (Anthropic Clawd terracotta mascot — crisp 2px pixel grid, expressive states) ===
const CLAWD_PAL: Record<string, string> = {
  K: '#12151f',
  O: '#d97757',
  L: '#f2a182',
  S: '#b55436',
  E: '#11141c',
  W: '#fff8f2',
  P: '#ffb79e',
}

const CLAWD_BODY_IDLE = [
  '....KKKKKKKKKKKK....',
  '...KLLLLLLLLLLLLK...',
  '...KLOOOOOOOOOOLK...',
  '...KOOOOOOOOOOOOK...',
  '..KKOOEEOOOOEEOOKK..',
  '.KOOOOEEOOOOEEOOOOK.',
  '.KOOOPOOOOOOOOPOOOK.',
  '..KKOOOOOOOOOOOOKK..',
  '...KOOOOOOOOOOOOK...',
  '...KSSSSSSSSSSSSK...',
]

const CLAWD_BODY_LOOK_R = [
  '....KKKKKKKKKKKK....',
  '...KLLLLLLLLLLLLK...',
  '...KLOOOOOOOOOOLK...',
  '...KOOOOOOOOOOOOK...',
  '..KKOOOEEOOOOEEOKK..',
  '.KOOOOOEEOOOOEEOOOK.',
  '.KOOOPOOOOOOOOPOOOK.',
  '..KKOOOOOOOOOOOOKK..',
  '...KOOOOOOOOOOOOK...',
  '...KSSSSSSSSSSSSK...',
]

const CLAWD_BODY_WINK = [
  '....KKKKKKKKKKKK....',
  '...KLLLLLLLLLLLLK...',
  '...KLOOOOOOOOOOLK...',
  '...KOOOOOOOOOOOOK...',
  '..KKOOEEOOOOOOOOKK..',
  '.KOOOOEEOOOOEEOOOOK.',
  '.KOOOPOOOOOOOOPOOOK.',
  '..KKOOOOOOOOOOOOKK..',
  '...KOOOOOOOOOOOOK...',
  '...KSSSSSSSSSSSSK...',
]

const CLAWD_BODY_SLEEP = [
  '....KKKKKKKKKKKK....',
  '...KLLLLLLLLLLLLK...',
  '...KLOOOOOOOOOOLK...',
  '...KOOOOOOOOOOOOK...',
  '..KKOOOOOOOOOOOOKK..',
  '.KOOOOEEOOOOEEOOOOK.',
  '.KOOOPOOOOOOOOPOOOK.',
  '..KKOOOOOOOOOOOOKK..',
  '...KOOOOOOOOOOOOK...',
  '...KSSSSSSSSSSSSK...',
]

const CLAWD_BODY_JUMP_HAPPY = [
  '.KK.KKKKKKKKKKKK.KK.',
  'KLLKKLLLLLLLLLLKKLLK',
  'KOOOKLOOOOOOOOLKOOOK',
  '.KKKOOEEOOOOEEOOKKK.',
  '...KOEOOEOOEOOEOK...',
  '...KOOOPOOOOOOPOK...',
  '...KOOOOOOOOOOOOK...',
  '...KOOOOOOOOOOOOK...',
  '...KSSSSSSSSSSSSK...',
  '....KKKKKKKKKKKK....',
]

const CLAWD_LEGS: string[][] = [
  ['....KK.KK..KK.KK....', '....KO.KO..KO.KO....', '....KK.KK..KK.KK....'],
  ['...KK..KK..KK..KK...', '...KO..KO..KO..KO...', '...KK..KK..KK..KK...'],
  ['....KK.KK..KK.KK....', '....KO.KO..KO.KO....', '....KK.KK..KK.KK....'],
  ['.....KK.KK.KK.KK....', '.....KO.KO.KO.KO....', '.....KK.KK.KK.KK....'],
]

const CLAWD_LEGS_AIR = [
  '...KK..KK..KK..KK...',
  '...KK..KK..KK..KK...',
  '....................',
]

// === PIXEL CODEX CHIBI (Fluffy royal-blue cloud head + dark >_ screen + cute >_ tummy!) ===
const CODEX_PAL: Record<string, string> = {
  K: '#0b0f1a',
  H: '#8eb8ff',
  L: '#5c8eff',
  B: '#3b6df2',
  D: '#2247ba',
  N: '#132248',
  C: '#88f5ff',
  W: '#f0f7ff',
}

const CODEX_HEAD_OPEN = [
  '......KKKKKK........',
  '....KKHHHHHHKK......',
  '...KHHLLLLLLHHKK....',
  '..KHLLLLLLLLLLBHK...',
  '.KHLBBKKKKKKKBBBLK..',
  'KHLLBKNNNNNNNKBBBLK.',
  'KHLBKNNCCNNNNNKBBBK.',
  'KBLBKNNNCCNNNNKBBBK.',
  'KBBBKNNCCNNCCCKBBBK.',
  'KDBBKNNNNNNNNNKDBDK.',
  '.KDBBBKKKKKKKBBDDK..',
  '..KDDDBBBBBBBDDDK...',
  '...KKKKKKKKKKKKK....',
]

const CODEX_HEAD_BLINK = [
  '......KKKKKK........',
  '....KKHHHHHHKK......',
  '...KHHLLLLLLHHKK....',
  '..KHLLLLLLLLLLBHK...',
  '.KHLBBKKKKKKKBBBLK..',
  'KHLLBKNNNNNNNKBBBLK.',
  'KHLBKNNCCNNNNNKBBBK.',
  'KBLBKNNNCCNNNNKBBBK.',
  'KBBBKNNCCNNNNNKBBBK.',
  'KDBBKNNNNNNNNNKDBDK.',
  '.KDBBBKKKKKKKBBDDK..',
  '..KDDDBBBBBBBDDDK...',
  '...KKKKKKKKKKKKK....',
]

const CODEX_HEAD_HAPPY = [
  '......KKKKKK........',
  '....KKHHHHHHKK......',
  '...KHHLLLLLLHHKK....',
  '..KHLLLLLLLLLLBHK...',
  '.KHLBBKKKKKKKBBBLK..',
  'KHLLBKNNNNNNNKBBBLK.',
  'KHLBKNNCNNNNCNKBBBK.',
  'KBLBKNCNCNNCNCKBBBK.',
  'KBBBKNNCNCCCNNKBBBK.',
  'KDBBKNNNNNNNNNKDBDK.',
  '.KDBBBKKKKKKKBBDDK..',
  '..KDDDBBBBBBBDDDK...',
  '...KKKKKKKKKKKKK....',
]

const CODEX_BODIES: string[][] = [
  [
    '....KKBBBBBBKK......',
    '...KBBKBBWBBKBBK....',
    '...KBBKBWWBWWKBK....',
    '...KDKBBDWBBBKDK....',
    '....KKDDBBBDDKK.....',
    '.....KBBK.KBBK......',
    '.....KDDK.KDDK......',
    '......KK...KK.......',
  ],
  [
    '....KKBBBBBBKK......',
    '...KBBKBBWBBKBBK....',
    '..KBBKBBWWBWWKBK....',
    '..KDK.BBDWBBBKDK....',
    '....KKDDBBBDDKK.....',
    '....KBBK...KBBK.....',
    '....KDDK...KDDK.....',
    '.....KK.....KK......',
  ],
  [
    '....KKBBBBBBKK......',
    '...KBBKBBWBBKBBK....',
    '...KBBKBWWBWWKBK....',
    '...KDKBBDWBBBKDK....',
    '....KKDDBBBDDKK.....',
    '.....KBBK.KBBK......',
    '.....KDDK.KDDK......',
    '......KK...KK.......',
  ],
  [
    '....KKBBBBBBKK......',
    '...KBBKBBWBBKBBK....',
    '...KBBKBWWBWWKBBK...',
    '...KDKBBDWBBB.KDK...',
    '....KKDDBBBDDKK.....',
    '......KBBKKBBK......',
    '......KDDKKDDK......',
    '.......KK..KK.......',
  ],
]

const CODEX_BODY_AIR = [
  '..KK.KBBBBBBK.KK....',
  '..KBBKBBBWBBKBBK....',
  '...KKKBWWBWWKKK.....',
  '.....KBBDWBBK.......',
  '.....KDDBBDDK.......',
  '....KBBK..KBBK......',
  '.....KK....KK.......',
  '....................',
]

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

  const simRef = useRef({
    x: WORLD_W * ZONES[activeIndex].xFrac,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    facing: 1 as 1 | -1,
    onGround: true,
    walkFrame: 0,
    stepDustTimer: 0,
    landSquash: 0,
    idleTime: 0,
    happyTimer: 0,
    targetX: null as number | null,
    keys: { left: false, right: false },
    blockBump: [0, 0, 0],
    bonked: [false, false, false],
    particles: [] as Particle[],
    coins: [] as CoinPop[],
    clouds: [
      { x: 64, y: 20, w: 34, speed: 6 },
      { x: 256, y: 14, w: 42, speed: 4.5 },
      { x: 470, y: 24, w: 30, speed: 5.5 },
    ],
    stars: Array.from({ length: 22 }, (_, i) => ({
      x: (i * 97 + 19) % WORLD_W,
      y: 8 + ((i * 37) % 44),
      s: i % 3 === 0 ? 2 : 1,
      phase: i * 0.7,
    })),
    time: 0,
  })

  useEffect(() => {
    const prev = activeIdxRef.current
    activeIdxRef.current = activeIndex
    if (prev !== activeIndex) {
      const target = WORLD_W * ZONES[activeIndex].xFrac
      simRef.current.idleTime = 0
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
    sim.idleTime = 0
    if (!sim.onGround) return
    sim.vy = -310
    sim.onGround = false
    playKeyTick(soundRef.current)
    for (let i = 0; i < 6; i++) {
      sim.particles.push({
        x: sim.x + (Math.random() - 0.5) * 20,
        y: GROUND_Y - 2,
        vx: (Math.random() - 0.5) * 70,
        vy: -16 - Math.random() * 40,
        life: 0.36,
        color: skinRef.current === 'claude' ? '#f2a182' : '#88f5ff',
        size: 3,
      })
    }
  }, [])

  const walkToZone = useCallback(
    (idx: number) => {
      const target = WORLD_W * ZONES[idx].xFrac
      simRef.current.idleTime = 0
      if (reducedMotion) {
        simRef.current.x = target
        simRef.current.targetX = null
      } else {
        simRef.current.targetX = target
      }
      activeIdxRef.current = idx
      onSelectRef.current(idx)
      playSendPop(soundRef.current)
    },
    [reducedMotion],
  )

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
        sim.idleTime = 0
      } else if (k === 'd' || e.key === 'ArrowRight') {
        sim.keys.right = true
        sim.targetX = null
        sim.idleTime = 0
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

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    let lastTs = performance.now()

    const pxRect = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
    }

    const drawPixelCloud = (x: number, y: number, w: number) => {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.09)'
      pxRect(x + 6, y, w - 12, 4, 'rgba(56, 189, 248, 0.1)')
      pxRect(x + 2, y + 4, w - 4, 5, 'rgba(56, 189, 248, 0.08)')
      pxRect(x, y + 8, w, 4, 'rgba(56, 189, 248, 0.06)')
    }

    const renderFrame = (now: number) => {
      const dt = Math.min(0.045, Math.max(0.001, (now - lastTs) / 1000))
      lastTs = now
      const sim = simRef.current
      sim.time += dt
      sim.happyTimer = Math.max(0, sim.happyTimer - dt)
      sim.landSquash = Math.max(0, sim.landSquash - dt * 6)

      // Smooth Mario acceleration & deceleration
      const maxSpeed = 195
      const accel = 980
      if (sim.keys.left && !sim.keys.right) {
        sim.vx = Math.max(-maxSpeed, sim.vx - accel * dt)
        sim.facing = -1
        sim.idleTime = 0
      } else if (sim.keys.right && !sim.keys.left) {
        sim.vx = Math.min(maxSpeed, sim.vx + accel * dt)
        sim.facing = 1
        sim.idleTime = 0
      } else if (sim.targetX !== null) {
        const diff = sim.targetX - sim.x
        sim.idleTime = 0
        if (Math.abs(diff) <= 3.5) {
          sim.x = sim.targetX
          sim.vx = 0
          sim.targetX = null
        } else {
          sim.facing = diff > 0 ? 1 : -1
          sim.vx = sim.facing * 205
        }
      } else {
        sim.vx *= Math.pow(0.0015, dt)
        if (Math.abs(sim.vx) < 4) sim.vx = 0
        if (sim.onGround) sim.idleTime += dt
      }

      sim.x = Math.max(28, Math.min(WORLD_W - 28, sim.x + sim.vx * dt))

      // 4-frame run cycle + cute running pixel dust puffs
      const isMoving = Math.abs(sim.vx) > 16 && sim.onGround
      if (isMoving) {
        sim.walkFrame += dt * 11
        sim.stepDustTimer += dt
        if (sim.stepDustTimer > 0.15) {
          sim.stepDustTimer = 0
          sim.particles.push({
            x: sim.x - sim.facing * 10,
            y: GROUND_Y - 2,
            vx: -sim.facing * (18 + Math.random() * 20),
            vy: -10 - Math.random() * 14,
            life: 0.28,
            color: 'rgba(186, 230, 253, 0.75)',
            size: 2,
          })
        }
      } else {
        sim.walkFrame = 0
      }

      // Jump gravity & ? block bonk
      if (!sim.onGround) {
        sim.vy += 880 * dt
        sim.y += sim.vy * dt

        const headTop = sim.y - (skinRef.current === 'claude' ? 28 : 42)
        if (sim.vy < 0 && headTop <= BLOCK_Y + 22 && headTop >= BLOCK_Y - 6) {
          ZONES.forEach((zone, idx) => {
            const bx = WORLD_W * zone.xFrac
            if (Math.abs(sim.x - bx) < 26) {
              sim.vy = 52
              sim.blockBump[idx] = 1
              sim.bonked[idx] = true
              sim.happyTimer = 1.4
              playReceiveChime(soundRef.current)
              onBonkRef.current()
              sim.coins.push({ x: bx, y: BLOCK_Y - 4, vy: -145, life: 0.75, color: zone.accent })
              for (let p = 0; p < 10; p++) {
                sim.particles.push({
                  x: bx,
                  y: BLOCK_Y + 6,
                  vx: (Math.random() - 0.5) * 135,
                  vy: -60 - Math.random() * 85,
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
          sim.landSquash = 1
          for (let i = 0; i < 4; i++) {
            sim.particles.push({
              x: sim.x + (i < 2 ? -10 : 10),
              y: GROUND_Y - 2,
              vx: (i < 2 ? -1 : 1) * (24 + Math.random() * 25),
              vy: -12 - Math.random() * 14,
              life: 0.25,
              color: '#94a3b8',
              size: 2,
            })
          }
        }
      }

      // Sync active 3D build below smoothly when walking across zones
      if (sim.targetX === null) {
        const frac = sim.x / WORLD_W
        const nextZone = frac < 0.34 ? 0 : frac < 0.67 ? 1 : 2
        if (nextZone !== activeIdxRef.current) {
          activeIdxRef.current = nextZone
          onSelectRef.current(nextZone)
          playSendPop(soundRef.current)
        }
      }

      // Drift pixel clouds & update effects
      sim.clouds.forEach((c) => {
        c.x += c.speed * dt
        if (c.x > WORLD_W + 20) c.x = -c.w - 10
      })
      for (let i = 0; i < 3; i++) {
        sim.blockBump[i] = Math.max(0, sim.blockBump[i] - dt * 5.2)
      }
      sim.particles = sim.particles.filter((p) => {
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.vy += 240 * dt
        p.life -= dt
        return p.life > 0
      })
      sim.coins = sim.coins.filter((c) => {
        c.y += c.vy * dt
        c.vy += 380 * dt
        c.life -= dt
        return c.life > 0
      })

      // === DRAW PIXEL-ART WORLD ===
      ctx.imageSmoothingEnabled = false
      const skyGrad = ctx.createLinearGradient(0, 0, 0, WORLD_H)
      skyGrad.addColorStop(0, '#070d19')
      skyGrad.addColorStop(1, '#0f1c31')
      ctx.fillStyle = skyGrad
      ctx.fillRect(0, 0, WORLD_W, WORLD_H)

      // Twinkling pixel stars & drifting clouds
      sim.stars.forEach((st) => {
        const alpha = 0.22 + 0.6 * (0.5 + 0.5 * Math.sin(sim.time * 2.4 + st.phase))
        ctx.fillStyle = `rgba(186, 230, 253, ${alpha.toFixed(2)})`
        ctx.fillRect(st.x, st.y, st.s, st.s)
      })
      sim.clouds.forEach((c) => drawPixelCloud(c.x, c.y, c.w))

      // Parallax pixel city skyline
      const pxShift = -Math.round((sim.x - WORLD_W / 2) * 0.055)
      ;[22, 94, 174, 278, 386, 484, 564].forEach((bx, idx) => {
        const h = 24 + (idx % 3) * 15
        pxRect(bx + pxShift, GROUND_Y - h, 42, h, 'rgba(20, 34, 56, 0.72)')
        pxRect(bx + pxShift + 8, GROUND_Y - h + 6, 4, 4, 'rgba(56, 189, 248, 0.16)')
        pxRect(bx + pxShift + 20, GROUND_Y - h + 6, 4, 4, 'rgba(56, 189, 248, 0.16)')
      })

      // PCB Brick Ground with traveling circuit-trace pulse!
      pxRect(0, GROUND_Y, WORLD_W, WORLD_H - GROUND_Y, '#142134')
      pxRect(0, GROUND_Y, WORLD_W, 3, '#38bdf8')
      const tracePulseX = Math.round((sim.time * 110) % WORLD_W)
      pxRect(tracePulseX, GROUND_Y, 26, 3, '#ff7a3d')

      for (let gx = 0; gx < WORLD_W; gx += 20) {
        pxRect(gx, GROUND_Y + 3, 18, 11, '#18283e')
        pxRect(gx + 10, GROUND_Y + 16, 18, 11, '#111d2e')
        if (gx % 40 === 0) {
          pxRect(gx + 6, GROUND_Y + 7, 6, 2, 'rgba(255, 107, 53, 0.42)')
        }
      }

      // Draw 3 Clean Visual Warp Pedestals + Floating Shimmering ? Blocks (NO cluttered ground text!)
      ZONES.forEach((zone, idx) => {
        const zx = Math.round(WORLD_W * zone.xFrac)
        const isCurrent = idx === activeIdxRef.current
        const bumpOffset = Math.sin(sim.blockBump[idx] * Math.PI) * 9
        const idleFloat = Math.round(Math.sin(sim.time * 2.8 + idx * 1.4) * 2)

        if (isCurrent) {
          const beam = ctx.createLinearGradient(0, BLOCK_Y + 22, 0, GROUND_Y)
          beam.addColorStop(0, 'rgba(255, 107, 53, 0.01)')
          beam.addColorStop(1, 'rgba(255, 107, 53, 0.17)')
          ctx.fillStyle = beam
          ctx.fillRect(zx - 32, BLOCK_Y + 22, 64, GROUND_Y - BLOCK_Y - 22)
        }

        // Pixel Warp Pedestal
        pxRect(zx - 20, GROUND_Y - 11, 40, 11, isCurrent ? zone.accent : '#24344d')
        pxRect(zx - 24, GROUND_Y - 15, 48, 5, isCurrent ? '#fff3eb' : '#334866')
        pxRect(zx - 14, GROUND_Y - 9, 28, 7, '#0b1422')

        // Shimmering Mario-style ? Block
        const by = Math.round(BLOCK_Y + idleFloat - bumpOffset)
        const done = sim.bonked[idx]
        pxRect(zx - 11, by, 22, 22, done ? '#20314a' : zone.accent)
        pxRect(zx - 9, by + 2, 18, 18, '#111b2b')
        // Corner pixel rivets
        pxRect(zx - 9, by + 2, 2, 2, zone.accent)
        pxRect(zx + 7, by + 2, 2, 2, zone.accent)
        pxRect(zx - 9, by + 18, 2, 2, zone.accent)
        pxRect(zx + 7, by + 18, 2, 2, zone.accent)
        // Subtle gleam pixel
        if (!done && Math.sin(sim.time * 4 + idx) > 0.3) {
          pxRect(zx - 6, by + 4, 3, 2, '#fff8f2')
        }

        ctx.font = 'bold 12px monospace'
        ctx.textAlign = 'center'
        ctx.fillStyle = done ? '#66d9d2' : zone.accent
        ctx.fillText(done ? '★' : '?', zx, by + 15)
      })

      // Spinning pixel coin / star bursts from bonked ? blocks
      sim.coins.forEach((coin) => {
        const spinW = Math.max(2, Math.round(Math.abs(Math.cos(sim.time * 18)) * 10))
        pxRect(coin.x - spinW / 2, coin.y - 6, spinW, 12, coin.color)
        if (spinW >= 6) {
          pxRect(coin.x - 1, coin.y - 4, 2, 8, '#fff8f2')
        }
      })

      // === DRAW CUTE PIXEL CHIBI CLAWD OR CODEX ===
      const frameIdx = Math.floor(sim.walkFrame) % 4
      const bob = isMoving ? (frameIdx % 2 === 1 ? 2 : 0) : onGroundBob(sim.onGround, sim.time)
      const squashOffset = Math.round(sim.landSquash * 2)

      // Ground shadow
      const shadowScale = Math.max(0.42, 1 - (GROUND_Y - sim.y) / 105)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)'
      ctx.fillRect(Math.round(sim.x - 14 * shadowScale), GROUND_Y - 2, Math.round(28 * shadowScale), 3)

      if (skinRef.current === 'claude') {
        const px = 2
        const spriteW = 20 * px
        const spriteH = 13 * px
        const ox = Math.round(sim.x - spriteW / 2)
        const oy = Math.round(sim.y - spriteH - bob + squashOffset)

        const isSleeping = sim.onGround && !isMoving && sim.happyTimer <= 0 && sim.idleTime > 5.5
        const isWinking = sim.onGround && !isMoving && sim.happyTimer <= 0 && !isSleeping && Math.sin(sim.time * 2.1) > 0.94

        let bodyRows = CLAWD_BODY_IDLE
        let flip = false
        if (!sim.onGround || sim.happyTimer > 0) {
          bodyRows = CLAWD_BODY_JUMP_HAPPY
        } else if (isSleeping) {
          bodyRows = CLAWD_BODY_SLEEP
        } else if (isWinking) {
          bodyRows = CLAWD_BODY_WINK
        } else if (isMoving) {
          bodyRows = CLAWD_BODY_LOOK_R
          flip = sim.facing < 0
        }

        const legRows = !sim.onGround ? CLAWD_LEGS_AIR : CLAWD_LEGS[frameIdx]
        drawPixelSprite(ctx, [...bodyRows, ...legRows], CLAWD_PAL, ox, oy, px, flip)

        if (sim.happyTimer > 0) {
          const sp = Math.sin(sim.time * 18) > 0
          pxRect(ox - 5, oy + (sp ? 1 : 6), 4, 4, '#ffd966')
          pxRect(ox + spriteW + 2, oy + (sp ? 7 : 2), 4, 4, '#fff7f2')
          pxRect(ox + spriteW / 2 - 2, oy - 7, 4, 4, '#ffd966')
        }
        if (isSleeping) {
          const zFloat = Math.round((sim.time * 12) % 14)
          ctx.font = 'bold 9px monospace'
          ctx.textAlign = 'center'
          ctx.fillStyle = 'rgba(255, 217, 102, 0.85)'
          ctx.fillText('zZz', sim.x + 16, oy - 2 - zFloat)
        }
      } else {
        const px = 2
        const spriteW = 20 * px
        const spriteH = 21 * px
        const ox = Math.round(sim.x - spriteW / 2)
        const oy = Math.round(sim.y - spriteH - bob + squashOffset)

        const cursorOff = Math.sin(sim.time * 5.2) < -0.35
        const headRows =
          sim.happyTimer > 0
            ? CODEX_HEAD_HAPPY
            : cursorOff && sim.onGround
              ? CODEX_HEAD_BLINK
              : CODEX_HEAD_OPEN

        const bodyRows = !sim.onGround ? CODEX_BODY_AIR : CODEX_BODIES[frameIdx]
        const headShift = sim.facing > 0 ? 1 : -1

        drawPixelSprite(ctx, headRows, CODEX_PAL, ox + headShift, oy, px, false)
        drawPixelSprite(ctx, bodyRows, CODEX_PAL, ox, oy + 13 * px, px, sim.facing < 0)

        if (!sim.onGround) {
          const flameH = Math.sin(sim.time * 28) > 0 ? 6 : 4
          pxRect(sim.x - 4, oy + spriteH - 4, 8, flameH, '#88f5ff')
        }
        if (sim.happyTimer > 0) {
          const sp = Math.sin(sim.time * 18) > 0
          pxRect(ox - 4, oy + (sp ? 6 : 12), 4, 4, '#88f5ff')
          pxRect(ox + spriteW + 1, oy + (sp ? 12 : 4), 4, 4, '#ffffff')
        }
      }

      // Pixel particles
      sim.particles.forEach((p) => {
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2.2))
        pxRect(p.x, p.y, p.size, p.size, p.color)
      })
      ctx.globalAlpha = 1

      if (!reducedMotion && visible) {
        rafId = window.requestAnimationFrame(renderFrame)
      }
    }

    if (visible) {
      rafId = window.requestAnimationFrame(renderFrame)
    } else {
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
    <div className="xm-explorer" role="region" aria-label="Interactive pixel showcase explorer">
      <div className="xm-bar">
        <div className="xm-avatar-switch" role="group" aria-label="Choose pixel explorer character">
          <button
            type="button"
            className={skin === 'claude' ? 'is-active is-claude' : ''}
            onClick={() => {
              setSkin('claude')
              simRef.current.idleTime = 0
              playKeyTick(soundOn)
            }}
          >
            <span className="xm-dot xm-dot--claude" aria-hidden="true" />
            Clawd
          </button>
          <button
            type="button"
            className={skin === 'codex' ? 'is-active is-codex' : ''}
            onClick={() => {
              setSkin('codex')
              simRef.current.idleTime = 0
              playKeyTick(soundOn)
            }}
          >
            <span className="xm-dot xm-dot--codex" aria-hidden="true" />
            Codex
          </button>
        </div>

        <div className="xm-bar-right">
          <div className="xm-touch-pad" role="group" aria-label="Movement controls">
            <button
              type="button"
              aria-label="Move left"
              onPointerDown={() => {
                simRef.current.keys.left = true
                simRef.current.targetX = null
                simRef.current.idleTime = 0
              }}
              onPointerUp={() => { simRef.current.keys.left = false }}
              onPointerLeave={() => { simRef.current.keys.left = false }}
              onPointerCancel={() => { simRef.current.keys.left = false }}
            >
              <ArrowLeft size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="xm-jump-btn"
              aria-label="Jump"
              onClick={triggerJump}
            >
              <ArrowUp size={14} aria-hidden="true" /> Jump
            </button>
            <button
              type="button"
              aria-label="Move right"
              onPointerDown={() => {
                simRef.current.keys.right = true
                simRef.current.targetX = null
                simRef.current.idleTime = 0
              }}
              onPointerUp={() => { simRef.current.keys.right = false }}
              onPointerLeave={() => { simRef.current.keys.right = false }}
              onPointerCancel={() => { simRef.current.keys.right = false }}
            >
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>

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
        aria-label="Pixel side-scroller stage. Use A and D or Left and Right arrows to walk, and W or Up arrow to jump."
      />
    </div>
  )
}

function onGroundBob(onGround: boolean, t: number) {
  return onGround ? Math.round((Math.sin(t * 3.4) + 1) * 0.6) : 0
}
