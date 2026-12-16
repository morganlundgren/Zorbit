import { useEffect, useState } from "react"
import Starfield from "@/components/Starfield"
import HazardButton from "@/components/HazardButton"
import NextFlightTimer from "@/components/NextFlightTimer"
import StreakBadge from "@/components/StreakBadge"
import DistributionChart from "@/components/DistributionChart"
import { getDistribution, getStreak } from "@/lib/api"
import { formatAmount } from "@/lib/format"
import { MAX_TOTAL, zoneFor } from "@/lib/scoring"
import { betterThanPercent } from "@/lib/stats"

// Tillfällig slutskärm tills den riktiga resultatsidan (Figma "Post game") är byggd.
export default function RoundSummary({ answers, onRestart, onPlayAgain, restarting = false, restartError = null }) {
  const total = answers.reduce((sum, a) => sum + a.score, 0)
  const zone = zoneFor(total)

  // Dagens poängfördelning från databasen: { status: "loading" | "ready" | "error", data }
  const [dist, setDist] = useState({ status: "loading", data: null })
  useEffect(() => {
    let cancelled = false
    getDistribution()
      .then((data) => !cancelled && setDist({ status: "ready", data }))
      .catch((err) => {
        console.error("Kunde inte hämta poängfördelningen:", err)
        if (!cancelled) setDist({ status: "error", data: null })
      })
    return () => { cancelled = true }
  }, [])
  const percent = betterThanPercent(dist.data)

  // Streaken efter att dagens runda är avslutad
  const [streak, setStreak] = useState(0)
  useEffect(() => {
    let cancelled = false
    getStreak()
      .then((value) => !cancelled && setStreak(value))
      .catch((err) => console.error("Kunde inte hämta streaken:", err))
    return () => { cancelled = true }
  }, [])

  return (
    <main className="game-bg relative isolate flex min-h-screen flex-col items-center overflow-hidden px-6 py-12 font-grotesk text-white">
      <Starfield className="absolute inset-0 -z-10" />
      <h1 className="font-orbitron text-4xl font-bold text-indigo-50 sm:text-5xl">Round complete</h1>
      <StreakBadge streak={streak} className="mt-3 text-lg" />

      <section className="panel mt-8 flex w-full max-w-xl flex-col items-center gap-2 px-6 py-6 text-center">
        <p className="font-orbitron text-5xl font-bold text-[#ffd58a]">
          {total} <span className="text-2xl text-indigo-200">/ {MAX_TOTAL} pts</span>
        </p>
        <p className="text-lg text-indigo-50">
          You made it to <span className="font-semibold text-[#ffd58a]">{zone.name}</span>. {zone.comment}
        </p>
      </section>

      {dist.status === "ready" && dist.data.n > 0 && (
        <section className="panel mt-6 w-full max-w-xl px-6 py-5">
          <h2 className="font-orbitron text-lg font-semibold text-[#ffd58a]">How everyone did today</h2>
          {dist.data.n < 2 ? (
            <p className="mt-2 text-indigo-100">You're the first pilot today. Check back later to see how others did.</p>
          ) : (
            <>
              {percent !== null && (
                <p className="mt-1 text-indigo-100">
                  You scored higher than <span className="font-semibold text-[#ffd58a]">{percent}%</span> of the other {dist.data.n - 1} pilots.
                </p>
              )}
              <div className="mt-3">
                <DistributionChart distribution={dist.data} myScore={total} />
              </div>
              <p className="mt-1 text-sm text-indigo-300">
                Average {dist.data.mean} pts · {dist.data.n} pilots
              </p>
            </>
          )}
        </section>
      )}

      <ul className="mt-6 flex w-full max-w-xl flex-col gap-4">
        {answers.map(({ question, guess, score }) => (
          <li key={question.id} className="panel panel--plain px-6 py-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <p className="font-orbitron text-lg font-semibold text-[#ffd58a]">{question.title}</p>
              <span className="shrink-0 text-indigo-100">
                Your guess:{" "}
                <span className="font-semibold text-[#ffd58a]">
                  {guess === null ? "No answer" : formatAmount(guess, question.unit)}
                </span>
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-indigo-100">
              <span className="font-orbitron font-semibold text-indigo-50">{score} pts</span>
              <span>
                Answer: <span className="font-semibold text-white">{formatAmount(question.answer, question.unit)}</span>
              </span>
            </div>
          </li>
        ))}
      </ul>

      {onPlayAgain && <HazardButton className="mt-10" onClick={onPlayAgain} disabled={restarting}>
        {restarting ? "Starting…" : "Play again (local test)"}
      </HazardButton>}
      {restartError && <p role="alert" className="mt-4 text-indigo-50">Could not start a new test session. Please try again.</p>}
      <HazardButton className="mt-6" onClick={onRestart} disabled={restarting}>
        Back to start
      </HazardButton>
      <NextFlightTimer className="mt-6" />
    </main>
  )
}
