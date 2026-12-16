import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import Starfield from "@/components/Starfield";
import OrbitBackdrop from "@/components/OrbitBackdrop";
import HazardButton from "@/components/HazardButton";
import QuestionRound from "@/components/QuestionRound";
import RevealCard from "@/components/RevealCard";
import {
  resumeDailyRound,
  startDailyQuestion,
  submitDailyGuess,
} from "@/lib/api";
import { formatAmount } from "@/lib/format";
import { playSound, stopSound } from "@/lib/sounds";
import { MAX_TOTAL, QUESTION_COUNT, zoneFor } from "@/lib/scoring";

const TIME_LIMIT = 30;

// `arriving` är true under övergången från startsidan. Frågan hämtas och startas först när den är
// klar, så att animationen inte tar av spelarens tid.
export default function Game({ arriving = false, muted, onToggleMute, onHome, onFinish }) {
  const [questions, setQuestions] = useState(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  const [roundDate, setRoundDate] = useState(null);
  const [remainingMs, setRemainingMs] = useState(0);
  const [pending, setPending] = useState(null);
  const [actionError, setActionError] = useState(null);
  const submittingRef = useRef(false);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    if (arriving) return;
    let cancelled = false;
    resumeDailyRound()
      .then(async (snapshot) => {
        const round = snapshot.questions.map((q) => ({
          id: q.id,
          title: q.title,
          question: q.prompt,
          unit: q.unit,
          imagePath: q.image_path,
          altText: q.alt_text,
          result: q.result,
        }));
        if (cancelled) return;
        if (round.length !== QUESTION_COUNT) {
          setStatus("unavailable");
          return;
        }
        const completed = round
          .filter((q) => q.result !== null)
          .map((q) => ({
            question: { ...q, answer: q.result.answer },
            guess: q.result.guess,
            score: q.result.score,
          }));
        setRoundDate(snapshot.date);
        setQuestions(round);
        setAnswers(completed);

        // Hela rundan är redan spelad: gå direkt till slutskärmen
        if (completed.length === round.length) {
          onFinishRef.current(completed);
          return;
        }

        if (snapshot.active_question_id == null && completed.length > 0) {
          const lastCompleted = completed[completed.length - 1];
          const lastIndex = round.findIndex(
            (q) => q.id === lastCompleted.question.id,
          );
          setIndex(lastIndex);
          setStatus("reveal");
          return;
        }
        const nextIndex = round.findIndex((q) => q.result === null);
        setIndex(nextIndex);
        setStatus("starting");

        try {
          const remaining = await startDailyQuestion(
            snapshot.date,
            round[nextIndex].id,
          );
          if (!cancelled) {
            setRemainingMs(remaining);
            setStatus("question");
          }
        } catch (error) {
          if (!cancelled) {
            console.error("Kunde inte starta frågan:", error);
            setActionError(
              error?.message?.includes("round expired")
                ? "A new day has started. Return to the start screen to play today's round."
                : null,
            );
            setStatus("start-error");
          }
        }
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Kunde inte hämta dagens frågor:", error);
        setStatus(
          error?.message?.includes("not enough active questions")
            ? "unavailable"
            : "error",
        );
      });
    return () => {
      cancelled = true;
    };
  }, [attempt, arriving]);

  function retryLoading() {
    setStatus("loading");
    setAttempt((value) => value + 1);
  }

  const question = questions?.[index];
  const soundedQuestion = useRef(null);
  useEffect(() => {
    if (status !== "question" || soundedQuestion.current === question.id) return;
    soundedQuestion.current = question.id;
    if (!muted) playSound("question");
    return () => stopSound("question");
  }, [status, question, muted]);
  const total = answers.reduce((sum, answer) => sum + answer.score, 0);
  const zone = zoneFor(total);
  const latest = status === "reveal" ? answers[answers.length - 1] : null;

  // Item och poäng: visas ovanför både frågekortet och svarskortet
  const roundStats = questions && (
    <div className="flex items-center justify-between text-lg text-indigo-200">
      <span>
        Item <span className="font-semibold text-white">{index + 1}</span> /{" "}
        {questions.length}
      </span>
      <span>
        <span className="font-orbitron font-semibold text-[#ffd58a]">
          {total}
        </span>{" "}
        pts
      </span>
    </div>
  );

  async function beginQuestion(questionIndex = index) {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIndex(questionIndex);
    setActionError(null);
    setStatus("starting");
    try {
      setRemainingMs(
        await startDailyQuestion(roundDate, questions[questionIndex].id),
      );
      setStatus("question");
    } catch (error) {
      console.error("Kunde inte starta frågan:", error);
      setActionError(
        error?.message?.includes("round expired")
          ? "A new day has started. Return to the start screen to play today's round."
          : null,
      );
      setStatus("start-error");
    } finally {
      submittingRef.current = false;
    }
  }

  async function handleSubmit(value) {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setStatus("submitting");
    // Databasfunktionen behandlar noll på samma sätt som ett tomt svar.
    const guess = value > 0 ? value : null;
    try {
      setPending(guess);
      const snapshot = await submitDailyGuess(roundDate, question.id, guess);
      const result = snapshot.questions.find(
        (item) => String(item.id) === String(question.id),
      )?.result;
      if (!result) throw new Error("Svar saknas i databasens resultat");
      setAnswers((previous) => [
        ...previous,
        {
          question: { ...question, answer: result.answer },
          guess: result.guess,
          score: result.score,
        },
      ]);
      setStatus("reveal");
    } catch (error) {
      // Databasfunktionen returnerar det sparade svaret vid ett nytt försök.
      console.error("Kunde inte bekräfta gissningen:", error);
      setActionError(
        error?.message?.includes("round expired")
          ? "A new day has started. Return to the start screen to play today's round."
          : null,
      );
      setStatus("submit-error");
      submittingRef.current = false;
    }
  }

  function handleNext() {
    if (index === questions.length - 1) {
      onFinish(answers);
    } else {
      submittingRef.current = false;
      beginQuestion(index + 1);
    }
  }

  return (
    <main className="game-bg relative isolate flex min-h-screen flex-col overflow-hidden font-grotesk text-white">
      <Starfield className="absolute inset-0 -z-20" />
      <OrbitBackdrop distance={total / MAX_TOTAL} muted={muted} arriving={arriving} />
      <header className="relative z-10 flex items-center justify-between gap-4 px-6 pt-6 sm:px-[4%]">
        <span className="font-orbitron text-3xl font-bold tracking-widest text-indigo-50">
          Zorbit
        </span>
        <div className="flex items-center gap-6">
          <button
            type="button"
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
            onClick={onToggleMute}
            className="text-white/70 transition-colors hover:text-white"
          >
            {muted ? (
              <VolumeX className="size-9" />
            ) : (
              <Volume2 className="size-9" />
            )}
          </button>
        </div>
      </header>
      <p aria-live="polite" className="sr-only">
        {latest &&
          `Correct answer ${formatAmount(latest.question.answer, latest.question.unit)}. You scored ${latest.score} points. Total ${total} points, ${zone.name}.`}
      </p>
      <div className="relative z-10 flex flex-1 items-start px-6 py-8 sm:px-[4%]">
        {status === "loading" && !arriving && (
          <p role="status" className="text-lg text-indigo-50">
            Loading today's questions…
          </p>
        )}
        {(status === "error" || status === "unavailable") && (
          <section className="panel flex w-full max-w-xl flex-col items-start gap-5 p-8">
            <p role="alert" className="text-lg text-indigo-50">
              {status === "unavailable"
                ? "Today's round is not available yet. Please try again later."
                : "Could not load today's questions. Check your connection and try again."}
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <HazardButton onClick={retryLoading}>Try again</HazardButton>
              <button
                type="button"
                onClick={onHome}
                className="text-indigo-100 underline"
              >
                Back to start
              </button>
            </div>
          </section>
        )}
        {status === "question" && question && (
          <div className=" mt-2 flex w-full max-w-xl flex-col gap-3">
            {roundStats}
            <QuestionRound
              key={question.id}
              question={question}
              timeLimit={TIME_LIMIT}
              remainingMs={remainingMs}
              onSubmit={handleSubmit}
            />
          </div>
        )}
        {status === "starting" && (
          <p role="status" className="text-lg text-indigo-50">
            Starting question…
          </p>
        )}
        {status === "start-error" && (
          <section className="panel flex w-full max-w-xl flex-col items-start gap-5 p-8">
            <p role="alert">
              {actionError || "Could not start the question. Please try again."}
            </p>
            {!actionError && (
              <HazardButton onClick={() => beginQuestion()}>
                Try again
              </HazardButton>
            )}
            <button
              type="button"
              onClick={onHome}
              className="text-indigo-100 underline"
            >
              Back to start
            </button>
          </section>
        )}
        {status === "submitting" && (
          <p role="status" className="text-lg text-indigo-50">
            Saving your answer…
          </p>
        )}
        {status === "submit-error" && (
          <section className="panel flex w-full max-w-xl flex-col items-start gap-5 p-8">
            <p role="alert" className="text-lg text-indigo-50">
              {actionError ||
                "We could not confirm whether your answer was saved. Try again to recover it."}
            </p>
            {!actionError && (
              <HazardButton onClick={() => handleSubmit(pending)}>
                Try again
              </HazardButton>
            )}
            <button
              type="button"
              onClick={onHome}
              className="text-indigo-100 underline"
            >
              Back to start
            </button>
          </section>
        )}
        {latest && (
          <div className="mt-16 flex w-full max-w-xl flex-col gap-3">
            {roundStats}
            <RevealCard
              question={latest.question}
              guess={latest.guess}
              score={latest.score}
              zone={zone}
              reachedNewZone={zoneFor(total - latest.score) !== zone}
              isLast={index === questions.length - 1}
              onNext={handleNext}
            />
          </div>
        )}
      </div>
    </main>
  );
}
