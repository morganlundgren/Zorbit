import { useId } from "react";
import ShipImage from "@/components/ShipImage";
import { SHIPS } from "@/lib/ships";

// Spelarens skepp med motorlåga, på startsidan och spelsidan. Storleken styrs av --ship-w på en förälder.
// Skeppet är en PNG (src/assets/shipModel.png) som pekar uppåt, bort från hålet. Motorlågan är en liten SVG
// som ligger bakom och sticker ut under skeppet; det varma kantljuset från hålet läggs på med en
// CSS-skugga (se ".orbit-rocket__ship" i index.css).
export default function RocketShip({ ship }) {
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
