// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import RoundSummary from "../RoundSummary.jsx"

vi.mock("@/components/Starfield", () => ({ default: () => null }))
afterEach(cleanup)

it("visar inte testknappen i det vanliga läget", () => {
  render(<RoundSummary answers={[]} onRestart={vi.fn()} />)
  expect(screen.queryByRole("button", { name: /Play again/ })).toBeNull()
})

it("erbjuder en ny runda när lokalt testläge är aktiverat", () => {
  const playAgain = vi.fn()
  render(<RoundSummary answers={[]} onRestart={vi.fn()} onPlayAgain={playAgain} />)
  fireEvent.click(screen.getByRole("button", { name: "Play again (local test)" }))
  expect(playAgain).toHaveBeenCalledOnce()
})
