import { useEffect, useRef, useState } from "react"
import HazardButton from "@/components/HazardButton"

// Tolkar spelarens inmatning ("4 800", "4800,5") till ett tal. Ogiltigt eller tomt ger null.
function parseGuess(text) {
  const cleaned = text.replace(/\s/g, "").replace(",", ".")
  if (cleaned === "") return null
  const value = Number(cleaned)
  return Number.isFinite(value) && value >= 0 ? value : null
}

// En fråga med nedräkning. Monteras om (via key) för varje ny fråga så att state nollställs.
// När tiden tar slut skickas det som står i fältet in (null om det är tomt).
export default function QuestionRound({ question, timeLimit, isLast, onSubmit }) {
  const [input, setInput] = useState("")
  const [secondsLeft, setSecondsLeft] = useState(timeLimit)
  const inputRef = useRef(input)
  const submittedRef = useRef(false)
  const onSubmitRef = useRef(onSubmit)
  useEffect(() => {
    onSubmitRef.current = onSubmit
  }, [onSubmit])

  function submit() {
    if (submittedRef.current) return
    submittedRef.current = true
    onSubmitRef.current(parseGuess(inputRef.current))
  }

  useEffect(() => {
    const deadline = Date.now() + timeLimit * 1000
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      setSecondsLeft(left)
      if (left === 0) {
        clearInterval(id)
        submit()
      }
    }, 200)
    return () => clearInterval(id)
    // submit läser bara refs, så effekten behöver inte köras om
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLimit])

  function handleChange(e) {
    // Tillåt bara siffror, mellanslag och ett decimaltecken
    const value = e.target.value.replace(/[^\d\s.,]/g, "")
    inputRef.current = value
    setInput(value)
  }

  function handleSubmit(e) {
    e.preventDefault()
    submit()
  }

  const Icon = question.icon
  const canSubmit = parseGuess(input) !== null
  const urgency = secondsLeft <= 5 ? "danger" : secondsLeft <= 10 ? "warning" : "calm"

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-xl flex-col gap-6">
      {/* Timer */}
      <div className="flex items-center gap-4" role="timer" aria-label={`${secondsLeft} seconds left`}>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/15">
          <div
            className={`timer-bar timer-bar--${urgency} h-full origin-left rounded-full`}
            style={{ animationDuration: `${timeLimit}s` }}
          />
        </div>
        <span
          className={`w-16 text-right font-orbitron text-2xl font-semibold tabular-nums ${
            urgency === "danger" ? "text-red-400" : urgency === "warning" ? "text-amber-300" : "text-white"
          }`}
        >
          0:{String(secondsLeft).padStart(2, "0")}
        </span>
      </div>

      {/* Frågekort */}
      <section className="flex min-h-72 flex-col rounded-3xl border border-indigo-300/25 bg-[#1c1f52]/90 p-8 shadow-2xl backdrop-blur-sm sm:min-h-96 sm:p-10">
        <h2 className="font-orbitron text-2xl font-bold text-pink-300 sm:text-4xl">{question.title}</h2>
        <p className="mt-4 text-lg leading-relaxed text-indigo-50 sm:text-2xl">{question.question}</p>
        <Icon aria-hidden className="mt-auto size-24 self-start pt-6 text-indigo-200/80 sm:size-32" strokeWidth={1.25} />
      </section>

      {/* Gissning */}
      <label className="flex items-center gap-4 rounded-3xl border border-indigo-300/20 bg-[#080a1f]/95 px-8 py-6 focus-within:border-sky-300/70">
        <span className="shrink-0 text-lg text-indigo-200 sm:text-xl">Your guess:</span>
        <input
          autoFocus
          inputMode="decimal"
          autoComplete="off"
          value={input}
          onChange={handleChange}
          placeholder="0"
          className="min-w-0 flex-1 bg-transparent text-right font-orbitron text-3xl font-semibold text-sky-300 outline-none placeholder:text-indigo-300/40 sm:text-4xl"
        />
        <span className="shrink-0 font-orbitron text-2xl font-semibold text-sky-300 sm:text-3xl">{question.unit}</span>
      </label>

      <HazardButton type="submit" disabled={!canSubmit} className="self-center sm:self-start">
        {isLast ? "See results" : "Next item"}
      </HazardButton>
    </form>
  )
}
