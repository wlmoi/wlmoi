import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Billboard, OrbitControls, RoundedBox, useTexture } from '@react-three/drei'
import { ChipPackage, Drift } from '../three/parts'
import { useContextGuard } from '../three/useContextGuard'
import type { LayerId } from '../three/parts'
import { StudioEnvironment } from '../three/ChipScene'

const CAM_DIR = new THREE.Vector3(0.19, 0.44, 0.88).normalize()

const AI_ICONS = [
  { name: 'Antigravity', url: '/icons/lobe-antigravity-color.svg', glow: '#ffb47e' },
  { name: 'Codex', url: '/icons/lobe-codex-color.svg', glow: '#8fd0ff' },
  { name: 'Claude', url: '/icons/lobe-claude-color.svg', glow: '#ff9a6a' },
] as const

type FitControls = { target: THREE.Vector3; update: () => void } | null

/** Positions the camera so the whole stack (plus orbiting badges) always fits the view. */
function applyFit(camera: THREE.Camera, controls: FitControls, aspect: number, compact: boolean, zoom: number, orbit: boolean) {
  if (!(camera instanceof THREE.PerspectiveCamera)) return
  const fov = compact ? 46 : 38
  camera.fov = fov
  camera.updateProjectionMatrix()
  const center = new THREE.Vector3(0, 0.12 + zoom * 0.52, 0)
  const radius = 1.9 + zoom * 0.4 + (orbit ? 0.55 : 0)
  const vfov = THREE.MathUtils.degToRad(fov) / 2
  const hfov = Math.atan(Math.tan(vfov) * Math.max(0.35, aspect))
  const dist = (radius / Math.sin(Math.min(vfov, hfov))) * 1.08
  camera.position.copy(center).addScaledVector(CAM_DIR, dist)
  camera.lookAt(center)
  if (controls) {
    controls.target.copy(center)
    controls.update()
  }
}

/** Fit-based framing: nothing clips, on any aspect ratio. */
function Rig({ zoom, compact, orbit }: { zoom: number; compact: boolean; orbit: boolean }) {
  const { camera, size, invalidate } = useThree()
  const controls = useThree((state) => state.controls) as FitControls
  useEffect(() => {
    applyFit(camera, controls, size.width / Math.max(1, size.height), compact, zoom, orbit)
    invalidate()
  }, [camera, controls, size.width, size.height, invalidate, zoom, compact, orbit])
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
  const [glKey, guardCreated] = useContextGuard()
  const zoom = Math.min(1, Math.max(0, explode * 0.85 + progress * 0.15))
  return (
    <Canvas key={glKey} onCreated={({ gl }) => guardCreated(gl)} dpr={dpr} frameloop={paused ? 'demand' : 'always'} camera={{ position: [1.2, 2.9, 5.6], fov: 38 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMappingExposure: 0.92 }}>
      <Rig zoom={zoom} compact={compact} orbit={showOrbit} />
      <ambientLight intensity={0.42} />
      <directionalLight position={[3, 6, 4]} intensity={1.05} color="#fff1e6" />
      <pointLight position={[-4, 1.5, -2]} intensity={10} color="#ff7a3d" />
      <pointLight position={[4, 0.5, 3]} intensity={7} color="#66d9d2" />
      <StudioEnvironment />
      <ScrollSpin progress={progress} explode={explode} highlight={highlight} />
      <AiOrbit show={showOrbit} />
      <OrbitControls makeDefault enableZoom={false} enablePan={false} enableDamping minPolarAngle={0.5} maxPolarAngle={1.75} rotateSpeed={0.55} />
    </Canvas>
  )
}
