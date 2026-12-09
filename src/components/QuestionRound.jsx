import { useEffect, useRef, useState } from "react"
import HazardButton from "@/components/HazardButton"
import QuestionImage from "@/components/QuestionImage"

// Tolkar spelarens inmatning ("4 800", "4800,5") till ett tal. Ogiltigt eller tomt ger null.
function parseGuess(text) {
  const cleaned = text.replace(/\s/g, "").replace(",", ".")
  if (cleaned === "") return null
  const value = Number(cleaned)
  return Number.isFinite(value) && value >= 0 ? value : null
}

// En fråga med nedräkning. Monteras om (via key) för varje ny fråga så att state nollställs.
// När tiden tar slut skickas det som står i fältet in (null om det är tomt).
export default function QuestionRound({ question, label, timeLimit, remainingMs = timeLimit * 1000, onSubmit }) {
  const [input, setInput] = useState("")
  const [secondsLeft, setSecondsLeft] = useState(Math.ceil(remainingMs / 1000))
  const inputRef = useRef(input)
  const submittedRef = useRef(false)
  const startedAtRef = useRef(null)
  const onSubmitRef = useRef(onSubmit)
  useEffect(() => {
    onSubmitRef.current = onSubmit
  }, [onSubmit])

  function submit() {
    if (submittedRef.current) return
    submittedRef.current = true
    const elapsed = startedAtRef.current === null ? 0 : performance.now() - startedAtRef.current
    onSubmitRef.current(parseGuess(inputRef.current), Math.min(timeLimit * 1000, Math.round(elapsed)))
  }

  useEffect(() => {
    startedAtRef.current = performance.now()
    const deadline = performance.now() + remainingMs
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - performance.now()) / 1000))
      setSecondsLeft(left)
      if (left === 0) {
        clearInterval(id)
        submit()
      }
    }, 200)
    return () => clearInterval(id)
    // submit läser bara refs, så effekten behöver inte köras om
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingMs])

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

  const canSubmit = parseGuess(input) !== null
  const urgency = secondsLeft <= 5 ? "danger" : secondsLeft <= 10 ? "warning" : "calm"

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-xl flex-col gap-6">
      {/* Timer */}
      <div className="flex items-center gap-4" role="timer" aria-label={`${secondsLeft} seconds left`}>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/12">
          <div
            className={`timer-bar timer-bar--${urgency} h-full origin-left rounded-full`}
            style={{ animationDuration: `${remainingMs}ms` }}
          />
        </div>
        <span
          className={`w-16 text-right font-orbitron text-2xl font-semibold tabular-nums ${
            urgency === "danger" ? "text-[#ff8a7a]" : urgency === "warning" ? "text-[#ffb454]" : "text-indigo-50"
          }`}
        >
          0:{String(secondsLeft).padStart(2, "0")}
        </span>
      </div>

      {/* Frågekort */}
      <section className="panel flex min-h-72 flex-col p-8 sm:min-h-96 sm:p-10">
        {label && <p className="panel__label mb-4">{label}</p>}
        <h2 className="font-orbitron text-2xl font-bold text-[#ffd58a] sm:text-4xl">{question.title}</h2>
        <p className="mt-4 text-lg leading-relaxed text-indigo-50 sm:text-2xl">{question.question}</p>
        <QuestionImage key={question.id} question={question} />
      </section>

      {/* Gissning */}
      <label className="panel panel--input flex items-center gap-4 px-8 py-6">
        <span className="shrink-0 text-lg text-indigo-200 sm:text-xl">Your guess:</span>
        <input
          autoFocus
          inputMode="decimal"
          autoComplete="off"
          value={input}
          onChange={handleChange}
          placeholder="0"
          className="min-w-0 flex-1 bg-transparent text-right font-orbitron text-3xl font-semibold text-[#ffd58a] outline-none placeholder:text-[#8b86a3] sm:text-4xl"
        />
        <span className="shrink-0 font-orbitron text-2xl font-semibold text-[#ffd58a] sm:text-3xl">{question.unit}</span>
      </label>

      <HazardButton type="submit" disabled={!canSubmit} className="self-center">
        Submit guess
      </HazardButton>
    </form>
  )
}
