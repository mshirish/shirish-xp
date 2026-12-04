import { afterEach, describe, expect, it, vi } from "vitest"
import { MOCK_DELAY_MS, MOCK_FAILURE_KEY, SendError, sendMessage } from "./send"

const payload = { email: "ada@example.com", subject: "Hi", message: "Hello", website: "" }

afterEach(() => {
  vi.useRealTimers()
})

describe("sendMessage", () => {
  it("uses the mock sender without a URL and resolves after the delay", async () => {
    vi.useFakeTimers()
    const fetch = vi.fn()
    let done = false
    const p = sendMessage(payload, { url: "", fetch }).then(() => (done = true))
    await vi.advanceTimersByTimeAsync(MOCK_DELAY_MS - 1)
    expect(done).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    await p
    expect(done).toBe(true)
    expect(fetch).not.toHaveBeenCalled()
  })

  it("the mock fails like an HTTP 500 when the dev flag is set, and never with a URL", async () => {
    vi.useFakeTimers()
    const data = new Map([[MOCK_FAILURE_KEY, "500"]])
    vi.stubGlobal("localStorage", { getItem: (k: string) => data.get(k) ?? null })
    try {
      const failing = expect(sendMessage(payload, { url: "" })).rejects.toMatchObject({ status: 500 })
      await vi.advanceTimersByTimeAsync(MOCK_DELAY_MS)
      await failing

      const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 200 }))
      await expect(sendMessage(payload, { url: "https://api.example.com", fetch })).resolves.toBeUndefined()
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it("POSTs the payload as JSON when a URL is set", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 200 }))
    await sendMessage(payload, { url: "https://api.example/contact", fetch })
    expect(fetch).toHaveBeenCalledOnce()
    const [url, init] = fetch.mock.calls[0] as [string, RequestInit]
    expect(url).toBe("https://api.example/contact")
    expect(init.method).toBe("POST")
    expect(init.headers).toEqual({ "Content-Type": "application/json" })
    expect(JSON.parse(init.body as string)).toEqual(payload)
  })

  it("rejects with the status on a non-2xx response", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response("{}", { status: 429 }))
    const err = await sendMessage(payload, { url: "https://api.example/contact", fetch }).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(SendError)
    expect((err as SendError).status).toBe(429)
  })

  it("rejects on a network failure", async () => {
    const fetch = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"))
    const err = await sendMessage(payload, { url: "https://api.example/contact", fetch }).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(SendError)
    expect((err as SendError).status).toBeNull()
  })
})
