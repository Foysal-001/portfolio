import { useCallback, useEffect, useState } from 'react'
import Experience from './scene/Experience'
import Hud from './ui/Hud'
import Detail from './ui/Detail'
import Gate from './ui/Gate'
import Cursor from './ui/Cursor'
import { startAudio } from './lib/audio'
import { attachInput, openDetail, closeDetail } from './lib/nav'
import { panels } from './data/content'

export default function App() {
  const [ready, setReady] = useState(false)
  const [active, setActive] = useState(0)
  const [detail, setDetail] = useState(null)
  const [hint, setHint] = useState(true)
  const [entered, setEntered] = useState(false)

  useEffect(() => {
    const fonts = ['800 64px Syne', '700 64px Syne', '500 30px "Hanken Grotesk"', '400 30px "Hanken Grotesk"', '400 40px "Share Tech Mono"']
    Promise.all(fonts.map((f) => document.fonts.load(f)))
      .catch(() => {})
      .then(() => setReady(true))
  }, [])

  useEffect(() => attachInput(panels.length, () => setHint(false)), [])

  const open = useCallback((i) => openDetail(() => setDetail(i)), [])
  const close = useCallback(() => {
    setDetail(null)
    closeDetail()
  }, [])

  return (
    <>
      <div className="world-atmosphere" aria-hidden="true">
        <div className="aurora aurora-one" />
        <div className="aurora aurora-two" />
        <div className="world-grain" />
        <div className="world-frame" />
      </div>
      {ready && <Experience onOpen={open} onActive={setActive} entered={entered} />}
      <Cursor />
      {ready && !entered && (
        <Gate onEnter={(sound) => { setEntered(true); if (sound) startAudio() }} />
      )}
      {entered && <Hud active={active} hint={hint} dimmed={detail !== null} />}
      {detail !== null && <Detail panel={panels[detail]} onClose={close} />}
    </>
  )
}
