import { beforeEach, describe, expect, it, vi } from "vitest"
import { getDistribution, resetLocalTestSession } from "../api"
import { supabase } from "../supabase"

vi.mock("../supabase", () => ({
  isLocalTestMode: true,
  supabase: {
    auth: { getSession: vi.fn(), signOut: vi.fn() },
    rpc: vi.fn(),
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
