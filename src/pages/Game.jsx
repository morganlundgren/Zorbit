import { useState } from "react"
import { Volume2, VolumeX } from "lucide-react"
import Starfield from "@/components/Starfield"
import OrbitBackdrop from "@/components/OrbitBackdrop"
import QuestionRound from "@/components/QuestionRound"
import RevealCard from "@/components/RevealCard"
import { formatAmount } from "@/lib/format"
import { QUESTIONS } from "@/data/questions"
import { MAX_TOTAL, scoreGuess, zoneFor } from "@/lib/scoring"

const TIME_LIMIT = 30

// Spelsidan: varje fråga har två faser. "question" = gissa med timer, "reveal" = rätt svar
// och poäng medan raketen flyttar ut. När alla är klara anropas onFinish med svaren.
export default function Game({ muted, onToggleMute, onFinish, initialGameState, onGameStateChange, }) {
  /*
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [phase, setPhase] = useState("question")
  */
  const [index, setIndex] = useState(
    initialGameState?.question_index ?? 0
  )

  const [answers, setAnswers] = useState(
    initialGameState?.answers ?? []
  )

  const [phase, setPhase] = useState(
    initialGameState?.phase ?? "question"
  )
  console.log("Restored game state:", {
    index,
    answers,
    phase,
  })


  const question = QUESTIONS[index]
  const isLast = index === QUESTIONS.length - 1
  const total = answers.reduce((sum, a) => sum + a.score, 0)
  const zone = zoneFor(total)
  const latest = phase === "reveal" ? answers[answers.length - 1] : null
  const reachedNewZone = latest !== null && zoneFor(total - latest.score) !== zone

  function handleSubmit(guess) {
    const updatedAnswers = [...answers, {
      question, guess, score: scoreGuess(guess, question.answer),
    }
    ]
    setAnswers(updatedAnswers)
    setPhase("reveal")

    onGameStateChange?.({
      question_index: index,
      answers: updatedAnswers,
      phase: "reveal",
    })
  }
  /*
      setAnswers([...answers, { question, guess, score: scoreGuess(guess, question.answer) }])
      setPhase("reveal")
    }
      */


  function handleNext() {
    if (isLast) {
      onFinish(answers)
    } else {
      const nextIndex = index + 1

      setIndex(nextIndex)
      setPhase("question")

      onGameStateChange?.({
        question_index: nextIndex,
        answers,
        phase: "question",
      })
    }
  }

  /*
function handleNext() {
  if (isLast) {
    onFinish(answers)
  } else {
    setIndex(index + 1)
    setPhase("question")
  }
}
  */

  return (
    <main className="game-bg relative isolate flex min-h-screen flex-col overflow-hidden font-grotesk text-white">
      <Starfield className="absolute inset-0 -z-20" />
      <OrbitBackdrop distance={total / MAX_TOTAL} />

      <header className="relative z-10 flex items-center justify-between px-6 pt-6 sm:px-[4%]">
        <span className="font-orbitron text-3xl font-bold tracking-widest text-indigo-50">Zorbit</span>
        <div className="flex items-center gap-6">
          <span className="text-lg text-indigo-200">
            Item <span className="font-semibold text-white">{index + 1}</span> / {QUESTIONS.length}
          </span>
          <span className="text-lg text-indigo-200">
            <span className="font-orbitron font-semibold text-[#ffd58a]">{total}</span> pts
          </span>
          <button
            type="button"
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
            onClick={onToggleMute}
            className="text-white/70 transition-colors hover:text-white"
          >
            {muted ? <VolumeX className="size-9" /> : <Volume2 className="size-9" />}
          </button>
        </div>
      </header>

      {/* Läses upp av skärmläsare när ett svar avslöjas */}
      <p aria-live="polite" className="sr-only">
        {latest &&
          `Correct answer ${formatAmount(question.answer, question.unit)}. You scored ${latest.score} points. ` +
          `Total ${total} points, ${zone.name}.`}
      </p>

      <div className="relative z-10 flex flex-1 items-start px-6 py-8 sm:px-[4%]">
        {phase === "question" ? (
          <QuestionRound key={question.id} question={question} timeLimit={TIME_LIMIT} onSubmit={handleSubmit} />
        ) : (
          <RevealCard
            question={question}
            guess={latest.guess}
            score={latest.score}
            zone={zone}
            reachedNewZone={reachedNewZone}
            isLast={isLast}
            onNext={handleNext}
          />
        )}
      </div>
    </main>
  )
}
