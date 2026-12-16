// Poänggränser och zoner. Själva poängen per fråga räknas i databasen (finish_round_question).

export const MAX_SCORE = 100
export const QUESTION_COUNT = 5
export const MAX_TOTAL = MAX_SCORE * QUESTION_COUNT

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
