// Räknehjälp för poängfördelningen på slutskärmen. Databasen (get_distribution) levererar
// n, medelvärde, standardavvikelse och staplar; här görs kurvan och placeringen i klienten.
import { MAX_TOTAL } from "@/lib/scoring"

export const BUCKET_SIZE = 50
// Färre spelare än så ger en missvisande kurva (och avslöjar enskilda resultat)
export const MIN_PLAYERS = 10

// Täthetsfunktionen f(x) = 1 / (σ√(2π)) · e^(−(x−μ)² / (2σ²))
export function normalPdf(x, mean, sd) {
  const z = (x - mean) / sd
  return Math.exp(-0.5 * z * z) / (sd * Math.sqrt(2 * Math.PI))
}

// erf med Abramowitz–Stegun 7.1.26 (fel < 1,5e-7)
function erf(x) {
  const sign = x < 0 ? -1 : 1
  const t = 1 / (1 + 0.3275911 * Math.abs(x))
  const poly = ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t
  return sign * (1 - poly * Math.exp(-x * x))
}

// Andelen av en normalfördelning som ligger under x: Φ(z) = ½(1 + erf(z/√2))
export function normalCdf(x, mean, sd) {
  return 0.5 * (1 + erf((x - mean) / (sd * Math.SQRT2)))
}

// Fyller i tomma staplar (databasen utelämnar dem). Poäng på max ligger i en egen bucket
// som bara rymmer perfekta rundor, så den slås ihop med näst sista.
export function fillBuckets(buckets, max = MAX_TOTAL, size = BUCKET_SIZE) {
  const count = Math.ceil(max / size)
  const bins = Array.from({ length: count }, (_, i) => ({ start: i * size, end: (i + 1) * size, count: 0 }))
  for (const b of buckets ?? []) {
    bins[Math.min(Math.floor(b.start / size), count - 1)].count += b.count
  }
  return bins
}

// Kurvan i förväntat antal spelare per stapel: n · bredd · f(x)
export function curvePoints({ n, mean, stddev }, max = MAX_TOTAL, size = BUCKET_SIZE, steps = 100) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const x = (max * i) / steps
    return { x, y: n * size * normalPdf(x, mean, stddev) }
  })
}

// Kurvan kräver nog många spelare och en spridning som inte är noll
export function canDrawCurve(dist) {
  return Boolean(dist) && dist.n >= MIN_PLAYERS && dist.stddev > 0
}

// "Bättre än X %" av de andra spelarna (rangen från databasen). Null om det inte går att säga.
export function betterThanPercent(dist) {
  if (!dist || dist.my_score == null || dist.n < 2) return null
  return Math.round((dist.below / (dist.n - 1)) * 100)
}
