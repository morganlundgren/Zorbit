const fmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 })

// "8849" + "m" → "8,849 m"
export function formatAmount(value, unit) {
  return `${fmt.format(value)} ${unit}`
}
