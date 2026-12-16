import { useEffect, useRef } from "react"
import { useSettings } from "@/lib/settings-context"

// Partiklar som spiralerar in mot singulariteten. Utan holeFraction fyller de hela skärmen och
// hålet antas vara det stora startsidehålet. Med holeFraction (0–1) ligger hålet i mitten av canvasen och
// dess radie är den andelen av canvasens halva sida, så att ett mindre hål kan få en egen canvas.
// sizeScale och trailScale gör prickarna och svansarna större när hålet är litet (svansen räknas
// annars i hålets radie och blir kort).
// Ritas på en <canvas> (billigare än hundratals DOM-element). Pausas när fliken
// är dold. Antalet (count) kan ändras medan den körs utan att partiklarna startar om.
const TAU = Math.PI * 2
const BOOST = 1.9 // hur mycket snabbare partiklarna går när knappen hovras
const TRAIL = 0.05 // svansens längd i sekunder
const BRIGHTNESS = 0.55 // 1 = full ljusstyrka, lägre = svagare partiklar
const rand = (a, b) => a + Math.random() * (b - a)

export default function Particles({ count = 80, boost = false, holeFraction, sizeScale = 1, trailScale = 1, className = "" }) {
  const countRef = useRef(count)
  useEffect(() => {
    countRef.current = count
  }, [count])
  // Reglaget "Motion" styr partiklarnas fart (aldrig 0, samma golv som --fx-speed i index.css)
  const { values } = useSettings()
  const speedRef = useRef(1)
  useEffect(() => {
    speedRef.current = Math.max(values.motion / 100, 0.05)
  }, [values.motion])
  const ref = useRef(null)
  const boostRef = useRef(boost)
  useEffect(() => {
    boostRef.current = boost
  }, [boost])

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext("2d")
    let w, h, dpr, cx, cy, R, raf, last = 0, mul = 1

    const resize = () => {
      dpr = 1 // prickarna är små, hög upplösning ger ingen synlig vinst
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      cx = (w / 2) * dpr
      cy = (h / 2) * dpr
      // Utan holeFraction: samma storlek som startsidehålet i CSS, max(94vw, 108vh) i diameter
      R = holeFraction
        ? (Math.min(w, h) / 2) * holeFraction * dpr
        : (Math.max(0.94 * w, 1.08 * h) / 2) * dpr
    }

    const spawn = (p, initial) => {
      p.r = R * (initial ? rand(0.05, 1.2) : rand(0.95, 1.25))
      p.a = rand(0, TAU)
      p.speed = rand(0.6, 1.4)
      p.size = rand(0.8, 2.2)
      p.age = initial ? 1 : 0
    }

    resize()
    const particles = Array.from({ length: countRef.current }, () => {
      const p = {}
      spawn(p, true)
      return p
    })

    const frame = (t) => {
      raf = requestAnimationFrame(frame)
      const rawDt = Math.min((t - last) / 1000, 0.05)
      last = t
      // glidande övergång mot snabbare fart när knappen hovras
      mul += ((boostRef.current ? BOOST : 1) - mul) * Math.min(1, rawDt * 3)
      const dt = rawDt * mul * speedRef.current
      if (document.hidden || rawDt <= 0) return

      // Anpassa antalet partiklar till reglaget (nya glider in från kanten, överskott tas bort)
      while (particles.length < countRef.current) {
        const p = {}
        spawn(p, false)
        particles.push(p)
      }
      if (particles.length > countRef.current) particles.length = countRef.current

      // Rensa hela ytan billigt (ingen blandning) och rita varje partikel som ett kort streck
      ctx.globalCompositeOperation = "source-over"
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.globalCompositeOperation = "lighter"
      ctx.lineCap = "round"

      for (const p of particles) {
        const near = Math.max(p.r / R, 0.04)
        // dras in snabbare ju närmare mitten, och virvlar snabbare runt
        const vr = p.speed * R * (0.1 + 0.25 * (1 - Math.min(near, 1)))
        const va = Math.min(0.25 / Math.sqrt(near), 3.5)
        p.r -= vr * dt
        p.a += va * dt
        p.age = Math.min(p.age + dt, 1)
        if (p.r < R * 0.015) {
          spawn(p, false)
          continue
        }
        const alpha = Math.min(1, near / 0.25) * p.age * BRIGHTNESS
        const size = p.size * sizeScale * dpr * (0.4 + 0.6 * Math.min(near / 0.5, 1))
        // Svansen: där partikeln var för TRAIL sekunder sedan (räknas ut, ingen historik behövs)
        const tr = p.r + vr * TRAIL * trailScale
        const ta = p.a - va * TRAIL * trailScale
        ctx.strokeStyle = `rgba(255, ${(190 + 50 * near) | 0}, ${(120 + 80 * near) | 0}, ${alpha})`
        ctx.lineWidth = size * 1.4
        ctx.beginPath()
        ctx.moveTo(cx + tr * Math.cos(ta), cy + tr * Math.sin(ta))
        ctx.lineTo(cx + p.r * Math.cos(p.a), cy + p.r * Math.sin(p.a))
        ctx.stroke()
      }
    }

    raf = requestAnimationFrame(frame)
    window.addEventListener("resize", resize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", resize)
    }
  }, [holeFraction, sizeScale, trailScale])

  return <canvas ref={ref} aria-hidden className={className} />
}
