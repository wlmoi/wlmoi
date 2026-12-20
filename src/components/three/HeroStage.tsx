import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useIntersection } from '../../hooks/useIntersection'
import { useKeyboardSound } from '../../hooks/useKeyboardSound'
import { extraAiEcosystem, keyboardDecks } from '../../data/keyboard'
import type { HeroSceneMode, KeyboardDeck, KeyboardDeckId } from '../../data/keyboard'
import { siliconBoardModuleIds } from '../../data/heroBoard'
import type { SiliconBoardModuleId } from '../../data/heroBoard'

function paintFallbackOrbit(element: HTMLDivElement | null, pose: { pitch: number; yaw: number; zoom: number }) {
  if (element) element.style.transform = `perspective(850px) rotateX(${pose.pitch}deg) rotateY(${pose.yaw}deg) scale(${pose.zoom})`
}

const HeroScene = lazy(() => import('./HeroScene'))

function supportsScene() {
  try {
    const probe = document.createElement('canvas')
    const context = probe.getContext('webgl2')
    if (!context) return false
    context.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch { return false }
}

function VolumeFaces() {
  return <span className="model-volume" aria-hidden="true"><i className="volume-bottom" /><i className="volume-front" /><i className="volume-back" /><i className="volume-left" /><i className="volume-right" /></span>
}

function ChipFallback({ paused, selectedPart, onSelect }: { paused: boolean; selectedPart: SiliconBoardModuleId; onSelect: (id: SiliconBoardModuleId) => void }) {
  const [hoveredPart, setHoveredPart] = useState<SiliconBoardModuleId | null>(null)
  const activePart = hoveredPart ?? selectedPart
  const hotspots = [
    { id: 'compute', region: 'compute', name: 'compute area' },
    { id: 'memory', region: 'memory-left', name: 'memory area' },
    { id: 'memory', region: 'memory-right', name: 'memory area' },
    { id: 'control', region: 'control', name: 'input and output area' },
  ] as const
  return <div className={`chip-fallback ${paused ? 'is-paused' : ''}`} data-selected-part={activePart}>
    <div className="chip-orbit chip-orbit-one" aria-hidden="true" /><div className="chip-orbit chip-orbit-two" aria-hidden="true" />
    <div className="chip-board" onPointerEnter={() => setHoveredPart('implementation')} onPointerLeave={() => setHoveredPart(null)} onClick={() => onSelect('implementation')}>
      <VolumeFaces /><div className="chip-traces" aria-hidden="true" />
      <div className="chip-memory chip-memory-left" aria-hidden="true"><i /><i /><i /><i /></div><div className="chip-memory chip-memory-right" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="chip-io chip-io-top" aria-hidden="true"><i /><i /><i /><i /><i /></div><div className="chip-io chip-io-bottom" aria-hidden="true"><i /><i /><i /><i /><i /></div>
      <div className="chip-package"><VolumeFaces /><div>{Array.from({ length: 16 }, (_, i) => <i key={i} />)}</div></div>
      <div className="chip-hotspots">
        {hotspots.map((hotspot) => <button key={hotspot.region} type="button" className={`chip-hotspot chip-hotspot-${hotspot.region}`} aria-label={`Highlight ${hotspot.name}`} aria-pressed={selectedPart === hotspot.id} onPointerEnter={() => setHoveredPart(hotspot.id)} onPointerLeave={() => setHoveredPart((current) => (current === hotspot.id ? 'implementation' : current))} onFocus={() => setHoveredPart(hotspot.id)} onBlur={() => setHoveredPart(null)} onClick={(event) => { event.stopPropagation(); onSelect(hotspot.id) }} />)}
      </div>
    </div>
  </div>
}

function KeyboardFallback({
  deck,
  selectedId,
  onSelect,
  paused,
}: {
  deck: KeyboardDeck
  selectedId: string
  onSelect: (id: string) => void
  paused: boolean
}) {
  return (
    <div className={`keyboard-fallback ${paused ? 'is-paused' : ''}`}>
      <div className="keyboard-case" role="group" aria-label={`${deck.label} keyboard keys`}>
        <VolumeFaces />
        {deck.skills.map((skill) => (
          <button
            type="button"
            key={skill.id}
            className="keyboard-key keyboard-key--logo"
            aria-label={`Explore ${skill.name}`}
            aria-pressed={selectedId === skill.id}
            onClick={() => onSelect(skill.id)}
            style={{ '--key-color': skill.color } as CSSProperties}
          >
            <VolumeFaces />
            <img src={skill.icon} alt="" width="28" height="28" loading="eager" decoding="async" />
            <span>{skill.legend}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFailure() }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

const deckOrder: KeyboardDeckId[] = ['ai', 'hardware', 'software']

export function HeroStage({ initialDeck = 'ai' }: { initialDeck?: KeyboardDeckId }) {
  const reducedMotion = useReducedMotion()
  const { ref, visible } = useIntersection<HTMLDivElement>({ threshold: 0.05 })
  const [viewVersion, setViewVersion] = useState(0)
  const fallbackOrbit = useRef<HTMLDivElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef({ x: 0, y: 0, startX: 0, startY: 0, yaw: 0, pitch: 0, moved: false, pointerId: -1, zoom: 1, pinchDistance: 0, startZoom: 1 })
  const [canRender, setCanRender] = useState(supportsScene)
  const [mode, setMode] = useState<HeroSceneMode>('keyboard')
  const [deckId, setDeckId] = useState<KeyboardDeckId>(initialDeck)
  const [selectedId, setSelectedId] = useState(keyboardDecks[initialDeck].skills[0].id)
  const [selectedBoardModule, setSelectedBoardModule] = useState<SiliconBoardModuleId>('compute')
  const [pressCount, setPressCount] = useState(0)
  const [rippleStamp, setRippleStamp] = useState(1)
  const sound = useKeyboardSound()

  const activeDeck = keyboardDecks[deckId]

  useEffect(() => {
    const node = viewport.current
    if (!node || canRender) return
    const wheel = (event: WheelEvent) => {
      event.preventDefault()
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? node.clientHeight : 1)
      gesture.current.zoom = Math.max(0.4, Math.min(3.5, gesture.current.zoom * Math.exp(-delta * 0.0015)))
      paintFallbackOrbit(fallbackOrbit.current, gesture.current)
    }
    node.addEventListener('wheel', wheel, { passive: false })
    return () => node.removeEventListener('wheel', wheel)
  }, [canRender])

  function resetOrientation() {
    gesture.current.yaw = 0
    gesture.current.pitch = 0
    gesture.current.zoom = 1
    gesture.current.pinchDistance = 0
    gesture.current.pointerId = -1
    pointers.current.clear()
  }

  const switchDeck = (nextDeck: KeyboardDeckId) => {
    setMode('keyboard')
    setDeckId(nextDeck)
    setSelectedId(keyboardDecks[nextDeck].skills[0].id)
    setRippleStamp((stamp) => stamp + 1)
    sound.play(2)
  }

  const stopped = reducedMotion || !visible
  const selected = activeDeck.skills.find((skill) => skill.id === selectedId) ?? activeDeck.skills[0]

  const selectSkill = (id: string, withSound = true) => {
    setSelectedId(id)
    setPressCount((count) => count + 1)
    if (withSound) sound.play(Math.max(0, activeDeck.skills.findIndex((skill) => skill.id === id)))
  }

  const fallback = mode === 'keyboard'
    ? <KeyboardFallback deck={activeDeck} selectedId={selected.id} onSelect={selectSkill} paused={stopped} />
    : <ChipFallback paused={stopped} selectedPart={selectedBoardModule} onSelect={setSelectedBoardModule} />

  const handleKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || event.target instanceof HTMLSelectElement || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return
    if (mode === 'silicon') {
      const index = Number(event.key) - 1
      const moduleId = siliconBoardModuleIds[index]
      if (moduleId) { event.preventDefault(); setSelectedBoardModule(moduleId) }
      return
    }
    const skill = activeDeck.skills.find((item) => item.shortcut === event.key.toLowerCase())
    if (skill) { event.preventDefault(); selectSkill(skill.id) }
  }

  return (
    <div ref={ref} className={`hero-stage keyboard-stage is-rotating ${stopped ? 'is-still' : ''} ${mode === 'keyboard' ? 'is-keyboard' : 'is-silicon'}`} onKeyDown={handleKey}>
      <div className="stage-corner stage-corner-top" />
      <div className="stage-corner stage-corner-bottom" />

      <div className="stage-mode-switch stage-mode-switch--decks" role="group" aria-label="Choose 3D keyboard deck or silicon board">
        {deckOrder.map((id) => (
          <button
            key={id}
            type="button"
            data-deck-btn={id}
            aria-pressed={mode === 'keyboard' && deckId === id}
            onClick={() => switchDeck(id)}
          >
            {keyboardDecks[id].label}
          </button>
        ))}
        <button
          type="button"
          data-deck-btn="silicon"
          aria-pressed={mode === 'silicon'}
          onClick={() => { setMode('silicon'); resetOrientation() }}
        >
          Silicon board
        </button>
      </div>

      <div
        ref={viewport}
        className="hero-stage-canvas"
        data-renderer={canRender ? 'webgl' : 'fallback'}
        tabIndex={0}
        role="group"
        aria-label={mode === 'keyboard' ? `${activeDeck.label} 3D mechanical keyboard. Click any logo key or press Q to B while focused.` : 'Interactive 3D silicon board.'}
        onPointerDown={(event) => {
          gesture.current.moved = false
          if (event.target instanceof HTMLCanvasElement) event.currentTarget.focus({ preventScroll: true })
          if (canRender) return
          pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
          if (pointers.current.size === 2) {
            const [a, b] = [...pointers.current.values()]
            gesture.current.pinchDistance = Math.hypot(a.x - b.x, a.y - b.y)
            gesture.current.startZoom = gesture.current.zoom
            gesture.current.moved = true
            event.currentTarget.setPointerCapture(event.pointerId)
            return
          }
          gesture.current.x = event.clientX
          gesture.current.y = event.clientY
          gesture.current.startX = gesture.current.yaw
          gesture.current.startY = gesture.current.pitch
          gesture.current.pointerId = event.pointerId
        }}
        onPointerMove={(event) => {
          if (canRender || !pointers.current.has(event.pointerId)) return
          pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
          if (pointers.current.size >= 2) {
            const [a, b] = [...pointers.current.values()]
            const distance = Math.hypot(a.x - b.x, a.y - b.y)
            gesture.current.zoom = Math.max(0.4, Math.min(3.5, gesture.current.startZoom * distance / Math.max(1, gesture.current.pinchDistance)))
            gesture.current.moved = true
            paintFallbackOrbit(fallbackOrbit.current, gesture.current)
            return
          }
          const dx = event.clientX - gesture.current.x
          const dy = event.clientY - gesture.current.y
          if (Math.hypot(dx, dy) > 8) {
            gesture.current.moved = true
            event.currentTarget.setPointerCapture(event.pointerId)
          }
          gesture.current.yaw = gesture.current.startX + dx * 0.45
          gesture.current.pitch = gesture.current.startY - dy * 0.3
          paintFallbackOrbit(fallbackOrbit.current, gesture.current)
        }}
        onPointerUp={(event) => {
          pointers.current.delete(event.pointerId)
          const remaining = [...pointers.current.entries()][0]
          if (remaining) {
            gesture.current.pointerId = remaining[0]
            gesture.current.x = remaining[1].x
            gesture.current.y = remaining[1].y
            gesture.current.startX = gesture.current.yaw
            gesture.current.startY = gesture.current.pitch
          } else {
            gesture.current.pointerId = -1
          }
        }}
        onPointerCancel={() => { pointers.current.clear(); gesture.current.pointerId = -1 }}
        onClickCapture={(event) => { if (gesture.current.moved) { event.preventDefault(); event.stopPropagation() } }}
      >
        {canRender ? (
          <SceneBoundary fallback={fallback} onFailure={() => setCanRender(false)}>
            <Suspense fallback={fallback}>
              <HeroScene
                key={`${mode}-${viewVersion}`}
                paused={stopped}
                mode={mode}
                deck={activeDeck}
                selectedId={selected.id}
                pressCount={pressCount}
                rippleStamp={rippleStamp}
                onSelect={selectSkill}
                selectedBoardModule={selectedBoardModule}
                onBoardModuleSelect={setSelectedBoardModule}
              />
            </Suspense>
          </SceneBoundary>
        ) : (
          <div key={`${mode}-${deckId}-${viewVersion}`} ref={fallbackOrbit} className="hero-fallback-orbit">{fallback}</div>
        )}
      </div>

      {mode === 'keyboard' ? (
        <div className="keyboard-inspector keyboard-inspector--alive">
          <div className="keyboard-active-badge">
            <span className="keyboard-active-icon">
              <img src={selected.icon} alt="" width="26" height="26" />
            </span>
            <div>
              <strong>{selected.name}</strong>
              <p aria-live="polite" aria-atomic="true">{selected.detail}</p>
            </div>
          </div>

          <div className="keyboard-quick-strip" role="group" aria-label={`Quick keys for ${activeDeck.label}`}>
            {activeDeck.skills.map((skill) => (
              <button
                key={skill.id}
                type="button"
                className={`keyboard-logo-pill ${selected.id === skill.id ? 'is-selected' : ''}`}
                onClick={() => selectSkill(skill.id)}
                title={skill.name}
                aria-pressed={selected.id === skill.id}
              >
                <img src={skill.icon} alt="" width="18" height="18" />
                <span>{skill.name}</span>
              </button>
            ))}
          </div>

          {deckId === 'ai' ? (
            <div className="keyboard-extra-strip" aria-label="Additional AI tools">
              {extraAiEcosystem.map((item) => (
                <span key={item.name} className="keyboard-extra-chip">
                  <img src={item.icon} alt="" width="15" height="15" />
                  <span>{item.name}</span>
                </span>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="stage-bottomline">
        {mode === 'keyboard' ? <span className="stage-gesture-hint">Drag 3D keyboard, switch decks, click any logo key</span> : null}
        <div className="stage-controls">
          <button type="button" onClick={() => { setViewVersion((value) => value + 1); resetOrientation() }}>Reset view</button>
          {mode === 'keyboard' ? (
            <button
              type="button"
              onClick={sound.toggle}
              aria-pressed={sound.enabled}
              aria-label={sound.enabled ? 'Mute keyboard sound' : 'Enable keyboard sound'}
              title={sound.enabled ? 'Mute keyboard sound' : 'Enable keyboard sound'}
            >
              {sound.enabled ? <Volume2 size={13} aria-hidden="true" /> : <VolumeX size={13} aria-hidden="true" />}
              <span>Sound {sound.enabled ? 'on' : 'off'}</span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
