import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import gsap from 'gsap'
import Backdrop from './Backdrop'
import Core from './Core'
import Spiral from './Spiral'
import CameraRig from './CameraRig'
import { nav } from '../lib/nav'

function PointerLight() {
  const ref = useRef()
  useFrame((_, dt) => {
    const l = ref.current
    l.position.x = THREE.MathUtils.damp(l.position.x, nav.pointer.x * 8, 3, dt)
    l.position.y = THREE.MathUtils.damp(l.position.y, nav.pointer.y * 4.5 + 0.5, 3, dt)
  })
  return <pointLight ref={ref} position={[0, 0, 10]} color="#f6d6a0" intensity={34} distance={26} decay={2} />
}

export default function Experience({ onOpen, onActive, entered }) {
  useEffect(() => {
    if (!entered) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      nav.intro = 1
      return
    }
    const t = gsap.to(nav, { intro: 1, duration: 3.6, delay: 0.25, ease: 'power3.inOut' })
    return () => t.kill()
  }, [entered])

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ fov: 40, near: 0.1, far: 140, position: [0, 0.4, 24] }}
      gl={{ powerPreference: 'high-performance', antialias: false }}
      style={{ position: 'fixed', inset: 0 }}
      aria-label="A three-dimensional spiral of glass panels. Scroll to travel along it, click a panel to open it."
    >
      <fog attach="fog" args={['#090817', 16, 58]} />
      <ambientLight intensity={0.48} color="#c7b9ff" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#03040c']} />
        <Lightformer form="rect" intensity={3} color="#d86a9f" position={[-8, 3, 2]} rotation-y={Math.PI / 2} scale={[10, 6, 1]} />
        <Lightformer form="rect" intensity={3} color="#657bda" position={[8, 1, 3]} rotation-y={-Math.PI / 2} scale={[10, 6, 1]} />
        <Lightformer form="rect" intensity={2.2} color="#72c8ae" position={[0, 8, -2]} scale={[16, 2.4, 1]} />
        <Lightformer form="ring" intensity={1.6} color="#f1c77b" position={[0, -3, 8]} scale={5} />
        <Lightformer form="rect" intensity={1} color="#e8d8ff" position={[0, 2, 10]} scale={[12, 1.2, 1]} />
      </Environment>

      <Backdrop />
      <Core />
      <Spiral onOpen={onOpen} onActive={onActive} />
      <CameraRig />
      <PointerLight />

      <EffectComposer multisampling={4} disableNormalPass>
        <Bloom intensity={0.85} luminanceThreshold={0.32} luminanceSmoothing={0.35} mipmapBlur />
      </EffectComposer>
    </Canvas>
  )
}
