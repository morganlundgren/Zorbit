// Poäng och zoner. Poängen bygger på hur många "tiopotenser" fel gissningen är
// (logaritmiskt fel), så att dubbelt så mycket är lika illa som hälften, oavsett storlek.

export const MAX_SCORE = 100
export const QUESTION_COUNT = 5
export const MAX_TOTAL = MAX_SCORE * QUESTION_COUNT

// Exakt rätt = 100, 2× eller ½× fel ≈ 70, 10× eller 1/10 fel (eller värre) = 0.
// Ingen, noll eller ogiltig gissning ger 0.
export function scoreGuess(guess, answer) {
  if (guess === null || !(guess > 0) || !(answer > 0)) return 0
  const error = Math.abs(Math.log10(guess / answer))
  return Math.round(MAX_SCORE * Math.max(0, 1 - error))
}

// Zoner inifrån och ut: ju högre totalpoäng, desto längre bort från hålet.
// Namn och kommentarer är förslag (texter som spelaren ser är på engelska).
export const ZONES = [
  { minScore: 0, name: "Event Horizon", comment: "Still caught in the pull. Keep your engines burning." },
  { minScore: 100, name: "Accretion Disk", comment: "Hot and bright out here. You're breaking free." },
  { minScore: 200, name: "Outer Rim", comment: "The hole is falling behind you." },
  { minScore: 300, name: "Gravity Wake", comment: "The pull is fading. Keep pushing." },
  { minScore: 400, name: "Deep Space", comment: "Quiet, dark and far from danger." },
  { minScore: 450, name: "Free Space", comment: "Nothing can pull you back now." },
]

export function zoneFor(total) {
  return ZONES.findLast((zone) => total >= zone.minScore)
}
