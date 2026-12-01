import { useId } from "react"
import BlackHole from "@/components/BlackHole"
import { MAX_TOTAL, ZONES } from "@/lib/scoring"
import Particles from "@/components/Particles"
import { useSettings } from "@/lib/settings-context"

// Kamerazoom: raketen färdas långt ut i "världen" men stannar nära samma ställe på skärmen,
// eftersom scenen (hål, partiklar, banor) krymper. Alla radier är i hålradier (hålet = 1).
// distance 0 → 1 motsvarar totalpoäng 0 → MAX_TOTAL.
const WORLD_START = 1.3 // raketens radie vid start, precis utanför hålet
const WORLD_END = 11 // raketens radie med full poäng
const SCREEN_END = 3 // raketens radie på skärmen med full poäng (i ursprungliga hålradier)
const RINGS_SPAN = 10 // banornas SVG täcker 10 hålradier åt varje håll

const worldRadius = (d) => WORLD_START + d * (WORLD_END - WORLD_START)
const screenRadius = (d) => WORLD_START + d * (SCREEN_END - WORLD_START)

// Banor: startbanan och en gräns per zon (där raketen når nästa zon)
const RING_RADII = [WORLD_START, ...ZONES.slice(1).map((z) => worldRadius(z.minScore / MAX_TOTAL))]
const PARTICLE_SPAN = 2.6
// Hålet är mycket mindre än på startsidan, så partikelantalet från inställningarna skalas ner.
const PARTICLE_SCALE = 0.8

// Raket som pekar uppåt (bort från hålet; hålet ligger "under" den i CSS).
// Mörk siluett som lyses upp nerifrån av hålets varma glöd, samma färger som hålet.
const HULL = "#17151d"
const HULL_EDGE = "#2c2834"
const BODY = "M0 -44 C8 -33 10 -15 10 8 L8 22 H-8 L-10 8 C-10 -15 -8 -33 0 -44 Z"
const FIN_L = "M-9 0 C-15 6 -19 16 -19 30 L-13 26 L-8 20 Z"
const FIN_R = "M9 0 C15 6 19 16 19 30 L13 26 L8 20 Z"

function RocketShip() {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const rim = `${id}-rim`
  const plume = `${id}-plume`
  const halo = `${id}-halo`

  return (
    <svg className="orbit-rocket" viewBox="-24 -48 48 96">
      <defs>
        {/* Kantljus: osynligt upptill, varmt nertill där hålet lyser */}
        <linearGradient id={rim} x1="0" y1="-44" x2="0" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffd58a" stopOpacity="0.25" />
          <stop offset="0.5" stopColor="#ffb454" stopOpacity="0.7" />
          <stop offset="1" stopColor="#ffd58a" stopOpacity="1" />
        </linearGradient>
        <linearGradient id={plume} x1="0" y1="24" x2="0" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff6e0" />
          <stop offset="0.35" stopColor="#ffd58a" />
          <stop offset="0.75" stopColor="#e07a2f" stopOpacity="0.7" />
          <stop offset="1" stopColor="#e07a2f" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={halo}>
          <stop offset="0" stopColor="#ffb454" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffb454" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Motorlåga */}
      <g className="orbit-rocket__flame">
        <circle cy="28" r="11" fill={`url(#${halo})`} />
        <path d="M-5 24 C-4.5 32 -1.5 40 0 48 C1.5 40 4.5 32 5 24 Z" fill={`url(#${plume})`} />
      </g>

      {/* Fenor och skrov i siluett med varmt kantljus */}
      <g stroke={`url(#${rim})`} strokeWidth="1.4" strokeLinejoin="round">
        <path d={FIN_L} fill={HULL} />
        <path d={FIN_R} fill={HULL} />
        <path d="M-5.5 21 L-6.5 25.5 H6.5 L5.5 21 Z" fill={HULL} />
        <path d={BODY} fill={HULL} />
      </g>
      {/* Svag ljusare sida och skarvar, så att formen läses utan kontur */}
      <path d="M0 -44 C-8 -33 -10 -15 -10 8 L-8 22 H-3 L-4 8 C-4 -15 -3 -33 0 -44 Z" fill={HULL_EDGE} />
      <path d="M-9.4 -26 H9.4 M-10 12 H10" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="0.8" />

      {/* Upplyst fönster */}
      <circle cy="-12" r="3.6" fill="#0c0b11" stroke="#ffb454" strokeOpacity="0.55" strokeWidth="0.9" />
      <circle cy="-12" r="2.2" fill="#ffd58a" opacity="0.85" />
    </svg>
  )
}

// Spelsidans bakgrund: svart hål nere till höger med streckade omloppsbanor utanför
// och en raket som står still vid hålets kant och kämpar emot. `distance` (0–1) styr hur långt ut raketen är;
// senare ska den styras av hur bra spelaren gissar. Stilar under ".orbit-" i index.css.
export default function OrbitBackdrop({ distance = 0 }) {
  const d = Math.min(1, Math.max(0, distance))
  const zoom = screenRadius(d) / worldRadius(d)
  const { particleCount } = useSettings() // styrs av reglagen på inställningssidan

  return (
    <div aria-hidden className="orbit-anchor">
      {/* Scenen krymper (zoomar ut) när raketen kommer längre bort */}
      <div className="orbit-scene" style={{ "--zoom": zoom }}>
        <BlackHole />
        {particleCount > 0 && (
          <Particles
            count={Math.max(1, Math.round(particleCount * PARTICLE_SCALE))}
            holeFraction={2 / PARTICLE_SPAN}
            sizeScale={1.5}
            trailScale={2.5}
            className="orbit-particles"
          />
        )}
        <svg className="orbit-rings" viewBox="-100 -100 200 200">
          {/* viewBox: 100 enheter = RINGS_SPAN hålradier */}
          {RING_RADII.map((r) => (
            <circle key={r} r={(r * 100) / RINGS_SPAN} />
          ))}
        </svg>
      </div>
      <div className="orbit-angle">
        <div className="orbit-arm" style={{ "--orbit-r": screenRadius(d) }}>
          {/* Ny key vid varje förflyttning startar om motoreffekten (ingen effekt vid start) */}
          <div key={d} className={d > 0 ? "orbit-boost" : undefined}>
            <div className="orbit-boost__glow" />
            <RocketShip />
          </div>
        </div>
      </div>
    </div>
  )
}
