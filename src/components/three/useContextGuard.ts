import { useState } from 'react'

/**
 * WebGL context-loss guard. If the GPU process drops the canvas context
 * (the white "dead canvas" box with the sad icon), bumping the returned key
 * remounts the <Canvas> so a fresh context is created instead of staying dead.
 */
export function useContextGuard() {
  const [key, setKey] = useState(0)
  const onCreated = (gl: { domElement: HTMLCanvasElement }) => {
    gl.domElement.addEventListener('webglcontextlost', () => setKey((value) => value + 1), false)
  }
  return [key, onCreated] as const
}
