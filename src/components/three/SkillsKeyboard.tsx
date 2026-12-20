import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RoundedBox, useCursor } from '@react-three/drei'
import * as THREE from 'three'
import type { KeyboardDeck, KeyboardRgbMode, KeyboardSkill } from '../../data/keyboard'

function paintKeyCanvas(canvas: HTMLCanvasElement, skill: KeyboardSkill, img?: HTMLImageElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, 256, 256)

  if (img && img.naturalWidth > 0) {
    const maxDim = 122
    const ratio = img.naturalWidth / Math.max(1, img.naturalHeight)
    const drawW = ratio >= 1 ? maxDim : maxDim * ratio
    const drawH = ratio >= 1 ? maxDim / ratio : maxDim
    ctx.drawImage(img, (256 - drawW) / 2, 28 + (maxDim - drawH) / 2, drawW, drawH)

    ctx.fillStyle = '#0f172a'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const label = skill.legend.length > 9 ? skill.legend.slice(0, 9) : skill.legend
    ctx.font = `700 ${label.length > 7 ? 26 : 30}px Inter, Arial, sans-serif`
    ctx.fillText(label, 128, 192)

    ctx.fillStyle = '#475569'
    ctx.font = '700 18px IBM Plex Mono, monospace'
    ctx.fillText(skill.shortcut.toUpperCase(), 128, 226)
  } else {
    ctx.fillStyle = skill.color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `700 ${skill.legend.length > 4 ? 42 : 64}px Inter, Arial, sans-serif`
    ctx.fillText(skill.legend, 128, 118)
    ctx.fillStyle = '#475569'
    ctx.font = '700 20px IBM Plex Mono, monospace'
    ctx.fillText(skill.shortcut.toUpperCase(), 128, 206)
  }
}

const tmpColor = new THREE.Color()
const colorOrange = new THREE.Color('#ff6b35')
const colorCyan = new THREE.Color('#38f2e4')
const colorMagenta = new THREE.Color('#d946ef')

function sampleRgbColor(target: THREE.Color, mode: KeyboardRgbMode, t: number, col: number, row: number) {
  if (mode === 'rainbow') {
    const hue = ((t * 0.16) + col * 0.11 + row * 0.08) % 1
    target.setHSL(hue, 0.95, 0.56)
    return
  }
  if (mode === 'orange') {
    const wave = 0.5 + 0.5 * Math.sin(t * 2.8 - col * 0.7 - row * 0.5)
    target.copy(colorOrange).lerp(colorCyan, wave * 0.28)
    return
  }
  if (mode === 'pulse') {
    const wave = 0.5 + 0.5 * Math.sin(t * 2.4)
    target.copy(colorCyan).lerp(colorOrange, wave)
    return
  }
  // Default 'cyber': sweeping Persona/gaming Neon Orange -> Magenta -> Mint Cyan wave
  const phase = (t * 0.55 - col * 0.18 - row * 0.12) % 3
  const norm = phase < 0 ? phase + 3 : phase
  if (norm < 1) {
    target.copy(colorOrange).lerp(colorMagenta, norm)
  } else if (norm < 2) {
    target.copy(colorMagenta).lerp(colorCyan, norm - 1)
  } else {
    target.copy(colorCyan).lerp(colorOrange, norm - 2)
  }
}

function GamingKey({
  skill,
  index,
  selected,
  selectedCol,
  selectedRow,
  pressCount,
  rippleStamp,
  rgbMode,
  onSelect,
}: {
  skill: KeyboardSkill
  index: number
  selected: boolean
  selectedCol: number
  selectedRow: number
  pressCount: number
  rippleStamp: number
  rgbMode: KeyboardRgbMode
  onSelect: (id: string) => void
}) {
  const key = useRef<THREE.Group>(null)
  const puddingMat = useRef<THREE.MeshStandardMaterial>(null)
  const ledMat = useRef<THREE.MeshStandardMaterial>(null)
  const pressedUntil = useRef(0)
  const pressOriginTime = useRef(0)
  const [hovered, setHovered] = useState(false)
  const { invalidate } = useThree()

  const col = index % 5
  const row = Math.floor(index / 5)

  const { canvas, texture } = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    paintKeyCanvas(c, skill)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 4
    return { canvas: c, texture: t }
  }, [skill])

  useEffect(() => {
    let active = true
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (!active) return
      paintKeyCanvas(canvas, skill, img)
      texture.needsUpdate = true
      invalidate()
    }
    img.src = skill.icon
    return () => {
      active = false
      texture.dispose()
    }
  }, [canvas, texture, skill, invalidate])

  useCursor(hovered)

  useEffect(() => {
    if (pressCount > 0) {
      const dist = Math.hypot(col - selectedCol, row - selectedRow)
      pressOriginTime.current = performance.now() + dist * 42
      if (selected) pressedUntil.current = performance.now() + 210
    }
    invalidate()
  }, [selected, selectedCol, selectedRow, pressCount, col, row, invalidate])

  useEffect(() => {
    if (rippleStamp > 0) {
      pressedUntil.current = performance.now() + 80 + index * 34
      invalidate()
    }
  }, [rippleStamp, index, invalidate])

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime
    const now = performance.now()

    if (key.current) {
      const deckWave = rippleStamp > 0 && now < pressedUntil.current && now > pressedUntil.current - 110
      const neighborPulse = pressOriginTime.current > 0 && now > pressOriginTime.current && now < pressOriginTime.current + 120
      const down = (selected && now < pressedUntil.current) || deckWave
      const breath = Math.sin(t * 2.2 + col * 0.5 + row * 0.65) * 0.012
      const target = down ? 0.03 : neighborPulse ? 0.14 : hovered ? 0.15 : 0.23 + breath
      key.current.position.y = THREE.MathUtils.damp(key.current.position.y, target, 22, Math.min(delta, 0.05))
    }

    sampleRgbColor(tmpColor, rgbMode, t, col, row)

    if (ledMat.current) {
      ledMat.current.color.copy(tmpColor)
      ledMat.current.emissive.copy(tmpColor)
      ledMat.current.emissiveIntensity = selected ? 2.4 : hovered ? 1.7 : 0.95
    }

    if (puddingMat.current) {
      puddingMat.current.emissive.copy(tmpColor)
      puddingMat.current.emissiveIntensity = selected ? 1.15 : hovered ? 0.72 : 0.34
    }
  })

  const x = (col - 2) * 0.94
  const z = (row - 1) * 0.96 + 0.14

  return (
    <group position={[x, 0, z]}>
      {/* Bright Per-Key RGB Switch Socket Glow */}
      <RoundedBox args={[0.84, 0.07, 0.86]} radius={0.03} smoothness={2} position={[0, -0.055, 0]}>
        <meshStandardMaterial ref={ledMat} color="#ff6b35" emissive="#ff6b35" emissiveIntensity={1.1} roughness={0.25} />
      </RoundedBox>

      {/* Gaming Pudding Keycap */}
      <group
        ref={key}
        position={[0, 0.23, 0]}
        onPointerOver={(event) => { event.stopPropagation(); setHovered(true) }}
        onPointerOut={() => setHovered(false)}
        onClick={(event) => { event.stopPropagation(); if (event.delta < 8) onSelect(skill.id) }}
      >
        {/* Translucent RGB Pudding Lower Skirt */}
        <RoundedBox args={[0.82, 0.34, 0.84]} radius={0.07} smoothness={3} position={[0, -0.06, 0]}>
          <meshStandardMaterial
            ref={puddingMat}
            color="#202a3d"
            emissive="#66d9d2"
            emissiveIntensity={0.4}
            roughness={0.28}
            metalness={0.1}
          />
        </RoundedBox>

        {/* Crisp Matte-Pearl Keycap Crown (makes every brand logo pop with 100% clarity) */}
        <RoundedBox args={[0.76, 0.22, 0.78]} radius={0.06} smoothness={3} position={[0, 0.19, 0]}>
          <meshStandardMaterial color={selected ? '#ecfeff' : hovered ? '#ffffff' : '#f1f5f9'} roughness={0.26} metalness={0.04} />
        </RoundedBox>

        {/* Official SVG Logo Texture */}
        <mesh position={[0, 0.305, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.66, 0.66]} />
          <meshBasicMaterial map={texture} transparent toneMapped={false} depthWrite={false} polygonOffset polygonOffsetFactor={-1} />
        </mesh>
      </group>
    </group>
  )
}

export function SkillsKeyboard({
  deck,
  rgbMode,
  paused,
  selectedId,
  pressCount,
  rippleStamp,
  onSelect,
}: {
  deck: KeyboardDeck
  rgbMode: KeyboardRgbMode
  paused: boolean
  selectedId: string
  pressCount: number
  rippleStamp: number
  onSelect: (id: string) => void
}) {
  const board = useRef<THREE.Group>(null)
  const underglowMat = useRef<THREE.MeshStandardMaterial>(null)
  const topBarMat = useRef<THREE.MeshStandardMaterial>(null)

  const selectedIndex = Math.max(0, deck.skills.findIndex((s) => s.id === selectedId))
  const selectedCol = selectedIndex % 5
  const selectedRow = Math.floor(selectedIndex / 5)

  // Coiled Aviator Gaming Cable geometry curving out of the top-left USB-C port
  const cableGeometry = useMemo(() => {
    const pts: THREE.Vector3[] = [
      new THREE.Vector3(-1.55, -0.18, -1.84),
      new THREE.Vector3(-1.55, -0.18, -2.28),
      new THREE.Vector3(-1.15, -0.18, -2.55),
    ]
    for (let i = 0; i <= 42; i += 1) {
      const a = i * 0.85
      pts.push(new THREE.Vector3(-1.0 + i * 0.048, -0.18 + Math.sin(a) * 0.11, -2.55 + Math.cos(a) * 0.11))
    }
    pts.push(new THREE.Vector3(1.5, -0.18, -2.55))
    const curve = new THREE.CatmullRomCurve3(pts)
    return new THREE.TubeGeometry(curve, 120, 0.042, 8, false)
  }, [])

  useEffect(() => () => cableGeometry.dispose(), [cableGeometry])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (board.current && !paused) {
      board.current.position.y = Math.sin(t * 0.9) * 0.07
      board.current.rotation.z = Math.sin(t * 0.55) * 0.02
    }
    sampleRgbColor(tmpColor, rgbMode, t, 2, 1)
    if (underglowMat.current) {
      underglowMat.current.color.copy(tmpColor)
      underglowMat.current.emissive.copy(tmpColor)
      underglowMat.current.emissiveIntensity = 1.85
    }
    sampleRgbColor(tmpColor, rgbMode, t + 1.1, 0, 0)
    if (topBarMat.current) {
      topBarMat.current.color.copy(tmpColor)
      topBarMat.current.emissive.copy(tmpColor)
      topBarMat.current.emissiveIntensity = 2.1
    }
  })

  return (
    <group ref={board} rotation={[0.08, -0.09, 0]} scale={1.06}>
      {/* CNC Brushed Obsidian Gaming Aluminum Case */}
      <RoundedBox args={[5.34, 0.34, 3.74]} radius={0.14} smoothness={4} position={[0, -0.31, 0.04]}>
        <meshStandardMaterial color="#0b101b" metalness={0.82} roughness={0.22} />
      </RoundedBox>

      {/* Full-Perimeter RGB Underglow Diffuser Ring */}
      <RoundedBox args={[5.42, 0.09, 3.82]} radius={0.05} smoothness={4} position={[0, -0.34, 0.04]}>
        <meshStandardMaterial ref={underglowMat} color="#ff6b35" emissive="#ff6b35" emissiveIntensity={1.8} roughness={0.2} />
      </RoundedBox>

      {/* Metallic Gunmetal Switch Plate */}
      <RoundedBox args={[5.06, 0.08, 3.44]} radius={0.06} smoothness={4} position={[0, -0.12, 0.06]}>
        <meshStandardMaterial color="#182235" metalness={0.75} roughness={0.28} />
      </RoundedBox>

      {/* Angled Gaming Forehead Accent Lightbar + Status LEDs */}
      <RoundedBox args={[2.4, 0.055, 0.12]} radius={0.025} smoothness={3} position={[0, -0.06, -1.52]}>
        <meshStandardMaterial ref={topBarMat} color="#66d9d2" emissive="#66d9d2" emissiveIntensity={2.0} />
      </RoundedBox>
      <mesh position={[1.75, -0.06, -1.52]}>
        <cylinderGeometry args={[0.14, 0.16, 0.2, 24]} />
        <meshStandardMaterial color="#ff6b35" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[-1.95, -0.06, -1.52]}>
        <boxGeometry args={[0.24, 0.05, 0.07]} />
        <meshStandardMaterial color="#66d9d2" emissive="#66d9d2" emissiveIntensity={1.6} />
      </mesh>

      {/* Coiled Aviator Gaming Cable + Metal Connector */}
      <mesh geometry={cableGeometry}>
        <meshStandardMaterial color="#1e293b" metalness={0.35} roughness={0.55} />
      </mesh>
      <mesh position={[1.18, -0.18, -2.55]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.09, 0.09, 0.36, 18]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.18} />
      </mesh>

      {/* 15 Interactive RGB Pudding Gaming Keycaps */}
      {deck.skills.map((skill, index) => (
        <GamingKey
          key={`${deck.id}-${skill.id}`}
          skill={skill}
          index={index}
          selected={selectedId === skill.id}
          selectedCol={selectedCol}
          selectedRow={selectedRow}
          pressCount={pressCount}
          rippleStamp={rippleStamp}
          rgbMode={rgbMode}
          onSelect={onSelect}
        />
      ))}
    </group>
  )
}
