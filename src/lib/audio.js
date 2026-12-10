// Ambient soundtrack. If you add public/audio/ambient.mp3 it is used (looped).
// Otherwise an original, generative space-organ piece is synthesised with Web Audio,
// so there is no file to download and nothing to license.

const LEVEL = 0.2 // overall loudness (0 to 1). Keep it low.
let ctx = null
let master = null
let fileEl = null
let timer = null
let on = false
let started = false
const listeners = new Set()
const emit = () => listeners.forEach((f) => f(on))

export const subscribe = (f) => (listeners.add(f), () => listeners.delete(f))
export const isOn = () => on

const hz = (m) => 440 * Math.pow(2, (m - 69) / 12)

function impulse(ac, seconds, decay) {
  const len = ac.sampleRate * seconds
  const buf = ac.createBuffer(2, len, ac.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay)
  }
  return buf
}

// Slow four-chord cycle, A minor flavoured, 8 seconds per chord.
const CHORDS = [
  { bass: 33, pad: [57, 64, 69, 72, 76], arp: [69, 72, 76, 79, 76, 72] }, // Am(add9)
  { bass: 29, pad: [53, 60, 65, 69, 76], arp: [65, 69, 72, 76, 72, 69] }, // Fmaj7
  { bass: 36, pad: [55, 64, 67, 72, 76], arp: [67, 72, 76, 79, 76, 72] }, // C
  { bass: 31, pad: [55, 62, 67, 71, 74], arp: [67, 71, 74, 79, 74, 71] }, // G
]
const BAR = 8

function pad(ac, bus, midi, t, dur, gain) {
  ;[-5, 5].forEach((cents, i) => {
    const o = ac.createOscillator()
    o.type = i ? 'triangle' : 'sine'
    o.frequency.value = hz(midi)
    o.detune.value = cents
    const g = ac.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(gain, t + 3)
    g.gain.setValueAtTime(gain, t + dur - 1)
    g.gain.linearRampToValueAtTime(0.0001, t + dur + 3)
    o.connect(g).connect(bus)
    o.start(t)
    o.stop(t + dur + 3.2)
  })
}

function pluck(ac, bus, midi, t, gain) {
  const o = ac.createOscillator()
  o.type = 'triangle'
  o.frequency.value = hz(midi)
  const g = ac.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(gain, t + 0.04)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2)
  o.connect(g).connect(bus)
  o.start(t)
  o.stop(t + 2.3)
}

function buildSynth(ac, out) {
  const conv = ac.createConvolver()
  conv.buffer = impulse(ac, 6, 2.4)
  const wet = ac.createGain()
  wet.gain.value = 0.9
  conv.connect(wet).connect(out)

  const tone = ac.createBiquadFilter()
  tone.type = 'lowpass'
  tone.frequency.value = 1500
  const lfo = ac.createOscillator()
  const lfoG = ac.createGain()
  lfo.frequency.value = 0.05
  lfoG.gain.value = 600
  lfo.connect(lfoG).connect(tone.frequency)
  lfo.start()

  const dry = ac.createGain()
  dry.gain.value = 0.45
  tone.connect(dry).connect(out)
  tone.connect(conv)

  let bar = 0
  let nextT = ac.currentTime + 0.1
  const schedule = () => {
    while (nextT < ac.currentTime + 12) {
      const c = CHORDS[bar % CHORDS.length]
      pad(ac, tone, c.bass, nextT, BAR, 0.16)
      pad(ac, tone, c.bass + 12, nextT, BAR, 0.07)
      c.pad.forEach((m) => pad(ac, tone, m, nextT, BAR, 0.035))
      for (let k = 0; k < 16; k++) pluck(ac, tone, c.arp[k % c.arp.length] + (k % 8 > 5 ? 12 : 0), nextT + k * 0.5, 0.028)
      nextT += BAR
      bar++
    }
  }
  schedule()
  timer = setInterval(schedule, 2000)
}

async function haveFile() {
  try {
    const r = await fetch('/audio/ambient.mp3', { method: 'HEAD' })
    return r.ok && (r.headers.get('content-type') || '').startsWith('audio')
  } catch {
    return false
  }
}

function fade(to, seconds) {
  if (fileEl) {
    const from = fileEl.volume
    const t0 = performance.now()
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / (seconds * 1000))
      fileEl.volume = Math.max(0, Math.min(1, from + (to * LEVEL * 2 - from) * k))
      if (k < 1) requestAnimationFrame(step)
      else if (to === 0) fileEl.pause()
    }
    step()
  } else if (master) {
    master.gain.cancelScheduledValues(ctx.currentTime)
    master.gain.setTargetAtTime(to * LEVEL, ctx.currentTime, seconds / 3)
  }
}

export async function startAudio() {
  if (on) return
  on = true
  emit()
  if (!started) {
    started = true
    if (await haveFile()) {
      fileEl = new Audio('/audio/ambient.mp3')
      fileEl.loop = true
      fileEl.volume = 0
      await fileEl.play().catch(() => {})
    } else {
      ctx = new (window.AudioContext || window.webkitAudioContext)()
      master = ctx.createGain()
      master.gain.value = 0
      master.connect(ctx.destination)
      buildSynth(ctx, master)
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) ctx?.suspend()
      else if (on) ctx?.resume()
    })
  } else {
    await ctx?.resume()
    fileEl?.play()
  }
  fade(1, 5)
}

export function stopAudio() {
  if (!on) return
  on = false
  emit()
  fade(0, 1.2)
}

export const toggleAudio = () => (on ? stopAudio() : startAudio())
