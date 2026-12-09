import { describe, expect, it } from "vitest"
import { betterThanPercent, canDrawCurve, curvePoints, fillBuckets, normalCdf, normalPdf } from "../stats"

describe("normalfördelning", () => {
  it("har toppen i medelvärdet med värdet 1/(σ√(2π))", () => {
    expect(normalPdf(250, 250, 100)).toBeCloseTo(1 / (100 * Math.sqrt(2 * Math.PI)), 10)
    expect(normalPdf(250, 250, 100)).toBeGreaterThan(normalPdf(400, 250, 100))
  })

  it("normalCdf ger 0,5 i medelvärdet och känd andel vid 1,96σ", () => {
    expect(normalCdf(250, 250, 100)).toBeCloseTo(0.5, 6)
    expect(normalCdf(250 + 196, 250, 100)).toBeCloseTo(0.975, 3)
    expect(normalCdf(250 - 196, 250, 100)).toBeCloseTo(0.025, 3)
  })

  it("curvePoints ger förväntat antal per stapel, summan blir ungefär n", () => {
    const pts = curvePoints({ n: 100, mean: 250, stddev: 60 }, 500, 50, 100)
    expect(pts).toHaveLength(101)
    const area = pts.reduce((sum, p) => sum + p.y * (500 / 100), 0) / 50
    expect(area).toBeCloseTo(100, 0)
  })
})

describe("fillBuckets", () => {
  it("fyller i tomma staplar 0–450 och slår ihop 500 med 450", () => {
    const bins = fillBuckets([{ start: 100, count: 2 }, { start: 450, count: 1 }, { start: 500, count: 3 }])
    expect(bins).toHaveLength(10)
    expect(bins.map((b) => b.start)).toEqual([0, 50, 100, 150, 200, 250, 300, 350, 400, 450])
    expect(bins[2].count).toBe(2)
    expect(bins[9]).toEqual({ start: 450, end: 500, count: 4 })
    expect(bins[0].count).toBe(0)
  })

  it("klarar saknade staplar", () => {
    expect(fillBuckets(undefined).every((b) => b.count === 0)).toBe(true)
  })
})

describe("canDrawCurve", () => {
  it("kräver minst 10 spelare och spridning över noll", () => {
    expect(canDrawCurve({ n: 12, stddev: 80 })).toBe(true)
    expect(canDrawCurve({ n: 9, stddev: 80 })).toBe(false)
    expect(canDrawCurve({ n: 12, stddev: 0 })).toBe(false)
    expect(canDrawCurve(null)).toBe(false)
  })
})

describe("betterThanPercent", () => {
  it("räknar andelen av de andra spelarna som slagits", () => {
    expect(betterThanPercent({ n: 12, my_score: 340, below: 9 })).toBe(82)
    expect(betterThanPercent({ n: 5, my_score: 500, below: 4 })).toBe(100)
  })

  it("ger null utan eget resultat eller utan andra spelare", () => {
    expect(betterThanPercent({ n: 12, my_score: null, below: 0 })).toBeNull()
    expect(betterThanPercent({ n: 1, my_score: 300, below: 0 })).toBeNull()
    expect(betterThanPercent(null)).toBeNull()
  })
})
