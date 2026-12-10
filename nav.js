import gsap from 'gsap'

// Shared, mutable navigation state. Read every frame by the 3D scene, so it lives
// outside React state to avoid re-rendering on every scroll tick.
export const nav = {
  p: 0, // smoothed spiral position, in panel units
  target: 0, // where scroll wants to go
  zoom: 0, // 0 = spiral overview, 1 = detail view
  intro: 0, // 0 -> 1 opening move
  locked: false,
  hover: -1,
  pointer: { x: 0, y: 0 },
}

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

export function goTo(i, duration = 1.9) {
  if (nav.locked) return
  gsap.to(nav, { target: i, duration, ease: 'power3.inOut', overwrite: 'auto' })
}

export function openDetail(set) {
  nav.locked = true
  gsap.killTweensOf(nav, 'target')
  nav.target = Math.round(nav.target)
  gsap.to(nav, { zoom: 1, duration: 1.3, ease: 'power3.inOut' })
  set()
}

export function closeDetail(done) {
  gsap.to(nav, {
    zoom: 0,
    duration: 1.1,
    ease: 'power3.inOut',
    onComplete: () => {
      nav.locked = false
      done?.()
    },
  })
}

export function attachInput(count, onFirstInput) {
  let timer = null
  let gestureStart = null
  let lastTouch = null
  let first = true
  const touched = () => {
    if (first) {
      first = false
      onFirstInput?.()
    }
  }

  const snap = () => {
    const moved = nav.target - gestureStart
    let dest = Math.round(nav.target)
    // A single wheel notch should still move one panel.
    if (Math.abs(moved) > 0.02 && Math.abs(moved) < 0.5) dest = Math.round(gestureStart) + Math.sign(moved)
    dest = clamp(dest, 0, count - 1)
    gsap.to(nav, { target: dest, duration: 1.5, ease: 'power2.out', overwrite: 'auto' })
    gestureStart = null
  }

  const push = (d) => {
    if (nav.locked || nav.intro < 0.6) return
    touched()
    if (gestureStart === null) gestureStart = nav.target
    gsap.killTweensOf(nav, 'target')
    nav.target = clamp(nav.target + d, 0, count - 1)
    clearTimeout(timer)
    timer = setTimeout(snap, 120)
  }

  const onWheel = (e) => {
    if (nav.locked) return
    e.preventDefault()
    const unit = e.deltaMode === 1 ? 32 : 1
    const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX
    push(d * unit * 0.0013)
  }
  const onTouchStart = (e) => (lastTouch = e.touches[0])
  const onTouchMove = (e) => {
    if (!lastTouch || nav.locked) return
    const t = e.touches[0]
    const dy = lastTouch.clientY - t.clientY
    const dx = lastTouch.clientX - t.clientX
    push((Math.abs(dy) > Math.abs(dx) ? dy : dx) * 0.0055)
    lastTouch = t
  }
  const onTouchEnd = () => (lastTouch = null)
  const onKey = (e) => {
    if (nav.locked || nav.intro < 0.6) return
    const cur = Math.round(nav.target)
    if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key)) goTo(clamp(cur + 1, 0, count - 1), 1.2)
    if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) goTo(clamp(cur - 1, 0, count - 1), 1.2)
    if (e.key === 'Home') goTo(0, 1.6)
    if (e.key === 'End') goTo(count - 1, 1.6)
  }
  const onMove = (e) => {
    nav.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    nav.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    document.documentElement.style.setProperty('--pointer-x', `${e.clientX}px`)
    document.documentElement.style.setProperty('--pointer-y', `${e.clientY}px`)
  }

  window.addEventListener('wheel', onWheel, { passive: false })
  window.addEventListener('touchstart', onTouchStart, { passive: true })
  window.addEventListener('touchmove', onTouchMove, { passive: true })
  window.addEventListener('touchend', onTouchEnd)
  window.addEventListener('keydown', onKey)
  window.addEventListener('pointermove', onMove)
  return () => {
    clearTimeout(timer)
    window.removeEventListener('wheel', onWheel)
    window.removeEventListener('touchstart', onTouchStart)
    window.removeEventListener('touchmove', onTouchMove)
    window.removeEventListener('touchend', onTouchEnd)
    window.removeEventListener('keydown', onKey)
    window.removeEventListener('pointermove', onMove)
  }
}
