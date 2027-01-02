import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUp, Volume2, VolumeX } from 'lucide-react'
import { playKeyTick, playReceiveChime, playSendPop } from '../../lib/chatSound'

type BotSkin = 'claude' | 'codex'

type ZoneSpec = {
  id: string
  xFrac: number
  accent: string
  hi: string
  mid: string
  dark: string
}

// 4 interactive showcase boxes: 01 GAN (Gold), 02 IGOR (Mint), 03 IRIS (Orange), 04 B200 Software (Electric Blue)
const ZONES: ZoneSpec[] = [
  { id: 'gan', xFrac: 0.14, accent: '#f6c954', hi: '#fff1b8', mid: '#e5a429', dark: '#8f5911' },
  { id: 'igor', xFrac: 0.38, accent: '#52e0a8', hi: '#c6ffea', mid: '#2db583', dark: '#145c43' },
  { id: 'iris', xFrac: 0.62, accent: '#ff7a3d', hi: '#ffd4be', mid: '#e0531f', dark: '#7a250b' },
  { id: 'b200', xFrac: 0.86, accent: '#38bdf8', hi: '#d4f3ff', mid: '#0ea5e9', dark: '#075985' },
]

type Particle = { x: number; y: number; vx: number; vy: number; life: number; color: string }
type CoinPop = { x: number; y: number; vy: number; life: number; hi: string; mid: string; dark: string }

const W = 320
const H = 88
const GROUND_Y = 72
const BLOCK_Y = 16

function drawSprite(
  ctx: CanvasRenderingContext2D,
  rows: string[],
  pal: Record<string, string>,
  ox: number,
  oy: number,
  flipX = false,
) {
  const width = rows[0]?.length ?? 0
  const rx = Math.round(ox)
  const ry = Math.round(oy)
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r]
    for (let c = 0; c < row.length; c++) {
      const ch = row[c]
      if (ch === '.' || ch === ' ') continue
      const color = pal[ch]
      if (!color) continue
      ctx.fillStyle = color
      ctx.fillRect(rx + (flipX ? width - 1 - c : c), ry + r, 1, 1)
    }
  }
}

// === ULTRA-CLEAR 16-BIT PIXEL CLAWD (high-contrast terracotta, crisp white eye shine, 4 distinct legs) ===
const CLAWD_PAL: Record<string, string> = {
  K: '#0b0e17', // crisp dark pixel outline
  H: '#ffc3a8', // bright rim highlight
  L: '#f59876', // upper sunlit terracotta
  O: '#e07855', // signature Anthropic Clawd orange
  S: '#b85334', // contour shadow
  D: '#8d361c', // back leg depth
  E: '#0d1019', // sharp glossy eye
  W: '#ffffff', // crisp eye catchlight
  P: '#ffaea2', // cute blush cheek
}

const CLAWD_IDLE = [
  '....KKKKKKKKKKKKKK....',
  '...KHHHHHHHHHHHHHHK...',
  '...KHLLLLLLLLLLLLHK...',
  '...KLOOOOOOOOOOOOLK...',
  '.KKKOOEWOOOOOOEWOOKKK.',
  'KHHKOOEEOOOOOOEEOOKHHK',
  'KSSKOOPOOOOOOOOOPOKSSK',
  '.KKKOOOOOOOOOOOOOOKKK.',
  '...KOOOOOOOOOOOOOOK...',
  '...KSSSSSSSSSSSSSSK...',
  '....KKKKKKKKKKKKKK....',
]

const CLAWD_LOOK_R = [
  '....KKKKKKKKKKKKKK....',
  '...KHHHHHHHHHHHHHHK...',
  '...KHLLLLLLLLLLLLHK...',
  '...KLOOOOOOOOOOOOLK...',
  '.KKKOOOOEWOOOOEEWOKKK.',
  'KHHKOOOOEEOOOOEEEOKHHK',
  'KSSKOOOPOOOOOOOOPOKSSK',
  '.KKKOOOOOOOOOOOOOOKKK.',
  '...KOOOOOOOOOOOOOOK...',
  '...KSSSSSSSSSSSSSSK...',
  '....KKKKKKKKKKKKKK....',
]

const CLAWD_WINK = [
  '....KKKKKKKKKKKKKK....',
  '...KHHHHHHHHHHHHHHK...',
  '...KHLLLLLLLLLLLLHK...',
  '...KLOOOOOOOOOOOOLK...',
  '.KKKOOEWOOOOOOOOOOKKK.',
  'KHHKOOEEOOOOOOEEEOKHHK',
  'KSSKOOPOOOOOOOOOPOKSSK',
  '.KKKOOOOOOOOOOOOOOKKK.',
  '...KOOOOOOOOOOOOOOK...',
  '...KSSSSSSSSSSSSSSK...',
  '....KKKKKKKKKKKKKK....',
]

const CLAWD_SLEEP = [
  '....KKKKKKKKKKKKKK....',
  '...KHHHHHHHHHHHHHHK...',
  '...KHLLLLLLLLLLLLHK...',
  '...KLOOOOOOOOOOOOLK...',
  '.KKKOOOOOOOOOOOOOOKKK.',
  'KHHKOOEEOOOOOOEEOOKHHK',
  'KSSKOOPOOOOOOOOOPOKSSK',
  '.KKKOOOOOOOOOOOOOOKKK.',
  '...KOOOOOOOOOOOOOOK...',
  '...KSSSSSSSSSSSSSSK...',
  '....KKKKKKKKKKKKKK....',
]

const CLAWD_JUMP_HAPPY = [
  '.KK.KKKKKKKKKKKKKK.KK.',
  'KHHKKHHHHHHHHHHHHKKHHK',
  'KLLKKHLLLLLLLLLLHKKLLK',
  '.KKKLOOOEOOOOOEOOLKKK.',
  '...KOOEOOEOOOEOOEOK...',
  '...KOOPOOOOOOOOOPOK...',
  '...KOOOOOOOOOOOOOOK...',
  '...KOOOOOOOOOOOOOOK...',
  '...KSSSSSSSSSSSSSSK...',
  '....KKKKKKKKKKKKKK....',
  '......................',
]

const CLAWD_LEGS: string[][] = [
  [
    '....KK.KK....KK.KK....',
    '....KO.KO....KO.KO....',
    '....KS.KS....KS.KS....',
    '....KK.KK....KK.KK....',
  ],
  [
    '...KK..KK....KK..KK...',
    '...KO..KD....KO..KD...',
    '...KS..KK....KS..KK...',
    '...KK........KK.......',
  ],
  [
    '....KK.KK....KK.KK....',
    '....KO.KO....KO.KO....',
    '....KS.KS....KS.KS....',
    '....KK.KK....KK.KK....',
  ],
  [
    '.....KK..KK....KK..KK.',
    '.....KD..KO....KD..KO.',
    '.....KK..KS....KK..KS.',
    '.........KK........KK.',
  ],
]

const CLAWD_LEGS_AIR = [
  '...KK..KK....KK..KK...',
  '...KS..KS....KS..KS...',
  '...KK..KK....KK..KK...',
  '......................',
]

// === ULTRA-CLEAR 16-BIT PIXEL CODEX CHIBI (fluffy 4-bump cloud head + wide crisp >_ screen + >_ tummy!) ===
const CODEX_PAL: Record<string, string> = {
  K: '#070b14', // crisp dark pixel outline
  A: '#c6e0ff', // luminous cloud crown highlight
  H: '#84b3ff', // bright sky blue puff
  B: '#4478ff', // vivid cobalt cloud body
  S: '#2851cc', // rich lower contour shade
  D: '#183596', // deep underside shade
  N: '#111d42', // dark navy terminal visor
  M: '#0a122c', // visor inner bezel
  C: '#a6fcff', // blazing bright cyan >_ prompt
  G: '#47d7f5', // cyan glow pixel
  W: '#ffffff', // crisp white >_ belly emblem
}

// 24w x 16h: 100% symmetrical fluffy double-bump cloud head + bold 5-row cyan >_ terminal visor!
const CODEX_HEAD_BASE = [
  '......KKKKK..KKKKK......',
  '....KKAAAAAKKAAAAAKK....',
  '..KKAAHHHHHAAHHHHHAAKK..',
  '.KAHHHBBBBBBBBBBBBHHHAK.',
  'KAHBBKKKKKKKKKKKKKKBBHAK',
  'KAHBBKNNNNNNNNNNNNKBBHAK',
  'KHHBBKNNCCNNNNNNNNKBBHHK',
  'KBBBBKNNNCCNNNNNNNKBBBBK',
  'KBBBBKNNNNCCNNNNNNKBBBBK',
  'KBBBBKNNNCCNNCCCCNKBBBBK',
  'KSBBBKNNCCNNNCCCCNKBBBSK',
  'KSBBBKNNNNNNNNNNNNKBBBSK',
  '.KSBBKKKKKKKKKKKKKKBBSK.',
  '..KSSBBBBBBBBBBBBBBSSK..',
  '....KKDDSSSSSSSSDDKK....',
  '......KKKKKKKKKKKK......',
]

const CODEX_HEAD_BLINK = [
  '......KKKKK..KKKKK......',
  '....KKAAAAAKKAAAAAKK....',
  '..KKAAHHHHHAAHHHHHAAKK..',
  '.KAHHHBBBBBBBBBBBBHHHAK.',
  'KAHBBKKKKKKKKKKKKKKBBHAK',
  'KAHBBKNNNNNNNNNNNNKBBHAK',
  'KHHBBKNNCCNNNNNNNNKBBHHK',
  'KBBBBKNNNCCNNNNNNNKBBBBK',
  'KBBBBKNNNNCCNNNNNNKBBBBK',
  'KBBBBKNNNCCNNNNNNNKBBBBK',
  'KSBBBKNNCCNNNNNNNNKBBBSK',
  'KSBBBKNNNNNNNNNNNNKBBBSK',
  '.KSBBKKKKKKKKKKKKKKBBSK.',
  '..KSSBBBBBBBBBBBBBBSSK..',
  '....KKDDSSSSSSSSDDKK....',
  '......KKKKKKKKKKKK......',
]

const CODEX_HEAD_HAPPY = [
  '......KKKKK..KKKKK......',
  '....KKAAAAAKKAAAAAKK....',
  '..KKAAHHHHHAAHHHHHAAKK..',
  '.KAHHHBBBBBBBBBBBBHHHAK.',
  'KAHBBKKKKKKKKKKKKKKBBHAK',
  'KAHBBKNNNNNNNNNNNNKBBHAK',
  'KHHBBKNNNNNNNNNNNNKBBHHK',
  'KBBBBKNNNCNNNNNCNNKBBBBK',
  'KBBBBKNNCNCNNNCNCNKBBBBK',
  'KBBBBKNCNNNCNCNNNCKBBBBK',
  'KSBBBKNNNNNNNNNNNNKBBBSK',
  'KSBBBKNNNNNNNNNNNNKBBBSK',
  '.KSBBKKKKKKKKKKKKKKBBSK.',
  '..KSSBBBBBBBBBBBBBBSSK..',
  '....KKDDSSSSSSSSDDKK....',
  '......KKKKKKKKKKKK......',
]

const CODEX_BODIES: string[][] = [
  [
    '.....KKHBBBBBBHKK.......',
    '....KHBBKBBWBBKBBK......',
    '...KHBKBBWWBWWKBBK......',
    '...KBSKBBWBBBBKSBK......',
    '....KKKSSBBBBSSKKK......',
    '......KBBK..KBBK........',
    '......KSSK..KSSK........',
    '.......KK....KK.........',
  ],
  [
    '.....KKHBBBBBBHKK.......',
    '....KHBBKBBWBBKBBK......',
    '...KHBKBBWWBWWKBBK......',
    '...KDK.BBWBBBBKSBK......',
    '....KKKSSBBBBSSKKK......',
    '.....KBBK....KBBK.......',
    '.....KSSK....KSSK.......',
    '......KK......KK........',
  ],
  [
    '.....KKHBBBBBBHKK.......',
    '....KHBBKBBWBBKBBK......',
    '...KHBKBBWWBWWKBBK......',
    '...KBSKBBWBBBBKSBK......',
    '....KKKSSBBBBSSKKK......',
    '......KBBK..KBBK........',
    '......KSSK..KSSK........',
    '.......KK....KK.........',
  ],
  [
    '.....KKHBBBBBBHKK.......',
    '....KHBBKBBWBBKBBK......',
    '...KHBKBBWWBWWKBBK......',
    '...KBSKBBWBBBB.KDK......',
    '....KKKSSBBBBSSKKK......',
    '.......KBBKKBBK.........',
    '.......KSSKKSSK.........',
    '........KK..KK..........',
  ],
]

const CODEX_BODY_AIR = [
  '...KK.KHBBBBBBHK.KK.....',
  '..KHBKKBBBWBBBBKKBHK....',
  '...KKKBBBWWBWWBBKKK.....',
  '......KBBWBBBBBK........',
  '......KSSBBBBSSK........',
  '.....KBBK....KBBK.......',
  '......KK......KK........',
  '........................',
]

// 14x14 Shaded 16-bit Mario ? Block
const QBLOCK_PAL_BASE: Record<string, string> = {
  K: '#090d18',
  N: '#111b2d',
  W: '#fff8ec',
}

const QBLOCK_ROWS = [
  '.KKKKKKKKKKKK.',
  'KHHHHHHHHHHHMK',
  'KHNHHHHHHHHNKK',
  'KHNNNNNNNNNNDK',
  'KHNNNHHHHNNNDK',
  'KHNNHNNNWHNNDK',
  'KHNNNNNNWHNNDK',
  'KHNNNNNWHNNNDK',
  'KHNNNNNHNNNNDK',
  'KHNNNNNNNNNNDK',
  'KHNNNNNHNNNNDK',
  'KHNHNNNNNNHNDK',
  'KMDDDDDDDDDDDK',
  '.KKKKKKKKKKKK.',
]

const QBLOCK_DONE_ROWS = [
  '.KKKKKKKKKKKK.',
  'KMMMMMMMMMMMDK',
  'KMNMDDDDDDMNKK',
  'KMNNNNNNNNNNDK',
  'KMNNNNNHNNNNDK',
  'KMNNNNHHHNNNDK',
  'KMNNHHHHHHHNDK',
  'KMNNNNHHHNNNDK',
  'KMNNNHHNHHNNDK',
  'KMNNNNNNNNNNDK',
  'KMNNNNNNNNNNDK',
  'KMNMNNNNNNMNDK',
  'KDDDDDDDDDDDDK',
  '.KKKKKKKKKKKK.',
]

// Futuristic 16-bit Holographic Ringed Planet (replaces plain moon!)
const PLANET_ROWS = [
  '........KKKK....',
  '......KKCCCHKK..',
  '.....KCBBBBBHHK.',
  '...KKCBBSSSBBHKK',
  '.KKOOCBSSSSBBOK.',
  'KOOHKBBSSSSBKOOK',
  '.KK.KBBDDDBBKK..',
  '....KKBDDDDKK...',
  '......KKKKKK....',
]
const PLANET_PAL: Record<string, string> = {
  K: '#091124',
  C: '#9bfaff',
  H: '#56c2ff',
  B: '#2558b5',
  S: '#18377a',
  D: '#0f2354',
  O: '#ff7a3d',
}

export function MiniBotExplorer({
  activeIndex,
  visible,
  reducedMotion,
  jumpRequest,
  onSelectIndex,
  onBonkBonus,
}: {
  activeIndex: number
  visible: boolean
  reducedMotion: boolean
  jumpRequest: { idx: number; seq: number } | null
  onSelectIndex: (index: number) => void
  onBonkBonus: (index: number) => void
}) {
  const [skin, setSkin] = useState<BotSkin>('claude')
  const [soundOn, setSoundOn] = useState(false)
  const [canvasVisible, setCanvasVisible] = useState(true)

  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const skinRef = useRef<BotSkin>(skin)
  const soundRef = useRef<boolean>(soundOn)
  const activeIdxRef = useRef<number>(activeIndex)
  const onSelectRef = useRef(onSelectIndex)
  const onBonkRef = useRef(onBonkBonus)
  const welcomeHopDoneRef = useRef(false)
  const lastJumpSeqRef = useRef(0)

  // Observe the pixel canvas directly (threshold 0.01) so maglev trains & city animations NEVER pause while canvas is on screen!
  useEffect(() => {
    const el = canvasRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const obs = new IntersectionObserver(
      (entries) => {
        setCanvasVisible(entries.some((entry) => entry.isIntersecting))
      },
      { threshold: 0.01 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const isRunning = visible || canvasVisible

  useEffect(() => { skinRef.current = skin }, [skin])
  useEffect(() => { soundRef.current = soundOn }, [soundOn])
  useEffect(() => { onSelectRef.current = onSelectIndex }, [onSelectIndex])
  useEffect(() => { onBonkRef.current = onBonkBonus }, [onBonkBonus])

  const simRef = useRef({
    x: W * ZONES[activeIndex].xFrac,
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
    targetZone: null as number | null, // Zone queued to unlock on ? block bonk
    pendingJump: false, // When user clicks any ? box or gallery control, sprint there AND auto-jump up to bonk it!
    hoverZone: -1,
    keys: { left: false, right: false },
    blockBump: [0, 0, 0, 0],
    bonked: [false, false, false, false],
    particles: [] as Particle[],
    coins: [] as CoinPop[],
    trains: [
      { x: 26, y: 42, cars: 3, speed: 68, dir: 1 as 1 | -1, parallax: 0.14, body: '#0d2240', stripe: '#38bdf8', win: '#a6fcff', tail: '#0284c7' },
      { x: 244, y: 50, cars: 2, speed: 56, dir: -1 as 1 | -1, parallax: 0.22, body: '#1f1428', stripe: '#ff6b35', win: '#ffd966', tail: '#c2410c' },
    ],
    busOffsetA: 0,
    busOffsetB: 160,
    rain: Array.from({ length: 14 }, (_, i) => ({
      x: (i * 29 + 7) % W,
      y: (i * 19 + 3) % (GROUND_Y - 6),
      speed: 44 + (i % 3) * 14,
      tone: i % 3 === 0 ? 'rgba(155, 250, 255, 0.24)' : 'rgba(56, 189, 248, 0.16)',
    })),
    stars: Array.from({ length: 26 }, (_, i) => ({
      x: (i * 47 + 9) % W,
      y: 3 + ((i * 17) % 24),
      big: i % 5 === 0,
      phase: i * 0.85,
    })),
    time: 0,
  })

  const launchJump = useCallback(() => {
    const sim = simRef.current
    sim.idleTime = 0
    if (!sim.onGround) return
    // Tall enough to bonk the floating ? box crisply for both Clawd & Codex!
    sim.vy = -176
    sim.onGround = false
    playKeyTick(soundRef.current)
    for (let i = 0; i < 6; i++) {
      sim.particles.push({
        x: sim.x + (Math.random() - 0.5) * 10,
        y: GROUND_Y - 1,
        vx: (Math.random() - 0.5) * 38,
        vy: -10 - Math.random() * 20,
        life: 0.36,
        color: skinRef.current === 'claude' ? '#ffc3a8' : '#9bfaff',
      })
    }
  }, [])

  const sendCharacterToBox = useCallback(
    (idx: number) => {
      const sim = simRef.current
      const target = W * ZONES[idx].xFrac
      sim.idleTime = 0

      if (reducedMotion) {
        sim.x = target
        sim.targetX = null
        sim.targetZone = null
        sim.pendingJump = false
        sim.bonked[idx] = true
        activeIdxRef.current = idx
        onSelectRef.current(idx)
        onBonkRef.current(idx)
        playReceiveChime(soundRef.current)
        return
      }

      sim.targetZone = idx
      if (Math.abs(sim.x - target) <= 8) {
        sim.x = target
        sim.targetX = null
        sim.pendingJump = false
        launchJump()
      } else {
        sim.targetX = target
        sim.pendingJump = true
        playSendPop(soundRef.current)
      }
    },
    [reducedMotion, launchJump],
  )

  // Keep ref synced when activeIndex changes from outside
  useEffect(() => {
    activeIdxRef.current = activeIndex
  }, [activeIndex])

  // Gallery navigation (Up next / 4-dot rail / swipe) sends Clawd/Codex sprinting & jumping into the target ? box!
  useEffect(() => {
    if (!jumpRequest || jumpRequest.seq === lastJumpSeqRef.current) return
    lastJumpSeqRef.current = jumpRequest.seq
    sendCharacterToBox(jumpRequest.idx)
  }, [jumpRequest, sendCharacterToBox])

  // Welcome hop right when visitor arrives at the #work gallery so the jump-to-bonk mechanic is immediately alive!
  useEffect(() => {
    if (!visible || reducedMotion || welcomeHopDoneRef.current) return
    welcomeHopDoneRef.current = true
    const timer = window.setTimeout(() => {
      const sim = simRef.current
      if (sim.onGround && sim.targetX === null) {
        sim.x = W * ZONES[activeIdxRef.current].xFrac
        launchJump()
      }
    }, 340)
    return () => window.clearTimeout(timer)
  }, [visible, reducedMotion, launchJump])

  useEffect(() => {
    if (!visible) return
    const sim = simRef.current
    const isTypingTarget = (el: EventTarget | null) => {
      if (!(el instanceof HTMLElement)) return false
      const tag = el.tagName
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable
    }
    const isGalleryInView = () => {
      const section = wrapRef.current?.closest('#work')
      if (!section) return false
      const r = section.getBoundingClientRect()
      return r.top < window.innerHeight * 0.72 && r.bottom > window.innerHeight * 0.24
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target) || !isGalleryInView()) return
      const k = e.key.toLowerCase()
      const focusedInsideWork = Boolean(document.activeElement?.closest('#work'))
      if (k === 'a' || e.key === 'ArrowLeft') {
        sim.keys.left = true
        sim.targetX = null
        sim.pendingJump = false
        sim.idleTime = 0
      } else if (k === 'd' || e.key === 'ArrowRight') {
        sim.keys.right = true
        sim.targetX = null
        sim.pendingJump = false
        sim.idleTime = 0
      } else if (k === 'w' || e.key === 'ArrowUp' || (e.code === 'Space' && focusedInsideWork)) {
        if (k === 'w') {
          launchJump()
        } else if (focusedInsideWork) {
          e.preventDefault()
          launchJump()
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
  }, [visible, launchJump])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    let lastTs = performance.now()

    const px = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
    }

    const drawDitherBand = (yStart: number, topCol: string, botCol: string) => {
      px(0, yStart, W, 1, topCol)
      ctx.fillStyle = botCol
      for (let x = 0; x < W; x += 2) ctx.fillRect(x, yStart, 1, 1)
      px(0, yStart + 1, W, 1, botCol)
      ctx.fillStyle = topCol
      for (let x = 1; x < W; x += 2) ctx.fillRect(x, yStart + 1, 1, 1)
    }

    // Futuristic sleek holo-pad on silicon track (never obscures character legs!)
    const drawPad = (cx: number, accent: string, hi: string, dark: string, active: boolean) => {
      const x = Math.round(cx)
      px(x - 13, GROUND_Y - 2, 26, 3, '#050a14')
      px(x - 12, GROUND_Y - 1, 24, 2, active ? dark : '#12243d')
      px(x - 10, GROUND_Y - 1, 20, 1, active ? accent : '#2a466e')
      if (active) {
        px(x - 6, GROUND_Y - 1, 12, 1, hi)
        px(x - 13, GROUND_Y - 2, 2, 1, accent)
        px(x + 11, GROUND_Y - 2, 2, 1, accent)
      }
    }

    const renderFrame = (now: number) => {
      const dt = Math.min(0.045, Math.max(0.001, (now - lastTs) / 1000))
      lastTs = now
      const sim = simRef.current
      sim.time += dt
      sim.happyTimer = Math.max(0, sim.happyTimer - dt)
      sim.landSquash = Math.max(0, sim.landSquash - dt * 7)

      const maxSpeed = 108
      const accel = 580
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
        if (Math.abs(diff) <= 4.2) {
          sim.x = sim.targetX
          sim.vx = 0
          sim.targetX = null
          // Auto-jump right into the ? box upon arrival!
          if (sim.pendingJump && sim.onGround) {
            sim.pendingJump = false
            launchJump()
          }
        } else {
          sim.facing = diff > 0 ? 1 : -1
          sim.vx = sim.facing * 224
        }
      } else {
        sim.vx *= Math.pow(0.0012, dt)
        if (Math.abs(sim.vx) < 2) sim.vx = 0
        if (sim.onGround) sim.idleTime += dt
      }

      sim.x = Math.max(16, Math.min(W - 16, sim.x + sim.vx * dt))

      const isMoving = Math.abs(sim.vx) > 8 && sim.onGround
      if (isMoving) {
        sim.walkFrame += dt * 12
        sim.stepDustTimer += dt
        if (sim.stepDustTimer > 0.13) {
          sim.stepDustTimer = 0
          sim.particles.push({
            x: sim.x - sim.facing * 6,
            y: GROUND_Y - 1,
            vx: -sim.facing * (10 + Math.random() * 12),
            vy: -6 - Math.random() * 8,
            life: 0.28,
            color: '#9ec5e6',
          })
        }
      } else {
        sim.walkFrame = 0
      }

      if (!sim.onGround) {
        sim.vy += 450 * dt
        sim.y += sim.vy * dt

        const headTop = sim.y - (skinRef.current === 'claude' ? 15 : 24)
        if (sim.vy < 0 && headTop <= BLOCK_Y + 14 && headTop >= BLOCK_Y - 5) {
          ZONES.forEach((zone, idx) => {
            const bx = W * zone.xFrac
            if (Math.abs(sim.x - bx) < 15) {
              sim.vy = 28
              sim.blockBump[idx] = 1
              sim.bonked[idx] = true
              sim.happyTimer = 1.45
              sim.targetZone = null
              activeIdxRef.current = idx
              onSelectRef.current(idx)
              onBonkRef.current(idx)
              playReceiveChime(soundRef.current)
              sim.coins.push({ x: bx, y: BLOCK_Y - 2, vy: -86, life: 0.72, hi: zone.hi, mid: zone.accent, dark: zone.dark })
              for (let p = 0; p < 12; p++) {
                sim.particles.push({
                  x: bx,
                  y: BLOCK_Y + 4,
                  vx: (Math.random() - 0.5) * 78,
                  vy: -32 - Math.random() * 46,
                  life: 0.54,
                  color: p % 2 === 0 ? zone.hi : zone.accent,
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
          // Fallback: if a click-queued target zone somehow landed before bonking, sync cleanly
          if (sim.targetZone !== null) {
            const z = sim.targetZone
            sim.targetZone = null
            activeIdxRef.current = z
            onSelectRef.current(z)
          }
          for (let i = 0; i < 4; i++) {
            sim.particles.push({
              x: sim.x + (i < 2 ? -5 : 5),
              y: GROUND_Y - 1,
              vx: (i < 2 ? -1 : 1) * (12 + Math.random() * 14),
              vy: -6 - Math.random() * 8,
              life: 0.25,
              color: '#8aa4c2',
            })
          }
        }
      }

      // Sync active build smoothly across 4 zones when walking manually
      if (sim.targetX === null && sim.targetZone === null) {
        const frac = sim.x / W
        const nextZone = frac < 0.26 ? 0 : frac < 0.5 ? 1 : frac < 0.74 ? 2 : 3
        if (nextZone !== activeIdxRef.current) {
          activeIdxRef.current = nextZone
          onSelectRef.current(nextZone)
          playSendPop(soundRef.current)
        }
      }

      // Maglev trains move smoothly at all times AND react dynamically to Claude/Codex's velocity (relative parallax + kinetic boost!)
      const charSpeedRatio = Math.min(1.3, Math.abs(sim.vx) / 140)
      sim.trains.forEach((tr) => {
        const kineticBoost = 1 + charSpeedRatio * 0.42
        const relVelocity = tr.dir * tr.speed * kineticBoost - sim.vx * tr.parallax
        tr.x += relVelocity * dt
        const span = tr.cars * 9 + 24
        if (tr.dir > 0 && tr.x > W + span) tr.x = -span
        if (tr.dir < 0 && tr.x < -span) tr.x = W + span
      })
      // Circuit floor data streams also surge with character movement speed
      sim.busOffsetA = (sim.busOffsetA + (86 + sim.vx * 0.45) * dt + W) % W
      sim.busOffsetB = (sim.busOffsetB - (62 - sim.vx * 0.35) * dt + W) % W
      sim.rain.forEach((dr) => {
        dr.y += dr.speed * dt
        dr.x -= (dr.speed * 0.18 + sim.vx * 0.15) * dt
        if (dr.y > GROUND_Y - 3) {
          dr.y = 2
          dr.x = (dr.x + 67 + W) % W
        }
        if (dr.x < 0) dr.x += W
        if (dr.x >= W) dr.x -= W
      })
      for (let i = 0; i < ZONES.length; i++) {
        sim.blockBump[i] = Math.max(0, sim.blockBump[i] - dt * 5.2)
      }
      sim.particles = sim.particles.filter((p) => {
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.vy += 120 * dt
        p.life -= dt
        return p.life > 0
      })
      sim.coins = sim.coins.filter((c) => {
        c.y += c.vy * dt
        c.vy += 220 * dt
        c.life -= dt
        return c.life > 0
      })

      // === RENDER 16-BIT MIDNIGHT FUTURISTIC CYBERPUNK CITY ===
      ctx.imageSmoothingEnabled = false

      // 1. Deep Midnight Cyberpunk Sky with Warm/Cyan City Horizon Haze
      px(0, 0, W, 14, '#020510')
      drawDitherBand(14, '#020510', '#050d22')
      px(0, 16, W, 15, '#050d22')
      drawDitherBand(31, '#050d22', '#0a1938')
      px(0, 33, W, 15, '#0a1938')
      drawDitherBand(48, '#0a1938', '#112852')
      px(0, 50, W, 11, '#112852')
      drawDitherBand(61, '#112852', '#19376b')
      px(0, 63, W, 5, '#19376b')
      // Subtle cyber-city light pollution horizon strip (neon-orange & cyan mist)
      px(0, 68, W, 2, '#1c3b6b')
      px(0, 70, W, 2, '#243a61')
      ctx.fillStyle = 'rgba(255, 107, 53, 0.14)'
      ctx.fillRect(0, 64, W, 8)

      // 2. Diagonal Sweeping Cyberpunk Sky-Searchlights (pixel-stepped translucent beams!)
      const sweepA = Math.sin(sim.time * 0.55) * 18
      const sweepB = Math.cos(sim.time * 0.42) * 16
      for (let sy = 4; sy < 62; sy += 2) {
        const t = (62 - sy) / 58
        const ax = Math.round(78 + t * (28 + sweepA))
        const bx = Math.round(238 - t * (26 + sweepB))
        const bw = Math.max(2, Math.round(2 + t * 5))
        ctx.fillStyle = 'rgba(56, 189, 248, 0.08)'
        ctx.fillRect(ax, sy, bw, 2)
        ctx.fillStyle = 'rgba(255, 107, 53, 0.07)'
        ctx.fillRect(bx, sy, bw, 2)
      }

      // 3. Ringed Cyber-Planet + Orbiting Satellite + Twinkling Stars + Shooting Data-Comet
      drawSprite(ctx, PLANET_ROWS, PLANET_PAL, 290, 3)
      const satAngle = sim.time * 2.2
      const satX = Math.round(298 + Math.cos(satAngle) * 11)
      const satY = Math.round(7 + Math.sin(satAngle) * 3)
      if (Math.sin(satAngle) > -0.2) px(satX, satY, 1, 1, '#fff6d6')

      sim.stars.forEach((st) => {
        const pulse = Math.sin(sim.time * 3.2 + st.phase)
        if (st.big && pulse > 0.3) {
          px(st.x, st.y, 1, 1, '#ffffff')
          px(st.x - 1, st.y, 1, 1, '#56c2ff')
          px(st.x + 1, st.y, 1, 1, '#56c2ff')
          px(st.x, st.y - 1, 1, 1, '#56c2ff')
          px(st.x, st.y + 1, 1, 1, '#56c2ff')
        } else if (pulse > -0.45) {
          px(st.x, st.y, 1, 1, pulse > 0.25 ? '#9bfaff' : '#355480')
        }
      })

      const cometCycle = (sim.time * 0.22) % 1
      if (cometCycle < 0.22) {
        const p = cometCycle / 0.22
        const cx = Math.round(32 + p * 126)
        const cy = Math.round(5 + p * 17)
        px(cx, cy, 2, 1, '#ffffff')
        px(cx - 3, cy - 1, 3, 1, '#56c2ff')
        px(cx - 6, cy - 1, 3, 1, '#ff7a3d')
      }

      // 4. Far Parallax Megastructure Layer (Blade-Runner Pyramid Arcology + Mega-Monoliths)
      const shiftDeep = -Math.round((sim.x - W / 2) * 0.055)
      // Central cyber-pyramid arcology in distance
      const pyrX = 148 + shiftDeep
      for (let step = 0; step < 12; step++) {
        const pw = 42 - step * 3
        px(pyrX - Math.floor(pw / 2), GROUND_Y - 12 - step * 3, pw, 3, '#0b1836')
      }
      px(pyrX - 3, GROUND_Y - 49, 6, 1, '#38bdf8')
      px(pyrX, GROUND_Y - 56, 1, 7, '#1d4075')
      if (Math.sin(sim.time * 3.5) > 0) px(pyrX, GROUND_Y - 57, 1, 1, '#ff6b35')
      // Distant megatower silhouettes
      const farTowers = [
        { x: 24, w: 18, h: 42, cap: '#38bdf8' },
        { x: 86, w: 22, h: 46, cap: '#ff6b35' },
        { x: 214, w: 20, h: 44, cap: '#52e0a8' },
        { x: 266, w: 22, h: 40, cap: '#38bdf8' },
      ]
      farTowers.forEach((ft, fi) => {
        const fx = ft.x + shiftDeep
        const fy = GROUND_Y - ft.h
        px(fx, fy, ft.w, ft.h, '#09142e')
        px(fx + 2, fy - 3, ft.w - 4, 3, '#0c1b3d')
        px(fx + 3, fy - 3, ft.w - 6, 1, 'rgba(56, 189, 248, 0.35)')
        px(fx + Math.floor(ft.w / 2), fy - 10, 1, 7, '#193561')
        if (Math.sin(sim.time * 4 + fi * 1.7) > 0) px(fx + Math.floor(ft.w / 2), fy - 11, 1, 1, ft.cap)
      })

      // 5. Midground Cyberpunk Neon Metropolis (dark obsidian hulls + vivid pulsing neon signs & holo-trims!)
      const shiftMid = -Math.round((sim.x - W / 2) * 0.12)
      const spires = [
        { x: 2, w: 20, h: 26, spire: 9, trim: '#ff6b35', sign: '#ff6b35', signY: 9, style: 'slant' },
        { x: 30, w: 24, h: 34, spire: 12, trim: '#38bdf8', sign: '#38bdf8', signY: 11, style: 'twin' },
        { x: 64, w: 18, h: 22, spire: 7, trim: '#52e0a8', sign: '#f6c954', signY: 7, style: 'dome' },
        { x: 96, w: 28, h: 37, spire: 13, trim: '#38bdf8', sign: '#ff6b35', signY: 10, style: 'arcology' },
        { x: 138, w: 22, h: 27, spire: 9, trim: '#ff6b35', sign: '#52e0a8', signY: 8, style: 'slant' },
        { x: 174, w: 30, h: 39, spire: 14, trim: '#f6c954', sign: '#38bdf8', signY: 11, style: 'arcology' },
        { x: 218, w: 20, h: 24, spire: 8, trim: '#52e0a8', sign: '#ff6b35', signY: 7, style: 'dome' },
        { x: 252, w: 26, h: 33, spire: 11, trim: '#38bdf8', sign: '#f6c954', signY: 10, style: 'twin' },
        { x: 290, w: 22, h: 27, spire: 9, trim: '#ff6b35', sign: '#38bdf8', signY: 8, style: 'slant' },
      ]
      spires.forEach((b, bi) => {
        const bx = b.x + shiftMid
        const by = GROUND_Y - b.h
        // Dark midnight obsidian hull so Clawd & Codex remain razor-sharp!
        px(bx, by, b.w, b.h, '#050b18')
        px(bx + b.w - 2, by, 2, b.h, '#030710')
        // Chamfered cyber crown + neon roof rim
        if (b.style === 'arcology') {
          px(bx + 3, by - 4, b.w - 6, 4, '#081226')
          px(bx + 6, by - 7, b.w - 12, 3, '#0b1933')
          px(bx + 6, by - 7, b.w - 12, 1, b.trim)
        } else if (b.style === 'twin') {
          px(bx + 2, by - 5, 5, 5, '#081226')
          px(bx + b.w - 7, by - 5, 5, 5, '#081226')
          px(bx + 2, by - 5, 5, 1, b.trim)
          px(bx + b.w - 7, by - 5, 5, 1, b.trim)
        } else if (b.style === 'slant') {
          px(bx + 2, by - 3, b.w - 6, 3, '#081226')
          px(bx + 2, by - 3, b.w - 8, 1, b.trim)
        } else {
          px(bx + 3, by - 2, b.w - 6, 2, '#0a162e')
          px(bx + 5, by - 3, b.w - 10, 1, b.trim)
        }
        // Vertical glowing cyberpunk neon edge light strip
        px(bx + 1, by + 1, 1, b.h - 4, bi % 2 === 0 ? 'rgba(56, 189, 248, 0.42)' : 'rgba(255, 107, 53, 0.36)')
        // Antenna spire + blinking aviation beacon
        const sx = bx + Math.floor(b.w / 2)
        px(sx, by - b.spire, 1, b.spire, '#1e3c69')
        if (Math.sin(sim.time * 4.8 + bi * 1.4) > -0.1) {
          px(sx, by - b.spire - 1, 1, 1, b.trim)
        }
        // Animated holographic rooftop ring on arcology megatowers
        if (b.style === 'arcology') {
          const ringY = by - 9 + Math.round(Math.sin(sim.time * 2.5 + bi) * 1)
          px(bx + 5, ringY, b.w - 10, 1, 'rgba(155, 250, 255, 0.55)')
        }
        // Glowing mini cyberpunk neon billboard / vertical holo-sign
        const signGlow = Math.sin(sim.time * 5.4 + bi * 2.1) > -0.82
        if (signGlow) {
          const sw = Math.min(9, b.w - 9)
          px(bx + 4, by + b.signY, sw, 4, '#081326')
          px(bx + 4, by + b.signY, sw, 1, b.sign)
          px(bx + 5, by + b.signY + 2, Math.max(3, sw - 2), 1, '#fff6e8')
          px(bx + 4, by + b.signY + 3, sw, 1, b.sign)
        }
        // Subtle cyber window matrix
        for (let wy = by + 4; wy < GROUND_Y - 5; wy += 4) {
          if (wy >= by + b.signY - 1 && wy <= by + b.signY + 5) continue
          if ((wy + bi) % 2 === 0) {
            px(bx + 4, wy, b.w - 8, 1, 'rgba(56, 189, 248, 0.16)')
          } else {
            px(bx + b.w - 8, wy, 4, 1, 'rgba(255, 180, 126, 0.14)')
          }
        }
      })

      // 6. Dual-Deck Elevated Cyberpunk Maglev Skyway (parallax scrolling rails) & Multi-Car Express Trains!
      const shiftRail = -Math.round((sim.x - W / 2) * 0.22)
      // Elevated support pylons moving with railway parallax
      for (let pyX = ((shiftRail % 48) + 48) % 48; pyX < W; pyX += 48) {
        px(pyX, 45, 2, GROUND_Y - 45, '#071124')
        px(pyX, 45, 1, GROUND_Y - 45, '#112647')
      }
      px(0, 44, W, 1, '#1c4075')
      px(0, 45, W, 1, '#060e1f')
      px(0, 52, W, 1, '#173461')
      px(0, 53, W, 1, '#060e1f')
      for (let rIdx = -1; rIdx < W / 20 + 2; rIdx++) {
        const rx = rIdx * 20 + ((shiftRail % 20) + 20) % 20
        px(rx, 44, 3, 1, '#38bdf8')
        px(rx + 10, 52, 3, 1, 'rgba(255, 107, 53, 0.72)')
      }

      // Sleek articulated 16-bit Cyberpunk Maglev Trains (dynamically accelerated by character velocity!)
      sim.trains.forEach((tr) => {
        const headX = Math.round(tr.x)
        const carLen = 8
        const gap = 1
        const totalLen = tr.cars * carLen + (tr.cars - 1) * gap
        const leftX = tr.dir > 0 ? headX - totalLen : headX
        const trailExtra = Math.round(charSpeedRatio * 7)

        // Glowing plasma tail-streak behind last carriage (stretches dynamically when character runs!)
        if (tr.dir > 0) {
          px(leftX - 8 - trailExtra, tr.y, 8 + trailExtra, 1, tr.tail)
          px(leftX - 4 - Math.floor(trailExtra * 0.6), tr.y, 4 + Math.floor(trailExtra * 0.6), 1, tr.stripe)
        } else {
          px(leftX + totalLen, tr.y, 8 + trailExtra, 1, tr.tail)
          px(leftX + totalLen, tr.y, 4 + Math.floor(trailExtra * 0.6), 1, tr.stripe)
        }

        // Draw each sleek articulated maglev carriage
        for (let c = 0; c < tr.cars; c++) {
          const cx = leftX + c * (carLen + gap)
          const isNose = (tr.dir > 0 && c === tr.cars - 1) || (tr.dir < 0 && c === 0)
          // Dark sleek chassis + aerodynamic bevel
          px(cx, tr.y - 2, carLen, 3, '#050b16')
          px(cx + (isNose && tr.dir < 0 ? 1 : 0), tr.y - 2, carLen - (isNose ? 1 : 0), 2, tr.body)
          // Glowing neon side trim & maglev hover glow
          px(cx, tr.y, carLen, 1, tr.stripe)
          // Lit cabin windows
          px(cx + 2, tr.y - 1, 2, 1, tr.win)
          px(cx + 5, tr.y - 1, 2, 1, tr.win)
          // Connector glow between cars
          if (c < tr.cars - 1) {
            px(cx + carLen, tr.y - 1, gap, 1, tr.tail)
          }
          // Bright nose headlight + soft beam ahead
          if (isNose) {
            const noseX = tr.dir > 0 ? cx + carLen - 1 : cx
            px(noseX, tr.y - 1, 1, 1, '#ffffff')
            ctx.fillStyle = tr.dir > 0 ? 'rgba(166, 252, 255, 0.25)' : 'rgba(255, 217, 102, 0.25)'
            ctx.fillRect(tr.dir > 0 ? noseX + 1 : noseX - 6, tr.y - 1, 6, 2)
          }
        }
      })

      // 7. Fine Atmospheric Midnight Cyber-Rain Streaks
      sim.rain.forEach((dr) => {
        const rx = Math.round(dr.x)
        const ry = Math.round(dr.y)
        ctx.fillStyle = dr.tone
        ctx.fillRect(rx, ry, 1, 2)
        ctx.fillRect(rx - 1, ry + 2, 1, 1)
      })

      // 8. Wet Neon-Reflected Cyber-Silicon Street Floor
      px(0, GROUND_Y, W, 1, '#a6fcff')
      px(0, GROUND_Y + 1, W, 1, '#38bdf8')
      px(0, GROUND_Y + 2, W, 1, '#0d3661')
      // High-speed opposing neon-orange & cyber-mint light packets surging with character speed
      const pulseA = Math.round(sim.busOffsetA)
      const pulseB = Math.round(sim.busOffsetB)
      px(pulseA, GROUND_Y, 15, 1, '#fff6d6')
      px(pulseA + 1, GROUND_Y + 1, 13, 1, '#ff6b35')
      px(pulseB, GROUND_Y, 11, 1, '#ffffff')
      px(pulseB + 1, GROUND_Y + 1, 9, 1, '#52e0a8')

      px(0, GROUND_Y + 3, W, H - GROUND_Y - 3, '#050b18')
      for (let row = 0; row < 2; row++) {
        const y0 = GROUND_Y + 3 + row * 6
        const xOff = row === 1 ? 7 : 0
        for (let gx = -xOff; gx < W; gx += 14) {
          px(gx + 1, y0, 12, 5, '#0c182c')
          px(gx + 1, y0, 12, 1, '#183054')
          px(gx + 1, y0, 1, 5, '#132745')
          px(gx + 1, y0 + 4, 12, 1, '#060c18')
          if ((gx + row * 14) % 42 === 0) {
            px(gx + 4, y0 + 2, 5, 1, '#ff6b35')
            px(gx + 3, y0 + 2, 1, 1, '#ffd966')
            px(gx + 9, y0 + 2, 1, 1, '#ffd966')
          } else if ((gx + row * 14) % 28 === 0) {
            px(gx + 5, y0 + 2, 4, 1, '#38bdf8')
            px(gx + 4, y0 + 2, 1, 1, '#9bfaff')
          }
        }
      }
      // Wet-street neon puddle reflections shimmering right under each of the 4 ? crate zones!
      ZONES.forEach((zone, idx) => {
        const zx = Math.round(W * zone.xFrac)
        const shimmerW = idx === activeIdxRef.current ? 16 : 10
        const jitter = Math.round(Math.sin(sim.time * 7 + idx * 1.9))
        ctx.globalAlpha = idx === activeIdxRef.current ? 0.34 : 0.16
        px(zx - Math.floor(shimmerW / 2) + jitter, GROUND_Y + 4, shimmerW, 1, zone.accent)
        px(zx - Math.floor(shimmerW / 3) - jitter, GROUND_Y + 7, Math.floor(shimmerW * 0.7), 1, zone.hi)
        px(zx - Math.floor(shimmerW / 4) + jitter, GROUND_Y + 11, Math.floor(shimmerW * 0.5), 1, zone.accent)
        ctx.globalAlpha = 1
      })

      // 7. 4 Interactive Cyber-Crate ? Boxes + Flush Holo-Pads + Vertical Bonk Energy Beam
      ZONES.forEach((zone, idx) => {
        const zx = Math.round(W * zone.xFrac)
        const isCurrent = idx === activeIdxRef.current
        const isHover = idx === sim.hoverZone
        const bump = sim.blockBump[idx]
        const bumpOffset = Math.round(Math.sin(bump * Math.PI) * 5)
        const floatY = Math.round(Math.sin(sim.time * 2.8 + idx * 1.4) * 1)

        // Vertical neon laser tether pulse straight into the gallery below right when bonked!
        if (bump > 0.08) {
          ctx.globalAlpha = Math.min(0.85, bump)
          px(zx - 1, BLOCK_Y + 13, 3, GROUND_Y - BLOCK_Y - 12, zone.accent)
          px(zx, BLOCK_Y + 13, 1, GROUND_Y - BLOCK_Y - 12, '#ffffff')
          ctx.globalAlpha = 1
        }

        drawPad(zx, zone.accent, zone.hi, zone.dark, isCurrent)

        // Crisp twinkling holo-particles above active floor pad
        if (isCurrent) {
          const sparkY = GROUND_Y - 5 - (Math.floor(sim.time * 9) % 6)
          px(zx - 8, sparkY, 1, 1, zone.accent)
          px(zx + 8, GROUND_Y - 4 - (Math.floor(sim.time * 9 + 3) % 6), 1, 1, zone.hi)
        }

        // Hover targeting arrow right above hovered ? crate
        const by = BLOCK_Y + floatY - bumpOffset
        if (isHover) {
          const ay = by - 5 + Math.round(Math.sin(sim.time * 9) * 1)
          px(zx - 2, ay, 5, 1, zone.hi)
          px(zx - 1, ay + 1, 3, 1, zone.accent)
          px(zx, ay + 2, 1, 1, zone.accent)
        }

        const done = sim.bonked[idx]
        const shimmer = isHover || Math.sin(sim.time * 5 + idx) > 0.45
        const qPal: Record<string, string> = {
          ...QBLOCK_PAL_BASE,
          H: shimmer && !done ? '#fff7d6' : zone.hi,
          M: done ? '#355070' : zone.accent,
          D: done ? '#1a2c44' : zone.dark,
        }
        drawSprite(ctx, done ? QBLOCK_DONE_ROWS : QBLOCK_ROWS, qPal, zx - 7, by)
      })

      // 6. Spinning 4-Frame 16-Bit Gold Pixel Coins
      sim.coins.forEach((coin) => {
        const cx = Math.round(coin.x)
        const cy = Math.round(coin.y)
        const spinPhase = Math.floor(sim.time * 16) % 4
        const widths = [6, 4, 2, 4]
        const cw = widths[spinPhase]
        const x0 = cx - Math.floor(cw / 2)
        px(x0 - 1, cy - 4, cw + 2, 8, '#090d18')
        px(x0, cy - 3, cw, 6, coin.mid)
        px(x0, cy - 3, Math.max(1, Math.floor(cw / 2)), 5, coin.hi)
        if (cw >= 4) px(x0 + cw - 1, cy - 2, 1, 5, coin.dark)
      })

      // 7. === CRYSTAL-CLEAR 16-BIT CHIBI CLAWD OR CODEX ===
      const frameIdx = Math.floor(sim.walkFrame) % 4
      const bob = isMoving ? (frameIdx % 2 === 1 ? 1 : 0) : sim.onGround ? Math.round((Math.sin(sim.time * 3.4) + 1) * 0.5) : 0
      const squashY = sim.landSquash > 0.3 ? 1 : 0

      // Ground shadow (no translucent boxy rectangle around sprite!)
      const shW = Math.max(8, Math.round(16 * (1 - (GROUND_Y - sim.y) / 60)))
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)'
      ctx.fillRect(Math.round(sim.x - shW / 2), GROUND_Y - 1, shW, 2)

      if (skinRef.current === 'claude') {
        const ox = Math.round(sim.x - 11)
        const oy = Math.round(sim.y - 15 - bob + squashY)

        const isSleeping = sim.onGround && !isMoving && sim.happyTimer <= 0 && sim.idleTime > 5.5
        const isWinking = sim.onGround && !isMoving && sim.happyTimer <= 0 && !isSleeping && Math.sin(sim.time * 2.1) > 0.94

        let bodyRows = CLAWD_IDLE
        let flip = false
        if (!sim.onGround || sim.happyTimer > 0) {
          bodyRows = CLAWD_JUMP_HAPPY
        } else if (isSleeping) {
          bodyRows = CLAWD_SLEEP
        } else if (isWinking) {
          bodyRows = CLAWD_WINK
        } else if (isMoving) {
          bodyRows = CLAWD_LOOK_R
          flip = sim.facing < 0
        }

        const legRows = !sim.onGround ? CLAWD_LEGS_AIR : CLAWD_LEGS[frameIdx]
        drawSprite(ctx, [...bodyRows, ...legRows], CLAWD_PAL, ox, oy, flip)

        if (sim.happyTimer > 0) {
          const sp = Math.sin(sim.time * 18) > 0
          px(ox - 3, oy + (sp ? 0 : 3), 1, 3, '#ffd966')
          px(ox - 4, oy + (sp ? 1 : 4), 3, 1, '#fff8dc')
          px(ox + 23, oy + (sp ? 4 : 1), 1, 3, '#fff8dc')
          px(ox + 22, oy + (sp ? 5 : 2), 3, 1, '#ff9868')
        }
        if (isSleeping) {
          const zf = Math.round((sim.time * 7) % 8)
          const zx = ox + 19
          const zy = oy - 2 - zf
          px(zx, zy, 3, 1, '#ffd966')
          px(zx + 1, zy + 1, 1, 1, '#ffd966')
          px(zx, zy + 2, 3, 1, '#ffd966')
        }
      } else {
        const ox = Math.round(sim.x - 12)
        const oy = Math.round(sim.y - 24 - bob + squashY)

        const cursorOff = Math.sin(sim.time * 5.2) < -0.35
        const headRows =
          sim.happyTimer > 0
            ? CODEX_HEAD_HAPPY
            : cursorOff && sim.onGround
              ? CODEX_HEAD_BLINK
              : CODEX_HEAD_BASE

        const bodyRows = !sim.onGround ? CODEX_BODY_AIR : CODEX_BODIES[frameIdx]
        const headShift = sim.facing > 0 ? 1 : 0

        drawSprite(ctx, headRows, CODEX_PAL, ox + headShift, oy, false)
        drawSprite(ctx, bodyRows, CODEX_PAL, ox + 1, oy + 16, sim.facing < 0)

        if (!sim.onGround) {
          const fh = Math.sin(sim.time * 28) > 0 ? 3 : 2
          px(sim.x - 2, oy + 23, 4, fh, '#9bfaff')
          px(sim.x - 1, oy + 23, 2, 1, '#ffffff')
        }
        if (sim.happyTimer > 0) {
          const sp = Math.sin(sim.time * 18) > 0
          px(ox - 2, oy + (sp ? 2 : 5), 1, 3, '#9bfaff')
          px(ox - 3, oy + (sp ? 3 : 6), 3, 1, '#ffffff')
          px(ox + 25, oy + (sp ? 6 : 2), 1, 3, '#ffffff')
          px(ox + 24, oy + (sp ? 7 : 3), 3, 1, '#9bfaff')
        }
      }

      sim.particles.forEach((p) => {
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2.4))
        px(p.x, p.y, 2, 2, p.color)
      })
      ctx.globalAlpha = 1

      if (!reducedMotion && isRunning) {
        rafId = window.requestAnimationFrame(renderFrame)
      }
    }

    if (isRunning) {
      rafId = window.requestAnimationFrame(renderFrame)
    } else {
      renderFrame(performance.now())
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [isRunning, reducedMotion, skin, launchJump])

  const zoneFromClientX = (clientX: number, rect: DOMRect) => {
    const frac = (clientX - rect.left) / rect.width
    return frac < 0.26 ? 0 : frac < 0.5 ? 1 : frac < 0.74 ? 2 : 3
  }

  return (
    <div ref={wrapRef} className="xm-explorer" role="region" aria-label="Interactive futuristic 16-bit pixel showcase explorer">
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
            Claude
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
                simRef.current.pendingJump = false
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
              onClick={launchJump}
            >
              <ArrowUp size={14} aria-hidden="true" /> Jump
            </button>
            <button
              type="button"
              aria-label="Move right"
              onPointerDown={() => {
                simRef.current.keys.right = true
                simRef.current.targetX = null
                simRef.current.pendingJump = false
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
        width={W}
        height={H}
        className="xm-canvas"
        tabIndex={0}
        onMouseMove={(e) => {
          simRef.current.hoverZone = zoneFromClientX(e.clientX, e.currentTarget.getBoundingClientRect())
        }}
        onMouseLeave={() => {
          simRef.current.hoverZone = -1
        }}
        onClick={(e) => {
          const idx = zoneFromClientX(e.clientX, e.currentTarget.getBoundingClientRect())
          sendCharacterToBox(idx)
        }}
        aria-label="Click any of the four question blocks to send Claude or Codex running and jumping to unlock that project, or walk with WASD and Arrow keys."
      />
    </div>
  )
}
