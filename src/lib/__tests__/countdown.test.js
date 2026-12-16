import { expect, it } from "vitest"
import { formatCountdown, msUntilNextUtcMidnight } from "../countdown"

it("räknar ned till nästa UTC-midnatt", () => {
  expect(msUntilNextUtcMidnight(new Date("2026-12-16T18:26:40Z"))).toBe(5 * 3600_000 + 33 * 60_000 + 20_000)
  expect(msUntilNextUtcMidnight(new Date("2026-12-31T23:59:59Z"))).toBe(1000)
})

it("formaterar som TT:MM:SS", () => {
  expect(formatCountdown(20_000_000)).toBe("05:33:20")
  expect(formatCountdown(0)).toBe("00:00:00")
  expect(formatCountdown(-5)).toBe("00:00:00")
})
