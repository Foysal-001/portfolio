import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import Shot from './Shot'
import { about, links, projects, research, skills } from '../data/content'

function Ext({ href, children }) {
  return (
    <a className="ext" href={href} target="_blank" rel="noreferrer noopener">
      {children}
    </a>
  )
}

function Intro() {
  return (
    <div className="cols">
      <div>
        <p className="lead">
          I'm a Computer Science undergraduate at BRAC University in Dhaka, with a growing interest in intelligent systems,
          Computer Vision and Vision-Language Models.
        </p>
        <p>
          I've worked on software through academic and collaborative projects, and I'm exploring research literature in
          Computer Vision and Vision-Language Models while strengthening my foundations in machine learning.
        </p>
        <p>
          I'm also drawn to interdisciplinary research, human-centered computing and emerging AI applications.
        </p>
      </div>
      <dl className="facts">
        <div><dt>Studying</dt><dd>BSc in Computer Science, BRAC University</dd></div>
        <div><dt>Graduating</dt><dd>Expected 2027</dd></div>
        <div><dt>Based in</dt><dd>Dhaka, Bangladesh</dd></div>
        <div><dt>Interested in</dt><dd>Intelligent systems, Computer Vision, NLP, Vision-Language Models</dd></div>
        <div><dt>Enjoys</dt><dd>Software development, problem-solving and research</dd></div>
      </dl>
    </div>
  )
}

function Projects({ start }) {
  const [i, setI] = useState(start ?? 0)
  const p = projects[i]
  return (
    <div>
      <div className="tabs" role="tablist" aria-label="Projects">
        {projects.map((x, k) => (
          <button key={x.id} role="tab" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => setI(k)}>
            {x.name}
          </button>
        ))}
      </div>
      <div className="cols project" key={p.id}>
        <div>
          <p className="kind">{p.kind}: {p.tagline}</p>
          <h3>Overview</h3>
          <p>{p.overview}</p>
          <h3>The problem</h3>
          <p>{p.problem}</p>
          <h3>Features</h3>
          <ul className="bullets">
            {p.features.map((f) => <li key={f}>{f}</li>)}
          </ul>
        </div>
        <div>
          <h3>Technologies</h3>
          <ul className="chips">
            {p.tech.map((t) => <li key={t}>{t}</li>)}
          </ul>
          <h3>Screens</h3>
          <div className="shots">
            {p.shots.map((s, n) => <Shot key={s} id={p.id} n={n + 1} label={s} />)}
          </div>
          <p className="link-row"><Ext href={p.repo.url}>{p.repo.label}</Ext></p>
        </div>
      </div>
    </div>
  )
}

function Research() {
  return (
    <div className="cols">
      <div>
        <p className="status"><span className="dot" />{research.status}</p>
        <p className="thesis">{research.title}</p>
        <h3>Research question</h3>
        <p>{research.question}</p>
        <h3>Motivation</h3>
        {research.motivation.map((m) => <p key={m}>{m}</p>)}
      </div>
      <div>
        <h3>What the thesis looks at</h3>
        <ul className="axes">
          {research.axes.map((a) => <li key={a}>{a}</li>)}
        </ul>
        <h3>Current progress</h3>
        <p>Early preparation, with no experiments run yet:</p>
        <ul className="bullets">
          {research.progress.map((m) => <li key={m}>{m}</li>)}
        </ul>
      </div>
    </div>
  )
}

function Skills() {
  return (
    <div className="skill-grid">
      {skills.map((g) => (
        <section key={g.group}>
          <h3>{g.group}</h3>
          <ul className="chips">{g.items.map((s) => <li key={s}>{s}</li>)}</ul>
        </section>
      ))}
    </div>
  )
}

function About() {
  return (
    <div className="cols">
      <div>
        <h3>Education</h3>
        <ul className="timeline">
          {about.education.map((e) => (
            <li key={e.what}><strong>{e.what}</strong><span>{e.when}</span></li>
          ))}
        </ul>
        <h3>Recognition</h3>
        <ul className="bullets">{about.recognition.map((r) => <li key={r}>{r}</li>)}</ul>
        <h3>Goals</h3>
        <p>
          To keep building research foundations in Computer Vision and Vision-Language Models, and to turn the thesis
          direction on this site into a completed study.
        </p>
      </div>
      <div>
        <h3>Relevant coursework</h3>
        <ul className="chips">{about.coursework.map((c) => <li key={c}>{c}</li>)}</ul>
        <h3>Competitive programming</h3>
        <p>{about.cp}. <Ext href={links.codeforces}>Codeforces profile</Ext></p>
        <h3>Languages</h3>
        <p>{about.languages}</p>
      </div>
    </div>
  )
}

function Contact() {
  const rows = [
    { k: 'GitHub', v: 'github.com/Foysal-001', href: links.github },
    { k: 'LinkedIn', v: 'linkedin.com/in/md-foysal-ferdous-14753a292', href: links.linkedin },
    { k: 'Email', v: links.email, href: `mailto:${links.email}` },
    { k: 'Codeforces', v: 'GRIDFALL___', href: links.codeforces },
  ]
  return (
    <div>
      <p className="lead narrow">Open to conversations about research, projects and collaboration. The quickest way to reach me is email or LinkedIn.</p>
      <ul className="contact">
        {rows.map((r) => (
          <li key={r.k}>
            <a href={r.href} target={r.href.startsWith('mailto') ? undefined : '_blank'} rel="noreferrer noopener">
              <span>{r.k}</span>
              <strong>{r.v}</strong>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

const BODY = { intro: Intro, projects: Projects, research: Research, skills: Skills, about: About, contact: Contact }

export default function Detail({ panel, onClose }) {
  const sheet = useRef()
  const closing = useRef(false)
  const Body = BODY[panel.kind]

  useEffect(() => {
    const el = sheet.current
    const kids = el.querySelectorAll('.sheet-head > *, .sheet-body > *')
    const tl = gsap.timeline()
    tl.fromTo(el, { clipPath: 'inset(32% 24% 32% 24% round 28px)', opacity: 0 },
      { clipPath: 'inset(0% 0% 0% 0% round 28px)', opacity: 1, duration: 1.0, ease: 'power3.out', delay: 0.5 })
    tl.fromTo(kids, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: 'power2.out' }, '-=0.45')
    el.querySelector('.close')?.focus({ preventScroll: true })
    return () => tl.kill()
  }, [panel])

  const close = () => {
    if (closing.current) return
    closing.current = true
    gsap.to(sheet.current, {
      clipPath: 'inset(32% 24% 32% 24% round 28px)',
      opacity: 0,
      duration: 0.6,
      ease: 'power3.in',
      onComplete: onClose,
    })
  }

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="detail" role="dialog" aria-modal="true" aria-label={panel.title}>
      <div ref={sheet} className="sheet">
        <header className="sheet-head">
          <div>
            <p className="sheet-label">{panel.label}</p>
            <h2>{panel.title}</h2>
          </div>
          <button className="close" onClick={close}>Back to the spiral</button>
        </header>
        <div className="sheet-body">
          <Body start={panel.project} />
        </div>
      </div>
    </div>
  )
}
