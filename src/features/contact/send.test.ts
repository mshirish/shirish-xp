import { afterEach, describe, expect, it, vi } from "vitest"
import { contactFormAvailable, MOCK_DELAY_MS, MOCK_FAILURE_KEY, SendError, sendMessage } from "./send"

const payload = { email: "ada@example.com", subject: "Hi", message: "Hello", website: "" }

afterEach(() => {
  vi.useRealTimers()
})

/** Sets the dev failure flag for one test. */
function withMockFailureFlag() {
  const data = new Map([[MOCK_FAILURE_KEY, "500"]])
  vi.stubGlobal("localStorage", { getItem: (k: string) => data.get(k) ?? null })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("sendMessage in development (no URL: the mock)", () => {
  it("resolves after the delay without a request", async () => {
    vi.useFakeTimers()
    const fetch = vi.fn()
    let done = false
    const p = sendMessage(payload, { url: "", dev: true, fetch }).then(() => (done = true))
    await vi.advanceTimersByTimeAsync(MOCK_DELAY_MS - 1)
    expect(done).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    await p
    expect(done).toBe(true)
    expect(fetch).not.toHaveBeenCalled()
  })

  it("fails like an HTTP 500 when the dev flag is set", async () => {
    vi.useFakeTimers()
    withMockFailureFlag()
    const failing = expect(sendMessage(payload, { url: "", dev: true })).rejects.toMatchObject({ status: 500 })
    await vi.advanceTimersByTimeAsync(MOCK_DELAY_MS)
    await failing
  })

  it("never uses the mock or the flag when a URL is set", async () => {
    withMockFailureFlag()
    const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 200 }))
    await expect(sendMessage(payload, { url: "https://api.example.com", dev: true, fetch })).resolves.toBeUndefined()
    expect(fetch).toHaveBeenCalledOnce()
  })
})

describe("sendMessage in production without a URL", () => {
  it("refuses at once, sends nothing and never pretends", async () => {
    const fetch = vi.fn()
    const err = await sendMessage(payload, { url: "", dev: false, fetch }).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(SendError)
    expect((err as SendError).reason).toBe("unconfigured")
    expect(fetch).not.toHaveBeenCalled()
  })

  it("ignores the dev failure flag", async () => {
    withMockFailureFlag()
    const err = await sendMessage(payload, { url: undefined, dev: false }).catch((e: unknown) => e)
    expect((err as SendError).reason).toBe("unconfigured")
  })
})

describe("contactFormAvailable", () => {
  it("is available with an API URL, in either build", () => {
    expect(contactFormAvailable({ url: "https://api.example/contact", dev: false })).toBe(true)
    expect(contactFormAvailable({ url: "https://api.example/contact", dev: true })).toBe(true)
  })

  it("is available in development without one (the mock)", () => {
    expect(contactFormAvailable({ url: undefined, dev: true })).toBe(true)
  })

  it("is unavailable in production without one, or with a blank one", () => {
    expect(contactFormAvailable({ url: undefined, dev: false })).toBe(false)
    expect(contactFormAvailable({ url: "  ", dev: false })).toBe(false)
  })
})

describe("sendMessage with a URL", () => {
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
    expect((err as SendError).reason).toBe("network")
  })
})
