import { useEffect, useId } from "react";
import { playSound, stopSound } from "@/lib/sounds";
import BlackHole from "@/components/BlackHole";
import { MAX_TOTAL, ZONES } from "@/lib/scoring";
import Particles from "@/components/Particles";
import { useSettings } from "@/lib/settings-context";

import ShipImage from "@/components/ShipImage";
import { SHIPS, loadSelectedShip } from "@/lib/ships";


// Kamerazoom: raketen färdas långt ut i "världen" men stannar nära samma ställe på skärmen,
// eftersom scenen (hål, partiklar, zonband) krymper. Alla radier är i hålradier (hålet = 1).
// Radierna räknas från färdsträckan progress() (0–1), inte direkt från poängen.
const WORLD_START = 1.3; // raketens radie vid start, precis utanför hålet
const WORLD_END = 11; // raketens radie med full poäng
const SCREEN_END = 3; // raketens radie på skärmen med full poäng (i ursprungliga hålradier)
const ZONES_SPAN = 10; // zonbandens SVG täcker 10 hålradier åt varje håll

const worldRadius = (d) => WORLD_START + d * (WORLD_END - WORLD_START);
const screenRadius = (d) => WORLD_START + d * (SCREEN_END - WORLD_START);

// Färdsträcka 0–1 från poäng. Zongränserna (och full poäng) läggs på lika stora avstånd,
// även när zonerna är olika breda i poäng (t.ex. 400–450 och 450–500). Inom en zon fördelas
// poängen jämnt mellan zonens gränser.
const KNOTS = [...ZONES.map((zone) => zone.minScore), MAX_TOTAL];
function progress(score) {
  const s = Math.min(MAX_TOTAL, Math.max(0, score));
  const i = Math.min(KNOTS.length - 2, KNOTS.findLastIndex((knot) => s >= knot));
  return (i + (s - KNOTS[i]) / (KNOTS[i + 1] - KNOTS[i])) / (KNOTS.length - 1);
}

// Zongränser i hålradier: där raketen når respektive zon (index 0 = hålets kant)
const zoneRadius = (zone) => worldRadius(progress(zone.minScore));
const FREE_ZONE = ZONES[ZONES.length - 1]; // Free Space: raketen har släppt hålet

// Zonbanden: en radialgradient från varmt nära hålet till kallt längre ut.
// En färg per zon i samma ordning som ZONES (lägg till en rad här om en zon läggs till).
// Färgen sätts mitt i zonens band. Free Space (sista zonen) har ingen färg alls.
const ZONE_TINTS = [
  { color: "#e07a2f", opacity: 0.11 }, // Event Horizon
  { color: "#ffb454", opacity: 0.07 }, // Accretion Disk
  { color: "#8a3b22", opacity: 0.07 }, // Outer Rim
  { color: "#5b3f8c", opacity: 0.1 }, // Gravity Wake: övergång från varmt till kallt
  { color: "#3d5ad1", opacity: 0.16 }, // Deep Space: tydlig blå dimma
];
const edge = (zoneIndex) => zoneRadius(ZONES[zoneIndex]) / ZONES_SPAN; // offset = radie / ZONES_SPAN
const ZONE_STOPS = [
  { offset: 0.1, color: "#e07a2f", opacity: 0.18 }, // hålets kant
  ...ZONE_TINTS.map((tint, i) => ({ ...tint, offset: (edge(i) + edge(i + 1)) / 2 })),
  { offset: edge(ZONES.length - 1), color: "#3d5ad1", opacity: 0 }, // Free Space börjar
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
    <div className={`orbit-rocket orbit-rocket--${ship}`}>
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
      <ShipImage ship={SHIPS.find((s) => s.id === ship) ?? SHIPS[0]} className="orbit-rocket__ship" />
    </div>
  );
}

// Spelsidans bakgrund: svart hål nere till höger med zonband runt och en raket som kämpar emot.
// `distance` (0–1) är totalpoäng / MAX_TOTAL. Passerade zongränser ligger kvar som linjer och
// nästa gräns markeras extra (linje + etikett). Free Space (450+) nås bara på sista frågan:
// då släpper hålet taget och raketen flyger iväg. Stilar under ".orbit-" i index.css.
export default function OrbitBackdrop({ distance = 0, muted }) {
  useEffect(() => () => stopSound("thrust"), [distance]);

  function startThrust(event) {
    if (muted || event.animationName !== "rocket-boost") return;
    // Flyktens endTime inkluderar fördröjningen medan den vanliga boosten pågår.
    const animations = event.currentTarget.getAnimations({ subtree: true });
    const flight = animations.filter(a => ["rocket-boost", "rocket-escape"].includes(a.animationName));
    const remaining = Math.max(0, ...flight.map(a => a.effect.getComputedTiming().endTime - a.currentTime));
    if (remaining > 0) playSound("thrust", remaining / 1000);
  }
  const d = Math.min(1, Math.max(0, distance));
  const score = Math.round(d * MAX_TOTAL);
  const p = progress(score); // färdsträcka med lika stora avstånd mellan zonerna
  const isFree = score >= FREE_ZONE.minScore;
  const nextZone = ZONES.find((zone) => zone.minScore > score);
  const gradientId = `${useId().replace(/[^a-zA-Z0-9_-]/g, "")}-zones`;
  
  // läser användarens val vilket skepp valdes
  const selectedShip = loadSelectedShip().id

  const rocketR = worldRadius(p);
  const zoom = screenRadius(p) / rocketR;
  const { particleCount } = useSettings(); // styrs av reglagen på inställningssidan

  return (
    <div
      aria-hidden
      className={`orbit-anchor${isFree ? " is-free" : ""}`}
    >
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
        <svg className="orbit-zones" viewBox="-100 -100 200 200">
          {/* viewBox: 100 enheter = ZONES_SPAN hålradier */}
          <defs>
            <radialGradient id={gradientId} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100">
              {ZONE_STOPS.map((stop) => (
                <stop
                  key={stop.offset}
                  offset={stop.offset}
                  stopColor={stop.color}
                  stopOpacity={stop.opacity}
                />
              ))}
            </radialGradient>
          </defs>
          <circle r="100" fill={`url(#${gradientId})`} />
          {/* Passerade zongränser ligger kvar; ny key tonar in en gräns när den passeras */}
          {ZONES.slice(1)
            .filter((zone) => zone.minScore <= score)
            .map((zone) => (
              <circle
                key={zone.name}
                className="orbit-zones__passed"
                r={(zoneRadius(zone) * 100) / ZONES_SPAN}
              />
            ))}
          {/* Nästa zongräns (målet) */}
          {nextZone && (
            <circle
              key={nextZone.name}
              className="orbit-zones__next"
              r={(zoneRadius(nextZone) * 100) / ZONES_SPAN}
            />
          )}
        </svg>
      </div>
      <div className="orbit-angle">
        {/* Etiketten sitter där raketens väg korsar nästa gräns, men krymper inte med zoomen */}
        {nextZone && (
          <div className="orbit-arm" style={{ "--orbit-r": zoneRadius(nextZone) * zoom }}>
            <p key={nextZone.name} className="orbit-label">
              {nextZone.name} · {nextZone.minScore}
            </p>
          </div>
        )}
        <div className="orbit-arm" style={{ "--orbit-r": screenRadius(p) }}>
          {/* Ny key vid varje förflyttning startar om motoreffekten (ingen effekt vid start) */}
          <div key={d} className={d > 0 ? "orbit-boost" : undefined} onAnimationStart={startThrust}>
            <div className="orbit-boost__glow" />
            <RocketShip ship={selectedShip} />
          </div>
        </div>
      </div>
    </div>
  );
}
