import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Billboard, OrbitControls, RoundedBox, useTexture } from '@react-three/drei'
import { ChipPackage, Drift } from '../three/parts'
import type { LayerId } from '../three/parts'
import { StudioEnvironment } from '../three/ChipScene'

const CAM_FROM = new THREE.Vector3(0.8, 3.4, 8)
const CAM_TO = new THREE.Vector3(1.35, 2.75, 5.7)

const AI_ICONS = [
  { name: 'Antigravity', url: '/icons/lobe-antigravity-color.svg', glow: '#ffb47e' },
  { name: 'Codex', url: '/icons/lobe-codex-color.svg', glow: '#8fd0ff' },
  { name: 'Claude', url: '/icons/lobe-claude-color.svg', glow: '#ff9a6a' },
] as const

function applyRig(camera: THREE.Camera, fov: number, from: THREE.Vector3, to: THREE.Vector3, zoom: number) {
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = fov
    camera.updateProjectionMatrix()
  }
  camera.position.lerpVectors(from, to, zoom)
  camera.lookAt(0, 0.1 + zoom * 0.25, 0)
}

/** Camera eases closer as the story (and the explode) progresses. */
function Rig({ zoom, compact }: { zoom: number; compact: boolean }) {
  const { camera, size, invalidate } = useThree()
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height)
    const fov = Math.min(58, 34 * Math.max(1, 1.5 / aspect))
    const from = compact ? new THREE.Vector3(0.5, 3.6, 8.6) : CAM_FROM
    const to = compact ? new THREE.Vector3(0.9, 3, 6.4) : CAM_TO
    applyRig(camera, fov, from, to, zoom)
    invalidate()
  }, [camera, size.width, size.height, invalidate, zoom, compact])
  return null
}

/** Scroll turns the package, so the visitor physically drives the reveal. */
function ScrollSpin({ progress, explode, highlight }: { progress: number; explode: number; highlight: LayerId | null }) {
  const group = useRef<THREE.Group>(null)
  useFrame(() => {
    if (!group.current) return
    group.current.rotation.y = -0.35 + progress * Math.PI * 1.15
  })
  return (
    <group ref={group}>
      <Drift rot={[0, 0.1, 0]} float={0.05} speed={0.45} tilt={[0.12, 0, 0]}>
        <ChipPackage explode={explode} highlight={highlight} hue="violet" dieKind="grid" size={1.05} />
      </Drift>
    </group>
  )
}

/** 3D AI-native badges orbiting the package, clear of the chip silhouette. */
function AiOrbit({ show }: { show: boolean }) {
  const textures = useTexture(AI_ICONS.map((icon) => icon.url))
  const ring = useRef<THREE.Group>(null)
  const vis = useRef(0)
  useMemo(() => {
    textures.forEach((texture) => {
      texture.colorSpace = THREE.SRGBColorSpace
      texture.anisotropy = 4
    })
  }, [textures])
  useFrame(({ clock }, delta) => {
    if (!ring.current) return
    vis.current = THREE.MathUtils.damp(vis.current, show ? 1 : 0, 3.2, delta)
    ring.current.visible = vis.current > 0.02
    const scale = Math.max(0.0001, vis.current)
    ring.current.scale.setScalar(scale)
    ring.current.rotation.y += delta * 0.45 * scale
    ring.current.children.forEach((child, i) => {
      child.position.y = 1.02 + Math.sin(clock.elapsedTime * 1.1 + i * 2.1) * 0.12
    })
  })
  const radius = 2.35
  return (
    <group ref={ring} visible={false}>
      {AI_ICONS.map((icon, i) => {
        const angle = (i / AI_ICONS.length) * Math.PI * 2
        return (
          <Billboard key={icon.name} position={[Math.cos(angle) * radius, 1.02, Math.sin(angle) * radius]} follow>
            <RoundedBox args={[0.66, 0.66, 0.09]} radius={0.07} smoothness={3}>
              <meshStandardMaterial color="#0d1526" metalness={0.45} roughness={0.32} emissive={icon.glow} emissiveIntensity={0.12} />
            </RoundedBox>
            <mesh position={[0, 0, 0.048]}>
              <planeGeometry args={[0.46, 0.46]} />
              <meshBasicMaterial map={textures[i]} transparent toneMapped={false} />
            </mesh>
            <mesh position={[0, 0, -0.048]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[0.46, 0.46]} />
              <meshBasicMaterial map={textures[i]} transparent toneMapped={false} />
            </mesh>
          </Billboard>
        )
      })}
    </group>
  )
}

export default function ChipStoryScene({ progress, explode, highlight, paused, compact, showOrbit }: {
  progress: number
  explode: number
  highlight: LayerId | null
  paused: boolean
  compact: boolean
  showOrbit: boolean
}) {
  const dpr = useMemo<[number, number]>(() => [1, compact ? 1.25 : 1.6], [compact])
  const zoom = Math.min(1, Math.max(0, explode * 0.85 + progress * 0.15))
  return (
    <Canvas dpr={dpr} frameloop={paused ? 'demand' : 'always'} camera={{ position: [0.8, 3.4, 8], fov: 34 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}>
      <Rig zoom={zoom} compact={compact} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 6, 4]} intensity={1.8} color="#fff1e6" />
      <pointLight position={[-4, 1.5, -2]} intensity={16} color="#ff7a3d" />
      <pointLight position={[4, 0.5, 3]} intensity={11} color="#66d9d2" />
      <StudioEnvironment />
      <ScrollSpin progress={progress} explode={explode} highlight={highlight} />
      <AiOrbit show={showOrbit} />
      <OrbitControls enableZoom={false} enablePan={false} enableDamping minPolarAngle={0.5} maxPolarAngle={1.75} rotateSpeed={0.55} />
    </Canvas>
  )
}
