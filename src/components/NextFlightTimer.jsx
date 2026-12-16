import { useEffect, useState } from "react"
import { formatCountdown, msUntilNextUtcMidnight } from "@/lib/countdown"

// "Next flight in 05:33:20": tid kvar tills nästa rundas frågor kommer
export default function NextFlightTimer({ className = "" }) {
  const [remaining, setRemaining] = useState(() => msUntilNextUtcMidnight())

  useEffect(() => {
    const id = setInterval(() => setRemaining(msUntilNextUtcMidnight()), 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <p className={`text-center text-indigo-200 ${className}`}>
      Next flight in <span className="font-orbitron font-semibold text-[#ffd58a] tabular-nums">{formatCountdown(remaining)}</span>
    </p>
  )
}
