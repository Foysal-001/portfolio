import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { nav, clamp } from '../lib/nav'
import { RADIUS, FOCUS_ANGLE } from './Spiral'

const look = new THREE.Vector3()

export default function CameraRig() {
  const size = useThree((s) => s.size)
  useFrame((state, dt) => {
    const cam = state.camera
    const aspect = size.width / size.height
    const rest = 13.2 + (1.5 - clamp(aspect, 0.45, 1.5)) * 7.5
    const near = RADIUS + 6.5 + (aspect < 1 ? (1 - aspect) * 4 : 0)
    const z = THREE.MathUtils.lerp(rest + (1 - nav.intro) * 9, near, nav.zoom)
    const calm = 1 - nav.zoom
    const side = RADIUS * Math.sin(FOCUS_ANGLE) * nav.zoom
    const tx = nav.pointer.x * 0.9 * calm + side
    const ty = 0.4 + nav.pointer.y * 0.5 * calm + (1 - nav.intro) * 4
    cam.position.x = THREE.MathUtils.damp(cam.position.x, tx, 2.2, dt)
    cam.position.y = THREE.MathUtils.damp(cam.position.y, ty, 2.2, dt)
    cam.position.z = z
    look.set(nav.pointer.x * 0.5 * calm + side, nav.pointer.y * 0.3 * calm, nav.zoom * RADIUS * 0.6)
    cam.lookAt(look)
  })
  return null
}
