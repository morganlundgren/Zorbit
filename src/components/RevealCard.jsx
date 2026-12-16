import HazardButton from "@/components/HazardButton";
import { formatAmount } from "@/lib/format";

// Visas efter varje svar: rätt svar, gissningen, poängen och ev. ny zon.
// Spelaren går vidare själv (ingen automatisk övergång, WCAG 2.2.1).
export default function RevealCard({
  question,
  guess,
  score,
  zone,
  reachedNewZone,
  isLast,
  onNext,
}) {
  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <section className="panel flex min-h-72 flex-col gap-6 p-8 sm:min-h-96 sm:p-10">
        <h2 className="font-orbitron text-2xl font-bold text-[#ffd58a] sm:text-4xl">
          {question.title}
        </h2>

        <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-3 text-lg sm:text-xl">
          <dt className="text-indigo-200">Correct answer</dt>
          <dd className="text-right font-orbitron text-2xl font-semibold text-indigo-50 sm:text-3xl">
            {formatAmount(question.answer, question.unit)}
          </dd>
          <dt className="text-indigo-200">Your guess</dt>
          <dd className="text-right font-orbitron text-2xl font-semibold text-[#ffd58a] sm:text-3xl">
            {guess === null ? "No answer" : formatAmount(guess, question.unit)}
          </dd>
        </dl>

        <p className="mt-auto font-orbitron text-4xl font-bold text-[#ffd58a] sm:text-5xl">
          +{score}{" "}
          <span className="text-2xl text-indigo-200 sm:text-3xl">points</span>
        </p>

        {reachedNewZone && (
          <p className="text-lg text-indigo-50 sm:text-xl">
            You reached{" "}
            <span className="font-semibold text-[#ffd58a]">{zone.name}</span>.{" "}
            {zone.comment}
          </p>
        )}
      </section>

      <HazardButton autoFocus onClick={onNext} className="self-center">
        {isLast ? "See results" : "Next item"}
      </HazardButton>
    </div>
  );
}
