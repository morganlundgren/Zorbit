// "5-day streak": antal dagar i rad spelaren har avslutat en runda. Visas inte vid 0 eller medan den laddas.
export default function StreakBadge({ streak, className = "" }) {
  if (!streak) return null

  return (
    <p className={`text-center text-indigo-200 ${className}`}>
      <span aria-hidden>☄️ </span>
      <span className="font-orbitron font-semibold text-[#ffd58a] tabular-nums">{streak}</span>
      -day streak
    </p>
  )
}
