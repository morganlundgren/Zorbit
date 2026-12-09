import { beforeEach, describe, expect, it, vi } from "vitest"
import { getDistribution, resetLocalTestSession, submitGuess } from "../api"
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

describe("submitGuess", () => {
  it("skickar frågans id, gissning och tidsåtgång och läser databasens resultat", async () => {
    supabase.rpc.mockResolvedValue({ data: [{ out_score: 70, out_answer_value: 20, out_unit: "g", out_fun_fact: null }], error: null })
    await expect(submitGuess(12, 10, 4500)).resolves.toEqual({ score: 70, answer: 20, unit: "g", funFact: null })
    expect(supabase.rpc).toHaveBeenCalledWith("submit_guess", { p_question_id: 12, p_value: 10, p_time_ms: 4500 })
  })

  it("visar inte ett ogiltigt svar som ett resultat", async () => {
    supabase.rpc.mockResolvedValue({ data: [{ out_score: 130, out_answer_value: 20, out_unit: "g" }], error: null })
    await expect(submitGuess(12, null, 30000)).rejects.toThrow("inget giltigt resultat")
  })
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
