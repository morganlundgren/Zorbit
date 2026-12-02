import { useCallback, useEffect, useState } from "react"

// Mäter bildfrekvensen och returnerar { tier: "high" | "low", retry }. Går bara åt ett håll
// (high -> low) så att effekterna inte blinkar av och på; retry() startar om mätningen.
// Används för att stänga av de dyra effekterna (partiklar, glödpulser) på långsamma datorer.
// Med enabled=false mäts inget och tier är alltid "high".
const WARMUP_MS = 1500 // ignorera uppstarten (laddning, typsnitt)
const WINDOW_MS = 2000
const MIN_FPS = 28
const BAD_WINDOWS_TO_DOWNGRADE = 2

export default function usePerformanceTier(enabled = true) {
  const [slow, setSlow] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!enabled || slow) return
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
        setSlow(true)
        cancelAnimationFrame(raf)
      }
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [enabled, slow, attempt])

  const retry = useCallback(() => {
    setSlow(false)
    setAttempt((a) => a + 1)
  }, [])

  return { tier: enabled && slow ? "low" : "high", retry }
}
