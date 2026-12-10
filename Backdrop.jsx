import { Line } from '@react-three/drei'
import { useMemo } from 'react'

const vert = /* glsl */ `
varying vec3 vP;
void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
`
const frag = /* glsl */ `
varying vec3 vP;
void main(){
  float h = normalize(vP).y;
  vec3 top = vec3(0.018, 0.012, 0.040);
  vec3 mid = vec3(0.060, 0.035, 0.105);
  vec3 low = vec3(0.145, 0.055, 0.095);
  vec3 c = mix(low, mid, smoothstep(-0.55, 0.08, h));
  c = mix(c, top, smoothstep(0.05, 0.85, h));
  gl_FragColor = vec4(c, 1.0);
}
`

function Ring({ radius, y }) {
  const pts = useMemo(
    () => Array.from({ length: 129 }, (_, i) => {
      const a = (i / 128) * Math.PI * 2
      return [Math.cos(a) * radius, y, Math.sin(a) * radius]
    }),
    [radius, y],
  )
  return <Line points={pts} color="#d5b879" transparent opacity={0.22} lineWidth={1} />
}

export default function Backdrop() {
  return (
    <>
      <mesh>
        <sphereGeometry args={[80, 32, 24]} />
        <shaderMaterial vertexShader={vert} fragmentShader={frag} side={2} depthWrite={false} fog={false} />
      </mesh>
      {[7, 10.5, 15, 21].map((r) => (
        <Ring key={r} radius={r} y={-5.4} />
      ))}
    </>
  )
}
