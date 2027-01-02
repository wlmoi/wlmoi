import { useEffect, useMemo, useRef } from 'react'
import type { ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { ChipPackage, Drift, SmallIc } from './parts'
import { useContextGuard } from './useContextGuard'

const accents = ['#f2c14e', '#4fd6a0', '#ff7a33', '#38bdf8']

/** IGOR board top: solder mask, copper pours, traces, silkscreen labels. */
function igorBoardTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 400
  const ctx = canvas.getContext('2d')!
  const bg = ctx.createLinearGradient(0, 0, 640, 400)
  bg.addColorStop(0, '#0e3f36')
  bg.addColorStop(1, '#082620')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 640, 400)
  // Faint ground pour grid
  ctx.strokeStyle = 'rgba(79,214,160,0.08)'
  ctx.lineWidth = 1
  for (let x = 0; x <= 640; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 400); ctx.stroke() }
  for (let y = 0; y <= 400; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(640, y); ctx.stroke() }
  const copper = '#e8c77a'
  const trace = (pts: Array<[number, number]>, width: number, color = copper) => {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.lineJoin = 'round'
    ctx.beginPath()
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)))
    ctx.stroke()
  }
  const pad = (x: number, y: number, r: number, color = copper) => {
    ctx.fillStyle = color
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#082620'
    ctx.beginPath(); ctx.arc(x, y, r * 0.42, 0, Math.PI * 2); ctx.fill()
  }
  // Traces fanning out of the main MCU area
  const mcuX = 366
  const mcuY = 200
  for (let i = 0; i < 8; i += 1) {
    const y = 108 + i * 26
    trace([[mcuX - 58, y], [250 - i * 6, y], [210 - i * 6, y + (y < mcuY ? -30 : 30)], [60, y + (y < mcuY ? -30 : 30)]], 3, i % 3 === 0 ? '#4fd6a0' : copper)
    pad(56, y + (y < mcuY ? -30 : 30), 5)
  }
  // Motor driver traces
  trace([[mcuX + 58, 240], [520, 240], [560, 300], [600, 300]], 5, '#ff9a5c')
  trace([[mcuX + 58, 260], [510, 260], [545, 330], [600, 330]], 5, '#ff9a5c')
  // Power rails
  trace([[40, 40], [600, 40]], 7, '#e8c77a')
  trace([[40, 362], [600, 362]], 7, '#7fe3c4')
  // Header pads top row
  for (let i = 0; i < 14; i += 1) pad(66 + i * 36, 40, 7)
  // Mounting holes
  ;[[24, 24], [616, 24], [24, 376], [616, 376]].forEach(([x, y]) => pad(x, y, 11, '#c9ccd8'))
  // Silkscreen
  ctx.fillStyle = 'rgba(240,253,248,0.92)'
  ctx.font = '800 34px Tahoma, Geneva, Verdana, sans-serif'
  ctx.fillText('IGOR', 44, 108)
  ctx.font = '600 15px Tahoma, Geneva, Verdana, sans-serif'
  ctx.fillText('LINE FOLLOWER MK2', 44, 134)
  ctx.font = '600 13px Tahoma, Geneva, Verdana, sans-serif'
  ctx.fillText('MOTOR L', 516, 290)
  ctx.fillText('MOTOR R', 516, 322)
  ctx.fillText('5V', 22, 34)
  ctx.fillText('GND', 600, 396)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

/** IRIS rectenna layout: meander antenna, spiral inductor, interdigitated capacitor fingers. */
function irisLayoutTexture() {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const bg = ctx.createLinearGradient(0, 0, size, size)
  bg.addColorStop(0, '#2a150c')
  bg.addColorStop(1, '#160a05')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, size, size)
  const copper = '#e09451'
  const gold = '#ffca7a'
  const blueMetal = '#5aa7e8'
  // Meander antenna along the top edge
  ctx.strokeStyle = copper
  ctx.lineWidth = 9
  ctx.lineJoin = 'miter'
  ctx.beginPath()
  ctx.moveTo(30, 60)
  for (let i = 0; i < 9; i += 1) {
    ctx.lineTo(58 + i * 50, 60)
    ctx.lineTo(58 + i * 50, i % 2 ? 24 : 88)
  }
  ctx.stroke()
  // Spiral inductor, square turns
  ctx.lineWidth = 7
  for (let i = 0; i < 5; i += 1) {
    const inset = 128 + i * 16
    ctx.strokeStyle = i % 2 ? gold : copper
    ctx.strokeRect(inset, inset, size - inset * 2, size - inset * 2)
  }
  // Interdigitated capacitor fingers bottom left
  ctx.lineWidth = 5
  for (let i = 0; i < 7; i += 1) {
    ctx.strokeStyle = i % 2 ? blueMetal : gold
    const x = 44 + i * 14
    ctx.beginPath()
    ctx.moveTo(x, 340)
    ctx.lineTo(x, 448)
    ctx.stroke()
  }
  ctx.strokeStyle = gold
  ctx.lineWidth = 6
  ctx.beginPath(); ctx.moveTo(40, 340); ctx.lineTo(128, 340); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(40, 448); ctx.lineTo(128, 448); ctx.stroke()
  // Via array bottom right
  for (let r = 0; r < 4; r += 1) for (let c = 0; c < 5; c += 1) {
    ctx.fillStyle = (r + c) % 2 ? blueMetal : gold
    ctx.fillRect(360 + c * 26, 348 + r * 26, 14, 14)
  }
  // Center pad for the rectifier die
  ctx.fillStyle = '#0d0603'
  ctx.fillRect(218, 218, 76, 76)
  ctx.strokeStyle = gold
  ctx.lineWidth = 3
  ctx.strokeRect(218.5, 218.5, 75, 75)
  // Labels
  ctx.fillStyle = 'rgba(255,231,205,0.92)'
  ctx.font = '800 26px Tahoma, Geneva, Verdana, sans-serif'
  ctx.fillText('IRIS', 34, 148)
  ctx.font = '600 13px Tahoma, Geneva, Verdana, sans-serif'
  ctx.fillText('RF ENERGY HARVESTER', 34, 170)
  ctx.font = '600 11px Tahoma, Geneva, Verdana, sans-serif'
  ctx.fillText('MEANDER ANT', 34, 108)
  ctx.fillText('MIM CAP', 34, 330)
  ctx.fillText('VIA ARRAY', 360, 336)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

/** Glowing data packets streaming into the GAN fabric from four directions. */
function DataStreams({ still }: { still: boolean }) {
  const group = useRef<THREE.Group>(null)
  const packets = useMemo(() => {
    const dirs: Array<[number, number]> = [[1, 0], [-1, 0], [0, 1], [0, -1]]
    const items: Array<{ dir: [number, number]; offset: number; speed: number }> = []
    dirs.forEach((dir, d) => {
      for (let i = 0; i < 3; i += 1) items.push({ dir, offset: (i / 3 + d * 0.17) % 1, speed: 0.22 + d * 0.02 })
    })
    return items
  }, [])
  useFrame(({ clock }) => {
    if (still || !group.current) return
    const t = clock.elapsedTime
    group.current.children.forEach((child, i) => {
      const p = packets[i]
      const phase = (t * p.speed + p.offset) % 1
      const r = 2.35 - phase * 1.55
      child.position.set(p.dir[0] * r, 0.52 + Math.sin(phase * Math.PI) * 0.14, p.dir[1] * r)
      const pulse = Math.sin(phase * Math.PI)
      child.scale.setScalar(Math.max(0.001, 0.4 + pulse * 0.7))
      const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial
      mat.emissiveIntensity = 0.5 + pulse * 1.8
      mat.opacity = Math.min(1, pulse * 1.6)
    })
  })
  return (
    <group ref={group}>
      {packets.map((p, i) => (
        <mesh key={i} rotation={[0.4, 0.4, 0.2]}>
          <boxGeometry args={[0.09, 0.09, 0.09]} />
          <meshStandardMaterial color={i % 2 ? '#ffca7a' : '#ff8a3c'} emissive={i % 2 ? '#ffca7a' : '#ff6b35'} emissiveIntensity={1} transparent />
        </mesh>
      ))}
    </group>
  )
}

function GanModel({ still }: { still: boolean }) {
  return (
    <Drift rot={[0, 0.14, 0]} float={0.06} speed={0.5} tilt={[0.18, 0, 0]} still={still}>
      <group>
        <ChipPackage explode={0.42} hue="gold" dieKind="pe" size={1.1} />
        <DataStreams still={still} />
        {/* Golden pedestal ring with a soft glow disc */}
        <mesh position={[0, -0.85, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.85, 0.022, 10, 72]} />
          <meshStandardMaterial color="#f2c14e" emissive="#f2c14e" emissiveIntensity={0.9} metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.85, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.5, 1.84, 72]} />
          <meshBasicMaterial color="#f2c14e" transparent opacity={0.12} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh position={[0, -0.86, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.5, 48]} />
          <meshBasicMaterial color="#f2c14e" transparent opacity={0.05} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>
    </Drift>
  )
}

function IgorModel({ still }: { still: boolean }) {
  const wheels: Array<[number, number]> = [[-1.25, -0.85], [1.25, -0.85], [-1.25, 0.85], [1.25, 0.85]]
  const header = useMemo(() => Array.from({ length: 14 }, (_, i) => i), [])
  const boardTexture = useMemo(() => igorBoardTexture(), [])
  const boardMaterials = useMemo(() => {
    const side = new THREE.MeshPhysicalMaterial({ color: '#0a2f29', metalness: 0.45, roughness: 0.4, clearcoat: 0.8 })
    const top = new THREE.MeshPhysicalMaterial({ map: boardTexture, metalness: 0.5, roughness: 0.32, clearcoat: 0.9, clearcoatRoughness: 0.25 })
    return [side, side, top, side, side, side]
  }, [boardTexture])
  useEffect(() => () => { boardTexture.dispose(); new Set(boardMaterials).forEach((mat) => mat.dispose()) }, [boardTexture, boardMaterials])
  return (
    <Drift rot={[0, 0.17, 0]} float={0.07} speed={0.55} tilt={[0.3, 0, 0]} still={still}>
      <group scale={1.15}>
        <mesh material={boardMaterials}>
          <boxGeometry args={[3, 0.09, 1.9]} />
        </mesh>
        {/* Main MCU with glowing die pad */}
        <mesh position={[0.15, 0.09, 0]}>
          <boxGeometry args={[1.15, 0.14, 1.15]} />
          <meshStandardMaterial color="#12172b" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0.15, 0.17, 0]}>
          <boxGeometry args={[0.7, 0.03, 0.7]} />
          <meshStandardMaterial color="#4fd6a0" emissive="#1f9a6e" emissiveIntensity={0.9} metalness={0.7} roughness={0.25} />
        </mesh>
        <SmallIc position={[-0.95, 0.1, -0.35]} size={0.5} accent="#4fd6a0" pins={8} />
        <SmallIc position={[-0.95, 0.09, 0.45]} size={0.34} accent="#ff9a5c" pins={5} />
        <SmallIc position={[1.0, 0.09, -0.5]} size={0.4} accent="#7fe3c4" pins={6} />
        {header.map((i) => (
          <mesh key={i} position={[-1.3 + i * 0.2, 0.1, 0.88]}><boxGeometry args={[0.08, 0.14, 0.08]} /><meshStandardMaterial color="#e8c77a" metalness={0.75} roughness={0.25} /></mesh>
        ))}
        {/* Motor driver block with heatsink fins */}
        <mesh position={[1.35, 0.14, 0.45]}><boxGeometry args={[0.38, 0.22, 0.5]} /><meshStandardMaterial color="#c9ccd8" metalness={0.9} roughness={0.35} /></mesh>
        {[-0.15, 0, 0.15].map((x) => (
          <mesh key={x} position={[1.35 + x, 0.28, 0.45]}><boxGeometry args={[0.04, 0.1, 0.46]} /><meshStandardMaterial color="#dfe3ec" metalness={0.9} roughness={0.3} /></mesh>
        ))}
        {/* Electrolytic capacitors */}
        {[[-0.55, -0.7], [-0.3, -0.75]].map(([x, z], i) => (
          <group key={i} position={[x, 0.16, z]}>
            <mesh><cylinderGeometry args={[0.09, 0.09, 0.22, 16]} /><meshPhysicalMaterial color="#16233f" metalness={0.5} roughness={0.35} clearcoat={0.7} /></mesh>
            <mesh position={[0, 0.11, 0]}><cylinderGeometry args={[0.08, 0.08, 0.012, 16]} /><meshStandardMaterial color="#cfd5e6" metalness={0.8} roughness={0.3} /></mesh>
          </group>
        ))}
        {/* Status LEDs */}
        {[[0.75, 0.7, '#ff5c5c'], [0.95, 0.7, '#4fd6a0'], [1.15, 0.7, '#ffb25c']].map(([x, z, c]) => (
          <mesh key={String(x)} position={[x as number, 0.08, z as number]}>
            <boxGeometry args={[0.07, 0.05, 0.07]} />
            <meshStandardMaterial color={c as string} emissive={c as string} emissiveIntensity={1.4} />
          </mesh>
        ))}
        {/* Ultrasonic sensor eyes at the front */}
        <group position={[0.55, 0.14, 0.92]}>
          {[-0.16, 0.16].map((x) => (
            <group key={x} position={[x, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <mesh><cylinderGeometry args={[0.11, 0.11, 0.1, 20]} /><meshStandardMaterial color="#cfd5e6" metalness={0.85} roughness={0.3} /></mesh>
              <mesh position={[0, 0.052, 0]}><cylinderGeometry args={[0.085, 0.085, 0.012, 20]} /><meshStandardMaterial color="#233047" metalness={0.6} roughness={0.4} /></mesh>
            </group>
          ))}
          <mesh position={[0, -0.09, 0.02]}><boxGeometry args={[0.48, 0.06, 0.06]} /><meshStandardMaterial color="#0a2f29" metalness={0.4} roughness={0.45} /></mesh>
        </group>
        {[-0.5, -0.25, 0, 0.25].map((z) => (
          <mesh key={z} position={[-0.3 + z * 0.4, 0.052, 0.65]}><boxGeometry args={[1.2, 0.006, 0.012]} /><meshBasicMaterial color="#4fd6a0" /></mesh>
        ))}
        {/* Wheels with dark tires and hubs */}
        {wheels.map(([x, z], i) => (
          <group key={i} position={[x, -0.2, z * 1.15]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh>
              <torusGeometry args={[0.24, 0.075, 12, 28]} />
              <meshStandardMaterial color="#141a26" metalness={0.3} roughness={0.75} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.16, 0.16, 0.1, 20]} />
              <meshStandardMaterial color="#c9ccd8" metalness={0.85} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.055, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.03, 12]} />
              <meshStandardMaterial color="#4fd6a0" emissive="#1f9a6e" emissiveIntensity={0.5} metalness={0.7} roughness={0.3} />
            </mesh>
          </group>
        ))}
      </group>
    </Drift>
  )
}

/** Pulsing RF wavefront rings radiating above the rectenna. */
function RfPulse({ still }: { still: boolean }) {
  const group = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (still || !group.current) return
    const t = clock.elapsedTime
    group.current.children.forEach((child, i) => {
      const phase = (t * 0.45 + i / 3) % 1
      child.scale.setScalar(0.35 + phase * 1.9)
      const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial
      mat.opacity = (1 - phase) * 0.5
    })
  })
  return (
    <group ref={group} position={[0, 0.34, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
      {[0, 1, 2].map((i) => (
        <mesh key={i}>
          <ringGeometry args={[0.5, 0.53, 48]} />
          <meshBasicMaterial color="#ffca7a" transparent opacity={0.4} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

function IrisModel({ still }: { still: boolean }) {
  const rings = [1.0, 0.8, 0.6]
  const cells = useMemo(() => Array.from({ length: 21 }, (_, i) => [(i % 7 - 3) * 0.34, 0.78 + (Math.floor(i / 7) - 1) * 0.3] as const), [])
  const layoutTexture = useMemo(() => irisLayoutTexture(), [])
  const substrateMaterials = useMemo(() => {
    const side = new THREE.MeshPhysicalMaterial({ color: '#2a150c', metalness: 0.5, roughness: 0.4, clearcoat: 0.7 })
    const top = new THREE.MeshPhysicalMaterial({ map: layoutTexture, metalness: 0.65, roughness: 0.3, clearcoat: 0.85, clearcoatRoughness: 0.2 })
    return [side, side, top, side, side, side]
  }, [layoutTexture])
  useEffect(() => () => { layoutTexture.dispose(); new Set(substrateMaterials).forEach((mat) => mat.dispose()) }, [layoutTexture, substrateMaterials])
  const wires = useMemo(() => {
    const defs: Array<[[number, number, number], [number, number, number]]> = [
      [[0.28, 0.3, -0.62], [0.52, 0.12, -0.86]],
      [[-0.28, 0.3, -0.62], [-0.52, 0.12, -0.86]],
      [[0.28, 0.3, -0.38], [0.52, 0.12, -0.14]],
      [[-0.28, 0.3, -0.38], [-0.52, 0.12, -0.14]],
    ]
    return defs.map(([s, e]) => {
      const start = new THREE.Vector3(...s)
      const end = new THREE.Vector3(...e)
      const mid = start.clone().lerp(end, 0.5)
      mid.y = 0.42
      return new THREE.CatmullRomCurve3([start, mid, end])
    })
  }, [])
  return (
    <Drift rot={[0, 0.15, 0]} float={0.07} speed={0.6} tilt={[0.32, 0, 0]} still={still}>
      <group scale={1.2}>
        <mesh material={substrateMaterials}>
          <boxGeometry args={[2.8, 0.12, 2.8]} />
        </mesh>
        {rings.map((r, i) => (
          <group key={r} position={[0, 0.1 + i * 0.012, -0.5]} scale={0.78}>
            {[[0, r, r * 2, 0.06], [0, -r, r * 2, 0.06], [r, 0, 0.06, r * 2], [-r, 0, 0.06, r * 2]].map(([x, z, w, d]) => (
              <mesh key={`${x}${z}`} position={[x, 0, z]}><boxGeometry args={[w, 0.05, d]} /><meshStandardMaterial color="#c8763a" metalness={0.9} roughness={0.22} emissive="#ff7a33" emissiveIntensity={0.18} /></mesh>
            ))}
          </group>
        ))}
        {cells.map(([x, z], i) => (
          <mesh key={i} position={[x, 0.11, z]}>
            <boxGeometry args={[0.24, 0.05, 0.24]} />
            <meshStandardMaterial color="#6b3d22" metalness={0.9} roughness={0.3} emissive="#ff7a33" emissiveIntensity={0.4} />
          </mesh>
        ))}
        {/* Rectifier die on the center pad with gold bond wires */}
        <mesh position={[0, 0.15, -0.5]}>
          <boxGeometry args={[0.5, 0.1, 0.5]} />
          <meshPhysicalMaterial color="#0d1a30" metalness={0.6} roughness={0.25} clearcoat={1} emissive="#5aa7e8" emissiveIntensity={0.22} />
        </mesh>
        <mesh position={[0, 0.21, -0.5]}>
          <boxGeometry args={[0.3, 0.02, 0.3]} />
          <meshStandardMaterial color="#5aa7e8" emissive="#5aa7e8" emissiveIntensity={0.9} metalness={0.6} roughness={0.3} />
        </mesh>
        {wires.map((curve, i) => (
          <mesh key={i}>
            <tubeGeometry args={[curve, 10, 0.008, 6, false]} />
            <meshStandardMaterial color="#e8c77a" metalness={0.85} roughness={0.2} />
          </mesh>
        ))}
        <mesh position={[0, 0.17, -0.5]}>
          <torusGeometry args={[0.38, 0.015, 8, 48]} />
          <meshBasicMaterial color="#ffb25c" />
        </mesh>
        <mesh position={[0, 0.17, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.55, 0.57, 48]} />
          <meshBasicMaterial color="#ffb25c" transparent opacity={0.45} side={THREE.DoubleSide} />
        </mesh>
        <RfPulse still={still} />
      </group>
    </Drift>
  )
}

/** B200 Computer Vision Software 3D display texture: dark HUD with live YOLO bounding boxes & road perspective */
function b200ScreenTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 400
  const ctx = canvas.getContext('2d')!
  const bg = ctx.createLinearGradient(0, 0, 0, 400)
  bg.addColorStop(0, '#071326')
  bg.addColorStop(1, '#0c213d')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 640, 400)
  // Perspective road grid lines
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)'
  ctx.lineWidth = 2
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath()
    ctx.moveTo(320 + i * 24, 120)
    ctx.lineTo(320 + i * 115, 395)
    ctx.stroke()
  }
  for (let y = 140; y < 400; y += 36) {
    ctx.beginPath()
    ctx.moveTo(20, y)
    ctx.lineTo(620, y)
    ctx.stroke()
  }
  // Simulated YOLO11n + ByteTrack bounding boxes
  const boxes = [
    { x: 118, y: 175, w: 132, h: 98, label: 'CAR #14 0.94', color: '#38bdf8' },
    { x: 318, y: 152, w: 108, h: 86, label: 'MOTO #29 0.91', color: '#ff7a3d' },
    { x: 446, y: 196, w: 124, h: 96, label: 'BUS #07 0.96', color: '#4fd6a0' },
  ]
  boxes.forEach((b) => {
    ctx.strokeStyle = b.color
    ctx.lineWidth = 4
    ctx.strokeRect(b.x, b.y, b.w, b.h)
    ctx.fillStyle = b.color
    ctx.fillRect(b.x, b.y - 24, 120, 24)
    ctx.fillStyle = '#071326'
    ctx.font = '700 13px Tahoma, Geneva, Verdana, sans-serif'
    ctx.fillText(b.label, b.x + 6, b.y - 7)
  })
  // HUD top bar
  ctx.fillStyle = 'rgba(240, 249, 255, 0.92)'
  ctx.font = '800 22px Tahoma, Geneva, Verdana, sans-serif'
  ctx.fillText('RESPONSIVE TRAFFIC CV', 24, 42)
  ctx.fillStyle = '#38bdf8'
  ctx.font = '600 13px Tahoma, Geneva, Verdana, sans-serif'
  ctx.fillText('YOLO11n + BYTETRACK + OPENCV + STREAMLIT', 24, 66)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function B200Model({ still }: { still: boolean }) {
  const screenTex = useMemo(() => b200ScreenTexture(), [])
  const scanBar = useRef<THREE.Mesh>(null)
  useEffect(() => () => screenTex.dispose(), [screenTex])
  useFrame(({ clock }) => {
    if (still || !scanBar.current) return
    scanBar.current.position.y = Math.sin(clock.elapsedTime * 1.8) * 0.72
  })
  return (
    <Drift still={still} speed={0.2}>
      <group rotation={[0.14, -0.24, 0]}>
        {/* Sleek aluminum workstation monitor frame */}
        <mesh>
          <boxGeometry args={[3.35, 2.15, 0.14]} />
          <meshStandardMaterial color="#172438" metalness={0.62} roughness={0.32} />
        </mesh>
        {/* Glowing neon blue bezel rim */}
        <mesh position={[0, 0, 0.02]}>
          <boxGeometry args={[3.41, 2.21, 0.06]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.45} metalness={0.4} roughness={0.3} />
        </mesh>
        {/* Live CV HUD screen */}
        <mesh position={[0, 0, 0.08]}>
          <planeGeometry args={[3.14, 1.94]} />
          <meshStandardMaterial map={screenTex} emissive="#1c4e80" emissiveIntensity={0.35} roughness={0.22} metalness={0.1} />
        </mesh>
        {/* Sweeping cyan vision scan line */}
        <mesh ref={scanBar} position={[0, 0, 0.1]}>
          <boxGeometry args={[3.12, 0.025, 0.015]} />
          <meshBasicMaterial color="#8ef8ff" transparent opacity={0.75} />
        </mesh>
        {/* Stand & compute base */}
        <mesh position={[0, -1.32, -0.08]}>
          <boxGeometry args={[0.38, 0.56, 0.14]} />
          <meshStandardMaterial color="#253652" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, -1.58, 0.05]}>
          <boxGeometry args={[1.65, 0.08, 0.82]} />
          <meshStandardMaterial color="#18273e" metalness={0.65} roughness={0.32} />
        </mesh>
        {/* Floating camera optics module on top */}
        <group position={[0, 1.24, 0.04]}>
          <mesh>
            <boxGeometry args={[0.68, 0.24, 0.28]} />
            <meshStandardMaterial color="#101b2e" metalness={0.55} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.075, 0.075, 0.08, 24]} />
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.1} metalness={0.3} roughness={0.15} />
          </mesh>
        </group>
      </group>
    </Drift>
  )
}

function Slot({ index, active, children }: { index: number, active: number, children: ReactNode }) {
  const group = useRef<THREE.Group>(null)
  const state = useRef({ x: index === active ? 0 : 6, s: index === active ? 1 : 0 })
  useFrame((_, delta) => {
    const g = group.current
    if (!g) return
    const isActive = index === active
    const targetX = isActive ? 0 : index < active ? -5 : 5
    state.current.x = THREE.MathUtils.damp(state.current.x, targetX, 4.2, delta)
    state.current.s = THREE.MathUtils.damp(state.current.s, isActive ? 1 : 0, 4.2, delta)
    g.position.x = state.current.x
    g.scale.setScalar(Math.max(0.0001, state.current.s))
    g.visible = state.current.s > 0.02
  })
  return <group ref={group} visible={index === active}>{children}</group>
}

function RimLight({ active }: { active: number }) {
  const rim = useRef<THREE.PointLight>(null)
  const color = useRef(new THREE.Color(accents[active] ?? accents[0]))
  const target = useMemo(() => new THREE.Color(['#fff0c2', '#8ff0d4', '#ffc58a', '#bae6fd'][active] ?? '#fff0c2'), [active])
  useFrame((_, delta) => {
    color.current.lerp(target, Math.min(1, delta * 3.5))
    rim.current?.color.copy(color.current)
  })
  return <pointLight ref={rim} position={[4, 0.5, 3]} intensity={7} />
}

function Lighting({ active }: { active: number }) {
  const key = useRef<THREE.PointLight>(null)
  const color = useRef(new THREE.Color(accents[active] ?? accents[0]))
  const target = useMemo(() => new THREE.Color(accents[active] ?? accents[0]), [active])
  useFrame((_, delta) => {
    color.current.lerp(target, Math.min(1, delta * 3.5))
    key.current?.color.copy(color.current)
  })
  return <pointLight ref={key} position={[-3.5, 1.5, 2.5]} intensity={12} />
}


function frame(camera: THREE.Camera, fov: number, position: [number, number, number]) {
  if (camera instanceof THREE.PerspectiveCamera) { camera.fov = fov; camera.updateProjectionMatrix() }
  camera.position.set(...position)
  camera.lookAt(0, 0, 0)
}

function Rig() {
  const { camera, size, invalidate } = useThree()
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height)
    frame(camera, Math.min(60, 32 * Math.max(1, 1.4 / aspect)), [0.4, 3.2, 7.6])
    invalidate()
  }, [camera, size.width, size.height, invalidate])
  return null
}

export default function ProjectStage3D({ active, paused, still, rotatable = true }: { active: number, paused: boolean, still: boolean, rotatable?: boolean }) {
  const [glKey, guardCreated] = useContextGuard()
  return (
    <Canvas key={glKey} onCreated={({ gl }) => guardCreated(gl)} dpr={[1, 1.5]} frameloop={paused ? 'demand' : 'always'} camera={{ position: [0.4, 3.2, 7.6], fov: 32 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMappingExposure: 0.92 }}>
      <Rig />
      <ambientLight intensity={0.62} />
      <directionalLight position={[3, 6, 4]} intensity={1.25} color="#fff1e6" />
      <Lighting active={active} />
      <RimLight active={active} />
      <Slot index={0} active={active}><GanModel still={still || active !== 0} /></Slot>
      <Slot index={1} active={active}><IgorModel still={still || active !== 1} /></Slot>
      <Slot index={2} active={active}><IrisModel still={still || active !== 2} /></Slot>
      <Slot index={3} active={active}><B200Model still={still || active !== 3} /></Slot>
      <OrbitControls enableRotate={rotatable} enableZoom={false} enablePan={false} enableDamping minPolarAngle={0.6} maxPolarAngle={1.7} rotateSpeed={0.6} />
    </Canvas>
  )
}
