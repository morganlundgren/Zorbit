import { useEffect, useRef } from "react";
import { useSettings } from "@/lib/settings-context";

// Stjärnfält på en <canvas> där stjärnorna blinkar svagt.
// Hur mycket de blinkar styrs av reglaget "Blinking lights" på inställningssidan.
const DENSITY = 1 / 2600; // stjärnor per pixel (CSS-pixlar)
const TINTS = ["255,255,255", "205,220,255", "255,236,210", "190,205,255"];

// Liten deterministisk slumpgenerator (mulberry32), kopierad rakt av från
// https://stackoverflow.com/a/47593316/1033581. Används för att generera stjärnornas
// positioner och blinkande.
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function Starfield({ seed = 7, className = "" }) {
  const ref = useRef(null);
  const { values } = useSettings();
  const blink = values.pulse / 100; // 0 = ingen blink, 1 = full blink

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let stars = [];
    let animationId = 0;

    // Skapa stjärnorna (när sidan laddas och när fönstret ändrar storlek)
    const createStars = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;

      const rand = seeded(seed);
      const count = Math.round(canvas.width * canvas.height * DENSITY);
      stars = [];

      for (let i = 0; i < count; i++) {
        stars.push({
          x: rand() * canvas.width,
          y: rand() * canvas.height,
          size: 0.5 + rand() * 1.5,
          brightness: 0.3 + rand() * 0.6,
          tint: TINTS[Math.floor(rand() * TINTS.length)],
          blinkPhase: rand() * Math.PI * 2,
          speed: 0.5 + rand() * 1.5,
          moveX: (rand() - 0.5) * 0.2, // Liten horisontell rörelse
          moveY: (rand() - 0.5) * 0.2, // Liten vertikal rörelse
        });
      }
    };

    // Rita alla stjärnor, ca 60 gånger per sekund
    const drawStars = (time) => {
      const seconds = time / 1000;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const star of stars) {
        star.x += star.moveX;
        star.y += star.moveY;

        if (star.x < 0) star.x = canvas.width;
        if (star.x > canvas.width) star.x = 0;
        if (star.y < 0) star.y = canvas.height;
        if (star.y > canvas.height) star.y = 0;

        const wave = (Math.sin(seconds * star.speed + star.blinkPhase) + 1) / 2;
        const light = star.brightness * (1 - 0.5 * blink * wave);

        ctx.fillStyle = `rgba(${star.tint}, ${light})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      }

      animationId = requestAnimationFrame(drawStars);
    };

    createStars();
    animationId = requestAnimationFrame(drawStars);
    const observer = new ResizeObserver(createStars);
    observer.observe(canvas);

    // Städa upp när komponenten försvinner från sidan
    return () => {
      cancelAnimationFrame(animationId);
      observer.disconnect();
    };
  }, [seed, blink]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`pointer-events-none h-full w-full ${className}`}
    />
  );
}
