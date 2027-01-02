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

  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const skinRef = useRef<BotSkin>(skin)
  const soundRef = useRef<boolean>(soundOn)
  const activeIdxRef = useRef<number>(activeIndex)
  const onSelectRef = useRef(onSelectIndex)
  const onBonkRef = useRef(onBonkBonus)
  const welcomeHopDoneRef = useRef(false)
  const lastJumpSeqRef = useRef(0)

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
    shuttles: [
      { x: 18, y: 42, speed: 36, dir: 1 as 1 | -1, color: '#38bdf8', trail: '#0ea5e9' },
      { x: 248, y: 44, speed: 28, dir: -1 as 1 | -1, color: '#ff7a3d', trail: '#c2410c' },
    ],
    stars: Array.from({ length: 24 }, (_, i) => ({
      x: (i * 47 + 9) % W,
      y: 3 + ((i * 17) % 27),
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

      sim.shuttles.forEach((sh) => {
        sh.x += sh.dir * sh.speed * dt
        if (sh.dir > 0 && sh.x > W + 18) sh.x = -18
        if (sh.dir < 0 && sh.x < -18) sh.x = W + 18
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

      // === RENDER FUTURISTIC 16-BIT CYBER-SILICON PIXEL WORLD ===
      ctx.imageSmoothingEnabled = false

      // 1. Deep Futuristic Cyber-Horizon Sky with 16-bit Dithered Bands
      px(0, 0, W, 16, '#030612')
      drawDitherBand(16, '#030612', '#061026')
      px(0, 18, W, 16, '#061026')
      drawDitherBand(34, '#061026', '#0a1b3d')
      px(0, 36, W, 16, '#0a1b3d')
      drawDitherBand(52, '#0a1b3d', '#0f2854')
      px(0, 54, W, 12, '#0f2854')
      drawDitherBand(66, '#0f2854', '#143568')
      px(0, 68, W, 4, '#143568')

      // 2. Futuristic Ringed Cyber-Planet + Orbiting Satellite & Twinkling Starfield + Shooting Comet
      drawSprite(ctx, PLANET_ROWS, PLANET_PAL, 292, 4)
      const satAngle = sim.time * 2.2
      const satX = Math.round(300 + Math.cos(satAngle) * 11)
      const satY = Math.round(8 + Math.sin(satAngle) * 3)
      if (Math.sin(satAngle) > -0.2) px(satX, satY, 1, 1, '#fff6d6')

      sim.stars.forEach((st) => {
        const pulse = Math.sin(sim.time * 3.2 + st.phase)
        if (st.big && pulse > 0.32) {
          px(st.x, st.y, 1, 1, '#ffffff')
          px(st.x - 1, st.y, 1, 1, '#56c2ff')
          px(st.x + 1, st.y, 1, 1, '#56c2ff')
          px(st.x, st.y - 1, 1, 1, '#56c2ff')
          px(st.x, st.y + 1, 1, 1, '#56c2ff')
        } else if (pulse > -0.45) {
          px(st.x, st.y, 1, 1, pulse > 0.25 ? '#9bfaff' : '#355480')
        }
      })

      // Subtle periodic shooting cyber-comet in upper sky
      const cometCycle = (sim.time * 0.22) % 1
      if (cometCycle < 0.22) {
        const p = cometCycle / 0.22
        const cx = Math.round(42 + p * 120)
        const cy = Math.round(6 + p * 18)
        px(cx, cy, 2, 1, '#ffffff')
        px(cx - 3, cy - 1, 3, 1, '#56c2ff')
        px(cx - 6, cy - 1, 3, 1, '#1d4ed8')
      }

      // 3. Far Futuristic Arcology Skyline (tapered cyber spires + glowing roof trims, dark bodies for high sprite contrast!)
      const shiftFar = -Math.round((sim.x - W / 2) * 0.035)
      const spires = [
        { x: 4, w: 18, h: 24, spire: 8, trim: '#ff7a3d', style: 'slant' },
        { x: 32, w: 22, h: 31, spire: 12, trim: '#38bdf8', style: 'twin' },
        { x: 68, w: 16, h: 20, spire: 6, trim: '#52e0a8', style: 'dome' },
        { x: 102, w: 26, h: 34, spire: 11, trim: '#38bdf8', style: 'arcology' },
        { x: 146, w: 20, h: 25, spire: 9, trim: '#ff7a3d', style: 'slant' },
        { x: 182, w: 28, h: 36, spire: 13, trim: '#f6c954', style: 'arcology' },
        { x: 228, w: 18, h: 22, spire: 7, trim: '#52e0a8', style: 'dome' },
        { x: 262, w: 24, h: 30, spire: 11, trim: '#38bdf8', style: 'twin' },
        { x: 298, w: 20, h: 24, spire: 8, trim: '#ff7a3d', style: 'slant' },
      ]
      spires.forEach((b, bi) => {
        const bx = b.x + shiftFar
        const by = GROUND_Y - b.h
        // Main dark obsidian hull
        px(bx, by, b.w, b.h, '#070f21')
        // Sleek chamfered cyber crown
        if (b.style === 'arcology') {
          px(bx + 3, by - 4, b.w - 6, 4, '#0a162e')
          px(bx + 6, by - 7, b.w - 12, 3, '#0e1f40')
          px(bx + 6, by - 7, b.w - 12, 1, b.trim)
        } else if (b.style === 'twin') {
          px(bx + 2, by - 5, 5, 5, '#0a162e')
          px(bx + b.w - 7, by - 5, 5, 5, '#0a162e')
          px(bx + 2, by - 5, 5, 1, b.trim)
          px(bx + b.w - 7, by - 5, 5, 1, b.trim)
        } else if (b.style === 'slant') {
          px(bx + 2, by - 3, b.w - 6, 3, '#0a162e')
          px(bx + 2, by - 3, b.w - 8, 1, b.trim)
        } else {
          px(bx + 3, by - 2, b.w - 6, 2, '#0c1b36')
          px(bx + 5, by - 3, b.w - 10, 1, b.trim)
        }
        // Dark right shadow + subtle neon vertical power conduit
        px(bx + b.w - 2, by, 2, b.h, '#040914')
        px(bx + 1, by + 2, 1, b.h - 6, 'rgba(56, 189, 248, 0.24)')
        // Antenna spire + pulsing beacon
        const sx = bx + Math.floor(b.w / 2)
        px(sx, by - b.spire, 1, b.spire, '#1e3a66')
        if (Math.sin(sim.time * 4.5 + bi * 1.3) > -0.1) {
          px(sx, by - b.spire - 1, 1, 1, b.trim)
        }
        // Sleek horizontal sci-fi neon glass bands
        for (let wy = by + 4; wy < GROUND_Y - 6; wy += 5) {
          if ((wy + bi) % 2 === 0) {
            px(bx + 4, wy, b.w - 8, 1, 'rgba(56, 189, 248, 0.16)')
          } else {
            px(bx + 4, wy, Math.max(3, Math.floor((b.w - 8) * 0.5)), 1, 'rgba(155, 250, 255, 0.11)')
          }
        }
      })

      // 4. Elevated Cyber Maglev Sky-Bridge & Animated Hover-Shuttles
      px(0, 44, W, 1, '#142c52')
      px(0, 45, W, 1, '#081226')
      for (let pxRail = 8; pxRail < W; pxRail += 24) {
        px(pxRail, 44, 4, 1, '#2a568f')
      }
      sim.shuttles.forEach((sh) => {
        const sx = Math.round(sh.x)
        // Hover light trail
        px(sx - sh.dir * 6, sh.y, 4, 1, sh.trail)
        px(sx - sh.dir * 3, sh.y, 3, 1, sh.color)
        // Glowing hover-pod nose
        px(sx, sh.y - 1, 4, 2, '#091224')
        px(sx, sh.y, 4, 1, sh.color)
        px(sx + (sh.dir > 0 ? 3 : 0), sh.y, 1, 1, '#ffffff')
      })

      // 5. Subtle Futuristic Cyber-Perspective Horizon Grid Seam right above Silicon Floor
      for (let gx = (shiftFar * 2) % 16; gx < W; gx += 16) {
        px(gx, GROUND_Y - 4, 1, 4, 'rgba(56, 189, 248, 0.16)')
      }
      px(0, GROUND_Y - 3, W, 1, 'rgba(56, 189, 248, 0.12)')

      // 6. Dual-Stream Futuristic Silicon PCB Bus Floor
      px(0, GROUND_Y, W, 1, '#9bfaff')
      px(0, GROUND_Y + 1, W, 1, '#38bdf8')
      px(0, GROUND_Y + 2, W, 1, '#0f3c66')
      // High-speed dual opposing data packets on ground bus
      const pulseA = Math.round((sim.time * 82) % W)
      const pulseB = Math.round(W - ((sim.time * 58) % W))
      px(pulseA, GROUND_Y, 14, 1, '#fff6d6')
      px(pulseA + 1, GROUND_Y + 1, 12, 1, '#ff6b35')
      px(pulseB, GROUND_Y, 10, 1, '#ffffff')
      px(pulseB + 1, GROUND_Y + 1, 8, 1, '#52e0a8')

      px(0, GROUND_Y + 3, W, H - GROUND_Y - 3, '#070e1c')
      for (let row = 0; row < 2; row++) {
        const y0 = GROUND_Y + 3 + row * 6
        const xOff = row === 1 ? 7 : 0
        for (let gx = -xOff; gx < W; gx += 14) {
          px(gx + 1, y0, 12, 5, '#0f1d33')
          px(gx + 1, y0, 12, 1, '#1b3559')
          px(gx + 1, y0, 1, 5, '#162b4a')
          px(gx + 1, y0 + 4, 12, 1, '#081020')
          if ((gx + row * 14) % 42 === 0) {
            px(gx + 4, y0 + 2, 5, 1, '#ff7a3d')
            px(gx + 3, y0 + 2, 1, 1, '#ffd966')
            px(gx + 9, y0 + 2, 1, 1, '#ffd966')
          } else if ((gx + row * 14) % 28 === 0) {
            px(gx + 5, y0 + 2, 4, 1, '#38bdf8')
            px(gx + 4, y0 + 2, 1, 1, '#9bfaff')
          }
        }
      }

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
  }, [visible, reducedMotion, skin, launchJump])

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
        aria-label="Click any of the four question blocks to send Clawd or Codex running and jumping to unlock that project, or walk with WASD and Arrow keys."
      />
    </div>
  )
}
