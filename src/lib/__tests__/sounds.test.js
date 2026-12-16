// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest"
import { listenForSounds, playSound } from "../sounds"

let cleanup
afterEach(() => {
  cleanup?.()
  vi.unstubAllGlobals()
})

it("spelar knappklick och frågor, tonar ut motorn och stoppar vid avstängning", async () => {
  const sources = []
  const ramp = vi.fn()
  vi.stubGlobal("AudioContext", class {
    state = "running"
    currentTime = 0
    decodeAudioData() { return { duration: 5 } }
    createGain() {
      return { gain: { setValueAtTime: vi.fn(), linearRampToValueAtTime: ramp }, connect: vi.fn() }
    }
    createBufferSource() {
      const source = { start: vi.fn(), stop: vi.fn(), connect: node => node }
      sources.push(source)
      return source
    }
  })
  vi.stubGlobal("fetch", async () => ({ arrayBuffer: async () => new ArrayBuffer(0) }))
  cleanup = listenForSounds()
  const button = document.createElement("button")
  document.body.append(button)
  button.click()
  button.click()
  playSound("question")
  playSound("thrust", 4.4)
  await vi.waitFor(() => expect(sources[3].start).toHaveBeenCalledOnce())
  expect(sources[0].start).not.toHaveBeenCalled()
  expect(sources[1].start).toHaveBeenCalledOnce()
  expect(sources[2].start).toHaveBeenCalledOnce()
  const duration = sources[3].start.mock.calls[0][2]
  expect(duration).toBeGreaterThan(4.1)
  expect(duration).toBeLessThanOrEqual(4.4)
  expect(ramp).toHaveBeenLastCalledWith(0, duration)
  cleanup()
  expect(sources[3].stop).toHaveBeenCalledOnce()
  button.click()
  expect(sources).toHaveLength(4)
  button.remove()
})
