
import HoleBackdrop from "@/components/HoleBackdrop"
import NavBar from "@/components/NavBar"
import HazardButton from "@/components/HazardButton"
import {
  Scale,
  Timer,
  Target,
  Trophy,
  CalendarDays,
} from "lucide-react"

const STEPS = [
  {
    number: "01",
    icon: Scale,
    title: "Make your guess",
    description:
      "Guess the weight of each challenge. How close can you get?",
  },
  {
    number: "02",
    icon: Timer,
    title: "Beat the clock",
    description:
      "You have 30 seconds to enter and submit your guess.",
  },
  {
    number: "03",
    icon: Target,
    title: "Earn points",
    description:
      "The closer your guess is to the correct weight, the more points you earn.",
  },
  {
    number: "04",
    icon: Trophy,
    title: "Complete your flight",
    description:
      "Answer all five questions, check how you did and compare your score with other players. Can you beat your previous score?",
  },
]

export default function Description({ muted, onToggleMute, onNavigate }) {
  return (
    <main className="home relative isolate flex min-h-screen flex-col items-center overflow-hidden bg-black font-grotesk text-white">
      <div aria-hidden className="fixed inset-0 -z-10">
        <HoleBackdrop />
      </div>

      <NavBar
        active="description"
        onNavigate={onNavigate}
        muted={muted}
        onToggleMute={onToggleMute}
      />

      <section className="relative z-10 mt-2 w-full max-w-2xl px-6 pb-10 text-center">
        <h1 className="font-orbitron text-5xl font-bold tracking-wide text-indigo-50 sm:text-6xl">
          How to Play
        </h1>

        <div className="panel mt-8 space-y-7 p-6 text-left sm:p-8">
          <div>
            <h2 className="font-orbitron text-xl font-semibold text-[#ffd58a]">
              Welcome to Zorbit!
            </h2>
            <p className="mt-3 leading-relaxed text-indigo-100">
              Guess the weight of all kinds of things and earn points before the black hole pulls you in.
            </p>
          </div>

          <hr className="border-[#ffb45433]" />

          <div className="flex flex-col gap-4">
            {STEPS.map((step) => {
              const Icon = step.icon

              return (
                <div
                  key={step.number}
                  className="flex items-center gap-4 rounded-xl border border-[#ffb45425] bg-[#17152b]/80 p-4"
                >
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-[#30233a]">
                    <Icon className="size-6 text-[#ffd58a]" />
                  </div>

                  <div>
                    <p className="text-xs font-semibold tracking-wider text-[#ffd58a]">
                      {step.number}
                    </p>
                    <h3 className="font-orbitron text-base font-semibold text-indigo-50">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-indigo-200">
                      {step.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>

          <hr className="border-[#ffb45433]" />

          <div className="flex items-center gap-4">
            <CalendarDays className="size-9 shrink-0 text-[#ffd58a]" />
            <div>
              <h2 className="font-orbitron text-lg font-semibold text-[#ffd58a]">
                Your daily challenge
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-indigo-200">
                A new challenge waits for you every day. Keep your streak alive!
              </p>
            </div>
          </div>
        </div>

        <HazardButton className="mt-10" onClick={() => onNavigate("home")}>
          Back to start
        </HazardButton>
      </section>
    </main>
  )
}
