const fmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 })

// Databasens enhet ("ton") visas som förkortning för metriskt ton ("t")
const UNIT_LABELS = { ton: "t" }
export function unitLabel(unit) {
  return UNIT_LABELS[unit] ?? unit
}

// "8849" + "kg" → "8,849 kg"
export function formatAmount(value, unit) {
  return `${fmt.format(value)} ${unitLabel(unit)}`
}
