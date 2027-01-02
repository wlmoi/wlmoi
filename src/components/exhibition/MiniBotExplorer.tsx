import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUp, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { playKeyTick, playReceiveChime, playSendPop } from '../../lib/chatSound'

type BotSkin = 'claude' | 'codex'

type ZoneSpec = {
  id: string
  num: string
  label: string
  xFrac: number
  accent: string
  popText: string
}

const ZONES: ZoneSpec[] = [
  { id: 'gan', num: '01', label: 'GAN ASIC', xFrac: 0.18, accent: '#f2c14e', popText: '-77% AREA!' },
  { id: 'igor', num: '02', label: 'IGOR FPGA', xFrac: 0.5, accent: '#4fd6a0', popText: '138us LOCK!' },
  { id: 'iris', num: '03', label: 'IRIS RF', xFrac: 0.82, accent: '#ff7a33', popText: '82K POLYS!' },
]

type Particle = { x: number; y: number; vx: number; vy: number; life: number; color: string; r: number }
type FloatText = { x: number; y: number; text: string; life: number; color: string }

const WORLD_W = 680
const WORLD_H = 172
const GROUND_Y = 136
const BLOCK_Y = 38

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rad, y)
  ctx.arcTo(x + w, y, x + w, y + h, rad)
  ctx.arcTo(x + w, y + h, x, y + h, rad)
  ctx.arcTo(x, y + h, x, y, rad)
  ctx.arcTo(x, y, x + w, y, rad)
  ctx.closePath()
}

/** 3D shaded glossy sphere helper for volumetric cloud puffs & chibi limbs */
function drawSphere3D(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  lightHex: string,
  midHex: string,
  darkHex: string,
  outlineHex?: string,
) {
  const g = ctx.createRadialGradient(cx - r * 0.34, cy - r * 0.36, r * 0.1, cx, cy, r)
  g.addColorStop(0, lightHex)
  g.addColorStop(0.55, midHex)
  g.addColorStop(1, darkHex)
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()
  if (outlineHex) {
    ctx.strokeStyle = outlineHex
    ctx.lineWidth = 1.4
    ctx.stroke()
  }
}

/** Draw Nintendo-style 3D Chibi Clawd (Claude Code iconic mascot with volumetric 3D box bevel, turn yaw, hands-up jump, sparkles, wink & sleep) */
function draw3DChibiClawd(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  yaw: number, // smooth -1..1 turn angle
  vx: number,
  walkPhase: number,
  onGround: boolean,
  squashX: number,
  squashY: number,
  idleTime: number,
  happyTimer: number,
  t: number,
) {
  const isMoving = Math.abs(vx) > 12 && onGround
  const bounce = isMoving ? Math.abs(Math.sin(walkPhase * 8.5)) * 3.5 : onGround ? Math.sin(t * 3.2) * 1.1 : 0
  const swing = isMoving ? Math.sin(walkPhase * 8.5) : 0

  // Ground ambient occlusion shadow
  const shadowScale = Math.max(0.42, 1 - (GROUND_Y - y) / 110)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)'
  ctx.beginPath()
  ctx.ellipse(x, GROUND_Y + 1, 20 * shadowScale, 4.5 * shadowScale, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.save()
  ctx.translate(x, y - bounce)
  ctx.scale(squashX, squashY)

  const bw = 34
  const bh = 25
  const topY = -bh - 9
  const depthX = -yaw * 5.5 // 3D side extrusion reveals opposite side as Clawd turns!

  // 1. Back 2 legs (4 stubby 3D cylindrical feet like iconic Clawd)
  const legXs = [-11, -4, 4, 11]
  legXs.forEach((lx, i) => {
    const phase = (i % 2 === 0 ? 1 : -1) * swing * 3.6
    const lift = !onGround ? -2.5 : Math.max(0, phase * 0.6)
    const lg = ctx.createLinearGradient(lx - 3, -10, lx + 3, 0)
    lg.addColorStop(0, '#c85e3e')
    lg.addColorStop(1, '#8f3920')
    ctx.fillStyle = lg
    roundRectPath(ctx, lx - 3 + phase * 0.45, -10 - lift, 6, 10, 3)
    ctx.fill()
    ctx.strokeStyle = '#141824'
    ctx.lineWidth = 1.4
    ctx.stroke()
  })

  // 2. 3D Extruded Side & Top Bevel of Clawd's chunky toy body
  ctx.fillStyle = '#a9482c'
  roundRectPath(ctx, -bw / 2 + depthX, topY - 2, bw, bh, 7)
  ctx.fill()
  ctx.strokeStyle = '#141824'
  ctx.lineWidth = 1.6
  ctx.stroke()

  // 3. Cute 3D side nub-arms (Clawd Hands Up when jumping or celebrating!)
  const armsUp = !onGround || happyTimer > 0
  const drawNubArm = (side: -1 | 1) => {
    const ax = side * (bw / 2 + 2.5)
    const ay = armsUp ? topY + 3 : topY + bh * 0.46 + side * swing * 2
    ctx.save()
    ctx.translate(ax, ay)
    ctx.rotate(armsUp ? side * -0.85 : side * 0.12)
    const ag = ctx.createLinearGradient(-4, -5, 4, 5)
    ag.addColorStop(0, '#f49f80')
    ag.addColorStop(0.6, '#dc7453')
    ag.addColorStop(1, '#a9482c')
    ctx.fillStyle = ag
    roundRectPath(ctx, -4.2, -5.2, 8.4, 10.4, 4)
    ctx.fill()
    ctx.strokeStyle = '#141824'
    ctx.lineWidth = 1.4
    ctx.stroke()
    ctx.restore()
  }
  drawNubArm(-1)
  drawNubArm(1)

  // 4. Main Front 3D Volumetric Body (glossy terracotta toy finish)
  const bodyGrad = ctx.createLinearGradient(-bw / 2, topY, bw / 2, topY + bh)
  bodyGrad.addColorStop(0, '#f5a182')
  bodyGrad.addColorStop(0.35, '#e07a57')
  bodyGrad.addColorStop(1, '#b85032')
  ctx.fillStyle = bodyGrad
  roundRectPath(ctx, -bw / 2, topY, bw, bh, 7)
  ctx.fill()
  ctx.strokeStyle = '#141824'
  ctx.lineWidth = 1.6
  ctx.stroke()

  // Specular glossy vinyl highlight pill along top edge
  ctx.fillStyle = 'rgba(255, 240, 232, 0.32)'
  roundRectPath(ctx, -bw / 2 + 4, topY + 2.2, bw - 8, 4.5, 3)
  ctx.fill()

  // 5. Expressive Clawd Face (shifts smoothly in 3D with yaw!)
  const faceX = yaw * 3.8
  const eyeY = topY + 11.5
  const isSleeping = onGround && !isMoving && happyTimer <= 0 && idleTime > 5.5
  const isWinking = onGround && !isMoving && happyTimer <= 0 && !isSleeping && Math.sin(t * 2.1) > 0.94

  // Cute rosy cheeks
  ctx.fillStyle = 'rgba(255, 198, 178, 0.65)'
  ctx.beginPath()
  ctx.ellipse(faceX - 10.5, eyeY + 4.8, 3, 1.8, 0, 0, Math.PI * 2)
  ctx.ellipse(faceX + 10.5, eyeY + 4.8, 3, 1.8, 0, 0, Math.PI * 2)
  ctx.fill()

  if (happyTimer > 0) {
    // Clawd Happy ^ ^ eyes
    ctx.strokeStyle = '#141824'
    ctx.lineWidth = 2.4
    ctx.lineCap = 'round'
    ;[-6.5, 6.5].forEach((ex) => {
      ctx.beginPath()
      ctx.arc(faceX + ex, eyeY + 1.5, 3.2, Math.PI * 1.15, Math.PI * 1.85)
      ctx.stroke()
    })
  } else if (isSleeping) {
    // Clawd Sleeping closed eyes
    ctx.strokeStyle = '#141824'
    ctx.lineWidth = 2.1
    ctx.lineCap = 'round'
    ;[-6.5, 6.5].forEach((ex) => {
      ctx.beginPath()
      ctx.moveTo(faceX + ex - 2.6, eyeY + 0.5)
      ctx.lineTo(faceX + ex + 2.6, eyeY + 0.5)
      ctx.stroke()
    })
  } else {
    // Iconic dark glossy square-rounded Clawd eyes (with wink support!)
    ;[-6.5, 6.5].forEach((ex, idx) => {
      if (isWinking && idx === 1) {
        ctx.strokeStyle = '#141824'
        ctx.lineWidth = 2.2
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(faceX + ex - 2.5, eyeY + 0.5)
        ctx.lineTo(faceX + ex + 2.5, eyeY + 0.5)
        ctx.stroke()
      } else {
        ctx.fillStyle = '#111521'
        roundRectPath(ctx, faceX + ex - 2.4, eyeY - 3.6, 4.8, 6.8, 1.8)
        ctx.fill()
        // Tiny glossy catchlight
        ctx.fillStyle = '#fff8f3'
        ctx.beginPath()
        ctx.arc(faceX + ex - 0.8 + yaw * 0.6, eyeY - 1.6, 1.1, 0, Math.PI * 2)
        ctx.fill()
      }
    })
  }

  // Clawd Sparkles when celebrating!
  if (happyTimer > 0) {
    const pulse = 0.75 + 0.25 * Math.sin(t * 20)
    const drawStar = (sx: number, sy: number, sr: number, col: string) => {
      ctx.fillStyle = col
      ctx.beginPath()
      ctx.moveTo(sx, sy - sr)
      ctx.lineTo(sx + sr * 0.32, sy - sr * 0.32)
      ctx.lineTo(sx + sr, sy)
      ctx.lineTo(sx + sr * 0.32, sy + sr * 0.32)
      ctx.lineTo(sx, sy + sr)
      ctx.lineTo(sx - sr * 0.32, sy + sr * 0.32)
      ctx.lineTo(sx - sr, sy)
      ctx.lineTo(sx - sr * 0.32, sy - sr * 0.32)
      ctx.closePath()
      ctx.fill()
    }
    drawStar(-22, topY - 2, 5.2 * pulse, '#ffd966')
    drawStar(22, topY + 2, 4.6 * pulse, '#fff7f2')
    drawStar(0, topY - 10, 4.2 * pulse, '#ff9868')
  }

  if (isSleeping) {
    const zFloat = (t * 14) % 16
    ctx.font = 'bold 10px monospace'
    ctx.textAlign = 'center'
    ctx.fillStyle = 'rgba(255, 217, 102, 0.88)'
    ctx.fillText('zZz', 18, topY - 3 - zFloat)
  }

  ctx.restore()
}

/** Draw Nintendo-style 3D Chibi Codex (Fluffy Royal-Blue 3D Cloud Head + Recessed >_ Terminal Screen + Cute >_ Belly Body) */
function draw3DChibiCodex(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  yaw: number,
  vx: number,
  walkPhase: number,
  onGround: boolean,
  squashX: number,
  squashY: number,
  happyTimer: number,
  t: number,
) {
  const isMoving = Math.abs(vx) > 12 && onGround
  const bounce = isMoving ? Math.abs(Math.sin(walkPhase * 8.5)) * 3.8 : onGround ? Math.sin(t * 3.1) * 1.2 : 0
  const swing = isMoving ? Math.sin(walkPhase * 8.5) : 0

  // Soft ground shadow
  const shadowScale = Math.max(0.42, 1 - (GROUND_Y - y) / 110)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)'
  ctx.beginPath()
  ctx.ellipse(x, GROUND_Y + 1, 18 * shadowScale, 4.5 * shadowScale, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.save()
  ctx.translate(x, y - bounce)
  ctx.scale(squashX, squashY)

  // Glowing cyan thruster puff beneath feet when jumping
  if (!onGround) {
    const puff = ctx.createRadialGradient(0, 2, 1, 0, 4, 11)
    puff.addColorStop(0, 'rgba(134, 244, 255, 0.9)')
    puff.addColorStop(1, 'rgba(56, 189, 248, 0)')
    ctx.fillStyle = puff
    ctx.beginPath()
    ctx.arc(0, 4, 11, 0, Math.PI * 2)
    ctx.fill()
  }

  // 1. Cute 3D Chibi Legs
  ;[-5.2, 5.2].forEach((lx, idx) => {
    const step = (idx === 0 ? 1 : -1) * swing * 3.4
    const lift = !onGround ? -2 : Math.max(0, step * 0.55)
    const lg = ctx.createLinearGradient(lx - 3.5, -9, lx + 3.5, 0)
    lg.addColorStop(0, '#5a8cff')
    lg.addColorStop(0.55, '#3362e6')
    lg.addColorStop(1, '#1d3ca6')
    ctx.fillStyle = lg
    roundRectPath(ctx, lx - 3.6 + step * 0.4, -9 - lift, 7.2, 9.2, 3.6)
    ctx.fill()
    ctx.strokeStyle = '#0b1020'
    ctx.lineWidth = 1.4
    ctx.stroke()
  })

  // 2. Cute 3D Chibi Swinging Capsule Arms (raise up on jump / happy!)
  const armsUp = !onGround || happyTimer > 0
  ;[-1, 1].forEach((side) => {
    const s = side as -1 | 1
    ctx.save()
    ctx.translate(s * 10.5, armsUp ? -16.5 : -14)
    ctx.rotate(armsUp ? s * -1.15 : s * (0.35 + swing * 0.35))
    const ag = ctx.createLinearGradient(-3.2, -5, 3.2, 6)
    ag.addColorStop(0, '#78a5ff')
    ag.addColorStop(0.6, '#3969ee')
    ag.addColorStop(1, '#1d3ca6')
    ctx.fillStyle = ag
    roundRectPath(ctx, -3.2, -1.5, 6.4, 10.5, 3.2)
    ctx.fill()
    ctx.strokeStyle = '#0b1020'
    ctx.lineWidth = 1.4
    ctx.stroke()
    ctx.restore()
  })

  // 3. Round 3D Chibi Torso with signature tiny white >_ belly prompt!
  drawSphere3D(ctx, 0, -13, 10.2, '#7ba8ff', '#3a6cf0', '#1d3ca8', '#0b1020')
  ctx.font = 'bold 7.5px monospace'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#f0f7ff'
  ctx.fillText('>_', yaw * 1.5, -10.5)

  // 4. Big Fluffy 3D Royal-Blue Cloud Head (layered volumetric puffs!)
  const headY = -31.5
  const hx = yaw * 1.4
  const puffs = [
    { cx: -12.5 + hx * 0.4, cy: headY - 2.5, r: 9.2 },
    { cx: 12.5 + hx * 0.4, cy: headY - 2.5, r: 9.2 },
    { cx: -8.5 + hx * 0.3, cy: headY - 9.2, r: 9.4 },
    { cx: 8.2 + hx * 0.3, cy: headY - 8.5, r: 8.6 },
    { cx: -0.8 + hx * 0.2, cy: headY - 11.4, r: 9.8 },
    { cx: -10.2 + hx * 0.4, cy: headY + 4.4, r: 8.4 },
    { cx: 10.2 + hx * 0.4, cy: headY + 4.4, r: 8.4 },
    { cx: 0 + hx * 0.2, cy: headY + 4.8, r: 9.4 },
  ]

  // Crisp silhouette dark outline behind all cloud puffs first
  ctx.fillStyle = '#0b1020'
  puffs.forEach((p) => {
    ctx.beginPath()
    ctx.arc(p.cx, p.cy, p.r + 1.8, 0, Math.PI * 2)
    ctx.fill()
  })

  // Volumetric 3D blue shading across puffs
  puffs.forEach((p) => {
    drawSphere3D(ctx, p.cx, p.cy, p.r, '#97beff', '#4275f7', '#2145bd')
  })

  // Inner smooth cloud fill core blending puffs cleanly
  const coreG = ctx.createRadialGradient(-4 + hx, headY - 7, 2, hx, headY, 18)
  coreG.addColorStop(0, '#80aeff')
  coreG.addColorStop(0.65, '#3b6df2')
  coreG.addColorStop(1, '#264cc6')
  ctx.fillStyle = coreG
  roundRectPath(ctx, -14.5 + hx * 0.5, headY - 11, 29, 21, 9)
  ctx.fill()

  // 5. Recessed 3D Dark-Navy Glass Terminal Faceplate
  const fx = yaw * 3.4
  const scrW = 22
  const scrH = 14.5
  const scrX = -scrW / 2 + fx
  const scrY = headY - 6.8

  // Bevel rim
  ctx.fillStyle = '#18348a'
  roundRectPath(ctx, scrX - 1.2, scrY - 1.2, scrW + 2.4, scrH + 2.4, 5.2)
  ctx.fill()

  const scrGrad = ctx.createLinearGradient(scrX, scrY, scrX, scrY + scrH)
  scrGrad.addColorStop(0, '#101d3e')
  scrGrad.addColorStop(1, '#182b5a')
  ctx.fillStyle = scrGrad
  roundRectPath(ctx, scrX, scrY, scrW, scrH, 4.4)
  ctx.fill()
  ctx.strokeStyle = '#0b1020'
  ctx.lineWidth = 1.3
  ctx.stroke()

  // Subtle top glass sheen inside screen
  ctx.fillStyle = 'rgba(186, 230, 253, 0.14)'
  roundRectPath(ctx, scrX + 2, scrY + 1.4, scrW - 4, 3.6, 2)
  ctx.fill()

  // 6. Emissive Glowing Cyan >_ Terminal Prompt Face!
  const cursorOn = Math.sin(t * 5.4) > -0.35
  ctx.save()
  ctx.shadowColor = '#66e8ff'
  ctx.shadowBlur = 5
  ctx.strokeStyle = '#8ef6ff'
  ctx.lineWidth = 2.1
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  if (happyTimer > 0) {
    // Joyful ^ _ ^ face on bonk!
    ctx.beginPath()
    ctx.moveTo(fx - 7, scrY + 8.5)
    ctx.lineTo(fx - 4.5, scrY + 5.6)
    ctx.lineTo(fx - 2, scrY + 8.5)
    ctx.moveTo(fx + 2, scrY + 8.5)
    ctx.lineTo(fx + 4.5, scrY + 5.6)
    ctx.lineTo(fx + 7, scrY + 8.5)
    ctx.stroke()
  } else {
    // Signature > chevron
    ctx.beginPath()
    ctx.moveTo(fx - 6.8, scrY + 4.5)
    ctx.lineTo(fx - 2.4, scrY + 7.4)
    ctx.lineTo(fx - 6.8, scrY + 10.3)
    ctx.stroke()

    // Blinking _ underscore cursor
    if (cursorOn || !onGround) {
      ctx.beginPath()
      ctx.moveTo(fx + 1.5, scrY + 10.2)
      ctx.lineTo(fx + 7.2, scrY + 10.2)
      ctx.stroke()
    }
  }
  ctx.restore()

  // Celebration cyan sparkles
  if (happyTimer > 0) {
    ctx.fillStyle = '#8ef6ff'
    ctx.beginPath()
    ctx.arc(-21, headY - 12, 2.6, 0, Math.PI * 2)
    ctx.arc(21, headY - 10, 2.2, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.restore()
}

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

  const simRef = useRef({
    x: WORLD_W * ZONES[activeIndex].xFrac,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    facing: 1 as 1 | -1,
    yaw: 1, // smoothly lerps between -1 and 1 for 3D turning!
    squashX: 1,
    squashY: 1,
    onGround: true,
    walkPhase: 0,
    idleTime: 0,
    happyTimer: 0,
    targetX: null as number | null,
    keys: { left: false, right: false },
    blockBump: [0, 0, 0],
    bonked: [false, false, false],
    particles: [] as Particle[],
    floats: [] as FloatText[],
    stars: Array.from({ length: 24 }, (_, i) => ({
      x: (i * 103 + 23) % WORLD_W,
      y: 8 + ((i * 37) % 52),
      s: i % 3 === 0 ? 2 : 1.2,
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
    sim.vy = -325
    sim.onGround = false
    // Playful Nintendo stretch on takeoff!
    sim.squashX = 0.84
    sim.squashY = 1.2
    playKeyTick(soundRef.current)
    for (let i = 0; i < 6; i++) {
      sim.particles.push({
        x: sim.x + (Math.random() - 0.5) * 20,
        y: GROUND_Y - 2,
        vx: (Math.random() - 0.5) * 65,
        vy: -20 - Math.random() * 40,
        life: 0.38,
        color: skinRef.current === 'claude' ? '#f49f80' : '#8ef6ff',
        r: 2.6,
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

    // Crisp HiDPI backing resolution (2x capped for silky 60 FPS even on low-end laptops/phones)
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = WORLD_W * dpr
    canvas.height = WORLD_H * dpr

    let rafId = 0
    let lastTs = performance.now()

    const renderFrame = (now: number) => {
      const dt = Math.min(0.045, Math.max(0.001, (now - lastTs) / 1000))
      lastTs = now
      const sim = simRef.current
      sim.time += dt
      sim.happyTimer = Math.max(0, sim.happyTimer - dt)

      // Smooth 3D yaw turn & squash-and-stretch spring recovery
      sim.yaw += (sim.facing - sim.yaw) * Math.min(1, dt * 11)
      sim.squashX += (1 - sim.squashX) * Math.min(1, dt * 12)
      sim.squashY += (1 - sim.squashY) * Math.min(1, dt * 12)

      const speed = 200
      if (sim.keys.left && !sim.keys.right) {
        sim.vx = -speed
        sim.facing = -1
        sim.idleTime = 0
      } else if (sim.keys.right && !sim.keys.left) {
        sim.vx = speed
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
          sim.vx = sim.facing * 220
        }
      } else {
        sim.vx *= 0.72
        if (Math.abs(sim.vx) < 4) sim.vx = 0
        if (sim.onGround) sim.idleTime += dt
      }

      sim.x = Math.max(30, Math.min(WORLD_W - 30, sim.x + sim.vx * dt))
      if (Math.abs(sim.vx) > 10 && sim.onGround) {
        sim.walkPhase += dt * 1.4
      }

      if (!sim.onGround) {
        sim.vy += 900 * dt
        sim.y += sim.vy * dt

        const headTop = sim.y - (skinRef.current === 'claude' ? 36 : 46)
        if (sim.vy < 0 && headTop <= BLOCK_Y + 24 && headTop >= BLOCK_Y - 8) {
          ZONES.forEach((zone, idx) => {
            const bx = WORLD_W * zone.xFrac
            if (Math.abs(sim.x - bx) < 28) {
              sim.vy = 56
              sim.blockBump[idx] = 1
              sim.bonked[idx] = true
              sim.happyTimer = 1.5
              sim.squashX = 1.18
              sim.squashY = 0.84
              playReceiveChime(soundRef.current)
              onBonkRef.current()
              setZoneHint(`Unlocked ${zone.num} ${zone.label} telemetry highlight!`)
              sim.floats.push({ x: bx, y: BLOCK_Y - 6, text: zone.popText, life: 1.0, color: zone.accent })
              for (let p = 0; p < 9; p++) {
                sim.particles.push({
                  x: bx,
                  y: BLOCK_Y + 10,
                  vx: (Math.random() - 0.5) * 135,
                  vy: -65 - Math.random() * 85,
                  life: 0.6,
                  color: p % 2 === 0 ? zone.accent : '#ffffff',
                  r: 2.8,
                })
              }
            }
          })
        }

        if (sim.y >= GROUND_Y) {
          sim.y = GROUND_Y
          sim.vy = 0
          sim.onGround = true
          // Satisfying soft squash on landing!
          sim.squashX = 1.2
          sim.squashY = 0.82
        }
      }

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
        f.y -= 28 * dt
        f.life -= dt
        return f.life > 0
      })

      // === RENDER 2.5D NINTENDO SILICON STAGE ===
      ctx.save()
      ctx.scale(dpr, dpr)
      ctx.imageSmoothingEnabled = true

      // Deep space silicon sky
      const skyGrad = ctx.createLinearGradient(0, 0, 0, WORLD_H)
      skyGrad.addColorStop(0, '#070d19')
      skyGrad.addColorStop(1, '#101d32')
      ctx.fillStyle = skyGrad
      ctx.fillRect(0, 0, WORLD_W, WORLD_H)

      // Twinkling stars
      sim.stars.forEach((st) => {
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(sim.time * 2 + st.phase))
        ctx.fillStyle = `rgba(186, 230, 253, ${alpha.toFixed(2)})`
        ctx.beginPath()
        ctx.arc(st.x, st.y, st.s, 0, Math.PI * 2)
        ctx.fill()
      })

      // Parallax distant chip towers
      const px = -((sim.x - WORLD_W / 2) * 0.05)
      ;[28, 108, 200, 312, 428, 526, 610].forEach((bx, idx) => {
        const h = 28 + (idx % 3) * 16
        ctx.fillStyle = 'rgba(20, 35, 58, 0.72)'
        roundRectPath(ctx, bx + px, GROUND_Y - h, 44, h + 4, 4)
        ctx.fill()
        ctx.fillStyle = 'rgba(56, 189, 248, 0.16)'
        ctx.fillRect(bx + px + 9, GROUND_Y - h + 7, 5, 5)
        ctx.fillRect(bx + px + 22, GROUND_Y - h + 7, 5, 5)
      })

      // 3D Beveled PCB Floor Deck
      const deckGrad = ctx.createLinearGradient(0, GROUND_Y - 3, 0, WORLD_H)
      deckGrad.addColorStop(0, '#1e324f')
      deckGrad.addColorStop(0.22, '#132136')
      deckGrad.addColorStop(1, '#0b1424')
      ctx.fillStyle = deckGrad
      ctx.fillRect(0, GROUND_Y, WORLD_W, WORLD_H - GROUND_Y)
      ctx.fillStyle = '#38bdf8'
      ctx.fillRect(0, GROUND_Y, WORLD_W, 2.5)
      for (let gx = 12; gx < WORLD_W; gx += 44) {
        ctx.fillStyle = 'rgba(255, 107, 53, 0.32)'
        roundRectPath(ctx, gx, GROUND_Y + 9, 14, 3, 1.5)
        ctx.fill()
      }

      // Draw 3 Showcase Zones (3D Warp Pad + 3D Floating ? Cube)
      ZONES.forEach((zone, idx) => {
        const zx = WORLD_W * zone.xFrac
        const isCurrent = idx === activeIdxRef.current
        const bumpOffset = Math.sin(sim.blockBump[idx] * Math.PI) * 9

        // Soft volumetric spotlight cone on active station
        if (isCurrent) {
          const beam = ctx.createLinearGradient(0, BLOCK_Y + 22, 0, GROUND_Y)
          beam.addColorStop(0, 'rgba(255, 107, 53, 0.01)')
          beam.addColorStop(1, 'rgba(255, 107, 53, 0.18)')
          ctx.fillStyle = beam
          ctx.beginPath()
          ctx.moveTo(zx - 16, BLOCK_Y + 22)
          ctx.lineTo(zx + 16, BLOCK_Y + 22)
          ctx.lineTo(zx + 44, GROUND_Y)
          ctx.lineTo(zx - 44, GROUND_Y)
          ctx.closePath()
          ctx.fill()
        }

        // 3D Warp Pedestal
        ctx.fillStyle = isCurrent ? zone.accent : '#263854'
        roundRectPath(ctx, zx - 26, GROUND_Y - 10, 52, 11, 4)
        ctx.fill()
        ctx.fillStyle = isCurrent ? '#fff4ec' : '#3a5073'
        ctx.beginPath()
        ctx.ellipse(zx, GROUND_Y - 10, 27, 4.2, 0, 0, Math.PI * 2)
        ctx.fill()

        ctx.font = 'bold 9.5px monospace'
        ctx.textAlign = 'center'
        ctx.fillStyle = isCurrent ? zone.accent : '#94a3b8'
        ctx.fillText(`${zone.num} ${zone.label}`, zx, GROUND_Y + 25)

        // 3D Floating Beveled ? Block Cube
        const by = BLOCK_Y - bumpOffset + Math.sin(sim.time * 2.5 + idx) * 2
        const done = sim.bonked[idx]
        // 3D top face
        ctx.fillStyle = done ? '#2c415e' : '#ffd8a8'
        ctx.beginPath()
        ctx.moveTo(zx - 12, by)
        ctx.lineTo(zx - 8, by - 4)
        ctx.lineTo(zx + 15, by - 4)
        ctx.lineTo(zx + 12, by)
        ctx.closePath()
        ctx.fill()
        // 3D right side face
        ctx.fillStyle = done ? '#152236' : '#a8471f'
        ctx.beginPath()
        ctx.moveTo(zx + 12, by)
        ctx.lineTo(zx + 15, by - 4)
        ctx.lineTo(zx + 15, by + 18)
        ctx.lineTo(zx + 12, by + 22)
        ctx.closePath()
        ctx.fill()
        // Front face
        ctx.fillStyle = done ? '#1a2a42' : zone.accent
        roundRectPath(ctx, zx - 12, by, 24, 22, 4)
        ctx.fill()
        ctx.fillStyle = '#0f1929'
        roundRectPath(ctx, zx - 9.5, by + 2.5, 19, 17, 2.5)
        ctx.fill()

        ctx.font = 'bold 13px monospace'
        ctx.fillStyle = done ? '#66d9d2' : zone.accent
        ctx.fillText(done ? '★' : '?', zx, by + 15.5)
      })

      // Draw Playable 3D Chibi Clawd or 3D Chibi Codex!
      if (skinRef.current === 'claude') {
        draw3DChibiClawd(
          ctx,
          sim.x,
          sim.y,
          sim.yaw,
          sim.vx,
          sim.walkPhase,
          sim.onGround,
          sim.squashX,
          sim.squashY,
          sim.idleTime,
          sim.happyTimer,
          sim.time,
        )
      } else {
        draw3DChibiCodex(
          ctx,
          sim.x,
          sim.y,
          sim.yaw,
          sim.vx,
          sim.walkPhase,
          sim.onGround,
          sim.squashX,
          sim.squashY,
          sim.happyTimer,
          sim.time,
        )
      }

      // Glowing particles
      sim.particles.forEach((p) => {
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2))
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      })
      ctx.globalAlpha = 1

      // Floating score popups
      sim.floats.forEach((f) => {
        ctx.globalAlpha = Math.max(0, Math.min(1, f.life * 1.4))
        ctx.font = 'bold 11px monospace'
        ctx.textAlign = 'center'
        ctx.fillStyle = f.color
        ctx.fillText(f.text, f.x, f.y)
      })
      ctx.globalAlpha = 1

      ctx.restore()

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
    <div className="xm-explorer" role="region" aria-label="Interactive 3D chibi showcase explorer">
      <div className="xm-bar">
        <div className="xm-avatar-switch" role="group" aria-label="Choose 3D chibi explorer character">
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
            3D Clawd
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
            3D Codex
          </button>
        </div>

        <p className="xm-hint" aria-live="polite">
          <Sparkles size={13} aria-hidden="true" />
          <span>{zoneHint}</span>
        </p>

        <div className="xm-bar-right">
          <button
            type="button"
            className="xm-sound-btn"
            onClick={() => {
              const next = !soundOn
              setSoundOn(next)
              if (next) playReceiveChime(true)
            }}
            aria-label={soundOn ? 'Mute explorer audio' : 'Unmute explorer audio'}
            title={soundOn ? 'Sound ON' : 'Sound OFF'}
          >
            {soundOn ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className="xm-canvas"
        tabIndex={0}
        onClick={onCanvasClick}
        aria-label="Interactive side-scroller stage with 3D chibi Clawd and Codex. Use A and D or Left and Right arrows to walk between GAN, IGOR, and IRIS builds, and W or Up arrow to jump."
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
            onPointerDown={() => {
              simRef.current.keys.left = true
              simRef.current.targetX = null
              simRef.current.idleTime = 0
            }}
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
            onPointerDown={() => {
              simRef.current.keys.right = true
              simRef.current.targetX = null
              simRef.current.idleTime = 0
            }}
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
