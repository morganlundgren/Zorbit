import { useEffect, useState } from "react"

// Mäter bildfrekvensen och returnerar "high" eller "low". Går bara åt ett håll
// (high -> low) så att effekterna inte blinkar av och på. Används för att stänga
// av de dyra effekterna (partiklar, pulser) på långsamma datorer.
const WARMUP_MS = 1500 // ignorera uppstarten (laddning, typsnitt)
const WINDOW_MS = 2000
const MIN_FPS = 28
const BAD_WINDOWS_TO_DOWNGRADE = 2

export default function usePerformanceTier() {
  const [tier, setTier] = useState("high")

  useEffect(() => {
    let raf
    let start = 0
    let windowStart = 0
    let frames = 0
    let bad = 0

    const reset = () => {
      windowStart = 0
      frames = 0
    }

    const tick = (t) => {
      raf = requestAnimationFrame(tick)
      if (document.hidden) return reset() // dold flik ritar inga bildrutor
      if (!start) start = t
      if (t - start < WARMUP_MS) return
      if (!windowStart) windowStart = t
      frames++
      const elapsed = t - windowStart
      if (elapsed < WINDOW_MS) return
      const fps = (frames * 1000) / elapsed
      bad = fps < MIN_FPS ? bad + 1 : 0
      reset()
      if (bad >= BAD_WINDOWS_TO_DOWNGRADE) {
        setTier("low")
        cancelAnimationFrame(raf)
      }
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return tier
}
