import { useState } from "react"
import { CircleQuestionMark, Volume2, VolumeX } from "lucide-react"
import BlackHole from "@/components/BlackHole"
import Particles from "@/components/Particles"
import usePerformanceTier from "@/lib/usePerformanceTier"
import HazardButton from "@/components/HazardButton"

const NAV_ITEMS = ["Home", "Leaderboard", "Profile", "Settings"]

export default function Home({ onStart }) {
  const [muted, setMuted] = useState(false)
  const quality = usePerformanceTier() // "low" stänger av de dyra effekterna
  const [hot, setHot] = useState(false) // true när man hovrar/fokuserar Start flight

  return (
    <main data-hot={hot} data-quality={quality} className="home relative isolate flex min-h-screen flex-col items-center overflow-hidden bg-black font-grotesk text-white">
      {/* Bakgrund: glöd bakom det svarta hålet */}
      <div
        aria-hidden
        className="absolute inset-0 -z-30"
        style={{
          background:
            "radial-gradient(ellipse at 0% 50%, #c26a2e55, transparent 45%), radial-gradient(ellipse at 100% 50%, #c26a2e55, transparent 45%), #2a1f2b",
        }}
      />

      <BlackHole className="-z-20" />
      {quality === "high" && (
        <Particles className="pointer-events-none absolute inset-0 -z-[15] h-full w-full" />
      )}

      <div aria-hidden className="stars absolute inset-0 -z-[25]" />

      {/* Navigation */}
      <header className="relative z-10 flex w-full items-start justify-between px-6 pt-6 sm:px-[7%]">
        <nav className="flex flex-wrap gap-x-8 gap-y-2 sm:gap-x-24">
          {NAV_ITEMS.map((item) => (
            <a
              key={item}
              href="#"
              onClick={(e) => e.preventDefault()}
              className="text-lg text-indigo-200 transition-colors hover:text-white sm:text-2xl"
            >
              {item}
            </a>
          ))}
        </nav>
        <div className="flex flex-col items-center gap-4 text-white/60">
          <button
            type="button"
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
            onClick={() => setMuted((m) => !m)}
            className="transition-colors hover:text-white"
          >
            {muted ? <VolumeX className="size-9" /> : <Volume2 className="size-9" />}
          </button>
          <button type="button" aria-label="How to play" className="transition-colors hover:text-white">
            <CircleQuestionMark className="size-9" />
          </button>
        </div>
      </header>

      {/* Titel */}
      <section className="relative z-10 mt-2 flex flex-col items-center px-6 text-center">
        <h1 className="font-orbitron text-6xl font-bold tracking-wide text-indigo-50 sm:text-8xl">Zorbit</h1>
        <p className="mt-8 max-w-xl text-base uppercase tracking-wide text-indigo-300 sm:text-xl">
          Guess the weight of three items and collect points to escape the black hole
        </p>
      </section>

      {/* Start-knapp och fotnot */}
      <section className="relative z-10 mt-auto flex flex-col items-center gap-4 pb-8">
        <HazardButton
          onClick={onStart}
          onMouseEnter={() => setHot(true)}
          onMouseLeave={() => setHot(false)}
          onFocus={() => setHot(true)}
          onBlur={() => setHot(false)}
        >Start flight</HazardButton>
        <p className="text-sm text-indigo-300 sm:text-lg">3 items · 1 guess each · new round every day</p>
      </section>
    </main>
  )
}
