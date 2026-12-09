import { useId } from "react";
import shipModelImage from "@/assets/shipModel.png";
import BlackHole from "@/components/BlackHole";
import { MAX_TOTAL, ZONES } from "@/lib/scoring";
import Particles from "@/components/Particles";
import { useSettings } from "@/lib/settings-context";

import boatModelImage from "@/assets/boatModel.png";


// Kamerazoom: raketen färdas långt ut i "världen" men stannar nära samma ställe på skärmen,
// eftersom scenen (hål, partiklar, banor) krymper. Alla radier är i hålradier (hålet = 1).
// distance 0 → 1 motsvarar totalpoäng 0 → MAX_TOTAL.
const WORLD_START = 1.3; // raketens radie vid start, precis utanför hålet
const WORLD_END = 11; // raketens radie med full poäng
const SCREEN_END = 3; // raketens radie på skärmen med full poäng (i ursprungliga hålradier)
const RINGS_SPAN = 10; // banornas SVG täcker 10 hålradier åt varje håll

const worldRadius = (d) => WORLD_START + d * (WORLD_END - WORLD_START);
const screenRadius = (d) => WORLD_START + d * (SCREEN_END - WORLD_START);

// Banor: startbanan och en gräns per zon (där raketen når nästa zon)
const RING_RADII = [
  WORLD_START,
  ...ZONES.slice(1).map((z) => worldRadius(z.minScore / MAX_TOTAL)),
];
const PARTICLE_SPAN = 2.6;
// Hålet är mycket mindre än på startsidan, så partikelantalet från inställningarna skalas ner.
const PARTICLE_SCALE = 0.8;

// Skeppet är en PNG (src/assets/shipModel.png) som pekar uppåt, bort från hålet. Motorlågan är en liten SVG
// som ligger bakom och sticker ut under skeppet; det varma kantljuset från hålet läggs på med en
// CSS-skugga (se ".orbit-rocket__ship" i index.css).
function RocketShip({ship}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const plume = `${id}-plume`;
  const halo = `${id}-halo`;

  return (
    <div className={ship === "ship2" ? "orbit-rocket orbit-rocket--ship2" : "orbit-rocket"}>
      <svg className="orbit-rocket__flame" viewBox="-12 0 24 44">
        <defs>
          <linearGradient
            id={plume}
            x1="0"
            y1="0"
            x2="0"
            y2="44"
            gradientUnits="userSpaceOnUse"
          >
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
        <circle cy="4" r="11" fill={`url(#${halo})`} />
        <path
          d="M-5 0 C-4.5 8 -1.5 16 0 24 C1.5 16 4.5 8 5 0 Z"
          fill={`url(#${plume})`}
        />
      </svg>
      <img
        className="orbit-rocket__ship"
        src={ship === "ship2" ? boatModelImage : shipModelImage}
        alt=""
        draggable={false}
      />
    </div>
  );
}

// Spelsidans bakgrund: svart hål nere till höger med streckade omloppsbanor utanför
// och en raket som står still vid hålets kant och kämpar emot. `distance` (0–1) styr hur långt ut raketen är;
// senare ska den styras av hur bra spelaren gissar. Stilar under ".orbit-" i index.css.
export default function OrbitBackdrop({ distance = 0 }) {
  const d = Math.min(1, Math.max(0, distance));
  
  // läser användarens val vilket skepp valdes
  const selectedShip= localStorage.getItem("zorbit.selectedShip") || "ship"

  const rocketR = worldRadius(d);
  const zoom = screenRadius(d) / rocketR;
  const { particleCount } = useSettings(); // styrs av reglagen på inställningssidan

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
          {/* Passerade zongränser lyser, nästa gräns (målet) pulserar. --i styr rotationshastigheten */}
          {RING_RADII.map((r, i) => {
            const passed = rocketR >= r - 0.001;
            const isNext =
              !passed && (i === 0 || rocketR >= RING_RADII[i - 1] - 0.001);
            return (
              <circle
                key={r}
                r={(r * 100) / RINGS_SPAN}
                style={{ "--i": i }}
                className={
                  passed ? "is-passed" : isNext ? "is-next" : undefined
                }
              />
            );
          })}
        </svg>
      </div>
      <div className="orbit-angle">
        <div className="orbit-arm" style={{ "--orbit-r": screenRadius(d) }}>
          {/* Ny key vid varje förflyttning startar om motoreffekten (ingen effekt vid start) */}
          <div key={d} className={d > 0 ? "orbit-boost" : undefined}>
            <div className="orbit-boost__glow" />
            <RocketShip ship={selectedShip} />
          </div>
        </div>
      </div>
    </div>
  );
}
