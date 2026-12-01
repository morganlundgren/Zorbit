import HazardButton from "@/components/HazardButton"

const fmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 })

// Tillfällig slutskärm tills resultatsidan (nivåer, poäng, delning) är byggd.
export default function RoundSummary({ answers, onRestart }) {
  return (
    <main className="game-bg relative isolate flex min-h-screen flex-col items-center overflow-hidden px-6 py-12 font-grotesk text-white">
      <div aria-hidden className="stars absolute inset-0 -z-10" />
      <h1 className="font-orbitron text-4xl font-bold text-indigo-50 sm:text-5xl">Round complete</h1>
      <ul className="mt-10 flex w-full max-w-xl flex-col gap-4">
        {answers.map(({ question, guess }) => (
          <li key={question.id} className="rounded-2xl border border-indigo-300/20 bg-[#080a1f]/90 px-6 py-4">
            <p className="font-orbitron text-lg font-semibold text-pink-300">{question.title}</p>
            <div className="mt-2 flex justify-between gap-4 text-indigo-100">
              <span>
                Your guess:{" "}
                <span className="font-semibold text-sky-300">
                  {guess === null ? "No answer" : `${fmt.format(guess)} ${question.unit}`}
                </span>
              </span>
              <span>
                Answer:{" "}
                <span className="font-semibold text-white">
                  {fmt.format(question.answer)} {question.unit}
                </span>
              </span>
            </div>
          </li>
        ))}
      </ul>
      <HazardButton className="mt-10" onClick={onRestart}>
        Back to start
      </HazardButton>
    </main>
  )
}
