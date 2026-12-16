// Övergången från startsidan till spelsidan: det stora hålet krymper och flyter ner till
// spelsidans hål, och skeppet följer med längs kanten. Tiderna hör ihop med stilarna under
// "Övergång start → spel" i index.css.
export const LAUNCH_MS = 2400 // hela övergången
const FLIGHT_MS = 1900 // hålet och skeppet är framme, spelsidans hål tonas in under
const FADE_MS = 250 // sist tonas startsidans hål bort ovanpå spelsidans
const STEPS = 40

const mix = (from, to, t) => from + (to - from) * t
const zoomMix = (from, to, t) => from * (to / from) ** t // jämn zoom: samma andel hela vägen

// Hålets mittpunkt och radie på skärmen
function circle(element) {
  const rect = element.getBoundingClientRect()
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, r: rect.width / 2 }
}

// Hålets läge i varje bildruta, från `from` till `to`
function holePath(from, to) {
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const t = 0.5 - 0.5 * Math.cos((Math.PI * i) / STEPS)
    const r = zoomMix(from.r, to.r, t)
    const moved = from.r === to.r ? t : (from.r - r) / (from.r - to.r)
    // Höjden släpar efter, så att hålet först glider åt sidan och sedan sjunker ner
    return { t, r, x: mix(from.x, to.x, moved), y: mix(from.y, to.y, moved ** 1.4) }
  })
}

// Skeppets läge sett från hålet: vinkel från rakt upp och avstånd i hålradier
function polar(point, hole) {
  const dx = point.left - hole.x
  const dy = point.top - hole.y
  return { angle: Math.atan2(dx, -dy), distance: Math.hypot(dx, dy) / hole.r }
}

// Skeppet sitter kvar vid hålets kant medan hålet rör sig, och glider längs den till sin plats i spelet
function shipFrames(ship, target, path, from, to) {
  const start = ship.getBoundingClientRect()
  const a = polar(start, from)
  const b = polar(target.getBoundingClientRect(), to)
  const size = (element) => element.querySelector(".orbit-rocket").offsetWidth
  const scale = size(target) / size(ship)
  const turn = parseFloat(getComputedStyle(ship).rotate) || 0
  return path.map((hole) => {
    const angle = mix(a.angle, b.angle, hole.t)
    const distance = mix(a.distance, b.distance, hole.t) * hole.r
    const x = hole.x + Math.sin(angle) * distance
    const y = hole.y - Math.cos(angle) * distance
    return {
      translate: `${x - start.left}px ${y - start.top}px`,
      rotate: `${mix(turn, (b.angle * 180) / Math.PI, hole.t)}deg`,
      scale: zoomMix(1, scale, hole.t),
    }
  })
}

// Låter spelsidans skepp skaka i takt med startsidans, så att bytet mellan dem inte syns
function syncShips(ship, target) {
  const running = ship.getAnimations({ subtree: true })
  for (const animation of target.getAnimations({ subtree: true })) {
    const match = running.find((other) => other.animationName === animation.animationName)
    if (match?.startTime != null) animation.startTime = match.startTime
  }
}

// Flyttar startsidans hål, partiklar och skepp till deras platser på spelsidan.
// Returnerar en avbrytfunktion.
export function flyHole(home) {
  const hole = home.querySelector(":scope > .black-hole")
  const target = document.querySelector(".orbit-anchor .black-hole")
  if (!hole || !target) return () => {}

  const from = circle(hole)
  const to = circle(target)
  const path = holePath(from, to)
  const holeFrames = path.map(({ x, y, r }) => ({
    transform: `translate(${x - from.x}px, ${y - from.y}px) scale(${r / from.r})`,
  }))

  // Partikelcanvasen har samma mittpunkt som hålet och kan därför flyttas likadant
  const moves = [
    [hole, holeFrames],
    [home.querySelector(":scope > canvas"), holeFrames],
  ]
  const ship = home.querySelector(":scope > .home-ship")
  const shipTarget = document.querySelector(".orbit-anchor .orbit-rocket")?.closest(".orbit-arm")
  const animations = moves
    .filter(([element]) => element)
    .flatMap(([element, frames]) => [
      element.animate(frames, { duration: FLIGHT_MS, fill: "forwards" }),
      element.animate({ opacity: [1, 0] }, { delay: LAUNCH_MS - FADE_MS, duration: FADE_MS, fill: "forwards" }),
    ])
  // Skeppet tonas inte: det byts mot spelsidans skepp i samma stund som startsidan tas bort,
  // annars syns två skepp samtidigt (spelsidans är dolt under övergången, se index.css)
  if (ship && shipTarget) {
    syncShips(ship, shipTarget)
    animations.push(
      ship.animate(shipFrames(ship, shipTarget, path, from, to), { duration: FLIGHT_MS, fill: "forwards" }),
    )
  }
  return () => animations.forEach((animation) => animation.cancel())
}
