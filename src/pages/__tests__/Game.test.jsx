// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import Game from "../Game.jsx"
import { resumeDailyRound, startDailyQuestion, submitDailyGuess } from "@/lib/api"

vi.mock("@/lib/api", () => ({ resumeDailyRound: vi.fn(), startDailyQuestion: vi.fn(), submitDailyGuess: vi.fn() }))
vi.mock("@/components/Starfield", () => ({ default: () => null }))
vi.mock("@/components/OrbitBackdrop", () => ({ default: () => null }))
vi.mock("@/components/QuestionImage", () => ({ default: () => null }))

const date = "2026-12-04"
const questions = Array.from({ length: 5 }, (_, i) => ({
  id: String(i + 1), title: `Item ${i + 1}`, prompt: `Question ${i + 1}`, unit: "g", result: null,
}))
const result = { guess: 10, answer: 20, score: 70 }
function renderGame(onFinish = vi.fn()) {
  render(<Game muted={false} onToggleMute={vi.fn()} onHome={vi.fn()} onFinish={onFinish} />)
  return onFinish
}
beforeEach(() => {
  vi.resetAllMocks()
  resumeDailyRound.mockResolvedValue({ date, questions })
  startDailyQuestion.mockResolvedValue(30000)
})
afterEach(() => { cleanup(); vi.useRealTimers() })

describe("dagens spel", () => {
  it("visar senaste resultatet när ingen fråga är påbörjad mellan två frågor", async () => {
    resumeDailyRound.mockResolvedValue({ date, questions: questions.map((q, i) => ({ ...q, result: i < 2 ? result : null })) })
    renderGame()
    expect(await screen.findByRole("button", { name: "Next item" })).toBeTruthy()
    expect(startDailyQuestion).not.toHaveBeenCalled()
  })

  it("återupptar vid den påbörjade frågan", async () => {
    resumeDailyRound.mockResolvedValue({ date, active_question_id: "3", questions: questions.map((q, i) => ({ ...q, result: i < 2 ? result : null })) })
    renderGame()
    expect(await screen.findByText("Question 3")).toBeTruthy()
    expect(startDailyQuestion).toHaveBeenCalledWith(date, "3")
  })

  it("skickar tomt svar när frågans tid tar slut", async () => {
    submitDailyGuess.mockResolvedValue({ date, questions: questions.map((q, i) => ({ ...q, result: i === 0 ? { guess: null, answer: 20, score: 0 } : null })) })
    vi.useFakeTimers()
    await act(async () => { renderGame() })
    await act(async () => { vi.advanceTimersByTime(30200) })
    expect(submitDailyGuess).toHaveBeenCalledOnce()
    expect(submitDailyGuess).toHaveBeenCalledWith(date, "1", null)
    expect(screen.getByText("No answer")).toBeTruthy()
  })

  it("visar resultatet för en redan avslutad runda", async () => {
    resumeDailyRound.mockResolvedValue({ date, questions: questions.map((q) => ({ ...q, result })) })
    const onFinish = renderGame()
    await screen.findByText("Loading today's questions…")
    await vi.waitFor(() => expect(onFinish).toHaveBeenCalledOnce())
    expect(onFinish.mock.calls[0][0]).toHaveLength(5)
    expect(startDailyQuestion).not.toHaveBeenCalled()
  })

  it("återförsöker samma gissning efter ett osäkert fel och visar sparat resultat", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {})
    submitDailyGuess.mockRejectedValueOnce(new Error("network error")).mockResolvedValueOnce({ date, questions: questions.map((q, i) => ({ ...q, result: i === 0 ? result : null })) })
    renderGame()
    await screen.findByText("Question 1")
    fireEvent.change(screen.getByLabelText(/Your guess/), { target: { value: "10" } })
    fireEvent.click(screen.getByRole("button", { name: "Submit guess" }))
    await screen.findByRole("alert")
    fireEvent.click(screen.getByRole("button", { name: "Try again" }))
    expect(await screen.findByText(/\+70/)).toBeTruthy()
    expect(submitDailyGuess).toHaveBeenCalledTimes(2)
    expect(submitDailyGuess).toHaveBeenNthCalledWith(1, date, "1", 10)
    expect(submitDailyGuess).toHaveBeenNthCalledWith(2, date, "1", 10)
    fireEvent.click(screen.getByRole("button", { name: "Next item" }))
    expect(await screen.findByText("Question 2")).toBeTruthy()
    expect(startDailyQuestion).toHaveBeenCalledWith(date, "2")
    expect(screen.queryByRole("button", { name: "Start item" })).toBeNull()
    log.mockRestore()
  })

  it("försöker starta rätt fråga igen om nästa fråga inte kunde startas", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {})
    startDailyQuestion.mockResolvedValueOnce(30000).mockRejectedValueOnce(new Error("network error")).mockResolvedValueOnce(30000)
    submitDailyGuess.mockResolvedValue({ date, questions: questions.map((q, i) => ({ ...q, result: i === 0 ? result : null })) })
    renderGame()
    await screen.findByText("Question 1")
    fireEvent.change(screen.getByLabelText(/Your guess/), { target: { value: "10" } })
    fireEvent.click(screen.getByRole("button", { name: "Submit guess" }))
    fireEvent.click(await screen.findByRole("button", { name: "Next item" }))
    await screen.findByRole("alert")
    fireEvent.click(screen.getByRole("button", { name: "Try again" }))
    expect(await screen.findByText("Question 2")).toBeTruthy()
    expect(startDailyQuestion).toHaveBeenLastCalledWith(date, "2")
    log.mockRestore()
  })
})
