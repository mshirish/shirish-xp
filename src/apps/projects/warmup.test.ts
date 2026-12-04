import { afterEach, describe, expect, it, vi } from "vitest"
import { warmUp } from "./warmup"

describe("warmUp", () => {
  afterEach(() => vi.unstubAllGlobals())

  it("fetches each URL once per session, no-cors", () => {
    const fetch = vi.fn(() => Promise.resolve(new Response()))
    vi.stubGlobal("fetch", fetch)
    vi.stubGlobal("navigator", {})
    warmUp("https://a.example/wake")
    warmUp("https://a.example/wake")
    warmUp("https://b.example/wake")
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(fetch).toHaveBeenCalledWith("https://a.example/wake", { mode: "no-cors", cache: "no-store" })
  })

  it("does nothing without a URL or when the visitor saves data", () => {
    const fetch = vi.fn(() => Promise.resolve(new Response()))
    vi.stubGlobal("fetch", fetch)
    vi.stubGlobal("navigator", { connection: { saveData: true } })
    warmUp(undefined)
    warmUp("https://c.example/wake")
    expect(fetch).not.toHaveBeenCalled()
  })

  it("swallows network errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.reject(new Error("offline"))),
    )
    vi.stubGlobal("navigator", {})
    expect(() => warmUp("https://d.example/wake")).not.toThrow()
    await Promise.resolve()
  })
})
