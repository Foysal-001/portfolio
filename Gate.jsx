import { useEffect, useRef } from 'react'
import gsap from 'gsap'

export default function Gate({ onEnter }) {
  const ref = useRef()
  useEffect(() => {
    gsap.from(ref.current.children, { y: -16, opacity: 0, duration: 1.2, stagger: 0.12, ease: 'power3.out', delay: 0.4 })
  }, [])
  const go = (sound) => {
    gsap.to(ref.current, { opacity: 0, y: -10, duration: 0.7, ease: 'power2.in', onComplete: () => onEnter(sound) })
  }
  return (
    <div className="gate" ref={ref}>
      <p>An interactive spiral portfolio. Best with sound.</p>
      <button className="gate-main" onClick={() => go(true)} autoFocus>Enter</button>
      <button className="gate-quiet" onClick={() => go(false)}>Enter without sound</button>
    </div>
  )
}
