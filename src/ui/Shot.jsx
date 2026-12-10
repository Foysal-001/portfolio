import { useState } from 'react'

// Shows /public/shots/<id>-<n>.png when it exists; otherwise a labelled wireframe.
export default function Shot({ id, n, label }) {
  const [failed, setFailed] = useState(false)
  if (!failed) {
    return (
      <figure className="shot">
        <img src={`/shots/${id}-${n}.png`} alt={label} onError={() => setFailed(true)} loading="lazy" />
        <figcaption>{label}</figcaption>
      </figure>
    )
  }
  const seed = (label.length * 7 + n * 13) % 5
  const rows = [0, 1, 2, 3].map((r) => 40 + ((seed * 17 + r * 29) % 55))
  return (
    <figure className="shot">
      <svg viewBox="0 0 320 200" role="img" aria-label={`Wireframe: ${label}`}>
        <rect x="1" y="1" width="318" height="198" rx="10" className="w-frame" />
        <circle cx="16" cy="14" r="3" className="w-dot" />
        <circle cx="27" cy="14" r="3" className="w-dot" />
        <circle cx="38" cy="14" r="3" className="w-dot" />
        <line x1="1" y1="28" x2="319" y2="28" className="w-line" />
        <rect x="12" y="40" width="64" height="148" rx="6" className="w-block" />
        {rows.map((w, i) => (
          <rect key={i} x="88" y={42 + i * 26} width={(w / 100) * 210} height="16" rx="5" className={i === seed % 4 ? 'w-hot' : 'w-block'} />
        ))}
        <rect x="88" y="150" width="100" height="38" rx="6" className="w-block" />
        <rect x="198" y="150" width="100" height="38" rx="6" className="w-block" />
      </svg>
      <figcaption>{label}</figcaption>
    </figure>
  )
}
