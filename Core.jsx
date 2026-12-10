import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { nav } from '../lib/nav'

const PALETTE = ['#ff4fa3', '#9a6bff', '#4a9bff', '#27e0c8', '#ff8a5c', '#ff7ac0', '#6f8dff']
const COUNT = 42000
const BLOBS = 18

/* ---------- Blossoms: dense, coloured clouds wrapped around the spine ---------- */

const vert = /* glsl */ `
uniform float uTime; uniform float uProg; uniform float uPR; uniform vec2 uPtr;
attribute vec3 aOff; attribute vec3 aCol; attribute vec3 aBlob; attribute vec2 aMisc;
varying vec3 vCol; varying float vA;
void main(){
  float ph = aMisc.y * 6.2831;
  vec3 p = aBlob + aOff;
  p += 0.16 * vec3(sin(uTime * 0.5 + ph + p.y * 0.8), cos(uTime * 0.4 + ph * 1.3 + p.x), sin(uTime * 0.45 + ph * 0.7 + p.z));
  float a = uTime * 0.045 + uProg * 0.32 + p.y * 0.03;
  float ca = cos(a), sa = sin(a);
  p.xz = mat2(ca, -sa, sa, ca) * p.xz;
  p.xz += uPtr * 0.5 * (0.4 + aMisc.x);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (1.2 + 3.6 * pow(aMisc.x, 3.0)) * uPR * (24.0 / -mv.z);
  vCol = aCol * (0.65 + 0.7 * aMisc.x);
  vA = 0.55 + 0.45 * aMisc.x;
}
`
const frag = /* glsl */ `
varying vec3 vCol; varying float vA;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d); a *= a;
  gl_FragColor = vec4(vCol, a * vA);
}
`

function gauss() {
  return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5
}

function Blossoms() {
  const pr = useThree((s) => s.viewport.dpr)
  const data = useMemo(() => {
    const blobs = []
    for (let k = 0; k < BLOBS; k++) {
      const ang = k * 2.39996 + Math.random() * 0.4
      const rad = 1.1 + Math.random() * 2.4
      blobs.push({
        c: new THREE.Vector3(Math.cos(ang) * rad, -9 + (k / BLOBS) * 18 + (Math.random() - 0.5) * 1.5, Math.sin(ang) * rad),
        size: 0.9 + Math.random() * 1.3,
        col: new THREE.Color(PALETTE[k % PALETTE.length]),
        col2: new THREE.Color(PALETTE[(k * 3 + 2) % PALETTE.length]),
      })
    }
    const off = new Float32Array(COUNT * 3)
    const col = new Float32Array(COUNT * 3)
    const blob = new Float32Array(COUNT * 3)
    const misc = new Float32Array(COUNT * 2)
    const pos = new Float32Array(COUNT * 3)
    const tmp = new THREE.Color()
    for (let i = 0; i < COUNT; i++) {
      const b = blobs[Math.floor(Math.random() * BLOBS)]
      let o
      if (Math.random() < 0.28) {
        // filament from the axis out to the blob
        const t = Math.random()
        o = new THREE.Vector3(-b.c.x * (1 - t), -b.c.y * (1 - t) + (Math.random() - 0.5) * 0.4, -b.c.z * (1 - t))
        o.add(new THREE.Vector3(gauss(), gauss(), gauss()).multiplyScalar(0.08 + 0.3 * t))
      } else {
        const v = new THREE.Vector3(gauss(), gauss() * 1.35, gauss())
        const shell = 0.55 + Math.random() * 0.6
        o = v.normalize().multiplyScalar(shell * b.size * (0.6 + Math.random() * 0.6))
      }
      off.set([o.x, o.y, o.z], i * 3)
      blob.set([b.c.x, b.c.y, b.c.z], i * 3)
      tmp.copy(b.col).lerp(b.col2, Math.random() * 0.7)
      col.set([tmp.r, tmp.g, tmp.b], i * 3)
      misc.set([Math.random(), Math.random()], i * 2)
    }
    return { off, col, blob, misc, pos }
  }, [])
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uProg: { value: 0 }, uPR: { value: 1 }, uPtr: { value: new THREE.Vector2() } }),
    [],
  )
  useFrame((s) => {
    uniforms.uTime.value = s.clock.elapsedTime
    uniforms.uProg.value = nav.p
    uniforms.uPR.value = pr
    uniforms.uPtr.value.x += (nav.pointer.x - uniforms.uPtr.value.x) * 0.04
    uniforms.uPtr.value.y += (nav.pointer.y - uniforms.uPtr.value.y) * 0.04
  })
  return (
    <points frustumCulled={false} renderOrder={480}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={COUNT} array={data.pos} itemSize={3} />
        <bufferAttribute attach="attributes-aOff" count={COUNT} array={data.off} itemSize={3} />
        <bufferAttribute attach="attributes-aCol" count={COUNT} array={data.col} itemSize={3} />
        <bufferAttribute attach="attributes-aBlob" count={COUNT} array={data.blob} itemSize={3} />
        <bufferAttribute attach="attributes-aMisc" count={COUNT} array={data.misc} itemSize={2} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vert}
        fragmentShader={frag}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

/* ---------- Streams: thin rivers of dust looping around the whole structure ---------- */

function Streams() {
  const ref = useRef()
  const n = 3600
  const arr = useMemo(() => {
    const a = new Float32Array(n * 3)
    const bands = [
      { r: 7.5, y: 1.5, w: 0.5 },
      { r: 9.5, y: -2.5, w: 0.7 },
      { r: 6.2, y: 4.5, w: 0.4 },
      { r: 11.5, y: 0.5, w: 0.9 },
    ]
    for (let i = 0; i < n; i++) {
      const b = bands[i % bands.length]
      const t = Math.random() * Math.PI * 2
      const r = b.r + gauss() * b.w
      a.set([Math.cos(t) * r, b.y + gauss() * 0.22 + Math.sin(t * 2) * 0.6, Math.sin(t) * r], i * 3)
    }
    return a
  }, [])
  useFrame((_, dt) => {
    ref.current.rotation.y += dt * 0.035
    ref.current.rotation.z = Math.sin(performance.now() * 0.0001) * 0.05
    ref.current.position.y = -nav.p * 0.4
  })
  return (
    <points ref={ref} renderOrder={479}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={n} array={arr} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.05} color="#9ab8ff" transparent opacity={0.8} depthWrite={false} sizeAttenuation blending={THREE.AdditiveBlending} />
    </points>
  )
}

function Dust() {
  const ref = useRef()
  const n = 1600
  const arr = useMemo(() => {
    const a = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const r = 2 + Math.random() * 16
      const t = Math.random() * Math.PI * 2
      a.set([Math.cos(t) * r, (Math.random() - 0.5) * 24, Math.sin(t) * r], i * 3)
    }
    return a
  }, [])
  useFrame((_, dt) => {
    ref.current.rotation.y += dt * 0.012
    ref.current.position.y = -nav.p * 0.35
  })
  return (
    <points ref={ref} renderOrder={480}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={n} array={arr} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.05} color="#f2e2c8" transparent opacity={0.6} depthWrite={false} sizeAttenuation />
    </points>
  )
}

/* ---------- Soft coloured haze behind everything ---------- */

function Haze() {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')
    const rg = g.createRadialGradient(128, 128, 0, 128, 128, 128)
    rg.addColorStop(0, 'rgba(255,255,255,0.9)')
    rg.addColorStop(0.4, 'rgba(255,255,255,0.25)')
    rg.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = rg
    g.fillRect(0, 0, 256, 256)
    return new THREE.CanvasTexture(c)
  }, [])
  const items = [
    { c: '#d03a8c', p: [-2, 2, -3], s: 16, o: 0.22 },
    { c: '#3a63e0', p: [4, -3, -5], s: 20, o: 0.2 },
    { c: '#18b8a8', p: [0, -6, -2], s: 14, o: 0.14 },
    { c: '#7a4ae0', p: [3, 6, -6], s: 18, o: 0.16 },
  ]
  return items.map((h, i) => (
    <sprite key={i} position={h.p} scale={[h.s, h.s, 1]} renderOrder={470}>
      <spriteMaterial map={tex} color={h.c} transparent opacity={h.o} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
    </sprite>
  ))
}

/* ---------- Crystal spine: faceted, twisting, ribbed glass column ---------- */

function vertebrae() {
  const pts = []
  const H = 32
  const n = 400
  for (let i = 0; i <= n; i++) {
    const y = (i / n - 0.5) * H
    const bulge = Math.pow(Math.abs(Math.sin(y * 1.1)), 0.55)
    pts.push(new THREE.Vector2(0.4 + 0.6 * bulge + 0.08 * Math.sin(y * 5), y))
  }
  const g = new THREE.LatheGeometry(pts, 8)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
    const a = y * 0.32
    pos.setXYZ(i, x * Math.cos(a) - z * Math.sin(a), y, x * Math.sin(a) + z * Math.cos(a))
  }
  g.computeVertexNormals()
  return g
}

function Spine() {
  const group = useRef()
  const rings = useRef([])
  const geo = useMemo(() => vertebrae(), [])
  useFrame((s, dt) => {
    const g = group.current
    g.rotation.y += dt * 0.07
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -nav.pointer.y * 0.05, 3, dt)
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, nav.pointer.x * 0.05, 3, dt)
    rings.current.forEach((m, i) => {
      if (!m) return
      const y = ((((i * 4.8 + nav.p * 1.6) % 24) + 24) % 24) - 12
      m.position.y = y
      m.scale.setScalar(1 + 0.25 * Math.sin(s.clock.elapsedTime * 0.5 + i))
      m.material.opacity = 0.6 * (1 - Math.abs(y) / 12)
    })
  })
  return (
    <group ref={group}>
      <mesh geometry={geo} renderOrder={481}>
        <meshPhysicalMaterial
          color="#dfe6ff"
          transparent
          opacity={0.42}
          roughness={0.05}
          metalness={0.15}
          clearcoat={1}
          flatShading
          iridescence={1}
          iridescenceIOR={1.8}
          iridescenceThicknessRange={[180, 800]}
          envMapIntensity={4}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.05, 0.05, 32, 8]} />
        <meshBasicMaterial color="#ffd0e8" toneMapped={false} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} rotation={[Math.PI / 2, 0, 0]} ref={(m) => (rings.current[i] = m)} renderOrder={481}>
          <torusGeometry args={[1.7, 0.014, 8, 120]} />
          <meshBasicMaterial color="#bfe0ff" transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

export default function Core() {
  return (
    <>
      <Haze />
      <Streams />
      <Blossoms />
      <Dust />
      <Spine />
      <pointLight position={[0, 0, 0]} color="#ff9ad0" intensity={30} distance={18} decay={2} />
      <pointLight position={[-4, -3, 3]} color="#4a8bff" intensity={20} distance={16} decay={2} />
    </>
  )
}
