import { useEffect, useMemo } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { SkillsKeyboard } from './SkillsKeyboard'
import type { KeyboardDeck, KeyboardRgbMode } from '../../data/keyboard'

function frameHeroCamera(camera: THREE.Camera, aspect: number) {
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = Math.min(54, 37 * Math.max(1, 1.38 / aspect))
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

export default function HeroScene({
  paused,
  deck,
  rgbMode,
  selectedId,
  pressCount,
  rippleStamp,
  onSelect,
}: {
  paused: boolean
  deck: KeyboardDeck
  rgbMode: KeyboardRgbMode
  selectedId: string
  pressCount: number
  rippleStamp: number
  onSelect: (id: string) => void
}) {
  const camera = useMemo(() => ({ position: [0.55, 4.9, 6.75] as [number, number, number], fov: 37 }), [])
  return (
    <Canvas dpr={[1, 1.4]} frameloop={paused ? 'demand' : 'always'} camera={camera} gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}>
      <ResponsiveHeroCamera />
      <ambientLight intensity={1.45} />
      <directionalLight position={[3, 7.5, 4.5]} intensity={3.2} color="#e2f2ff" />
      <pointLight position={[-4.5, 2.2, -2.5]} intensity={10} color="#ff6b35" />
      <pointLight position={[4.5, 2.0, 2.8]} intensity={10} color="#38f2e4" />
      <pointLight position={[0, -2.2, 2.0]} intensity={6} color="#d946ef" />
      <SkillsKeyboard
        deck={deck}
        rgbMode={rgbMode}
        paused={paused}
        selectedId={selectedId}
        pressCount={pressCount}
        rippleStamp={rippleStamp}
        onSelect={onSelect}
      />
      <OrbitControls enablePan={false} enableZoom minDistance={3.2} maxDistance={14} enableDamping autoRotate={false} />
    </Canvas>
  )
}
