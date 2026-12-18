import { useEffect, useLayoutEffect, useRef, useState } from "react"
import HoleBackdrop from "@/components/HoleBackdrop"
import NavBar from "@/components/NavBar"
import HazardButton from "@/components/HazardButton"
import NextFlightTimer from "@/components/NextFlightTimer"
import RocketShip from "@/components/RocketShip"
import StreakBadge from "@/components/StreakBadge"
import { getStreak, hasPlayedToday } from "@/lib/api"
import { flyHole } from "@/lib/launch"
import { loadSelectedShip } from "@/lib/ships"
import FloatingShips from "@/components/FloatingShips"

// `launching` är true under övergången till spelet: sidan ligger då ovanpå spelsidan och tonas bort
// medan hålet flyter ner till spelsidans hål (se lib/launch.js).
export default function Home({ launching = false, muted, onToggleMute, onStart, onNavigate }) {
  const [hot, setHot] = useState(false) // true när man hovrar/fokuserar Start flight
  const ref = useRef(null)

  useLayoutEffect(() => {
    if (launching) return flyHole(ref.current)
  }, [launching])

  const [played, setPlayed] = useState(null) // null medan vi kollar, sedan true/false om dagens runda redan är spelad

  const [streak, setStreak] = useState(0) // 0 visas inte; hämtas på nytt varje gång startsidan visas, så den är uppdaterad efter en spelad runda

  useEffect(() => {
    let cancelled = false
    getStreak()
      .then((value) => !cancelled && setStreak(value))
      .catch((err) => console.error("Kunde inte hämta streaken:", err))
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    let cancelled = false
    hasPlayedToday()
      .then((value) => !cancelled && setPlayed(value))
      .catch((err) => {
        console.error("Kunde inte kontrollera dagens runda:", err)
        if (!cancelled) setPlayed(false) // knappen blir då "Start flight"
      })
    return () => { cancelled = true }
  }, [])

  return (
    <main
      ref={ref}
      inert={launching}
      data-hot={hot && !launching}
      className={`home isolate flex min-h-screen flex-col items-center overflow-hidden bg-black font-grotesk text-white ${launching ? "is-launching absolute inset-x-0 top-0 z-10" : "relative"
        }`}
    >
      <HoleBackdrop />

      {/* skepp som svävar i bakgrunden */}
      <FloatingShips selectedShipId={loadSelectedShip().id}
        launching={launching}
      />      {/* Spelarens skepp vid hålets kant, som på spelsidan */}
      <div aria-hidden className="home-ship">
        <RocketShip ship={loadSelectedShip().id} />
      </div>
      <NavBar active="home" onNavigate={onNavigate} muted={muted} onToggleMute={onToggleMute} />

      {/* Titel */}
      <section className="relative z-10 mt-2 flex flex-col items-center px-6 text-center">
        <h1 className="font-orbitron text-6xl font-bold tracking-wide text-indigo-50 sm:text-8xl">Zorbit</h1>


        <p className="mt-8 max-w-xl text-base uppercase tracking-wide text-indigo-300 sm:text-xl">
          GUESS. SCORE. ESCAPE
        </p>


      </section>

      {/* Start-knapp och fotnot */}
      <section className="relative z-10 mt-auto flex flex-col items-center gap-4 pb-8">
        <StreakBadge streak={streak} />
        <NextFlightTimer />
        <HazardButton
          onClick={onStart}
          disabled={played === null}
          onMouseEnter={() => setHot(true)}
          onMouseLeave={() => setHot(false)}
          onFocus={() => setHot(true)}
          onBlur={() => setHot(false)}
        >{played === null ? "Loading…" : played ? "See results" : "Start flight"}</HazardButton>

        <p className="text-sm text-indigo-300 sm:text-lg">A new challenge . Every single day</p>
      </section>
    </main>
  )
}
