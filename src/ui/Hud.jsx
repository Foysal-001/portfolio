import { useEffect, useRef, useState } from 'react'
import { goTo, nav } from '../lib/nav'
import { panels, hueColor } from '../data/content'
import { isOn, subscribe, toggleAudio } from '../lib/audio'

export default function Hud({ active, hint, dimmed }) {
  const rail = useRef()
  const [sound, setSound] = useState(isOn())
  useEffect(() => subscribe(setSound), [])

  useEffect(() => {
    let raf
    const tick = () => {
      if (rail.current) rail.current.style.transform = `scaleY(${(nav.p / (panels.length - 1)).toFixed(4)})`
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className={`hud ${dimmed ? 'is-dimmed' : ''}`} style={{ '--accent': hueColor[panels[active].hue] }}>
      <button className="mark" onClick={() => goTo(0, 2)}>Foysal Ferdous</button>

      <nav className="top-nav glass" aria-label="Quick links">
        <button onClick={() => goTo(1, 1.8)}>Projects</button>
        <button onClick={() => goTo(panels.length - 1, 2)}>Contact</button>
        <span className="top-nav-sep" />
        <button className={`snd ${sound ? 'on' : ''}`} onClick={toggleAudio} aria-pressed={sound} aria-label="Toggle sound">
          <i /><i /><i /><i />
        </button>
      </nav>

      <nav className="index glass" aria-label="Spiral index">
        <span className="index-rail"><span ref={rail} className="index-fill" /></span>
        <ul>
          {panels.map((p, i) => (
            <li key={p.id}>
              <button className={i === active ? 'on' : ''} onClick={() => goTo(i, 1.8)} aria-current={i === active}>
                <b style={{ background: hueColor[p.hue] }} />
                {p.id === 'intro' ? 'Introduction' : p.title}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <p className={`hint ${hint ? '' : 'gone'}`}>Scroll to travel. Click the centre panel to open it.</p>
    </div>
  )
}
