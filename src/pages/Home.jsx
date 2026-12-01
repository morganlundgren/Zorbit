import { useState } from "react"
import HoleBackdrop from "@/components/HoleBackdrop"
import NavBar from "@/components/NavBar"
import HazardButton from "@/components/HazardButton"

export default function Home({ muted, onToggleMute, onStart, onNavigate }) {
  const [hot, setHot] = useState(false) // true när man hovrar/fokuserar Start flight

  return (
    <main data-hot={hot} className="home relative isolate flex min-h-screen flex-col items-center overflow-hidden bg-black font-grotesk text-white">
      <HoleBackdrop />
      <NavBar active="home" onNavigate={onNavigate} muted={muted} onToggleMute={onToggleMute} />

      {/* Titel */}
      <section className="relative z-10 mt-2 flex flex-col items-center px-6 text-center">
        <h1 className="font-orbitron text-6xl font-bold tracking-wide text-indigo-50 sm:text-8xl">Zorbit</h1>
        <p className="mt-8 max-w-xl text-base uppercase tracking-wide text-indigo-300 sm:text-xl">
          Guess the weight of five items and collect points to escape the black hole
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
        <p className="text-sm text-indigo-300 sm:text-lg">5 items · 30 seconds each · new round every day</p>
      </section>
    </main>
  )
}
