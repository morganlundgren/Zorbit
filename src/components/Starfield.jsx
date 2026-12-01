import { useEffect, useRef } from "react"

// Statiskt stjärnfält på en <canvas>. Ritas bara om när storleken ändras (ingen animationsloop).
// Stjärnorna slumpas med ett fast frö och relativa positioner, så de står kvar på samma
// ställe när fönstret ändrar storlek.
const DENSITY = 1 / 2600 // stjärnor per pixel (CSS-pixlar)
const TINTS = ["255,255,255", "205,220,255", "255,236,210", "190,205,255"]

// Liten deterministisk slumpgenerator (mulberry32)
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export default function Starfield({ seed = 7, className = "" }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext("2d")

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const rand = seeded(seed)
      const count = Math.round(w * h * DENSITY)
      for (let i = 0; i < count; i++) {
        const x = rand() * w
        const y = rand() * h
        // De flesta stjärnor är små och svaga, några få stora och ljusa
        const big = rand() < 0.04
        const r = big ? 1.1 + rand() * 0.9 : 0.3 + rand() * 0.8
        const alpha = big ? 0.85 + rand() * 0.15 : 0.25 + rand() * 0.55
        const tint = TINTS[Math.floor(rand() * TINTS.length)]

        if (big) {
          const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 5)
          glow.addColorStop(0, `rgba(${tint},${alpha * 0.35})`)
          glow.addColorStop(1, `rgba(${tint},0)`)
          ctx.fillStyle = glow
          ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10)
        }
        ctx.fillStyle = `rgba(${tint},${alpha})`
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [seed])

  return <canvas ref={ref} aria-hidden className={`pointer-events-none h-full w-full ${className}`} />
}
