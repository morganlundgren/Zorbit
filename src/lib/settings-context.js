import { createContext, useContext } from "react"

// De fyra effektreglagen (0–100). Lagras i localStorage och sätts som CSS-variabler
// (--fx-particles räknas om till antal partiklar i JS, de andra styr CSS direkt).
export const FX_KEYS = ["particles", "pulse", "motion", "glow"]

export const PRESETS = {
  Low: { particles: 0, pulse: 40, motion: 30, glow: 60 },
  Medium: { particles: 50, pulse: 70, motion: 70, glow: 85 },
  High: { particles: 100, pulse: 100, motion: 100, glow: 100 },
}

export const MAX_PARTICLES = 80

export const clamp = (n) => Math.min(100, Math.max(0, Math.round(Number(n) || 0)))

// Utan sparade val: respektera operativsystemets "minska rörelse" (inga partiklar, pulser eller rörelse)
export function defaultValues() {
  const reduced =
    typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  return reduced
    ? { particles: 0, pulse: 0, motion: 0, glow: 100 }
    : { ...PRESETS.High }
}

export const SettingsContext = createContext(null)

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error("useSettings måste användas inom <SettingsProvider>")
  return ctx
}
