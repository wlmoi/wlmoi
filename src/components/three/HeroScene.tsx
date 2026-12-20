import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { OrbitControls, useCursor } from '@react-three/drei'
import * as THREE from 'three'
import { SkillsKeyboard } from './SkillsKeyboard'
import type { HeroSceneMode, KeyboardDeck } from '../../data/keyboard'
import type { SiliconBoardModuleId } from '../../data/heroBoard'

function frameHeroCamera(camera: THREE.Camera, aspect: number) {
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = Math.min(52, 36 * Math.max(1, 1.35 / aspect))
    camera.updateProjectionMatrix()
  }
}

function ResponsiveHeroCamera() {
  const { camera, size, invalidate } = useThree()
  useEffect(() => {
    frameHeroCamera(camera, size.width / Math.max(1, size.height))
    invalidate()
  }, [camera, size.width, size.height, invalidate])
  return null
}

function ComputeBoard({ paused, selectedPart, onSelect }: { paused: boolean; selectedPart: SiliconBoardModuleId; onSelect: (id: SiliconBoardModuleId) => void }) {
  const group = useRef<THREE.Group>(null)
  const [hoveredPart, setHoveredPart] = useState<SiliconBoardModuleId | null>(null)
  const cells = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ x: (i % 4 - 1.5) * 0.36, z: (Math.floor(i / 4) - 1.5) * 0.36 })), [])
  useCursor(hoveredPart !== null)
  const selectModule = (id: SiliconBoardModuleId) => ({
    onClick: (event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation()
      if (event.delta < 8) onSelect(id)
    },
    onPointerOver: (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation()
      setHoveredPart(id)
    },
    onPointerOut: (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation()
      setHoveredPart((current) => (current === id ? null : current))
    },
  })
  const emphasized = (id: SiliconBoardModuleId) => selectedPart === id || hoveredPart === id
  const computeEmphasis = emphasized('compute')
  const memoryEmphasis = emphasized('memory')
  const controlEmphasis = emphasized('control')
  const implementationEmphasis = emphasized('implementation')
  useFrame(({ clock }) => {
    if (group.current && !paused) group.current.position.y = Math.sin(clock.elapsedTime * 0.65) * 0.12
  })
  return (
    <group ref={group} rotation={[0, -0.25, 0]}>
      <mesh {...selectModule('implementation')} position={[0, -0.2, 0]}><boxGeometry args={[4.2, 0.15, 3.3]} /><meshStandardMaterial color={implementationEmphasis ? '#1e4a57' : '#14223d'} emissive={implementationEmphasis ? '#165860' : '#000000'} emissiveIntensity={0.65} metalness={0.65} roughness={0.4} /></mesh>
      <mesh {...selectModule('implementation')} position={[0, -0.08, 0]}><boxGeometry args={[2.2, 0.16, 2.2]} /><meshStandardMaterial color={implementationEmphasis ? '#a8ded6' : '#8798b4'} emissive={implementationEmphasis ? '#397b80' : '#000000'} emissiveIntensity={0.35} metalness={0.9} roughness={0.25} /></mesh>
      <mesh {...selectModule('implementation')} position={[0, 0.06, 0]}><boxGeometry args={[1.92, 0.2, 1.92]} /><meshStandardMaterial color={implementationEmphasis ? '#273452' : '#15192c'} emissive={implementationEmphasis ? '#37306d' : '#000000'} emissiveIntensity={0.45} metalness={0.7} roughness={0.25} /></mesh>
      {cells.map(({ x, z }, i) => <mesh key={i} {...selectModule('compute')} position={[x, 0.2, z]}><boxGeometry args={[0.27, 0.075, 0.27]} /><meshStandardMaterial color={computeEmphasis ? '#d5fff6' : i % 3 ? '#53dfd3' : '#ff8a5c'} emissive={computeEmphasis ? '#53dfd3' : i % 3 ? '#1faba1' : '#ff6b35'} emissiveIntensity={computeEmphasis ? 1.3 : 0.75} metalness={0.6} roughness={0.25} /></mesh>)}
      {Array.from({ length: 12 }, (_, i) => {
        const offset = (i - 5.5) * 0.17
        return <group key={i}>
          {[-1, 1].map((side) => <group key={side}>
            <mesh position={[side * 1.25, -0.04, offset]}><boxGeometry args={[0.35, 0.07, 0.07]} /><meshStandardMaterial color="#b8c2dc" metalness={0.95} roughness={0.2} /></mesh>
            <mesh position={[offset, -0.04, side * 1.25]}><boxGeometry args={[0.07, 0.07, 0.35]} /><meshStandardMaterial color="#b8c2dc" metalness={0.95} roughness={0.2} /></mesh>
          </group>)}
        </group>
      })}
      {[-1, 1].map((side) => <group key={side}>
        <group {...selectModule('memory')}>
          {Array.from({ length: 4 }, (_, i) => <mesh key={i} position={[side * 1.72, -0.08, (i - 1.5) * 0.58]}><boxGeometry args={[0.45, 0.12, 0.28]} /><meshStandardMaterial color={memoryEmphasis ? '#ffb47e' : '#35486b'} emissive={memoryEmphasis ? '#ff6b35' : '#000000'} emissiveIntensity={memoryEmphasis ? 0.8 : 0} metalness={0.7} roughness={0.35} /></mesh>)}
        </group>
        {[-1, 1].map((end) => <mesh key={end} {...selectModule('control')} position={[side * 1.91, -0.09, end * 1.47]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.065, 0.1, 20]} /><meshBasicMaterial color={controlEmphasis ? '#fff0ad' : '#8bded7'} side={THREE.DoubleSide} /></mesh>)}
      </group>)}
      {[0, 1, 2].map((i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3 - i * 0.045, 0]}><ringGeometry args={[2.55 + i * 0.2, 2.56 + i * 0.2, 96]} /><meshBasicMaterial color={i === 1 ? '#ff6b35' : '#4ecbc1'} transparent opacity={0.25 - i * 0.05} side={THREE.DoubleSide} /></mesh>)}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.65, 0]}><circleGeometry args={[3.1, 64]} /><meshStandardMaterial color="#0a1022" transparent opacity={0.6} metalness={0.9} roughness={0.5} /></mesh>
    </group>
  )
}

export default function HeroScene({
  paused,
  mode,
  deck,
  selectedId,
  pressCount,
  rippleStamp,
  onSelect,
  selectedBoardModule,
  onBoardModuleSelect,
}: {
  paused: boolean
  mode: HeroSceneMode
  deck: KeyboardDeck
  selectedId: string
  pressCount: number
  rippleStamp: number
  onSelect: (id: string) => void
  selectedBoardModule: SiliconBoardModuleId
  onBoardModuleSelect: (id: SiliconBoardModuleId) => void
}) {
  const camera = useMemo(() => ({ position: (mode === 'keyboard' ? [0.6, 4.7, 6.6] : [5.4, 5.7, 6.9]) as [number, number, number], fov: 36 }), [mode])
  return (
    <Canvas dpr={[1, 1.35]} frameloop={paused ? 'demand' : 'always'} camera={camera} gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}>
      <ResponsiveHeroCamera />
      <ambientLight intensity={1.8} />
      <directionalLight position={[3, 7, 4]} intensity={3.1} color="#d8f0ff" />
      <pointLight position={[-4, 2, -2]} intensity={mode === 'keyboard' ? 3.5 : 14} color="#ff6b35" />
      <pointLight position={[4, 1, 3]} intensity={mode === 'keyboard' ? 3.5 : 12} color="#66d9d2" />
      {mode === 'keyboard' ? (
        <SkillsKeyboard deck={deck} paused={paused} selectedId={selectedId} pressCount={pressCount} rippleStamp={rippleStamp} onSelect={onSelect} />
      ) : (
        <ComputeBoard paused={paused} selectedPart={selectedBoardModule} onSelect={onBoardModuleSelect} />
      )}
      <OrbitControls enablePan enableZoom minDistance={2} maxDistance={30} enableDamping autoRotate={false} autoRotateSpeed={0.55} />
    </Canvas>
  )
}
