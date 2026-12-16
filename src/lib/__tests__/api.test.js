import { beforeEach, describe, expect, it, vi } from "vitest"
import { getDistribution, getStreak, hasPlayedToday, resetLocalTestSession } from "../api"
import { supabase } from "../supabase"

vi.mock("../supabase", () => ({
  isLocalTestMode: true,
  supabase: {
    auth: { getSession: vi.fn(), signOut: vi.fn() },
    rpc: vi.fn(),
    from: vi.fn(),
  },
}))

beforeEach(() => {
  vi.clearAllMocks()
  supabase.auth.getSession.mockResolvedValue({ data: { session: { user: { id: "test" } } } })
})

it("byter bara den lokala testsessionen när en ny testrunda startas", async () => {
  supabase.auth.signOut.mockResolvedValue({ error: null })
  await resetLocalTestSession()
  expect(supabase.auth.signOut).toHaveBeenCalledWith({ scope: "local" })
})

describe("getDistribution", () => {
  it("skickar datumet och returnerar databasens sammanfattning", async () => {
    const dist = { n: 12, mean: 287.5, stddev: 94.3, my_score: 340, below: 9, buckets: [] }
    supabase.rpc.mockResolvedValue({ data: dist, error: null })
    await expect(getDistribution("2026-12-09")).resolves.toEqual(dist)
    expect(supabase.rpc).toHaveBeenCalledWith("get_distribution", { p_date: "2026-12-09" })
  })

  it("låter databasen välja dagens datum när inget skickas", async () => {
    supabase.rpc.mockResolvedValue({ data: {}, error: null })
    await getDistribution()
    expect(supabase.rpc).toHaveBeenCalledWith("get_distribution", {})
  })

  it("kastar databasens fel", async () => {
    supabase.rpc.mockResolvedValue({ data: null, error: new Error("nej") })
    await expect(getDistribution()).rejects.toThrow("nej")
  })
})

describe("hasPlayedToday", () => {
  // from("daily_results").select().eq().eq().maybeSingle()
  function mockResult(result) {
    const chain = { select: vi.fn(() => chain), eq: vi.fn(() => chain), maybeSingle: vi.fn().mockResolvedValue(result) }
    supabase.from.mockReturnValue(chain)
    return chain
  }

  it("är sant när det finns ett resultat för dagens datum", async () => {
    const chain = mockResult({ data: { round_date: "2026-12-16" }, error: null })
    await expect(hasPlayedToday()).resolves.toBe(true)
    expect(supabase.from).toHaveBeenCalledWith("daily_results")
    expect(chain.eq).toHaveBeenCalledWith("round_date", new Date().toISOString().slice(0, 10))
  })

  it("är falskt när spelaren inte har något resultat idag", async () => {
    mockResult({ data: null, error: null })
    await expect(hasPlayedToday()).resolves.toBe(false)
  })

  it("kastar databasens fel", async () => {
    mockResult({ data: null, error: new Error("nej") })
    await expect(hasPlayedToday()).rejects.toThrow("nej")
  })
})

describe("getStreak", () => {
  it("anropar get_streak och returnerar antalet dagar", async () => {
    supabase.rpc.mockResolvedValue({ data: 4, error: null })
    await expect(getStreak()).resolves.toBe(4)
    expect(supabase.rpc).toHaveBeenCalledWith("get_streak", {})
  })

  it("kastar databasens fel", async () => {
    supabase.rpc.mockResolvedValue({ data: null, error: new Error("nej") })
    await expect(getStreak()).rejects.toThrow("nej")
  })
})
