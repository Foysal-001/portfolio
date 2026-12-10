import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import GlassPanel, { PANEL_W, PANEL_H } from './GlassPanel'
import { makeSlab } from '../lib/textures'
import { nav } from '../lib/nav'
import { panels } from '../data/content'

// The helix: radius, angle between panels, and height gained per panel.
export const RADIUS = 4.8
export const STEP = 0.86
export const RISE = 1.05
// The focused panel sits slightly right of the spine so the glass column stays visible beside it.
export const FOCUS_ANGLE = 0.42
const N = panels.length

export default function Spiral({ onOpen, onActive }) {
  const group = useRef()
  const last = useRef(-1)
  const geometry = useMemo(() => makeSlab(PANEL_W, PANEL_H, 0.26, 0.14), [])

  const helix = useMemo(() => {
    const pts = []
    for (let t = -2.5; t <= N + 1.5; t += 0.05) {
      const a = t * STEP
      pts.push(new THREE.Vector3(RADIUS * Math.sin(a), t * RISE, RADIUS * Math.cos(a)))
    }
    return pts
  }, [])

  const spokes = useMemo(
    () => panels.map((_, i) => {
      const a = i * STEP
      return [
        [0, i * RISE, 0],
        [RADIUS * 0.96 * Math.sin(a), i * RISE, RADIUS * 0.96 * Math.cos(a)],
      ]
    }),
    [],
  )

  useFrame((_, dt) => {
    nav.p += (nav.target - nav.p) * (1 - Math.exp(-4.2 * dt))
    const rest = 1 - nav.intro
    group.current.rotation.y = -nav.p * STEP + FOCUS_ANGLE - rest * 2.2
    group.current.position.y = -nav.p * RISE + rest * 5.5
    const idx = THREE.MathUtils.clamp(Math.round(nav.p), 0, N - 1)
    if (idx !== last.current) {
      last.current = idx
      onActive(idx)
    }
  })

  return (
    <group ref={group}>
      <Line points={helix} color="#d8b273" transparent opacity={0.45} lineWidth={1.2} />
      {spokes.map((pts, i) => (
        <Line key={i} points={pts} color="#9fd8c8" transparent opacity={0.16} lineWidth={1} />
      ))}
      {panels.map((p, i) => {
        const a = i * STEP
        return (
          <GlassPanel
            key={p.id}
            index={i}
            data={p}
            geometry={geometry}
            angle={a}
            basePos={[RADIUS * Math.sin(a), i * RISE, RADIUS * Math.cos(a)]}
            onOpen={onOpen}
          />
        )
      })}
    </group>
  )
}
