import click from "@/assets/audio/click.mp3"
import question from "@/assets/audio/question.mp3"
import thrust from "@/assets/audio/thrust.mp3"

const clips = { click, question, thrust }
const volume = { click: 0.25, question: 0.35, thrust: 0.28 }
const buffers = new Map()
const playing = new Map()
let context

// Lås upp ljudet i en användargest. En blockerad ljudenhet ska inte stoppa spelet.
function unlock() {
  if (!window.AudioContext) return
  try {
    context ??= new AudioContext()
    if (context.state === "suspended") context.resume().catch(() => {})
  } catch {
    return
  }
  for (const [name, url] of Object.entries(clips)) {
    if (buffers.has(name)) continue
    buffers.set(name, fetch(url)
      .then(response => response.arrayBuffer())
      .then(data => context.decodeAudioData(data))
      .catch(() => {
        buffers.delete(name)
        return null
      }))
  }
}

export function stopSound(name) {
  const source = playing.get(name)
  if (source?.buffer) source.stop()
  playing.delete(name)
}

export function playSound(name, seconds = Infinity) {
  if (!buffers.has(name) || document.hidden) return
  stopSound(name)
  const source = context.createBufferSource()
  playing.set(name, source)
  const requested = performance.now()
  buffers.get(name).then(buffer => {
    if (playing.get(name) !== source) return
    const delay = (performance.now() - requested) / 1000
    const duration = Math.min(buffer?.duration ?? 0, seconds - delay)
    if (duration < 0.05 || delay > 0.3 || context.state !== "running") {
      playing.delete(name)
      return
    }
    source.buffer = buffer
    const gain = context.createGain()
    const now = context.currentTime
    const level = volume[name]
    gain.gain.value = level
    if (name === "thrust") {
      gain.gain.setValueAtTime(0, now)
      gain.gain.linearRampToValueAtTime(level, now + 0.025)
      gain.gain.setValueAtTime(level, now + duration - Math.min(0.16, duration / 2))
      gain.gain.linearRampToValueAtTime(0, now + duration)
    }
    source.connect(gain).connect(context.destination)
    source.onended = () => {
      if (playing.get(name) === source) playing.delete(name)
    }
    source.start(now, 0, duration)
  })
}

export function listenForSounds() {
  function onClick(event) {
    if (!event.target.closest?.("button:enabled")) return
    unlock()
    playSound("click")
  }
  function silence() {
    for (const name of playing.keys()) stopSound(name)
  }
  document.addEventListener("pointerdown", unlock)
  document.addEventListener("keydown", unlock)
  document.addEventListener("click", onClick, true)
  document.addEventListener("visibilitychange", silence)
  return () => {
    document.removeEventListener("pointerdown", unlock)
    document.removeEventListener("keydown", unlock)
    document.removeEventListener("click", onClick, true)
    document.removeEventListener("visibilitychange", silence)
    silence()
  }
}
