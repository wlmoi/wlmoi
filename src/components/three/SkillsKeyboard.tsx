import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RoundedBox, useCursor } from '@react-three/drei'
import * as THREE from 'three'
import type { KeyboardDeck, KeyboardSkill } from '../../data/keyboard'

function paintKeyCanvas(canvas: HTMLCanvasElement, skill: KeyboardSkill, img?: HTMLImageElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, 256, 256)

  if (img && img.naturalWidth > 0) {
    const maxDim = 124
    const ratio = img.naturalWidth / Math.max(1, img.naturalHeight)
    const drawW = ratio >= 1 ? maxDim : maxDim * ratio
    const drawH = ratio >= 1 ? maxDim / ratio : maxDim
    ctx.drawImage(img, (256 - drawW) / 2, 32 + (maxDim - drawH) / 2, drawW, drawH)

    ctx.fillStyle = '#0f172a'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const label = skill.legend.length > 9 ? skill.legend.slice(0, 9) : skill.legend
    ctx.font = `700 ${label.length > 7 ? 26 : 30}px Inter, Arial, sans-serif`
    ctx.fillText(label, 128, 194)

    ctx.fillStyle = '#64748b'
    ctx.font = '600 18px IBM Plex Mono, monospace'
    ctx.fillText(skill.shortcut.toUpperCase(), 128, 228)
  } else {
    ctx.fillStyle = skill.color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `700 ${skill.legend.length > 4 ? 42 : 66}px Inter, Arial, sans-serif`
    ctx.fillText(skill.legend, 128, 118)
    ctx.fillStyle = '#64748b'
    ctx.font = '600 20px IBM Plex Mono, monospace'
    ctx.fillText(skill.shortcut.toUpperCase(), 128, 206)
  }
}

function SkillKey({
  skill,
  index,
  selected,
  pressCount,
  rippleStamp,
  glowColor,
  onSelect,
}: {
  skill: KeyboardSkill
  index: number
  selected: boolean
  pressCount: number
  rippleStamp: number
  glowColor: string
  onSelect: (id: string) => void
}) {
  const key = useRef<THREE.Group>(null)
  const ledMat = useRef<THREE.MeshStandardMaterial>(null)
  const pressedUntil = useRef(0)
  const [hovered, setHovered] = useState(false)
  const { invalidate } = useThree()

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
    if (selected && pressCount > 0) pressedUntil.current = performance.now() + 190
    invalidate()
  }, [selected, pressCount, invalidate])

  useEffect(() => {
    if (rippleStamp > 0) {
      pressedUntil.current = performance.now() + 90 + index * 32
      invalidate()
    }
  }, [rippleStamp, index, invalidate])

  const col = index % 5
  const row = Math.floor(index / 5)

  useFrame(({ clock }, delta) => {
    const now = performance.now()
    if (key.current) {
      const waveTap = rippleStamp > 0 && now < pressedUntil.current && now > pressedUntil.current - 110
      const down = (selected && now < pressedUntil.current) || waveTap
      const breath = Math.sin(clock.elapsedTime * 2.1 + col * 0.55 + row * 0.7) * 0.012
      const target = down ? 0.04 : hovered ? 0.15 : 0.22 + breath
      key.current.position.y = THREE.MathUtils.damp(key.current.position.y, target, 20, Math.min(delta, 0.05))
    }
    if (ledMat.current) {
      const wave = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 2.4 - col * 0.65 - row * 0.45)
      ledMat.current.emissiveIntensity = selected ? 1.15 : hovered ? 0.85 : 0.22 + wave * 0.32
    }
  })

  const x = (col - 2) * 0.94
  const z = (row - 1) * 0.96

  return (
    <group position={[x, 0, z]}>
      <RoundedBox args={[0.85, 0.08, 0.87]} radius={0.03} smoothness={2} position={[0, -0.06, 0]}>
        <meshStandardMaterial
          ref={ledMat}
          color={selected ? glowColor : '#1a3654'}
          emissive={selected ? glowColor : skill.color}
          emissiveIntensity={0.35}
        />
      </RoundedBox>
      <group
        ref={key}
        position={[0, 0.22, 0]}
        onPointerOver={(event) => { event.stopPropagation(); setHovered(true) }}
        onPointerOut={() => setHovered(false)}
        onClick={(event) => { event.stopPropagation(); if (event.delta < 8) onSelect(skill.id) }}
      >
        <RoundedBox args={[0.82, 0.5, 0.84]} radius={0.08} smoothness={3}>
          <meshStandardMaterial color={hovered ? '#e6f3ff' : '#d2d8e0'} roughness={0.38} metalness={0.04} />
        </RoundedBox>
        <RoundedBox args={[0.72, 0.1, 0.74]} radius={0.04} smoothness={3} position={[0, 0.25, 0]}>
          <meshStandardMaterial color={selected ? '#ecfeff' : '#f8fafc'} roughness={0.28} metalness={0.02} />
        </RoundedBox>
        <mesh position={[0, 0.307, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.66, 0.66]} />
          <meshBasicMaterial map={texture} transparent toneMapped={false} depthWrite={false} polygonOffset polygonOffsetFactor={-1} />
        </mesh>
      </group>
    </group>
  )
}

export function SkillsKeyboard({
  deck,
  paused,
  selectedId,
  pressCount,
  rippleStamp,
  onSelect,
}: {
  deck: KeyboardDeck
  paused: boolean
  selectedId: string
  pressCount: number
  rippleStamp: number
  onSelect: (id: string) => void
}) {
  const board = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (board.current && !paused) {
      board.current.position.y = Math.sin(clock.elapsedTime * 0.85) * 0.065
      board.current.rotation.z = Math.sin(clock.elapsedTime * 0.55) * 0.018
    }
  })

  return (
    <group ref={board} rotation={[0, -0.08, 0]} scale={1.1}>
      <RoundedBox args={[5.05, 0.3, 3.35]} radius={0.12} smoothness={4} position={[0, -0.3, 0]}>
        <meshStandardMaterial color={deck.caseColor} metalness={0.48} roughness={0.28} />
      </RoundedBox>
      <RoundedBox args={[5.08, 0.09, 3.38]} radius={0.04} smoothness={4} position={[0, -0.12, 0]}>
        <meshStandardMaterial color={deck.plateColor} emissive={deck.plateColor} emissiveIntensity={0.22} metalness={0.25} roughness={0.3} />
      </RoundedBox>
      {deck.skills.map((skill, index) => (
        <SkillKey
          key={`${deck.id}-${skill.id}`}
          skill={skill}
          index={index}
          selected={selectedId === skill.id}
          pressCount={pressCount}
          rippleStamp={rippleStamp}
          glowColor={deck.glowColor}
          onSelect={onSelect}
        />
      ))}
      <mesh position={[2.25, -0.21, 0]}>
        <boxGeometry args={[0.035, 0.07, 0.28]} />
        <meshStandardMaterial color="#071727" />
      </mesh>
    </group>
  )
}
