// Nedräkning till nästa runda. Dagens frågor byts vid UTC-midnatt (databasen räknar rundor per UTC-dag).

// Millisekunder kvar till nästa UTC-midnatt
export function msUntilNextUtcMidnight(now = new Date()) {
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)
  return next - now.getTime()
}

// 20_000_000 ms → "05:33:20"
export function formatCountdown(ms) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const pad = (n) => String(n).padStart(2, "0")
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`
}
