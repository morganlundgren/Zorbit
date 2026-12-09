import { MAX_TOTAL } from "@/lib/scoring"
import { BUCKET_SIZE, canDrawCurve, curvePoints, fillBuckets } from "@/lib/stats"

// Dagens poängfördelning: staplar för hur många som hamnat i varje poängspann, en normalkurva
// över dem (om det finns nog många spelare) och en markering för spelarens egen poäng.
const W = 400
const H = 170
const PAD = { left: 12, right: 12, top: 18, bottom: 26 }
const plotW = W - PAD.left - PAD.right
const plotH = H - PAD.top - PAD.bottom

export default function DistributionChart({ distribution, myScore }) {
  const bins = fillBuckets(distribution.buckets)
  const curve = canDrawCurve(distribution) ? curvePoints(distribution) : null

  const maxY = Math.max(1, ...bins.map((b) => b.count), ...(curve ? curve.map((p) => p.y) : []))
  const x = (score) => PAD.left + (score / MAX_TOTAL) * plotW
  const y = (count) => PAD.top + plotH - (count / maxY) * plotH
  const barW = (BUCKET_SIZE / MAX_TOTAL) * plotW

  const path = curve?.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.x).toFixed(1)} ${y(p.y).toFixed(1)}`).join(" ")
  const mineX = x(Math.min(myScore, MAX_TOTAL))

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" className="w-full"
      aria-label={`Score distribution of ${distribution.n} players. Your score: ${myScore}.`}>
      {bins.map((b) => (
        <rect key={b.start} x={x(b.start) + 1} y={y(b.count)} width={barW - 2} height={PAD.top + plotH - y(b.count)}
          rx="2" fill="#818cf8" opacity={myScore >= b.start && myScore < b.end + (b.end >= MAX_TOTAL ? 1 : 0) ? 0.9 : 0.45} />
      ))}
      {path && <path d={path} fill="none" stroke="#ffd58a" strokeWidth="2" strokeLinejoin="round" />}
      <line x1={mineX} x2={mineX} y1={PAD.top - 6} y2={PAD.top + plotH} stroke="#ffd58a" strokeWidth="1.5" strokeDasharray="4 3" />
      <text x={Math.min(Math.max(mineX, 24), W - 24)} y={PAD.top - 8} textAnchor="middle" fontSize="11" fill="#ffd58a">You</text>
      <line x1={PAD.left} x2={W - PAD.right} y1={PAD.top + plotH} y2={PAD.top + plotH} stroke="#a5b4fc" opacity="0.5" />
      {[0, 100, 200, 300, 400, 500].map((s) => (
        <text key={s} x={x(s)} y={H - 8} textAnchor={s === 0 ? "start" : s === MAX_TOTAL ? "end" : "middle"} fontSize="11" fill="#c7d2fe">{s}</text>
      ))}
    </svg>
  )
}
