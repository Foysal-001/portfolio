import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import { makeArt, makeText, roundedShape } from '../lib/textures'
import { nav, goTo } from '../lib/nav'
import { hueColor } from '../data/content'

export const PANEL_W = 6.6
export const PANEL_H = 4.1
const DEPTH = 0.14
const tmp = new THREE.Vector3()

export default function GlassPanel({ index, data, geometry, basePos, angle, onOpen }) {
  const group = useRef()
  const inner = useRef()
  const glass = useRef()
  const art = useRef()
  const text = useRef()
  const artMat = useRef()
  const textMat = useRef()

  const artTex = useMemo(() => makeArt(data.seed, data.hue), [data])
  const textTex = useMemo(() => makeText(data), [data])
  const outline = useMemo(
    () => roundedShape(PANEL_W, PANEL_H, 0.26).getPoints(14).map((p) => [p.x, p.y, DEPTH / 2 + 0.04]),
    [],
  )
  const tilt = useMemo(() => Math.sin(index * 1.9) * 0.035, [index])

  useEffect(() => () => { artTex.dispose(); textTex.dispose() }, [artTex, textTex])

  useFrame((state, dt) => {
    const rel = index - nav.p
    const focus = Math.exp(-rel * rel * 0.9)
    const isActive = index === Math.round(nav.target)
    const hovered = nav.hover === index
    let s = 0.84 + 0.16 * focus + (hovered ? 0.02 : 0)
    if (!isActive) s *= 1 - nav.zoom * 0.7
    const k = inner.current
    k.scale.setScalar(THREE.MathUtils.damp(k.scale.x, s, 8, dt))
    k.rotation.y = THREE.MathUtils.damp(k.rotation.y, nav.pointer.x * 0.14 * focus, 4, dt)
    k.rotation.x = THREE.MathUtils.damp(k.rotation.x, -nav.pointer.y * 0.08 * focus, 4, dt)
    k.rotation.z = tilt * (1 - focus * 0.6)
    artMat.current.opacity = 0.18 + 0.44 * focus
    textMat.current.opacity = 0.2 + 0.8 * focus

    // Draw back-to-front by distance so layered transparent panels sort correctly.
    group.current.getWorldPosition(tmp)
    const base = Math.round((30 - tmp.distanceTo(state.camera.position)) * 10) * 3
    art.current.renderOrder = base
    glass.current.renderOrder = base + 1
    text.current.renderOrder = base + 2
  })

  const click = (e) => {
    e.stopPropagation()
    if (nav.locked || nav.intro < 0.8) return
    if (index === Math.round(nav.target)) onOpen(index)
    else goTo(index, 1.4)
  }

  return (
    <group ref={group} position={basePos} rotation={[0, angle, 0]}>
      <group ref={inner}>
        <mesh ref={art} position={[0, 0, -0.01]}>
          <planeGeometry args={[PANEL_W - 0.1, PANEL_H - 0.1]} />
          <meshBasicMaterial ref={artMat} map={artTex} transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
        <mesh
          ref={glass}
          geometry={geometry}
          onClick={click}
          onPointerOver={(e) => {
            e.stopPropagation()
            nav.hover = index
          }}
          onPointerOut={() => {
            if (nav.hover === index) nav.hover = -1
          }}
        >
          <meshPhysicalMaterial
            color="#d5ece5"
            transparent
            opacity={0.2}
            roughness={0.07}
            metalness={0}
            clearcoat={1}
            clearcoatRoughness={0.08}
            envMapIntensity={1.6}
            ior={1.45}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={text} position={[0, 0, DEPTH / 2 + 0.05]}>
          <planeGeometry args={[PANEL_W - 0.1, PANEL_H - 0.1]} />
          <meshBasicMaterial ref={textMat} map={textTex} transparent depthWrite={false} toneMapped={false} />
        </mesh>
        <Line points={outline} color={hueColor[data.hue]} transparent opacity={0.7} lineWidth={1.2} />
      </group>
    </group>
  )
}
