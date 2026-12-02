import { useCallback, useEffect, useMemo, useState } from "react"
import {
  SettingsContext,
  FX_KEYS,
  PRESETS,
  MAX_PARTICLES,
  clamp,
  defaultValues,
} from "@/lib/settings-context"
import usePerformanceTier from "@/lib/usePerformanceTier"

const STORAGE_KEY = "zorbit.settings.v1"

// Läser sparade val. Returnerar null om inget (giltigt) finns, då gäller standardvärdena.
function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!raw || typeof raw !== "object") return null
    const values = {}
    for (const k of FX_KEYS) values[k] = clamp(raw.values?.[k] ?? 100)
    return { values, auto: raw.auto !== false }
  } catch {
    return null
  }
}

export default function SettingsProvider({ children }) {
  // Sparas först när användaren ändrar något, så att "minska rörelse" i operativsystemet
  // fortsätter styra standardvärdena tills dess.
  const [saved, setSaved] = useState(load)
  const values = saved?.values ?? defaultValues()
  const auto = saved?.auto ?? true
  const { tier, retry } = usePerformanceTier(auto)

  const update = useCallback((patch) => {
    setSaved((prev) => {
      const next = {
        values: prev?.values ?? defaultValues(),
        auto: prev?.auto ?? true,
        ...patch,
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // privat läge eller full lagring: inställningen gäller bara tills sidan laddas om
      }
      return next
    })
  }, [])

  const setValue = useCallback(
    (key, v) => update({ values: { ...values, [key]: clamp(v) } }),
    [update, values],
  )
  const applyPreset = useCallback((name) => update({ values: { ...PRESETS[name] } }), [update])
  const reset = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignoreras
    }
    setSaved(null)
  }, [])
  const setAuto = useCallback((on) => update({ auto: on }), [update])

  // Sätt CSS-variablerna som index.css läser
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty("--fx-pulse", values.pulse / 100)
    root.style.setProperty("--fx-motion", values.motion / 100)
    root.style.setProperty("--fx-glow", values.glow / 100)
    root.dataset.fxMotion = values.motion === 0 ? "off" : "on"
  }, [values])

  useEffect(() => {
    document.documentElement.dataset.quality = tier
  }, [tier])

  const value = useMemo(
    () => ({
      values,
      auto,
      quality: tier,
      particleCount: tier === "low" ? 0 : Math.round((MAX_PARTICLES * values.particles) / 100),
      setValue,
      applyPreset,
      reset,
      setAuto,
      retryQuality: retry,
    }),
    [values, auto, tier, setValue, applyPreset, reset, setAuto, retry],
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
