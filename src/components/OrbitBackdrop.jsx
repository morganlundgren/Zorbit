import BlackHole from "@/components/BlackHole"

// Omloppsbanornas radie, i hålets radier (hålet = 1). Banorna ligger alltid utanför hålet.
const RING_RADII = [1.3, 2.1, 3]
// Raketens avstånd: 0 = precis vid hålets kant, 1 = yttersta banan.
const ROCKET_MIN = 1.12
const ROCKET_MAX = RING_RADII[RING_RADII.length - 1]

// Raket som pekar uppåt; roteras i CSS så att nosen följer banan.
function RocketShip() {
  return (
    <svg className="orbit-rocket" viewBox="-20 -32 40 64">
      <g className="orbit-rocket__flame">
        <path d="M-6 18 Q0 36 6 18 Z" fill="#ff9f2e" />
        <path d="M-3 18 Q0 28 3 18 Z" fill="#fff1c9" />
      </g>
      <path d="M-8 4 L-16 20 L-8 17 Z" fill="#e8362b" />
      <path d="M8 4 L16 20 L8 17 Z" fill="#e8362b" />
      <path d="M0 -30 C10 -18 10 4 8 18 H-8 C-10 4 -10 -18 0 -30 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" />
      <path d="M0 -30 C5 -24 7 -19 7.6 -15 H-7.6 C-7 -19 -5 -24 0 -30 Z" fill="#e8362b" />
      <circle cy="-3" r="5" fill="#7dd3fc" stroke="#1e3a8a" strokeWidth="2" />
      <path d="M-1.5 9 H1.5 V20 H-1.5 Z" fill="#b91c1c" />
    </svg>
  )
}

// Spelsidans bakgrund: svart hål nere till höger med streckade omloppsbanor utanför
// och en raket som kretsar runt hålet. `distance` (0–1) styr hur långt ut raketen är;
// senare ska den styras av hur bra spelaren gissar. Stilar under ".orbit-" i index.css.
export default function OrbitBackdrop({ distance = 0 }) {
  const clamped = Math.min(1, Math.max(0, distance))
  const rocketRadius = ROCKET_MIN + clamped * (ROCKET_MAX - ROCKET_MIN)

  return (
    <div aria-hidden className="orbit-anchor">
      <BlackHole />
      <div className="light-streak orbit-streak" />
      <svg className="orbit-rings" viewBox="-100 -100 200 200">
        {/* viewBox: 100 enheter = 3 hålradier, så r = radie * 100 / 3 */}
        {RING_RADII.map((r) => (
          <circle key={r} r={(r * 100) / ROCKET_MAX} />
        ))}
      </svg>
      <div className="orbit-spin">
        <div className="orbit-arm" style={{ "--orbit-r": rocketRadius }}>
          <RocketShip />
        </div>
      </div>
    </div>
  )
}
