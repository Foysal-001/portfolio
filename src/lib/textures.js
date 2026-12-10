import * as THREE from 'three'

const W = 1024
const H = 640

const PALETTES = {
  teal: { base: ['#041a22', '#0a2f3c'], glow: ['#27e0c8', '#4aa3ff', '#ff6fa8'], line: '#aef5ea', rim: '#5fd0bf' },
  brass: { base: ['#1c0f06', '#3a1a0e'], glow: ['#ffb25a', '#ff6a7a', '#7a5bff'], line: '#ffd9a0', rim: '#e2bd7e' },
  rose: { base: ['#1f0618', '#3d0f33'], glow: ['#ff4fa3', '#b06bff', '#ffb36b'], line: '#ffc4dd', rim: '#ee7ea6' },
  sky: { base: ['#050f2a', '#0b2257'], glow: ['#4a9bff', '#2fe0d0', '#ff6fb0'], line: '#bde0ff', rim: '#68b9ec' },
  ember: { base: ['#210804', '#40120a'], glow: ['#ff6a3c', '#ff3f7f', '#ffd27a'], line: '#ffc2a0', rim: '#ee7a58' },
  mint: { base: ['#041a14', '#0a3a2c'], glow: ['#46f0b0', '#3aa7ff', '#c58bff'], line: '#c4ffe6', rim: '#9ce6b8' },
  violet: { base: ['#120a2a', '#26104f'], glow: ['#9a6bff', '#ff5fb0', '#4ac8ff'], line: '#d6c4ff', rim: '#a47cff' },
}

function rng(seed) {
  let s = seed >>> 0
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296)
}

function tex(canvas) {
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

// Generative nebula artwork that sits inside each glass slab: smoke built from many soft
// blobs walked along a flow field, then a few horizontal glitch slices.
export function makeArt(seed, hue) {
  const pal = PALETTES[hue]
  const r = rng(seed)
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')

  const bg = g.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, pal.base[0])
  bg.addColorStop(1, pal.base[1])
  g.fillStyle = bg
  g.fillRect(0, 0, W, H)

  g.globalCompositeOperation = 'lighter'
  const f1 = 0.003 + r() * 0.003
  const f2 = 0.004 + r() * 0.003
  const p1 = r() * 6
  const p2 = r() * 6
  for (let k = 0; k < 46; k++) {
    let x = r() * W
    let y = r() * H
    const col = pal.glow[k % 3]
    for (let s2 = 0; s2 < 22; s2++) {
      const a = Math.sin(x * f1 + p1) * 2.6 + Math.cos(y * f2 + p2) * 2.6
      x += Math.cos(a) * 26
      y += Math.sin(a) * 26
      const rad = 34 + r() * 90
      const rg = g.createRadialGradient(x, y, 0, x, y, rad)
      rg.addColorStop(0, col + '2e')
      rg.addColorStop(1, col + '00')
      g.fillStyle = rg
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
    }
  }
  g.lineWidth = 1
  for (let i = 0; i < 70; i++) {
    let x = r() * W
    let y = r() * H
    g.beginPath()
    g.moveTo(x, y)
    for (let st = 0; st < 90; st++) {
      const a = Math.sin(x * f1 + p1) * 2.4 + Math.cos(y * f2 + p2) * 2.4
      x += Math.cos(a) * 5
      y += Math.sin(a) * 5
      g.lineTo(x, y)
    }
    g.strokeStyle = pal.line + (r() > 0.85 ? '77' : '22')
    g.stroke()
  }
  for (let i = 0; i < 320; i++) {
    g.fillStyle = pal.line + '66'
    g.fillRect(r() * W, r() * H, 1.5, 1.5)
  }

  // Calm the top so the type reads, then glitch a few slices sideways.
  g.globalCompositeOperation = 'source-over'
  const shade = g.createLinearGradient(0, 0, 0, H * 0.7)
  shade.addColorStop(0, 'rgba(2,6,12,0.5)')
  shade.addColorStop(1, 'rgba(2,6,12,0)')
  g.fillStyle = shade
  g.fillRect(0, 0, W, H)
  for (let i = 0; i < 6; i++) {
    const y = Math.floor(r() * (H - 40))
    const h = 6 + Math.floor(r() * 26)
    g.drawImage(c, 0, y, W, h, (r() - 0.5) * 60, y, W, h)
  }

  return tex(c)
}

function wrap(g, text, maxW) {
  const words = text.split(' ')
  const lines = []
  let line = ''
  for (const w of words) {
    const test = line ? line + ' ' + w : w
    if (g.measureText(test).width > maxW && line) {
      lines.push(line)
      line = w
    } else line = test
  }
  lines.push(line)
  return lines
}

// Type lives on its own transparent plane just in front of the glass: centred, mono, with a
// small chromatic split like a signal glitch.
export function makeText(panel) {
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  g.textAlign = 'center'
  g.textBaseline = 'alphabetic'
  const cx = W / 2
  const mono = '"Share Tech Mono", monospace'

  g.font = `400 21px ${mono}`
  g.letterSpacing = '3px'
  g.fillStyle = 'rgba(236, 240, 232, 0.72)'
  g.fillText(panel.label.toUpperCase(), cx, 92)

  const title = panel.title.toUpperCase()
  const size = title.length > 13 ? 50 : 62
  g.font = `400 ${size}px ${mono}`
  g.letterSpacing = '4px'
  const lines = wrap(g, title, W - 140)
  const lh = size * 1.12
  let y = H * 0.4 + size * 0.3
  lines.forEach((l) => {
    g.fillStyle = 'rgba(255, 60, 140, 0.5)'
    g.fillText(l, cx - 3, y)
    g.fillStyle = 'rgba(60, 220, 255, 0.5)'
    g.fillText(l, cx + 3, y)
    g.fillStyle = '#f7f4ec'
    g.fillText(l, cx, y)
    y += lh
  })

  g.font = `400 22px ${mono}`
  g.letterSpacing = '1px'
  g.fillStyle = 'rgba(236, 240, 232, 0.78)'
  g.fillText(panel.sub, cx, y + 14)

  return tex(c)
}

export function roundedShape(w, h, r) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}

export function makeSlab(w, h, r, depth) {
  const geo = new THREE.ExtrudeGeometry(roundedShape(w, h, r), {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.035,
    bevelSegments: 4,
    curveSegments: 18,
  })
  geo.translate(0, 0, -depth / 2)
  return geo
}
