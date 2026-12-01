import { useState } from "react"
import { Volume2, VolumeX } from "lucide-react"
import Starfield from "@/components/Starfield"
import OrbitBackdrop from "@/components/OrbitBackdrop"
import QuestionRound from "@/components/QuestionRound"
import { QUESTIONS } from "@/data/questions"

const TIME_LIMIT = 30

// Spelsidan: frågorna visas en i taget. När alla är besvarade anropas onFinish med svaren.
export default function Game({ muted, onToggleMute, onFinish }) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState([])

  const question = QUESTIONS[index]
  const isLast = index === QUESTIONS.length - 1

  function handleSubmit(guess) {
    const next = [...answers, { question, guess }]
    if (isLast) {
      onFinish(next)
    } else {
      setAnswers(next)
      setIndex(index + 1)
    }
  }

  return (
    <main className="game-bg relative isolate flex min-h-screen flex-col overflow-hidden font-grotesk text-white">
      <Starfield className="absolute inset-0 -z-20" />
      <OrbitBackdrop />

      <header className="relative z-10 flex items-center justify-between px-6 pt-6 sm:px-[4%]">
        <span className="font-orbitron text-3xl font-bold tracking-widest text-indigo-50">Zorbit</span>
        <div className="flex items-center gap-6">
          <span className="text-lg text-indigo-200">
            Item <span className="font-semibold text-white">{index + 1}</span> / {QUESTIONS.length}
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

      <div className="relative z-10 flex flex-1 items-start px-6 py-8 sm:px-[4%]">
        <QuestionRound
          key={question.id}
          question={question}
          timeLimit={TIME_LIMIT}
          isLast={isLast}
          onSubmit={handleSubmit}
        />
      </div>
    </main>
  )
}
